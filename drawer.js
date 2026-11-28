export const DRAWER_KEY='guichi-ui-drawer-v1';
// A non-modal overlay: it never resizes the scene or writes the game save.
export function setupDrawer({storage,doc=document,win=window}){
 const $=id=>doc.getElementById(id),root=$('operation-drawer'),toggle=$('drawer-toggle');let expanded=false;
 try{expanded=storage?.getItem(DRAWER_KEY)==='open';}catch{}
 function set(open,{remember=true,focus=false}={}){expanded=!!open;root.hidden=!expanded;toggle.setAttribute('aria-expanded',String(expanded));toggle.hidden=expanded;toggle.textContent='操作 ▴';toggle.setAttribute('aria-label','打开操作抽屉');doc.body?.classList.toggle('drawer-open',expanded);if(remember)try{storage?.setItem(DRAWER_KEY,expanded?'open':'closed');}catch{}if(focus)toggle.focus?.({preventScroll:true});}
 toggle.onclick=e=>{e?.preventDefault?.();e?.stopPropagation?.();if(!expanded)set(true);};$('drawer-close').onclick=e=>{e?.preventDefault?.();e?.stopPropagation?.();set(false,{focus:true});};
 root.addEventListener('pointerdown',e=>e.stopPropagation?.());root.addEventListener('click',e=>e.stopPropagation?.());
 win.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded){set(false,{focus:true});e.preventDefault?.();}});
 doc.addEventListener('focusin',e=>{if(root.contains?.(e.target)&&e.target!==$('drawer-close'))set(true);});
 set(expanded,{remember:false});return{open:()=>set(true),close:()=>set(false),get expanded(){return expanded;}};
}
