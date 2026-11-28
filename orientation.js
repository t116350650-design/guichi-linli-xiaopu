// Screen-space courtyard axes: positive y approaches the camera.
export const FACINGS=['up','down','left','right'];
export function facingFromMotion(dx,dy,last='down'){if(Math.hypot(dx,dy)<.001)return FACINGS.includes(last)?last:'down';return Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');}
export function faceFeatures(facing='down'){return{back:facing==='up',side:facing==='left'?-1:facing==='right'?1:0,front:facing==='down',eyes:facing==='up'?0:facing==='down'?2:1};}
