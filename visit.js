import {facingFromMotion} from './orientation.js';
import {SALE_PRICE,UNIT_COST,settle} from './economy.js';
export function newVisit(product,no,reception='auto'){const service=reception==='auto'?(no%2?'dine':'takeaway'):reception;return{product,no,price:SALE_PRICE[product],cost:UNIT_COST[product],elapsed:0,delivered:false,service,stage:'approach',seat:service==='dine'?'table-1':null,residueLeft:false};}
export function visitStage(o){const t=o.elapsed;if(t<5)return 'approach';if(t<(o.service==='takeaway'?9:7))return o.service==='takeaway'&&o.delivered?'packing':'pickup';if(o.service==='takeaway')return 'leaving';if(t<10)return 'to-seat';if(t<20)return 'seated';if(t<21)return 'standing';return 'leaving';}
export function advanceVisit(s,dt,date){const o=s.order;if(!o)return[];const events=[];o.elapsed+=dt;
 if(o.elapsed>=5.8&&!o.delivered){s.shelf[o.product]--;s.served++;o.delivered=true;settle(s,o);if(o.service==='takeaway')s.takeaways++;s.records.unshift({no:s.served,product:o.product,service:o.service,at:date()});s.records=s.records.slice(0,40);events.push(o.service==='dine'?'NPC 已取餐并结账，准备到桌边坐下。':'NPC 已结账，正在打包带走。');}
 if(o.service==='dine'&&o.elapsed>=20&&!o.residueLeft){s[o.product==='tea'?'cups':'plates']++;o.residueLeft=true;events.push('堂食 NPC 吃完起身，桌上留下'+(o.product==='tea'?'一只茶杯。':'一只小碟。'));}
 const previous=o.stage;o.stage=visitStage(o);if(previous!==o.stage&&o.stage==='seated')events.push('NPC 坐下堂食，慢慢享用几秒。');
 if(o.elapsed>=(o.service==='dine'?29:17))s.order=null;
 return events;
}
function along(points,u){const lengths=points.slice(1).map((p,i)=>Math.hypot(p.x-points[i].x,p.y-points[i].y)),total=lengths.reduce((a,b)=>a+b,0);let distance=Math.max(0,Math.min(1,u))*total;for(let i=0;i<lengths.length;i++){if(distance<=lengths[i]||i===lengths.length-1){const f=distance/lengths[i];return{x:points[i].x+(points[i+1].x-points[i].x)*f,y:points[i].y+(points[i+1].y-points[i].y)*f};}distance-=lengths[i];}}
const counter={x:605,y:407},seat={x:815,y:445};
function visitPosition(o,t){let position;
 if(t<5)position=along([{x:1110,y:660},{x:730,y:615},{x:620,y:440},counter],t/5);
 else if(t<7)position=counter;
 else if(o.service==='takeaway')position=along([counter,{x:730,y:470},{x:1030,y:580},{x:1110,y:660}],(t-9)/8);
 else if(t<10)position=along([counter,{x:700,y:465},{x:815,y:465},seat],(t-7)/3);
 else if(t<21)position=seat;
 else position=along([seat,{x:815,y:475},{x:1030,y:580},{x:1110,y:660}],(t-21)/8);
 return position;
}
export function visitVisual(o){if(!o)return null;const t=o.elapsed,stage=visitStage(o),position=visitPosition(o,t),previous=visitPosition(o,Math.max(0,t-.04));const facing=['pickup','packing','seated','standing'].includes(stage)?'up':facingFromMotion(position.x-previous.x,position.y-previous.y,'up');
 return{...position,stage,facing,walking:['approach','to-seat','leaving'].includes(stage),seated:stage==='seated'?Math.min(1,(t-10)/.6):stage==='standing'?Math.max(0,21-t):0,eating:stage==='seated'&&t>=10.6,pickup:t>=5&&t<6.2,carry:o.delivered?(o.service==='takeaway'?'bag':t<10?o.product:null):null,mealOnTable:o.service==='dine'&&stage==='seated'};
}
export function visitDescription(o,reception='auto'){if(!o)return {auto:'上架后，NPC 自动交替堂食和带走。',dine:'下一位新顾客按堂食接待，吃完再离店。',takeaway:'下一位新顾客打包带走。'}[reception];return{approach:'正在沿小路走来，已为这位街坊留好 1 份。',pickup:'柜台取餐中；拿到商品时仅结算一次。',packing:'已结账，装入纸袋后带走。','to-seat':'已结账，正端着餐品走到桌边。',seated:'已就座，正在享用；不会再次售出或收款。',standing:'吃完起身，留下杯碟；不重复结算。',leaving:o.service==='dine'?'堂食结束，正离席离店。':'拿着打包纸袋离店。'}[visitStage(o)];}
export function validVisit(o){return ['dine','takeaway'].includes(o.service)&&o.stage===visitStage(o)&&o.seat===(o.service==='dine'?'table-1':null)&&typeof o.residueLeft==='boolean'&&o.elapsed<(o.service==='dine'?29:17)&&o.delivered===(o.elapsed>=5.8)&&o.residueLeft===(o.service==='dine'&&o.elapsed>=20);}
