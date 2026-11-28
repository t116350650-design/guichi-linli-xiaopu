import {renderer} from './render.js';import {cardContent} from './keepsake.js';import {money} from './economy.js';
export function composePostcard(canvas,s,scene,at=new Date()){
 const data=cardContent(s,at),c=canvas.getContext('2d');canvas.width=1600;canvas.height=1660;
 const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const text=(t,x,y,size,color='#35594c',align='left')=>{c.font=`${size}px "PingFang SC",system-ui,sans-serif`;c.fillStyle=color;c.textAlign=align;c.fillText(t,x,y);};
 fill(0,0,1600,1660,'#f1ece0');fill(30,30,1540,1600,'#faf6eb');c.strokeStyle='#c9cbae';c.lineWidth=2;c.strokeRect(45,45,1510,1570);
 text('巷 里 营 业 记',80,105,23,'#8b8d6f');text(data.name,80,165,52);text('给巷口添一点我的样子',80,205,24,'#839175');
 c.save();c.translate(1450,125);c.rotate(.13);c.strokeStyle='#b76f54';c.lineWidth=3;c.beginPath();c.arc(0,0,62,0,Math.PI*2);c.stroke();text('本地留念',0,0,20,'#ae654e','center');text(data.date,0,27,15,'#ae654e','center');c.restore();
 // Real purchased assets and selected layout, staged owner pose only; no invented earnings or unlocks.
 const photo=document.createElement('canvas');photo.getBoundingClientRect=()=>({width:1200,height:800});const v=renderer(photo,scene,{photo:true});const staged={...s,player:{...s.player,...(s.cat?.company?{}:{x:540,y:480}),facing:'down'},shopName:data.name};v.draw(staged,1,[],false);
 fill(65,235,1470,980,'#d4d8bf');const ratioX=photo.width/1200,ratioY=photo.height/800;c.drawImage(photo,215*ratioX,80*ratioY,810*ratioX,535*ratioY,80,250,1440,950);
 text(data.decor,85,1260,27);text(`今天接待 ${data.customers} 位模拟街坊`,1515,1260,25,'#6b8069','right');
 const figures=[['今日营业额',data.sales],['已售商品成本',data.cost],['今日销售毛利',data.profit]];
 figures.forEach(([label,value],i)=>{const x=80+i*505;fill(x,1290,465,120,i===2?'#e3ead4':'#eeeddf');text(label,x+25,1330,23,'#79866d');text(money(value)+'  模拟币',x+25,1380,33);});
 text('我的小店 · '+[data.decor,...data.assets].join(' / '),80,data.story?1455:1495,26);if(data.story)text('巷里小事 · '+data.story,80,1500,23,'#8d6f4b');
 text(data.disclosure,80,1560,23,'#8a7e65');text('本地生成 · 不含账号、坐标或来访记录 · 不会自动上传',80,1600,19,'#929781');
 return data;
}
export function setupPostcard({state,scene,onName}){
 const $=id=>document.getElementById(id);let png='',date='';
 function make(){onName($('postcard-name').value);$('postcard-name').value=state.shopName;const canvas=document.createElement('canvas'),data=composePostcard(canvas,state,scene);date=data.date;png=canvas.toDataURL('image/png');$('postcard-image').src=png;$('postcard-caption').textContent=`${data.name} · ${data.date} · 仅生成到本机预览，未上传、未发送。`;}
 $('postcard-open').onclick=()=>{$('postcard-name').value=state.shopName||'邻里小铺';make();if(!$('postcard-dialog').open)$('postcard-dialog').showModal();};
 $('postcard-refresh').onclick=make;$('postcard-close').onclick=()=>$('postcard-dialog').close();$('postcard-download').onclick=()=>{if(!png)return;const a=document.createElement('a');a.href=png;a.download='我的小店营业明信片-'+date+'.png';a.click();};
}
