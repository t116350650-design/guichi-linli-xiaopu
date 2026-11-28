// Transient, non-interactive scene feedback. Never modifies game or save state.
// G31: important human/unlock lines are queued and held to a deadline, so a later
// sale, a stall hint, or a moved/rebuilt DOM node cannot cut them short.
let timer, shownEl=null, current=null;
const queue=[];
const LEDGER=/街口真实卖出|已记入同一本账/;
const SALE=/^成交 \+/;
const PRAISE=/真暖|还来坐坐|一样香/;
const IMPORTANT=/绿植|灯笼|小凳|热气也更足|新绿植|慕名|纸条|换了位置|更像你自己的小店|第一次来|过一会儿再来坐坐|还念着|记得上回|还点上回|来找过你|花箱|小牌|灯火更暖|认成卖|就认你们家|坐了一会儿|这篮又成交|看店没开|张望|门帘|石阶|门灯|布置门口|慢慢喝完|留了一朵小花|坐着喝完|巷口挂上|小桌椅|手写菜牌|对面窗|小树和一条石凳|涂鸦字条|一小包茶叶/;
const UNLOCK=/店门口多了一盆绿植|门头亮起一盏灯笼|店前多了一张熟客爱坐的小凳|门头更暖了|门口多了一排花箱|门前挂上了手写小牌|灯火更暖了|檐下多了一幅门帘|巷口挂上了一串小灯|店前多了两级石阶|店门多摆了一套小桌椅|巷口对面窗里亮起暖灯/;
export const BANNER_HOLD_IMPORTANT=7500;
export const BANNER_HOLD_UNLOCK=9000;
export const BANNER_HOLD=5000;
function now(){return Date.now();}
function remaining(){return current?Math.max(0,current.until-now()):0;}
function host(){return document.body||document.getElementById('game-main')||document.documentElement;}
function panel(){let el=document.getElementById('scene-feedback');const parent=host();if(!el){if(!parent)return null;el=document.createElement('div');el.id='scene-feedback';el.setAttribute('role','status');el.setAttribute('aria-live','polite');parent.appendChild(el);}else if(parent&&el.parentElement!==parent)parent.appendChild(el);return el;}
export function mergeFeedback(prev,next){const raw=[];for(const chunk of [prev,next]){if(!chunk)continue;for(const line of String(chunk).split('\n')){const t=line.trim();if(t&&!LEDGER.test(t)&&!raw.includes(t))raw.push(t);}}const praise=raw.filter(l=>PRAISE.test(l)&&!SALE.test(l)),sale=raw.filter(l=>SALE.test(l)),other=raw.filter(l=>!praise.includes(l)&&!sale.includes(l));return [...praise,...sale,...other].join('\n');}
export function isImportantBanner(line){return IMPORTANT.test(String(line||''));}
function itemsFrom(message){const text=mergeFeedback('',message);if(!text)return [];const important=[],rest=[];for(const line of text.split('\n')){const t=line.trim();if(!t)continue;(isImportantBanner(t)?important:rest).push(t);}const out=[];const remark=/换了位置，更像你自己的小店/;const unlocks=important.filter(l=>UNLOCK.test(l)),remarks=important.filter(l=>remark.test(l)&&!UNLOCK.test(l)),other=important.filter(l=>!unlocks.includes(l)&&!remarks.includes(l));if(unlocks.length)out.push({text:unlocks.join('\n'),important:true,ms:BANNER_HOLD_UNLOCK});if(remarks.length)out.push({text:remarks.join('\n'),important:true,ms:BANNER_HOLD_IMPORTANT});if(other.length){const text=other.join('\n');out.push({text,important:true,ms:UNLOCK.test(text)?BANNER_HOLD_UNLOCK:BANNER_HOLD_IMPORTANT});}if(rest.length)out.push({text:rest.join('\n'),important:false,ms:BANNER_HOLD});return out;}
function paint(el,item,left){if(!el||!item)return;el.textContent=item.text;el.hidden=false;el.classList.add('is-on');shownEl=el;current={text:item.text,important:!!item.important,ms:item.ms,until:now()+left};clearTimeout(timer);timer=setTimeout(expire,left);timer.unref?.();}
function expire(){if(current&&remaining()>50){const el=panel();if(el)paint(el,current,remaining());return;}const el=panel();if(el){el.hidden=true;el.classList.remove('is-on');}current=null;shownEl=null;pump();}
function enqueue(item){if(!item?.text)return;if(current&&current.text===item.text||queue.some(q=>q.text===item.text))return;const live=current&&remaining()>50;if(live&&current.important){if(item.important){const i=queue.findIndex(q=>!q.important);if(i>=0)queue.splice(i,0,item);else queue.push(item);}else queue.push(item);return;}if(live&&!item.important&&!current.important){current.text=mergeFeedback(current.text,item.text);const el=panel();if(el)el.textContent=current.text;return;}if(item.important){const i=queue.findIndex(q=>!q.important);if(i>=0)queue.splice(i,0,item);else queue.push(item);}else queue.push(item);}
function pump(){const el=panel();const left=remaining();if(current&&left>50){if(el&&(el!==shownEl||el.hidden||el.textContent!==current.text))paint(el,current,left);return;}current=null;shownEl=null;const next=queue.shift();if(!next||!el){if(el&&!queue.length){el.hidden=true;el.classList.remove('is-on');}return;}paint(el,next,next.ms);}
export function showFeedback(message){if(!message)return;const items=itemsFrom(message);if(!items.length)return;for(const item of items)enqueue(item);pump();}
export function pendingFeedback(){return queue.map(q=>q.text);}
export function visibleFeedback(){if(current&&remaining()>50)return current.text;const el=document.getElementById('scene-feedback');return el&&!el.hidden?el.textContent:'';}
export function skipFeedback(){clearTimeout(timer);current=null;shownEl=null;const el=document.getElementById('scene-feedback');if(el){el.hidden=true;el.classList.remove('is-on');}pump();}
export function resetFeedback(){clearTimeout(timer);queue.length=0;current=null;shownEl=null;const el=document.getElementById('scene-feedback');if(el){el.hidden=true;el.textContent='';el.classList.remove('is-on');}}
