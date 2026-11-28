// Local fictional NPC visit. No financial/inventory mutation or clock/offline rewards.
// Offline stall sales and revisit notes are settled in market/model applyRevisit, never in this local visit.
export const CAT_SCALE=1.3;export const CAT_SPOTS={wait:[450,500],box:[650,485],ball:[760,500]};
export function previousVisit(c){return c?.history?.findLast(h=>h.visit<c.visits)||null;}
export const entryDuration=c=>previousVisit(c)?9:4;
export const CAT_CHOICES={box:'纸箱窝',ball:'纸团游戏'};
export function freshCat(){return{phase:'idle',elapsed:0,visits:0,nextAt:1,box:false,ball:false,last:null,history:[],company:null,origin:null,ballHome:null};}
const validPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1200&&p.y>=300&&p.y<=750;
export function validCat(c){return (c?.company==null||(validPoint(c.company)&&typeof c.company.walking==='boolean'&&typeof c.company.delivered==='boolean'&&['up','down','left','right'].includes(c.company.facing)))&&(c?.origin==null||validPoint(c.origin))&&(c?.ballHome==null||validPoint(c.ballHome))&& !!c&&['idle','enter','waiting','box','ball'].includes(c.phase)&&Number.isFinite(c.elapsed)&&c.elapsed>=0&&c.elapsed<=30&&Number.isSafeInteger(c.visits)&&c.visits>=0&&Number.isSafeInteger(c.nextAt)&&c.nextAt>=1&&typeof c.box==='boolean'&&typeof c.ball==='boolean'&&(c.last===null||Object.hasOwn(CAT_CHOICES,c.last))&&Array.isArray(c.history)&&c.history.length<=8&&c.history.every(h=>Number.isSafeInteger(h.visit)&&h.visit>0&&h.visit<=c.visits&&Object.hasOwn(CAT_CHOICES,h.choice))&&new Set(c.history.map(h=>h.visit)).size===c.history.length;}
export function chooseCat(s,choice){const c=s.cat??=freshCat();if(c.phase!=='waiting'||!Object.hasOwn(CAT_CHOICES,choice))return '团团还没坐定，先让它自己走过来。';const visible=catVisual(c);c.origin={x:visible.x,y:visible.y};if(visible.carryBall)c.ballHome={x:visible.x+20,y:visible.y+10};c.company=null;if(choice==='ball')c.ballHome=null;c.phase=choice;c.elapsed=0;c[choice]=true;c.last=choice;c.history.push({visit:c.visits,choice});if(c.history.length>8)c.history.shift();return choice==='box'?'空纸箱摆好了——看它会不会认领。':'轻轻滚出纸团——这位客人果然更爱玩。';}
export function advanceCat(s,dt){const ack=acknowledgments.get(s.cat);if(ack){ack.left-=dt;if(ack.left<=0)acknowledgments.delete(s.cat);}const c=s.cat??=freshCat(),events=[];if(c.phase==='idle'){if(s.served>=c.nextAt){c.phase='enter';c.elapsed=0;c.visits++;events.push('茶香引来一只街坊猫：团团慢慢走进了小院。');}return events;}if(c.phase==='waiting'){advanceCompany(s,dt);return events;}c.elapsed=Math.min(30,c.elapsed+dt);if(c.phase==='enter'&&c.elapsed>=entryDuration(c)){c.phase='waiting';c.elapsed=0;if(previousVisit(c))c.company={x:CAT_SPOTS.wait[0],y:CAT_SPOTS.wait[1],walking:true,facing:'right',delivered:false};events.push(c.visits===1?'团团把爪子放在空箱边：这也算我的座位吗？':c.last==='box'?'团团又来认纸箱了。今天让它睡，还是陪它玩？':'团团又盯住了纸团。今天继续玩，还是给它个窝？');}else if(c.elapsed>=30){c.phase='idle';c.company=null;c.elapsed=0;c.nextAt=s.served+2;events.push('团团甩甩尾巴去巡巷了。再卖两份，它会回来串门，不用赶时间。');}return events;}
// Company stays on the same unobstructed courtyard as the owner, not through furniture.
export function companyTarget(player){const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),candidates=[[88,24],[-88,24],[88,-24],[-88,-24],[0,90],[0,-90]].map(([dx,dy])=>({x:clamp(player.x+dx,360,740),y:clamp(player.y+dy,430,630)})),distance=p=>Math.hypot(p.x-player.x,p.y-player.y);return candidates.find(p=>distance(p)>=84&&distance(p)<=94)||candidates.filter(p=>distance(p)>=84).sort((a,b)=>distance(a)-distance(b))[0]||{x:360,y:430};}
function advanceCompany(s,dt){const c=s.cat,p=c.company;if(!p||!previousVisit(c))return;const target=companyTarget(s.player),x=target.x,y=target.y,dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy),take=Math.min(d,90*dt);p.walking=d>10;if(p.walking){p.x+=dx/d*take;p.y+=dy/d*take;p.facing=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';}else{p.facing=s.player.x<p.x?'left':'right';if(previousVisit(c).choice==='ball'&&!p.delivered){c.ballHome={x:p.x-20,y:p.y+10};p.delivered=true;}}}
const lerp=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
function walk(a,b,t){const dx=b[0]-a[0],dy=b[1]-a[1];return{x:lerp(a[0],b[0],t),y:lerp(a[1],b[1],t),walking:true,facing:Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'};}
function baseCatVisual(c){
 if(!c||c.phase==='idle')return null;const t=c.elapsed,prior=previousVisit(c),wait=CAT_SPOTS.wait;
 if(c.phase==='enter'){
  if(!prior)return t<2?walk([-70,620],[300,560],t/2):walk([300,560],wait,(t-2)/2);
  const home=c.ballHome||{x:780,y:513};const old=prior.choice==='box'?[CAT_SPOTS.box[0]-48,CAT_SPOTS.box[1]+8]:[Math.max(360,Math.min(740,home.x-25)),Math.max(430,Math.min(630,home.y-8))];
  if(t<2)return walk([-70,620],[300,560],t/2);if(t<4)return walk([300,560],old,(t-2)/2);
  if(t<7)return{x:old[0],y:old[1],facing:prior.choice==='ball'&&home.x<old[0]?'left':'right',crouch:true,remembering:prior.choice,playing:prior.choice==='ball'};
  return {...walk(old,wait,(t-7)/2),carryBall:prior.choice==='ball'};
 }
 if(c.phase==='waiting'){if(c.company)return{...c.company,greeting:!c.company.walking,waiting:true,carryBall:prior?.choice==='ball'&&!c.company.delivered};return{x:wait[0],y:wait[1],facing:'down',waiting:true};}
 const box=c.phase==='box',end=box?CAT_SPOTS.box:CAT_SPOTS.ball;
 if(t>=24)return walk(end,[1160,690],(t-24)/6);
 if(t<3)return walk(c.origin?[c.origin.x,c.origin.y]:wait,box?end:[710,535],t/3);
 if(box){if(t<4)return{x:end[0],y:end[1],facing:'down',crouch:true,anticipating:true};if(t<5.5)return{x:end[0],y:end[1]-Math.sin((t-4)/1.5*Math.PI)*43,facing:'down',jump:true};return{x:end[0],y:end[1],facing:'down',nest:true,sleeping:true};}
 if(t<5)return{x:710,y:535,facing:'right',crouch:true,playing:true};
 if(t<8){const v=walk([710,535],end,(t-5)/3);return{...v,y:v.y-Math.sin((t-5)/3*Math.PI)*38,jump:true,playing:true};}
 return{x:end[0],y:end[1],facing:'down',crouch:true,playing:true};
}
export function ballVisual(c){if(!c?.ball)return null;if(catVisual(c)?.carryBall)return null;const rest=c.ballHome||{x:780,y:513};if(c.phase==='enter'&&previousVisit(c)?.choice==='ball'&&c.elapsed>=4&&c.elapsed<7)return{x:rest.x+Math.sin(c.elapsed*5)*8,y:rest.y};if(c.phase!=='ball'||c.elapsed>=24)return rest;const t=c.elapsed;if(t<3)return{x:lerp(c.origin?c.origin.x+35:490,710,t/3),y:lerp(c.origin?c.origin.y+10:505,543,t/3)};if(t<5)return{x:lerp(710,780,(t-3)/2),y:lerp(543,513,(t-3)/2)};return{x:780+Math.sin(t*2)*7,y:513};}
export function catStatus(c,served=0){
 if(!c||!c.visits)return '卖出第一份，看看茶香会引来谁。';const p=previousVisit(c);
 if(c.phase==='enter')return p?(p.choice==='box'?'它记得你给的纸箱窝，先去老地方蹭蹭。':'它记得你陪它玩纸团，先把旧纸团拨了出来。'):'有只毛茸茸的街坊走进来了……';
 if(c.phase==='waiting'&&c.company)return p?.choice==='ball'?(c.company.delivered?'上回你陪它玩的纸团，它送到你脚边了，等你再陪它玩。':'上回你陪它玩的纸团，它正叼过来找你。'):(c.company.walking?'上回你给的纸箱窝，它还记得；现在走来陪你了。':'上回你给的纸箱窝，它还记得；现在挨着你慢眨眼，走两步它会跟上。');
 if(c.phase==='waiting')return p?(p.choice==='box'?'上回你给的纸箱窝，它还记着。今天继续睡，还是陪它玩？':'上回你陪它玩的纸团，它还记着。今天继续玩，还是给它个窝？'):'团团：这个空箱，是给我的座位吗？';
 if(c.phase==='box')return c.elapsed>=24?'团团伸了个懒腰去巡巷，纸箱留在这里。':c.elapsed<5.5?'它认真蹲低、蓄力，要跳进自己的纸箱了。':'新店长在你给的纸箱里睡着了，爪子还搭着箱边。';
 if(c.phase==='ball')return c.elapsed>=24?'团团甩甩尾巴走了，下次还能接着玩。':'它伸爪拨走纸团，又扑过去抱住了。';
 return `团团去巡巷了。再卖 ${Math.max(0,c.nextAt-served)} 份，它就回来；不赶时间。`;
}
export function catMemory(c){const h=c?.history?.at(-1);return h?`团团第${h.visit}次串门 · 我选了${CAT_CHOICES[h.choice]}`:null;}

const acknowledgments=new WeakMap();
export function acknowledgeCat(s){const c=s.cat,v=catVisual(c);if(!v)return false;if(!acknowledgments.has(c))acknowledgments.set(c,{left:4.5,facing:s.player.x<v.x?'left':'right'});return true;}
export function catVisual(c){const v=baseCatVisual(c),a=c&&acknowledgments.get(c);return v&&a?{...v,greeting:true,acknowledged:true,sleeping:false,facing:v.walking?v.facing:a.facing}:v;}
