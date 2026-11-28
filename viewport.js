const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function courtyardViewport(w,h,player={x:600,y:480}){if(w<600){const scale=w/900;return{scale,ox:w/2-clamp(player.x,450,750)*scale,oy:h*.62-clamp(player.y,380,620)*scale};}const scale=Math.min(w/1200,(h-90)/700);return{scale,ox:(w-1200*scale)/2,oy:(h-800*scale)/2+36};}
