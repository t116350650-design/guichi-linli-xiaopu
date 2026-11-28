// Named neighborhood regulars and earned shop looks. No new currency, tasks, or shop UI.
// G30: layout offsets, revisit notes and last-drink / 慕名 hooks live here.
// Offline money/stock changes must go through market tick + economy settle, never ad hoc.
import {money} from './economy.js';

export const STREET_PRAISE=['这杯清茶真暖','下次还来坐坐','米饼刚出炉一样香'];

export const REGULARS=Object.freeze([
  {id:'ahe',name:'阿禾',prefer:'tea',shirt:0},
  {id:'man',name:'小满',prefer:'cake',shirt:1},
  {id:'chen',name:'陈叔',prefer:'tea',shirt:2}
]);

export const FAN_GUEST=Object.freeze({id:'fan',name:'慕名的街坊',prefer:null,shirt:3});

const IDS=new Set(REGULARS.map(g=>g.id));
const productName=k=>k==='tea'?'清茶':'米饼';

export function regularById(id){
  return REGULARS.find(g=>g.id===id)||null;
}

export const LAYOUT_KEYS=Object.freeze(['plant','lantern','stool','planter','signlet','curtain','string']);
export const LAYOUT_RANGE=Object.freeze({plant:{x:1.8,z:1.4},lantern:{x:1.2,z:1.0},stool:{x:1.6,z:1.2},planter:{x:1.8,z:1.2},signlet:{x:1.2,z:1.0},curtain:{x:1.0,z:0.8},string:{x:1.4,z:1.0}});
export const LAYOUT_SLOTS=Object.freeze({
  plant:Object.freeze([{x:0,z:0},{x:1.2,z:0.3},{x:-1.1,z:0.5},{x:0.5,z:-0.9}]),
  lantern:Object.freeze([{x:0,z:0},{x:0.7,z:0.2},{x:-0.6,z:0.3},{x:0.4,z:-0.5}]),
  stool:Object.freeze([{x:0,z:0},{x:1.0,z:0.2},{x:-0.9,z:0.6},{x:0.3,z:-0.8}]),
  planter:Object.freeze([{x:0,z:0},{x:1.1,z:0.3},{x:-1.0,z:0.4},{x:0.4,z:-0.8}]),
  signlet:Object.freeze([{x:0,z:0},{x:0.6,z:0.2},{x:-0.5,z:0.3},{x:0.3,z:-0.5}]),
  curtain:Object.freeze([{x:0,z:0},{x:0.6,z:0.2},{x:-0.5,z:0.25},{x:0.3,z:-0.4}]),
  string:Object.freeze([{x:0,z:0},{x:0.8,z:0.25},{x:-0.7,z:0.35},{x:0.4,z:-0.5}])
});

export function freshLayout(){
  return {plant:{x:0,z:0},lantern:{x:0,z:0},stool:{x:0,z:0},planter:{x:0,z:0},signlet:{x:0,z:0},curtain:{x:0,z:0},string:{x:0,z:0}};
}

export function validLayout(v){
  if(v==null||v===undefined)return true;
  if(typeof v!=='object'||Array.isArray(v))return false;
  for(const k of LAYOUT_KEYS){
    if(v[k]==null)continue;
    const p=v[k],r=LAYOUT_RANGE[k];
    if(!p||typeof p!=='object'||!Number.isFinite(p.x)||!Number.isFinite(p.z))return false;
    if(Math.abs(p.x)>r.x+1e-6||Math.abs(p.z)>r.z+1e-6)return false;
  }
  return true;
}

export function clampLayout(kind,x,z){
  const r=LAYOUT_RANGE[kind]||LAYOUT_RANGE.plant;
  return {x:Math.max(-r.x,Math.min(r.x,x)),z:Math.max(-r.z,Math.min(r.z,z))};
}

export function cycleLayout(kind,cur={x:0,z:0}){
  const slots=LAYOUT_SLOTS[kind]||LAYOUT_SLOTS.plant;
  const x=cur?.x||0,z=cur?.z||0;
  let i=slots.findIndex(s=>Math.hypot(s.x-x,s.z-z)<0.15);
  if(i<0)i=0;
  const next=slots[(i+1)%slots.length];
  return {x:next.x,z:next.z};
}

export function moveLayout(layout,kind,x,z){
  const next=freshLayout();
  if(layout&&typeof layout==='object'){
    for(const k of LAYOUT_KEYS){
      if(layout[k]&&Number.isFinite(layout[k].x)&&Number.isFinite(layout[k].z))next[k]={x:layout[k].x,z:layout[k].z};
    }
  }
  if(LAYOUT_KEYS.includes(kind))next[kind]=clampLayout(kind,x,z);
  return next;
}

function validMade(v){
  if(v==null||v===undefined)return true;
  if(typeof v!=='object'||Array.isArray(v))return false;
  for(const k of ['tea','cake']){
    if(v[k]==null)continue;
    if(!Number.isSafeInteger(v[k])||v[k]<0||v[k]>1e6)return false;
  }
  return true;
}

export function freshRegulars(){
  return {guests:{},lastId:null,streak:0,sessionStreak:0,lastUnlock:'',made:{tea:0,cake:0}};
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
  if(r.savedAt!=null&&(!Number.isSafeInteger(r.savedAt)||r.savedAt<0))return false;
  if(r.noteAt!=null&&(!Number.isSafeInteger(r.noteAt)||r.noteAt<0))return false;
  if(r.note!=null&&(typeof r.note!=='string'||r.note.length>120))return false;
  if(r.made!=null&&!validMade(r.made))return false;
  if(r.layout!=null&&!validLayout(r.layout))return false;
  if(r.fanCool!=null&&(!Number.isFinite(r.fanCool)||r.fanCool<0||r.fanCool>600))return false;
  if(r.fanAt!=null&&(!Number.isSafeInteger(r.fanAt)||r.fanAt<0||r.fanAt>1e6))return false;
  if(r.streakProduct!=null&&r.streakProduct!=='tea'&&r.streakProduct!=='cake')return false;
  if(r.streakCount!=null&&(!Number.isSafeInteger(r.streakCount)||r.streakCount<0||r.streakCount>1e6))return false;
  if(r.layoutRemarkSig!=null&&(typeof r.layoutRemarkSig!=='string'||r.layoutRemarkSig.length>200))return false;
  if(r.gossipAt!=null&&(!Number.isSafeInteger(r.gossipAt)||r.gossipAt<0))return false;
  if(r.streetReturns!=null&&(!Number.isSafeInteger(r.streetReturns)||r.streetReturns<0||r.streetReturns>1e6))return false;
  if(r.fame!=null&&r.fame!==''&&r.fame!=='tea'&&r.fame!=='cake')return false;
  if(r.trace!=null){
    if(typeof r.trace!=='object'||Array.isArray(r.trace))return false;
  }
  if(r.unlockLinger!=null&&(!Number.isFinite(r.unlockLinger)||r.unlockLinger<0||r.unlockLinger>30))return false;
  if(r.arrangeHint!=null&&typeof r.arrangeHint!=='boolean')return false;
  if(r.arrangeUsed!=null&&typeof r.arrangeUsed!=='boolean')return false;
  if(r.lastNoteId!=null&&!IDS.has(r.lastNoteId))return false;
  return true;
}

export function ensureRegulars(s){
  if(!validRegulars(s.regulars))s.regulars=freshRegulars();
  if(!s.regulars)s.regulars=freshRegulars();
  const r=s.regulars;
  if(!r.made)r.made={tea:0,cake:0};
  if(r.made.tea==null)r.made.tea=0;
  if(r.made.cake==null)r.made.cake=0;
  return r;
}

export function noteCraft(s,product){
  if(product!=='tea'&&product!=='cake')return;
  const r=ensureRegulars(s);
  r.made[product]=(r.made[product]||0)+1;
  if(r.streakProduct===product)r.streakCount=(r.streakCount||0)+1;
  else{r.streakProduct=product;r.streakCount=1;}
}

export function favoriteProduct(s){
  const r=ensureRegulars(s);
  // G31: 连续做同一款满 3 锅即可慕名（短玩可触达）。旧的「该款至少另一款两倍」不再作为门槛。
  if((r.streakCount||0)>=3&&(r.streakProduct==='tea'||r.streakProduct==='cake'))return r.streakProduct;
  return null;
}

export function advanceReturns(s,elapsed){
  const r=ensureRegulars(s);
  const dt=Math.max(0,elapsed);
  for(const g of Object.values(r.guests)){
    if(g.comingBack&&g.backIn>0)g.backIn=Math.max(0,g.backIn-dt);
  }
  if(r.fanCool>0)r.fanCool=Math.max(0,r.fanCool-dt);
}

export function tickReturns(s,dt){
  advanceReturns(s,Math.max(0,Math.min(.2,dt)));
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
  const r=ensureRegulars(s);
  const fav=favoriteProduct(s);
  // G31 hotfix: a due regular must not block the one-shot 慕名 guest.
  if(fav&&stockOf(fav)>0&&(r.fanCool||0)<=0){
    r.fanAt=(r.fanAt||0)+1;
    r.fanCool=36;
    r.streakCount=0;
    return {guest:{...FAN_GUEST,prefer:fav},product:fav,returning:false,fan:true};
  }
  const due=dueGuest(s,g=>stockOf(g.prefer)>0)||dueGuest(s,g=>stockOf('tea')>0||stockOf('cake')>0);
  if(due){
    const mem=r.guests[due.id];
    const last=mem?.lastProduct;
    const prefer=(last&&stockOf(last)>0)?last:(stockOf(due.prefer)>0?due.prefer:['tea','cake'].find(k=>stockOf(k)>0));
    return {guest:due,product:prefer,returning:true};
  }
  const guest=nextFresh(s);
  const prefer=stockOf(guest.prefer)>0?guest.prefer:['tea','cake'].find(k=>stockOf(k)>0);
  return {guest,product:prefer,returning:false};
}

export function attachRegular(order,s,picked){
  const g=picked.guest;
  if(picked.fan||g?.id==='fan'){
    order.guestId='fan';
    order.guestName=FAN_GUEST.name;
    order.shirt=FAN_GUEST.shirt;
    order.repeat=false;
    order.fan=true;
    order.previous=null;
    order.previousPraise=null;
    return order;
  }
  const r=ensureRegulars(s);
  const mem=guestMem(r,g.id);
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
  return /第一次来|过一会儿再来坐坐|又来了，还念着|又来了，记得上回|还点上回|慕名来尝|留下一张纸条|来过一趟|不在店里的时候|换了位置|更像你自己的小店|来找过你|坐了一会儿|这篮又成交了|看店没开|张望了一会儿|认成卖|就认你们家|布置门口|慢慢喝完|留了一朵小花|坐着喝完|不在的时候|涂鸦字条|一小包茶叶|工整的纸条|小桌椅|手写菜牌|对面窗|小树和一条石凳/.test(String(line||''));
}

export function isBannerLine(line){
  return isPraise(line)||isMemoryLine(line)||/绿植|灯笼|小凳|热气也更足|连续招待|新绿植|慕名|纸条|做好了|换了位置|来找过你|花箱|小牌|灯火更暖|认成卖|就认你们家|坐了一会儿|这篮又成交|门帘|石阶|门灯|布置门口|慢慢喝完|留了一朵小花|坐着喝完|巷口挂上|小桌椅|手写菜牌|对面窗|小树和一条石凳|涂鸦字条|一小包茶叶/.test(String(line||''));
}

export function salePraise(order){
  const name=order.guestName||'街坊';
  const short=order.product==='cake'?STREET_PRAISE[2]:STREET_PRAISE[0];
  return name+'：'+short;
}

export function arrivalLine(order){
  const name=order.guestName||'街坊',item=productName(order.previous||order.product);
  if(order.fan)return '街上新来一位客人，说是听说这里的'+productName(order.product)+'不错，慕名来尝。';
  if(order.repeat){
    if(order.previousPraise)return name+'又来了，还念着上回说的「'+order.previousPraise+'」，要一份'+productName(order.product)+'。';
    if(order.previous&&order.previous===order.product)return name+'又来了，还点上回那份'+item+'。';
    return name+'又来了，记得上回的'+item+'。';
  }
  return '街坊'+name+'第一次来尝你的手艺。';
}

export function rememberSale(s,order,opts={}){
  if(!order?.guestId)return [];
  const g=regularById(order.guestId);
  if(!g)return [salePraise(order)];
  const r=ensureRegulars(s),mem=guestMem(r,g.id);
  const praise=salePraise(order);
  mem.visits++;
  mem.lastProduct=order.product;
  mem.lastPraise=praise.includes('：')?praise.split('：')[1]:praise;
  r.streak++;
  r.sessionStreak=s.market?.active?s.market.sessionSold:r.sessionStreak+1;
  mem.comingBack=true;
  mem.backIn=9;
  const events=[];
  // Live returning guests remark on a new doorway layout as the default sale banner.
  // Offline ticks must not consume the one-shot signature, or the line is lost before the player sees it.
  if(!opts.offline){
    const remark=layoutRemark(s,order);
    if(remark)events.push(remark);
  }
  events.push(praise);
  if(order.repeat){
    events.push(nameRemembered(g,order));
    const sig=signatureLine(s,order);
    if(sig)events.push(sig);
    const sip=sitSipLine(s,order);
    if(sip)events.push(sip);
  }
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

export function pickVisitFriend(s){
  const r=ensureRegulars(s);
  const known=REGULARS.filter(g=>(r.guests[g.id]?.visits||0)>0);
  if(!known.length)return null;
  const due=known.filter(g=>r.guests[g.id]?.comingBack&&(r.guests[g.id].backIn||0)<=0);
  const pool=due.length?due:known;
  const last=r.lastNoteId;
  if(last&&pool.length>1){
    const i=pool.findIndex(g=>g.id===last);
    return pool[(Math.max(0,i)+1)%pool.length];
  }
  return pool[0];
}

function wantDrink(last){
  if(last==='cake')return '再吃上回那份米饼';
  if(last==='tea')return '再喝上回那份清茶';
  return '再来坐坐';
}

function drinkName(last){
  return last==='cake'?'米饼':last==='tea'?'清茶':'茶点';
}

export function composeVisitNote(s,{sold=0,elapsed=0}={}){
  const r=ensureRegulars(s);
  const friend=pickVisitFriend(s);
  const stool=!!shopLooks(s.economy||{}).stool;
  const extra=sold>1?('这篮又成交了'+sold+' 份。'):'';
  const long=(Number(elapsed)||0)>=30;
  if(!friend){
    if((s.economy?.units||0)<1)return '';
    if(sold>0)return '不在店里的时候，有街坊来过，买走了茶点，还留下一张纸条。'+extra;
    return '有街坊在门口停过，看店没开，又走了。';
  }
  r.lastNoteId=friend.id;
  const last=r.guests[friend.id]?.lastProduct;
  const drink=drinkName(last);
  const verb=last==='cake'?'吃完了':'喝完了';
  if(friend.id==='man'){
    if(sold>0){
      if(long&&stool)return '不在的时候，小满在小凳边坐着'+verb+drink+'，'+(sold>1?('这篮又成交了'+sold+' 份，'):'')+'还留下一张涂鸦字条。';
      if(stool)return '不在店里的时候，小满来过，在小凳边买走了'+drink+'，还留下一张涂鸦字条。'+extra;
      return '不在店里的时候，小满来过，买走了'+drink+'，还留下一张涂鸦字条。'+extra;
    }
    const miss=last?('还想'+wantDrink(last)+'。'):'下次再来坐坐。';
    if(long&&stool)return '小满来过，在小凳上坐了挺久，走时凳边留了一张涂鸦字条：'+miss;
    if(stool)return '小满来过一趟，在小凳上坐了一会儿，看你不在，留下一张画着小花的字条：'+miss;
    return '小满来过一趟，在门口张望了一会儿，又走了，留下一张涂鸦字条：'+miss;
  }
  if(friend.id==='chen'){
    if(sold>0){
      if(long&&stool)return '不在的时候，陈叔在小凳边坐着'+verb+drink+'，'+(sold>1?('这篮又成交了'+sold+' 份，'):'')+'还留下一小包茶叶。';
      if(stool)return '不在店里的时候，陈叔来过，在小凳边买走了'+drink+'，还留下一张工整的纸条。'+extra;
      return '不在店里的时候，陈叔来过，买走了'+drink+'，还留下一张工整的纸条。'+extra;
    }
    const miss=last?('还想'+wantDrink(last)+'。'):'下次再来坐坐。';
    if(long&&stool)return '陈叔来过，在小凳上坐了挺久，走时凳边留了一小包茶叶和一张纸条：'+miss;
    if(stool)return '陈叔来过一趟，在小凳上坐了一会儿，看你不在，留下一张工整的纸条：'+miss;
    return '陈叔来过一趟，在门口张望了一会儿，又走了，留下一张工整的纸条：'+miss;
  }
  if(sold>0){
    if(long&&stool)return '不在的时候，'+friend.name+'在小凳边坐着喝完了'+drink+'，'+(sold>1?('这篮又成交了'+sold+' 份，'):'')+'还留下一张纸条。';
    if(stool)return '不在店里的时候，'+friend.name+'来过，在小凳边买走了'+drink+'，还留下一张纸条。'+extra;
    return '不在店里的时候，'+friend.name+'来过，买走了'+drink+'，还留下一张纸条。'+extra;
  }
  const miss=last?('还想再喝上回那份'+drink+'。'):'下次再来坐坐。';
  if(long&&stool)return friend.name+'来过，在小凳上坐了挺久，走时凳边留了一朵小花和一张纸条：'+miss;
  if(stool)return friend.name+'来过一趟，在小凳上坐了一会儿，看你不在，留下一张纸条：'+miss;
  return friend.name+'来过一趟，在门口张望了一会儿，又走了，留下一张纸条：'+miss;
}

export function shopFame(s){
  const tea=s?.market?.tea||0,cake=s?.market?.cake||0;
  if(tea>=3&&tea>=cake+2)return 'tea';
  if(cake>=3&&cake>=tea+2)return 'cake';
  if(tea>=3&&tea>cake)return 'tea';
  if(cake>=3&&cake>tea)return 'cake';
  return '';
}

export function rememberFame(s){
  const kind=shopFame(s);
  if(!kind)return '';
  const r=ensureRegulars(s);
  if(r.fame===kind)return '';
  r.fame=kind;
  const drink=kind==='cake'?'米饼':'清茶';
  return '巷里渐渐把这儿认成卖'+drink+'的那家。';
}

export function signatureLine(s,order){
  if(!order?.repeat||order.fan||order.guestId==='fan')return '';
  const kind=shopFame(s)||ensureRegulars(s).fame||'';
  if(!kind||order.product!==kind)return '';
  const name=order.guestName||regularById(order.guestId)?.name||'街坊';
  const drink=kind==='cake'?'米饼':'清茶';
  return name+'说，就认你们家这'+drink+'。';
}

export function visitTraceFrom(s,{sold=0,note='',elapsed=0}={}){
  const looks=shopLooks(s.economy||{});
  if(!note&&sold<=0)return null;
  const cups=Math.max(sold||0, looks.stool&&note?1:0);
  const long=(Number(elapsed)||0)>=30;
  const who=ensureRegulars(s).lastNoteId||pickVisitFriend(s)?.id||'ahe';
  const token=(!looks.stool||!long)?'':who==='man'?'doodle':who==='chen'?'pouch':'flower';
  return {note:!!note,sat:!!looks.stool,sale:sold>0,cups,flower:token==='flower',long,who,token};
}

export function arrangeHintLine(s,unlocked=[]){
  if(!unlocked.some(line=>/绿植/.test(line)))return '';
  const r=ensureRegulars(s);
  if(r.arrangeHint)return '';
  r.arrangeHint=true;
  return '这盆绿植可以挪一挪，点左上角「布置门口」，摆成你自己的小店。';
}

export function sitSipLine(s,order){
  if(!order?.repeat||order.fan||order.guestId==='fan')return '';
  if(!shopLooks(s.economy||{}).stool)return '';
  const name=order.guestName||regularById(order.guestId)?.name||'街坊';
  const drink=order.product==='cake'?'米饼':'清茶';
  return name+'坐下来，把这杯'+drink+'慢慢喝完才走。';
}

export function stampSaved(s,now=Date.now()){
  ensureRegulars(s).savedAt=now;
}

export function layoutMoved(layout){
  if(!layout||typeof layout!=='object')return false;
  return LAYOUT_KEYS.some(k=>{const p=layout[k];return p&&(Math.abs(p.x||0)>0.05||Math.abs(p.z||0)>0.05);});
}

function movedNames(layout){
  const names=[];
  if(!layout)return names;
  const label={plant:'绿植',lantern:'灯笼',stool:'小凳',planter:'花箱',signlet:'小牌',curtain:'门帘',string:'灯串'};
  for(const k of LAYOUT_KEYS){
    const p=layout[k];
    if(p&&(Math.abs(p.x||0)>0.05||Math.abs(p.z||0)>0.05))names.push(label[k]);
  }
  return names;
}

export function layoutSignature(layout){
  if(!layoutMoved(layout))return '';
  const parts=[];
  for(const k of LAYOUT_KEYS){
    const p=layout[k]||{x:0,z:0};
    parts.push(k+':'+Math.round((p.x||0)*10)+','+Math.round((p.z||0)*10));
  }
  return parts.join(';');
}

export function layoutRemark(s,order){
  if(!order?.repeat||!(order.guestName||order.guestId))return '';
  if(order.fan||order.guestId==='fan')return '';
  const r=ensureRegulars(s);
  if(!layoutMoved(r.layout))return '';
  const sig=layoutSignature(r.layout);
  if(!sig||r.layoutRemarkSig===sig)return '';
  r.layoutRemarkSig=sig;
  const who=order.guestName||regularById(order.guestId)?.name||'街坊';
  const bits=movedNames(r.layout);
  const what=bits.length?bits.join('、'):'门口';
  return who+'看着门口，说'+what+'换了位置，更像你自己的小店了。';
}

export function streetGossip(s,now=Date.now()){
  const r=ensureRegulars(s);
  const friend=REGULARS.find(g=>r.guests[g.id]?.comingBack)||REGULARS.find(g=>(r.guests[g.id]?.visits||0)>0);
  if(!friend)return '';
  if(r.note&&now-(r.noteAt||0)<8000)return '';
  if(r.gossipAt&&now-r.gossipAt<40000)return '';
  r.streetReturns=(r.streetReturns||0)+1;
  if(r.streetReturns%2!==0&&!r.guests[friend.id]?.comingBack)return '';
  r.gossipAt=now;
  return '路上有人说，'+friend.name+'刚才来找过你。';
}

export const LOOK_STEPS=Object.freeze([
  {id:'plant',units:1,sales:600,line:'店门口多了一盆绿植，是这笔生意换来的。'},
  {id:'lantern',units:2,sales:1200,line:'门头亮起一盏灯笼，小店暖了一些。'},
  {id:'stool',units:3,sales:1800,line:'店前多了一张熟客爱坐的小凳。'},
  {id:'warmth',units:5,sales:3000,line:'门头更暖了，茶桌热气也更足。'},
  {id:'planter',units:8,sales:4800,line:'门口多了一排花箱，路过都能闻到茶香。'},
  {id:'signlet',units:12,sales:7200,line:'门前挂上了手写小牌，更像常开的铺子。'},
  {id:'glow',units:20,sales:12000,line:'灯火更暖了，整条巷口都亮堂了一些。'},
  {id:'curtain',units:24,sales:14400,line:'檐下多了一幅门帘，小铺看起来天天都开着。'},
  {id:'string',units:32,sales:19200,line:'巷口挂上了一串小灯，走过来就能看见这家店。'},
  {id:'stoop',units:45,sales:27000,line:'店前多了两级石阶和一盏常亮的门灯，更像自己的地方了。'},
  {id:'tableset',units:60,sales:36000,line:'店门多摆了一套小桌椅，还挂上了手写菜牌，更像天天开着的铺子。'},
  {id:'lanelife',units:80,sales:48000,line:'巷口对面窗里亮起暖灯，路边多了一棵小树和一条石凳，这条巷更有人气了。'}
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
