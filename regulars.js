// Named neighborhood regulars and earned shop looks. No new currency, tasks, or shop UI.
import {money} from './economy.js';

export const STREET_PRAISE=['这杯清茶真暖','下次还来坐坐','米饼刚出炉一样香'];

export const REGULARS=Object.freeze([
  {id:'ahe',name:'阿禾',prefer:'tea',shirt:0},
  {id:'man',name:'小满',prefer:'cake',shirt:1},
  {id:'chen',name:'陈叔',prefer:'tea',shirt:2}
]);

const IDS=new Set(REGULARS.map(g=>g.id));
const productName=k=>k==='tea'?'清茶':'米饼';

export function regularById(id){
  return REGULARS.find(g=>g.id===id)||null;
}

export function freshRegulars(){
  return {guests:{},lastId:null,streak:0,sessionStreak:0,lastUnlock:''};
}

function guestMem(r,id){
  return r.guests[id]??={visits:0,lastProduct:null,lastPraise:null,comingBack:false,backIn:0};
}

export function validRegulars(r){
  if(r==null||r===undefined)return true;
  if(typeof r!=='object'||Array.isArray(r))return false;
  if(r.lastId!=null&&!IDS.has(r.lastId))return false;
  if(!Number.isSafeInteger(r.streak)||r.streak<0||r.streak>1e6)return false;
  if(!Number.isSafeInteger(r.sessionStreak)||r.sessionStreak<0||r.sessionStreak>99)return false;
  if(typeof r.lastUnlock!=='string'||r.lastUnlock.length>40)return false;
  if(!r.guests||typeof r.guests!=='object')return false;
  for(const [id,g] of Object.entries(r.guests)){
    if(!IDS.has(id)||!g||!Number.isSafeInteger(g.visits)||g.visits<0||g.visits>1e6)return false;
    if(g.lastProduct!=null&&g.lastProduct!=='tea'&&g.lastProduct!=='cake')return false;
    if(g.lastPraise!=null&&(typeof g.lastPraise!=='string'||g.lastPraise.length>40))return false;
    if(typeof g.comingBack!=='boolean'||!Number.isFinite(g.backIn)||g.backIn<0||g.backIn>120)return false;
  }
  return true;
}

export function ensureRegulars(s){
  if(!validRegulars(s.regulars))s.regulars=freshRegulars();
  if(!s.regulars)s.regulars=freshRegulars();
  return s.regulars;
}

export function tickReturns(s,dt){
  const r=ensureRegulars(s);
  dt=Math.max(0,Math.min(.2,dt));
  for(const g of Object.values(r.guests)){
    if(g.comingBack&&g.backIn>0)g.backIn=Math.max(0,g.backIn-dt);
  }
}

function dueGuest(s,available){
  const r=ensureRegulars(s);
  let best=null,bestWait=Infinity;
  for(const g of REGULARS){
    const mem=r.guests[g.id];
    if(!mem?.comingBack)continue;
    if(mem.backIn>0)continue;
    if(available&&!available(g))continue;
    const wait=mem.backIn;
    if(wait<=bestWait){best=g;bestWait=wait;}
  }
  return best;
}

function nextFresh(s){
  const r=ensureRegulars(s);
  return REGULARS.find(g=>(r.guests[g.id]?.visits||0)===0)||REGULARS.reduce((a,b)=>((r.guests[a.id]?.visits||0)<=(r.guests[b.id]?.visits||0)?a:b));
}

export function pickRegular(s,stockOf){
  const due=dueGuest(s,g=>stockOf(g.prefer)>0)||dueGuest(s,g=>stockOf('tea')>0||stockOf('cake')>0);
  if(due){
    const prefer=stockOf(due.prefer)>0?due.prefer:['tea','cake'].find(k=>stockOf(k)>0);
    return {guest:due,product:prefer,returning:true};
  }
  const guest=nextFresh(s);
  const prefer=stockOf(guest.prefer)>0?guest.prefer:['tea','cake'].find(k=>stockOf(k)>0);
  return {guest,product:prefer,returning:false};
}

export function attachRegular(order,s,picked){
  const r=ensureRegulars(s);
  const g=picked.guest,mem=guestMem(r,g.id);
  order.guestId=g.id;
  order.guestName=g.name;
  order.shirt=g.shirt;
  order.repeat=mem.visits>0||!!picked.returning;
  order.previous=mem.lastProduct;
  order.previousPraise=mem.lastPraise;
  if(mem.comingBack){mem.comingBack=false;mem.backIn=0;}
  r.lastId=g.id;
  return order;
}

export function isPraise(line){
  const t=String(line||'');
  return STREET_PRAISE.some(p=>t===p||t.endsWith(p)||t.includes('：'+p));
}

export function isMemoryLine(line){
  return /第一次来|过一会儿再来坐坐|又来了，还念着|又来了，记得上回/.test(String(line||''));
}

export function isBannerLine(line){
  return isPraise(line)||isMemoryLine(line)||/绿植|灯笼|小凳|热气也更足|连续招待|新绿植/.test(String(line||''));
}

export function salePraise(order){
  const name=order.guestName||'街坊';
  const short=order.product==='cake'?STREET_PRAISE[2]:STREET_PRAISE[0];
  return name+'：'+short;
}

export function arrivalLine(order){
  const name=order.guestName||'街坊',item=productName(order.previous||order.product);
  if(order.repeat){
    if(order.previousPraise)return name+'又来了，还念着上回说的「'+order.previousPraise+'」，要一份'+productName(order.product)+'。';
    return name+'又来了，记得上回的'+item+'。';
  }
  return '街坊'+name+'第一次来尝你的手艺。';
}

export function rememberSale(s,order){
  if(!order?.guestId)return [];
  const r=ensureRegulars(s),g=regularById(order.guestId),mem=guestMem(r,g.id);
  const praise=salePraise(order);
  mem.visits++;
  mem.lastProduct=order.product;
  mem.lastPraise=praise.includes('：')?praise.split('：')[1]:praise;
  r.streak++;
  r.sessionStreak=s.market?.active?s.market.sessionSold:r.sessionStreak+1;
  mem.comingBack=true;
  mem.backIn=9;
  const events=[praise];
  if(order.repeat)events.push(nameRemembered(g,order));
  if(r.sessionStreak>=2&&s.market?.active)events.push('已经连续招待了 '+r.sessionStreak+' 位街坊。');
  return events;
}

function nameRemembered(g,order){
  return g.name+'笑着说，还是上回那份'+productName(order.product)+'的味道。';
}

export function promiseReturn(s,order){
  if(!order?.guestId)return '';
  const g=regularById(order.guestId);
  if(!g)return '';
  const mem=guestMem(ensureRegulars(s),g.id);
  mem.comingBack=true;
  if(mem.backIn<=0)mem.backIn=9;
  return g.name+'说了声，过一会儿再来坐坐。';
}

export function expectedReturn(s){
  const r=ensureRegulars(s);
  for(const g of REGULARS){
    const mem=r.guests[g.id];
    if(mem?.comingBack)return g;
  }
  return null;
}

export const LOOK_STEPS=Object.freeze([
  {id:'plant',units:1,sales:600,line:'店门口多了一盆绿植，是这笔生意换来的。'},
  {id:'lantern',units:2,sales:1200,line:'门头亮起一盏灯笼，小店暖了一些。'},
  {id:'stool',units:3,sales:1800,line:'店前多了一张熟客爱坐的小凳。'},
  {id:'warmth',units:5,sales:3000,line:'门头更暖了，茶桌热气也更足。'}
]);

export function shopLooks(e={}){
  const units=e.units||0,sales=e.sales||0;
  const looks={};
  for(const step of LOOK_STEPS)looks[step.id]=units>=step.units||sales>=step.sales;
  return looks;
}

export function lookUnlockLines(prevE,nextE){
  const prev=shopLooks(prevE),next=shopLooks(nextE);
  return LOOK_STEPS.filter(step=>!prev[step.id]&&next[step.id]).map(step=>step.line);
}

export function saleAmountLine(order){
  const price=order?.price,cost=order?.cost;
  if(!Number.isFinite(price)||!Number.isFinite(cost))return '';
  return '成交 +'+money(price)+' · 本单毛利 '+money(price-cost)+'（模拟币）';
}
