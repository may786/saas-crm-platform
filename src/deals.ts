export const stages=['Lead','Qualified','Proposal','Won','Lost'] as const;
export type Stage=typeof stages[number];
export type Deal={name:string;company:string;value:number;stage:Stage};
export function validateDeal(input:unknown):Deal{
 if(!input||typeof input!=='object')throw Error('Deal required');
 const d=input as Record<string,unknown>;
 if(typeof d.name!=='string'||!d.name.trim()||d.name.length>100||typeof d.company!=='string'||!d.company.trim()||d.company.length>100)throw Error('Name and company are required');
 if(typeof d.value!=='number'||!Number.isSafeInteger(d.value)||d.value<0||d.value>10000000000)throw Error('Value must be integer minor units');
 if(!stages.includes(d.stage as Stage))throw Error('Invalid stage');
 return {name:d.name.trim(),company:d.company.trim(),value:d.value,stage:d.stage as Stage};
}
export function pipeline(deals:Deal[]){
 return stages.map(stage=>({stage,count:deals.filter(d=>d.stage===stage).length,value:deals.filter(d=>d.stage===stage).reduce((n,d)=>n+d.value,0)}));
}
export function validStage(value:unknown):value is Stage{return stages.includes(value as Stage)}
