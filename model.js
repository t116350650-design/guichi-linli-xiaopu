import {freshMarket,validMarket,packMarket,startMarket,closeMarket,tickMarketElapsed,marketCount} from './market.js';
import {freshCat,validCat,chooseCat,advanceCat} from './neighbor.js';
import {cleanShopName} from './keepsake.js';
import {FACINGS} from './orientation.js';
import {newVisit,advanceVisit,visitVisual,validVisit} from './visit.js';
import {freshRegulars,validRegulars,tickReturns,pickRegular,attachRegular,arrivalLine,rememberSale,promiseReturn,lookUnlockLines ,noteCraft,composeVisitNote,ensureRegulars,advanceReturns} from './regulars.js';
import {freshEconomy,purchase,upgrade,buyFlowerStand,validateEconomy,inventoryValue} from './economy.js';
export const SAVE_KEY='guichi-neighborhood:g18:shop:20261124:v1';
export const PRODUCTS={tea:{name:'桂花清茶',short:'清茶',material:'leaf',cost:2,yield:3,duration:2.4,color:'#6f8972'},cake:{name:'米香小饼',short:'米饼',material:'rice',cost:3,yield:3,duration:3.5,color:'#ce924e'}};
export const STATIONS={bench:{x:525,y:385},supply:{x:270,y:510},table:{x:810,y:460}};
export function fresh(){return {version:6,economy:freshEconomy(),materials:{leaf:8,rice:9},stock:{tea:0,cake:0},shelf:{tea:0,cake:0},craft:null,order:null,served:0,cups:0,plates:0,takeaways:0,decor:'plants',records:[],player:{x:540,y:480,facing:'up'},selected:'tea',reception:'auto',shopName:'邻里小铺',cat:freshCat(),market:freshMarket(),regulars:freshRegulars()};}
export function validate(s){
 if(!s||s.version!==6)throw Error('存档版本不兼容');
 validateEconomy(s.economy);if(s.market!==undefined&&!validMarket(s.market))throw Error('街口茶篮存档无效');if(s.cat!==undefined&&!validCat(s.cat))throw Error('街坊猫存档无效');if(s.regulars!==undefined&&!validRegulars(s.regulars))throw Error('熟客记忆存档无效');if(!s.regulars)s.regulars=freshRegulars();
 const n=x=>Number.isFinite(x)&&x>=0&&x<=1e7; const whole=x=>n(x)&&Number.isInteger(x);
 for(const [k,keys] of [['materials',['leaf','rice']],['stock',['tea','cake']],['shelf',['tea','cake']]])if(!s[k]||keys.some(key=>!whole(s[k][key])))throw Error('存档数量无效');
 for(const k of ['served','cups','plates','takeaways'])if(!whole(s[k]))throw Error('存档记录无效');
 if(!['auto','dine','takeaway'].includes(s.reception))throw Error('接待方式无效');
 if(!['plants','reading','lanterns'].includes(s.decor)||!PRODUCTS[s.selected])throw Error('存档选项无效');
 if(!s.player||!n(s.player.x)||!n(s.player.y)||s.player.x>1200||s.player.y>800)throw Error('人物位置无效');
 if(s.player.facing!==undefined&&!FACINGS.includes(s.player.facing))throw Error('人物朝向无效');
 if(s.shopName!==undefined&&(typeof s.shopName!=='string'||cleanShopName(s.shopName)!==s.shopName))throw Error('小铺名称无效');
 if(!Array.isArray(s.records)||s.records.length>40||s.records.some(r=>!r||!PRODUCTS[r.product]||!whole(r.no)||typeof r.at!=='string'))throw Error('来访记录无效');
 if(s.craft&&(!PRODUCTS[s.craft.product]||!n(s.craft.elapsed)||s.craft.elapsed>4||(s.craft.autoShelf!==undefined&&typeof s.craft.autoShelf!=='boolean')))throw Error('制作状态无效');
 if(s.order&&(!PRODUCTS[s.order.product]||!n(s.order.elapsed)||s.order.elapsed>=29||typeof s.order.delivered!=='boolean'||!whole(s.order.no)||(!s.order.delivered&&!s.shelf[s.order.product])||!whole(s.order.price)||!whole(s.order.cost)||!validVisit(s.order)))throw Error('订单状态无效');
 const pendingResidue=s.order?.service==='dine'&&s.order.delivered&&!s.order.residueLeft?1:0;
 if(s.cups+s.plates+s.takeaways!==s.served-pendingResidue)throw Error('用餐留痕与成交不一致');
 if(s.served!==s.economy.units||s.economy.purchases-s.economy.cogs!==inventoryValue(s))throw Error('库存成本与成交账目不一致');
 return s;
}
export function load(storage){try{const raw=storage.getItem(SAVE_KEY);return {state:raw?validate(JSON.parse(raw)):fresh(),error:null};}catch(e){return {state:fresh(),error:'旧存档未覆盖：'+e.message};}}
export function save(storage,state){try{storage.setItem(SAVE_KEY,JSON.stringify(validate(state)));return null;}catch(e){return '暂未保存：'+e.message;}}
export function quickSupply(s,k){const p=PRODUCTS[k];if(!p||s.craft||s.shelf[k]>=3||s.stock[k]>0||s.materials[p.material]>=p.cost)return null;const cost=k==='tea'?300:270;return{cost,affordable:s.economy.balance>=cost};}
export function shopNextStep(s,k=s.selected){const p=PRODUCTS[k];if(!p)return{id:'quick',label:'先选商品',disabled:true};if(s.craft)return{id:'quick',label:'正在制作…',disabled:true};const n=(s.market?.cargo?.tea||0)+(s.market?.cargo?.cake||0);if(n)return{id:'market-journey',label:'带'+n+'份去茶桌开摊'};if((s.stock[k]+(s.order?0:s.shelf[k]||0))>0)return{id:'market-pack',label:'装一篮出摊'};if(s.materials[p.material]>=p.cost)return{id:'quick',label:'制作'+p.short};const cost=k==='cake'?270:300;if(s.economy.balance<cost)return{id:'shop-buy',label:'余额不足',disabled:true};return{id:'shop-buy',label:k==='cake'?'采购米粉（2.70币）':'采购茶叶（3.00币）'};}
export function packShortage(s,k=s.selected){const p=PRODUCTS[k];if(!p)return '先选商品。';if(s.craft)return null;if(s.order&&s.stock[k]>0)return null;if(s.order)return null;if(s.market?.order||(s.market&&s.market.cargo.tea+s.market.cargo.cake))return null;if((s.stock[k]+(s.shelf[k]||0))>0)return null;if(s.materials[p.material]>=p.cost)return null;return k==='tea'?'缺茶叶，先采购 3.00 币或先做清茶。装篮不会暗扣游戏币。':'缺米粉，先采购 2.70 币或先做米饼。装篮不会暗扣游戏币。';}
export function packShortageLabel(s,k=s.selected){const msg=packShortage(s,k);if(!msg)return null;if(msg.startsWith('先选'))return '先选商品';return (k||s.selected)==='cake'?'缺米粉，先采购 2.70':'缺茶叶，先采购 3.00';}
export function act(s,type,arg){
 if(type==='marketStart')return startMarket(s);
 if(type==='marketClose')return closeMarket(s);
 if(type==='marketPack'){s.market??=freshMarket();if(s.market.order||s.market.cargo.tea+s.market.cargo.cake)return '篮里仍有茶点，先去街口或收回。';if(s.stock[arg]+(s.order?0:s.shelf[arg])>0||s.order||s.craft)return packMarket(s,arg);const p=PRODUCTS[arg];if(!p)return '先选商品。';if(s.materials[p.material]<p.cost)return packShortage(s,arg)||'原料不足，请先明确采购；装篮不暗中花钱。';s.materials[p.material]-=p.cost;s.craft={product:arg,elapsed:0,marketPack:true};return '正在做一锅装入茶篮，不自动上架，不记收入。';}
 if(type==='restockQuick'){const offer=quickSupply(s,arg);if(!offer)return act(s,'quick',arg);if(!offer.affordable)return '余额不足，先出售已有货品或选择原料够的另一款。';const bought=purchase(s,arg);return bought+' '+act(s,'quick',arg);}
 if(type==='cat')return chooseCat(s,arg);
 if(type==='name'){s.shopName=cleanShopName(arg);return '店名已记在本机，只作游戏小铺名称。';}
 if(type==='reception'&&['auto','dine','takeaway'].includes(arg)){s.reception=arg;return '已设为'+{auto:'自动交替',dine:'堂食接待',takeaway:'打包带走'}[arg]+'，从下一位新顾客生效。';}
 if(type==='select'&&PRODUCTS[arg]){s.selected=arg;return '已选择'+PRODUCTS[arg].name;}
 if(type==='quick'){
  const p=PRODUCTS[arg];if(!p)return '先选清茶或米饼';
  if(s.shelf[arg]>=3)return '货架已有 3 份，先等街坊买走；原料和余货都保留。';
  if(s.stock[arg]>0){s.stock[arg]--;s.shelf[arg]++;return p.short+'已上架 1 份，没有重复制作或扣料。';}
  if(s.craft)return '这一锅还在制作中，做好后再继续。';
  if(s.materials[p.material]<p.cost)return '原料不足，点采购所选原料；采购会扣模拟币。';
  s.materials[p.material]-=p.cost;s.craft={product:arg,elapsed:0,autoShelf:true};return '正在制作'+p.name+'，做好自动上架 1 份，其余保留。';
 }
 if(type==='craft'){
  const p=PRODUCTS[arg];if(!p)return '请选择商品';if(s.craft)return '这一锅还在制作中';if(s.materials[p.material]<p.cost)return '材料不够，请到左侧采购原料（扣模拟币）';
  s.materials[p.material]-=p.cost;s.craft={product:arg,elapsed:0};return '开始制作'+p.name;
 }
 if(type==='shelf'){if(!PRODUCTS[arg]||s.stock[arg]<1)return '先制作一份商品';s.stock[arg]--;s.shelf[arg]++;return PRODUCTS[arg].short+'已上架，街坊会来取用';}
 if(type==='supply')return purchase(s,arg==='cake'?'cake':'tea');
 if(type==='upgrade')return upgrade(s);
 if(type==='flower')return buyFlowerStand(s);
 if(type==='decor'&&['plants','reading','lanterns'].includes(arg)){s.decor=arg;return '布置已更新，随时可以换一种';}
 return '';
}
export function completeCraft(s,events){if(!s.craft||s.craft.elapsed<PRODUCTS[s.craft.product].duration)return;const k=s.craft.product,auto=s.craft.autoShelf,toMarket=s.craft.marketPack;s.stock[k]+=PRODUCTS[k].yield;s.craft=null;noteCraft(s,k);if(toMarket){events.push(packMarket(s,k));}else if(auto&&s.shelf[k]<3){s.stock[k]--;s.shelf[k]++;events.push(PRODUCTS[k].name+'做好并上架 1 份，其余成品留在库存。');}else events.push(PRODUCTS[k].name+'做好了，得到 3 份'+(auto?'；货架已备好，成品全部保留。':''));}
export function tickCraftOnly(s,dt){const events=[];dt=Math.max(0,Math.min(dt,.1));if(s.craft){s.craft.elapsed+=dt;completeCraft(s,events);}return events;}
export function applyRevisit(s,now=Date.now(),date=()=>new Date().toLocaleString('zh-CN')){const r=ensureRegulars(s);const prev=r.savedAt;r.savedAt=now;if(!prev||!Number.isFinite(prev)||now-prev<8000)return [];const elapsed=Math.max(0,(now-prev)/1000);const events=[];if(s.craft){let left=Math.min(elapsed,30);while(left>0&&s.craft){const step=Math.min(.1,left);events.push(...tickCraftOnly(s,step));left-=step;}}advanceReturns(s,elapsed);const startSold=s.market?.sessionSold||0;if(s.market?.active&&(marketCount(s)||s.market.order))events.push(...tickMarketElapsed(s,elapsed,date,2,90));const sold=(s.market?.sessionSold||0)-startSold;const note=composeVisitNote(s,{sold,elapsed});if(note&&(sold>0||now-(r.noteAt||0)>20000)){r.note=note;r.noteAt=now;events.unshift(note);}return events;}
export function tick(s,dt,date=()=>new Date().toLocaleString('zh-CN')){
 const events=[];dt=Math.max(0,Math.min(dt,.1));
 if(s.craft){s.craft.elapsed+=dt;completeCraft(s,events);}
 tickReturns(s,dt);let hello=null;if(!s.order&&!s.market?.active&&!s.market?.cargo.tea&&!s.market?.cargo.cake){const picked=pickRegular(s,k=>s.shelf[k]||0);if(picked.product){s.order=attachRegular(newVisit(picked.product,s.served+1,s.reception),s,picked);hello=arrivalLine(s.order);}}
 const visiting=s.order,was=visiting?.delivered,beforeUnits=s.economy?.units||0,beforeSales=s.economy?.sales||0;events.push(...advanceVisit(s,dt,date));if(hello)events.unshift(hello);if(visiting&&!was&&visiting.delivered){const record=s.records[0];if(record&&visiting.guestName)record.guestName=visiting.guestName;events.push(...rememberSale(s,visiting));events.push(...lookUnlockLines({units:beforeUnits,sales:beforeSales},s.economy));}if(visiting&&!s.order){const bye=promiseReturn(s,visiting);if(bye)events.push(bye);}events.push(...advanceCat(s,dt));
 return events;
}
export function npcPosition(o){const v=visitVisual(o);return v?{x:v.x,y:v.y}:null;}
export function blocked(x,y,scene){return x<80||x>1120||y<300||y>710||scene.obstacles.some(r=>x>r.x-12&&x<r.x+r.w+12&&y>r.y-12&&y<r.y+r.h+12);}
export function pathTo(from,to,scene){
 const step=20, key=(x,y)=>x+','+y, start={x:Math.round(from.x/step),y:Math.round(from.y/step)}, end={x:Math.round(to.x/step),y:Math.round(to.y/step)};
 if(blocked(end.x*step,end.y*step,scene))return [];
 let open=[start],came=new Map(),seen=new Set([key(start.x,start.y)]),found=null;
 while(open.length){const c=open.shift();if(c.x===end.x&&c.y===end.y){found=c;break;}for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const p={x:c.x+dx,y:c.y+dy},k=key(p.x,p.y);if(seen.has(k)||blocked(p.x*step,p.y*step,scene))continue;seen.add(k);came.set(k,c);open.push(p);}}
 if(!found)return [];const out=[];while(found.x!==start.x||found.y!==start.y){out.unshift({x:found.x*step,y:found.y*step});found=came.get(key(found.x,found.y));}return out;
}
