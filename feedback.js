// Transient, non-interactive scene feedback. Never modifies game or save state.
let timer;
const LEDGER=/街口真实卖出|已记入同一本账/;
const SALE=/^成交 \+/;
const PRAISE=/真暖|还来坐坐|一样香/;
function host(){return document.body||document.getElementById('game-main')||document.documentElement;}
export function mergeFeedback(prev,next){const raw=[];for(const chunk of [prev,next]){if(!chunk)continue;for(const line of String(chunk).split('\n')){const t=line.trim();if(t&&!LEDGER.test(t)&&!raw.includes(t))raw.push(t);}}const praise=raw.filter(l=>PRAISE.test(l)&&!SALE.test(l)),sale=raw.filter(l=>SALE.test(l)),other=raw.filter(l=>!praise.includes(l)&&!sale.includes(l));return [...praise,...sale,...other].join('\n');}
export function showFeedback(message){if(!message)return;const text=mergeFeedback('',message);if(!text)return;let el=document.getElementById('scene-feedback');const parent=host();if(!el){el=document.createElement('div');el.id='scene-feedback';el.setAttribute('role','status');el.setAttribute('aria-live','polite');parent.appendChild(el);}else if(parent&&el.parentElement!==parent)parent.appendChild(el);el.textContent=mergeFeedback(el.hidden?'':el.textContent,text);el.hidden=false;el.classList.add('is-on');clearTimeout(timer);timer=setTimeout(()=>{el.hidden=true;el.classList.remove('is-on');},5000);timer.unref?.();}
