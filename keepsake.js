import {catMemory} from './neighbor.js';
import {summary,dayKey} from './economy.js';
import {cleanShopName,decorName} from './appearance.js';export {cleanShopName} from './appearance.js';
export function cardContent(s,at=new Date()){const d=summary(s,at);return{story:catMemory(s.cat),name:cleanShopName(s.shopName),date:dayKey(at),sales:d.sales,cost:d.cogs,profit:d.profit,customers:d.units,decor:decorName(s.decor),assets:[...(s.economy.upgraded?['暖金招牌']:[]),...(s.economy.flowerStand?['窗边花架']:[])],disclosure:'游戏模拟经营 · 非真实收入 · 建筑艺术虚构'};}
