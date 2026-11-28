// Accept native mouse/touch taps and supported click-only activation, never both.
export const TAP_SLOP=10;
export function bindSceneTap(canvas,onTap,win=window,onDrag=null){let press=null,suppressUntil=0;const now=()=>Date.now();
const cancel=()=>{if(press){press=null;suppressUntil=now()+700;}};
canvas.addEventListener('pointerdown',e=>{if(e.isPrimary===false||(e.button!=null&&e.button!==0))return;press={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,dragged:false};try{canvas.setPointerCapture(e.pointerId);}catch{}});
canvas.addEventListener('pointermove',e=>{if(!press||e.pointerId!==press.id)return;if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>TAP_SLOP){press.dragged=true;if(onDrag)onDrag(e.clientX-press.lx,e.clientY-press.ly,e);press.lx=e.clientX;press.ly=e.clientY;}});
canvas.addEventListener('pointerup',e=>{if(!press||e.pointerId!==press.id)return;const p=press;press=null;suppressUntil=now()+700;try{canvas.releasePointerCapture(e.pointerId);}catch{}if(!p.dragged&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<=TAP_SLOP){e.preventDefault?.();onTap(e);}});
canvas.addEventListener('click',e=>{if(now()<suppressUntil||press||(e.button!=null&&e.button!==0))return;onTap(e);});
for(const kind of ['pointercancel','lostpointercapture'])canvas.addEventListener(kind,cancel);
for(const kind of ['blur','pagehide'])win.addEventListener(kind,cancel);win.addEventListener('pointerup',e=>{if(press&&e.target!==canvas)cancel();});return{cancel};}
