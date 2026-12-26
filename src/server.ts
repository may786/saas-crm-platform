import express from 'express';
import {MongoClient,ObjectId} from 'mongodb';
import {validateDeal,pipeline,validStage} from './deals.ts';
import {timingSafeEqual} from 'node:crypto';
const config=JSON.parse(process.env.TENANT_KEYS||'{}') as Record<string,string>;
const keys=Object.entries(config);
if(!keys.length||keys.some(([key,tenant])=>key.length<16||typeof tenant!=='string'||!tenant.trim()))throw Error('Set TENANT_KEYS JSON to {long-local-secret:tenant-id}');
const client=new MongoClient(process.env.MONGO_URL||'mongodb://127.0.0.1:27017');
await client.connect();
const deals=client.db('trackwell').collection('deals');
await deals.createIndex({tenant:1,createdAt:-1});
const app=express();
app.use(express.json({limit:'16kb'}));
app.get('/health',(_,res)=>res.json({status:'ok'}));
app.use('/api',(req,res,next)=>{
 const bearer=req.get('authorization')?.replace(/^Bearer /,'')||'';
 const match=keys.find(([key])=>{const a=Buffer.from(key),b=Buffer.from(bearer);return a.length===b.length&&timingSafeEqual(a,b)});
 if(!match)return res.status(401).json({error:'Unauthorized'});
 res.locals.tenant=match[1];next();
});
const wrap=(fn:any)=>(req:any,res:any,next:any)=>Promise.resolve(fn(req,res)).catch(next);
app.get('/api/deals',wrap(async(_,res)=>{
 const list=await deals.find({tenant:res.locals.tenant}).sort({createdAt:-1}).limit(1000).toArray();
 const publicList=list.map(({tenant,...deal})=>deal);
 res.json({deals:publicList,summary:pipeline(list as any)});
}));
app.post('/api/deals',wrap(async(req,res)=>{
 let data;try{data=validateDeal(req.body)}catch(e){return res.status(422).json({error:(e as Error).message})}
 const id=await deals.insertOne({...data,tenant:res.locals.tenant,createdAt:new Date()});
 res.status(201).json({_id:id.insertedId,...data});
}));
app.patch('/api/deals/:id',wrap(async(req,res)=>{
 if(!ObjectId.isValid(req.params.id)||!validStage(req.body.stage))return res.status(422).json({error:'Invalid id or stage'});
 const result=await deals.updateOne({_id:new ObjectId(req.params.id),tenant:res.locals.tenant},{$set:{stage:req.body.stage}});
 return result.matchedCount?res.json({ok:true}):res.status(404).json({error:'Not found'});
}));
app.delete('/api/deals/:id',wrap(async(req,res)=>{
 if(!ObjectId.isValid(req.params.id))return res.status(422).json({error:'Invalid id'});
 const result=await deals.deleteOne({_id:new ObjectId(req.params.id),tenant:res.locals.tenant});
 return result.deletedCount?res.status(204).end():res.status(404).json({error:'Not found'});
}));
app.use((error:any,_req:any,res:any,_next:any)=>{console.error(error.message);res.status(500).json({error:'Server error'})});
const server=app.listen(4000,'127.0.0.1',()=>console.log('CRM API on 4000'));
process.on('SIGINT',()=>server.close(()=>client.close().then(()=>process.exit(0))));
