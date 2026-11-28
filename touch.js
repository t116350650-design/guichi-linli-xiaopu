// Pointer capture is best-effort; global release/cancel/blur are independent safety nets.
export function bindHold(buttons,keys,onPress=()=>{},onStop=()=>{},win=window,doc=document){
 const list=[...buttons],held=new Map();
 function dirOf(el){return el?.dataset?.dir||el?.dataset?.streetDir||null;}
 function dirFromEvent(e){const node=doc.elementFromPoint?.(e.clientX,e.clientY);const hit=node&&(list.includes(node)?node:node.closest?.('[data-dir],[data-street-dir]'));return hit&&list.includes(hit)?dirOf(hit):null;}
 function release(e){const id=e.pointerId??'primary',dir=held.get(id);held.delete(id);if(dir&&![...held.values()].includes(dir))keys.delete(dir);onStop();}
 function clear(){held.clear();keys.clear();onStop();}
 for(const b of list){
  b.addEventListener('pointerdown',e=>{if(e.button!==undefined&&e.button!==0)return;e.preventDefault();const dir=dirOf(b);held.set(e.pointerId??'primary',dir);keys.add(dir);try{b.setPointerCapture(e.pointerId);}catch{}onPress();});
  b.addEventListener('pointermove',e=>{const id=e.pointerId??'primary';if(!held.has(id))return;const next=dirFromEvent(e);if(!next||next===held.get(id))return;const prev=held.get(id);held.set(id,next);if(prev&&![...held.values()].includes(prev))keys.delete(prev);keys.add(next);onPress();});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,release);
 }
 for(const ev of ['pointerup','pointercancel'])win.addEventListener(ev,release);
 for(const ev of ['blur','pagehide','orientationchange','resize'])win.addEventListener(ev,clear);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)clear();});
 return{clear};
}
