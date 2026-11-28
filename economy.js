// All money is integer hundredths of simulated coins. Fixed unit costs, no floating inventory valuation.
export const RAW_COST={leaf:150,rice:90};
export const UNIT_COST={tea:100,cake:90};
export const SALE_PRICE={tea:600,cake:500};
export const UPGRADE_PRICE=1800,MIN_REORDER=270;
export const money=n=>(n/100).toFixed(2);
export function dayKey(date=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);}
function day(e,at){const key=dayKey(at);return e.days[key]??=( {sales:0,cogs:0,purchases:0,upgrades:0,units:0} );}
export function record(e,kind,amount,data={},at=new Date()){e.sequence++;e.transactions.unshift({id:e.sequence,kind,amount,at:at.toISOString(),...data});if(e.transactions.length>500)e.transactions.length=500;}
export function freshEconomy(at=new Date()){const e={version:1,capital:6000,balance:3990,sales:0,cogs:0,purchases:2010,upgradeSpend:0,upgraded:false,flowerStand:false,units:0,sequence:0,days:{},transactions:[]};day(e,at).purchases=2010;record(e,'capital',6000,{note:'初始模拟投入 60.00'},at);record(e,'purchase',2010,{leaf:8,rice:9,note:'初始材料按单价付费入库'},at);return e;}
export function purchase(s,product,at=new Date()){const raw=product==='cake'?'rice':'leaf',quantity=product==='cake'?3:2,cost=quantity*RAW_COST[raw],e=s.economy;
 if(s.materials[raw]+quantity>30)return '该原料已有足够库存（上限 30），先制作再采购。';
 if(e.balance<cost)return `余额不足：需 ${money(cost)} 模拟币。先出售已有货品，或选米饼以 2.70 购入一批米粉。`;
 e.balance-=cost;e.purchases+=cost;s.materials[raw]+=quantity;day(e,at).purchases+=cost;record(e,'purchase',cost,{raw,quantity,unitCost:RAW_COST[raw]},at);return `已进货 ${quantity} 份${raw==='leaf'?'茶叶':'米粉'}，支出 ${money(cost)} 模拟币。`;
}
export function settle(s,order,at=new Date()){const e=s.economy,price=order.price,cost=order.cost;e.balance+=price;e.sales+=price;e.cogs+=cost;e.units++;const d=day(e,at);d.sales+=price;d.cogs+=cost;d.units++;record(e,'sale',price,{order:order.no,product:order.product,cost,profit:price-cost},at);}
export function upgrade(s,at=new Date()){const e=s.economy;if(e.upgraded)return '暖金招牌已经装好。';if(e.balance<UPGRADE_PRICE+MIN_REORDER)return '招牌需 18.00 模拟币，并保留 2.70 最低进货款；先卖几份再升级。';e.balance-=UPGRADE_PRICE;e.upgradeSpend+=UPGRADE_PRICE;e.upgraded=true;day(e,at).upgrades+=UPGRADE_PRICE;record(e,'upgrade',UPGRADE_PRICE,{item:'暖金招牌'},at);return '暖金招牌已装好，店内柜台与街口都亮起来了。';}
export function summary(s,at=new Date()){const d=s.economy.days[dayKey(at)]||{sales:0,cogs:0,purchases:0,upgrades:0,units:0};return{...d,profit:d.sales-d.cogs,balance:s.economy.balance};}
export function inventoryValue(s){return (s.market?.cargo.tea||0)*UNIT_COST.tea+(s.market?.cargo.cake||0)*UNIT_COST.cake+s.materials.leaf*RAW_COST.leaf+s.materials.rice*RAW_COST.rice+(s.stock.tea+s.shelf.tea)*UNIT_COST.tea+(s.stock.cake+s.shelf.cake)*UNIT_COST.cake+(s.craft?3*UNIT_COST[s.craft.product]:0);}
export function validateEconomy(e){const integer=n=>Number.isSafeInteger(n)&&n>=0;if(!e||e.version!==1||!['capital','balance','sales','cogs','purchases','upgradeSpend','units','sequence'].every(k=>integer(e[k]))||typeof e.upgraded!=='boolean'||(e.flowerStand!==undefined&&typeof e.flowerStand!=='boolean')||e.balance!==e.capital+e.sales-e.purchases-e.upgradeSpend||!Array.isArray(e.transactions)||e.transactions.length>500||!e.days||typeof e.days!=='object')throw Error('G18 经济存档不一致');for(const d of Object.values(e.days)){if(!['sales','cogs','purchases','upgrades','units'].every(k=>integer(d[k])))throw Error('日账目无效');}for(const [daily,total]of [['sales','sales'],['cogs','cogs'],['purchases','purchases'],['upgrades','upgradeSpend'],['units','units']])if(Object.values(e.days).reduce((sum,d)=>sum+d[daily],0)!==e[total])throw Error('日账累计不一致');for(const t of e.transactions){if(!integer(t.id)||!integer(t.amount)||!['capital','purchase','sale','upgrade'].includes(t.kind)||typeof t.at!=='string')throw Error('交易记录无效');}return e;}

export function buyFlowerStand(s,at=new Date()){const e=s.economy,cost=1200;if(e.flowerStand)return '花架已经摆好，不会重复购买。';if(e.balance<cost+MIN_REORDER)return '花架需12.00，并保留2.70进货款；先卖几份再添置。';e.balance-=cost;e.upgradeSpend+=cost;e.flowerStand=true;day(e,at).upgrades+=cost;record(e,'upgrade',cost,{item:'窗边花架（纯装饰）'},at);return '花架已摆到店边，院里院外都能看到；纯装饰，不提高售价。';}
