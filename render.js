import {courtyardViewport} from './viewport.js';
import {catVisual} from './neighbor.js';import {drawCatProps,drawNeighbor} from './neighbor-render.js';
import {isShopBuilding,graphemes,decorName} from './appearance.js';
import {faceFeatures} from './orientation.js';
import {CHARACTER,characterShirt,characterShade} from './characters.js';
import {PRODUCTS} from './model.js';
import {shopLooks} from './regulars.js';
import {visitVisual} from './visit.js';
export function renderer(canvas,scene,{photo=false}={}){
 const c=canvas.getContext('2d');let w=0,h=0,scale=1,ox=0,oy=0,shopName='邻里小铺';
 function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);scale=Math.min(w/(w<600?960:1200),(h-90)/700);ox=(w-1200*scale)/2;oy=(h-800*scale)/2+36;}
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const ellipse=(x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
 function line(points,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
 function poly(points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
 function text(str,x,y,size=14,color='#435c4d'){c.font=`${size}px "PingFang SC",system-ui,sans-serif`;c.textAlign='center';c.fillStyle=color;c.fillText(str,x,y);}
 function label(str,x,y){if(photo)return;const size=Math.max(12,14/scale),width=str.length*size+16;rect(x-width/2,y-size-5,width,size+12,'#fff9e9ed');text(str,x,y,size);}
 function tree(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);ellipse(12,12,40,15,'#3d654522');rect(-5,-60,10,65,'#806f48');line([[0,-20],[-20,-60]],'#806f48',5);ellipse(-16,-77,30,30,'#80936b');ellipse(17,-80,34,35,'#748960');ellipse(0,-108,29,28,'#92a179');ellipse(-13,-113,14,13,'#a6b38a');c.restore();}
 function plant(x,y){ellipse(x,y+5,14,5,'#6b6c4028');poly([[x-11,y-12],[x+11,y-12],[x+8,y+5],[x-8,y+5]],'#b78361');ellipse(x,y-12,11,4,'#c99b75');line([[x,y-12],[x,y-37]],'#6f8654',3);ellipse(x-7,y-27,8,4,'#7d945b');ellipse(x+6,y-35,7,5,'#8ca668');}
 function house(b){const {x,y,w,h,hue}=b;poly([[x+15,y+h],[x+w+24,y+h+18],[x+w+35,y+h-5],[x+w,y+h-30]],'#4a5e4124');rect(x,y,w,h,hue);rect(x+12,y+20,w-24,h-20,'#e8ddc3');rect(x+25,y+h-65,43,65,'#806f57');rect(x+31,y+h-59,30,59,'#536155');for(let i=95;i<w-35;i+=64){rect(x+i,y+h-67,42,45,'#988767');rect(x+i+5,y+h-62,32,35,'#597064');line([[x+i+21,y+h-62],[x+i+21,y+h-27]],'#d2c7a6',3);line([[x+i+5,y+h-44],[x+i+37,y+h-44]],'#d2c7a6',3);}rect(x-6,y+h-4,w+12,10,'#b2a78a');poly([[x-16,y+16],[x+15,y-39],[x+w-10,y-39],[x+w+18,y+16]],'#536863');for(let i=0;i<5;i++)line([[x-12+i*5,y+12-i*10],[x+w+14-i*5,y+12-i*10]],'#6a7c72',3);for(let i=0;i<w;i+=24)line([[x+i,y+13],[x+i+20,y-37]],'#394f4a55',2);rect(x+w/2-73,y+29,146,30,'#607568');text(isShopBuilding(b)?shopName:b.sign,x+w/2,y+50,isShopBuilding(b)?Math.min(17,132/graphemes(shopName).length):17,'#f5e7c6');}
 function cup(x,y,small=false){const s=small?.65:1;c.save();c.translate(x,y);c.scale(s,s);ellipse(0,4,12,4,'#d5cfb3');ellipse(0,2,9,3,'#faf2d7');rect(-6,-9,12,11,'#e7e7cd');ellipse(0,-9,6,3,'#8e9f73');line([[6,-6],[10,-6],[10,0],[6,1]],'#f6edd6',2);c.restore();}
 function cake(x,y){ellipse(x,y+2,14,6,'#f1e5c9');ellipse(x,y-2,10,6,'#b98348');ellipse(x,y-5,10,5,'#e2b46f');line([[x-5,y-6],[x+4,y-4]],'#f9d897',2);}
 function bag(x,y){ellipse(x+2,y+7,17,5,'#7f75552b');poly([[x-13,y-23],[x+9,y-23],[x+14,y+6],[x-12,y+6]],'#d5b07b');poly([[x+9,y-23],[x+15,y-18],[x+19,y+3],[x+14,y+6]],'#af855c');rect(x-12,y-22,22,5,'#f0dfb8');line([[x-7,y-22],[x-7,y-32],[x+5,y-32],[x+5,y-22]],'#826f52',2.5);rect(x-8,y-12,17,12,'#547d66');text('外带',x+.5,y-3,8,'#fff1ca');}
 function person(x,y,color,time,walking,player=false,pickup=false,holding=null,pose={}){
  // Round, short-bodied neighbours; the same head/body proportions as the street.
  const {back,side}=faceFeatures(pose.facing||'down');
  const u=35,sit=pose.seated||0,stride=walking?Math.sin(time*CHARACTER.stepFrequency)*5:0;
  const bob=walking?-Math.abs(Math.sin(time*CHARACTER.stepFrequency))*2:Math.sin(time*2)*.6;
  const by=y+sit*16+bob,hy=by-CHARACTER.headY*u,hr=CHARACTER.headRadius*u;
  ellipse(x+2,y+5+sit*12,20,6,'#50644524');
  c.save();c.lineCap='round';
  if(sit>.1){
   // Bent thighs rest on the seat, shins and shoes hang in front, not standing legs.
   line([[x-7,y-6],[x-17,y+5],[x-17,y+23]],CHARACTER.pants,8);
   line([[x+6,y-6],[x+17,y+5],[x+17,y+23]],CHARACTER.pants,8);
   ellipse(x-14,y+23,9,4.5,CHARACTER.shoes);ellipse(x+20,y+23,9,4.5,CHARACTER.shoes);
   rect(x-23,y-4,46,7,'#b49a70');rect(x-19,y+3,5,22,'#8d7959');rect(x+15,y+3,5,22,'#8d7959');
  }else{
   if(side){line([[x-2,y-20],[x-side*stride,y-4]],characterShade(CHARACTER.pants),8);ellipse(x-side*stride+side*4,y-2,9,4,characterShade(CHARACTER.shoes));line([[x+2,y-20],[x+side*stride,y-4]],CHARACTER.pants,8);ellipse(x+side*stride+side*4,y-1,10,4.5,CHARACTER.shoes);}
   else{line([[x-7,y-20],[x-8+stride,y-4]],CHARACTER.pants,8);line([[x+7,y-20],[x+8-stride,y-4]],CHARACTER.pants,8);ellipse(x-7+stride,y-2,9,4.5,CHARACTER.shoes);ellipse(x+10-stride,y-2,9,4.5,CHARACTER.shoes);}
  }
  const half=CHARACTER.bodyWidth*u/2*(side?.72:1),top=by-(CHARACTER.bodyY+CHARACTER.bodyHeight/2)*u;
  ellipse(x,top+12,half+1,15,color);rect(x-half,top+10,half*2,13,color);ellipse(x,top+23,half,5,color);
  if(player&&!back){rect(x+(side?(side>0?half-5:-half):-9),top+7,side?6:18,21,CHARACTER.apron);line([[x-8,top+9],[x-6,top+1],[x+6,top+1],[x+8,top+9]],CHARACTER.apron,3);rect(x-5,top+17,10,6,'#c4cba6');}
  else if(!back){if(side){poly([[x+side*(half-5),top+2],[x+side*(half+2),top+6],[x+side*(half-1),top+16]],CHARACTER.scarf);}else{poly([[x-10,top+3],[x+9,top+3],[x+2,top+13]],CHARACTER.scarf);line([[x+1,top+8],[x+7,top+17]],CHARACTER.scarf,4);}}
  if(back)line([[x-half,top+17],[x,top+21],[x+half,top+17]],player?CHARACTER.apron:CHARACTER.scarf,3);
  const carryLeft=holding==='bag'&&side<0,lhx=x-(carryLeft?34:19),lhy=carryLeft?by-49:top+24+stride*.6;
  line([[x-half,top+7],[lhx,lhy]],color,8);ellipse(lhx,lhy+2,4.5,5,CHARACTER.skin);
  const hx=x+(holding==='bag'?(carryLeft?19:34):pickup?30:holding?29:19),handY=holding==='bag'&&!carryLeft?by-49:pickup?top+8:top+24-stride*.6;
  if(pose.eating){const sip=(Math.sin(time*2.8)+1)/2;line([[x+half,top+8],[x+25,top+18],[x+12,hy+13-sip*7]],color,7);ellipse(x+12,hy+12-sip*7,4,4,CHARACTER.skin);if(sip>.35){if(pose.product==='tea')cup(x+13,hy+10-sip*7,true);else cake(x+14,hy+12-sip*5);}}
  else{line([[x+half,top+7],[hx,handY]],color,8);ellipse(hx,handY+1,4.5,5,CHARACTER.skin);}
  const faceWidth=hr*(side?.78:1);
  ellipse(x-faceWidth,hy+2,4.5,6,CHARACTER.skin);ellipse(x+faceWidth,hy+2,4.5,6,CHARACTER.skin);
  ellipse(x,hy,faceWidth,hr*.92,back?CHARACTER.hair:CHARACTER.skin);
  if(back){ellipse(x,hy-hr*.28,hr,hr*.77,CHARACTER.hair);line([[x-11,hy+12],[x-6,hy+16],[x,hy+13],[x+6,hy+16],[x+11,hy+12]],'#625442',2);}
  else if(side){
   ellipse(x-side*6,hy-5,hr*.65,hr*.82,CHARACTER.hair);
   ellipse(x+side*(faceWidth-1),hy+3,4,3,CHARACTER.skin);
   ellipse(x+side*7,hy+1,2.8,3.5,CHARACTER.shoes);ellipse(x+side*7-.7,hy-.2,.9,1.1,'#fff8e4');
   ellipse(x+side*6,hy+8,3.7,2.4,'#db9786');line([[x+side*11,hy+10],[x+side*9,hy+12],[x+side*6,hy+11]],'#936450',1.7);
  }else{
   ellipse(x,hy-hr*.55,hr*.97,hr*.55,CHARACTER.hair);
   poly([[x-hr+1,hy-7],[x-hr+5,hy-1],[x-hr+7,hy-10],[x-5,hy-8],[x+1,hy-13],[x+6,hy-8],[x+hr-2,hy-10],[x+hr,hy-4],[x+hr-3,hy-15],[x-hr+3,hy-15]],CHARACTER.hair);
   for(const sign of [-1,1]){ellipse(x+sign*7,hy+1,2.8,3.5,CHARACTER.shoes);ellipse(x+sign*7-.7,hy-.2,.9,1.1,'#fff8e4');ellipse(x+sign*12,hy+7,3.9,2.4,'#db9786');}
   ellipse(x,hy+6,2,1.5,'#c99072');line([[x-4,hy+10],[x-2,hy+12],[x+2,hy+12],[x+4,hy+10]],'#936450',1.7);
  }
  if(player){const hatY=hy-hr*.72;ellipse(x+side*3,hatY,hr+8,side?3.5:5,CHARACTER.hat);if(side)poly([[x+side*(hr+10),hatY],[x+side*(hr+3),hatY-3],[x+side*(hr+3),hatY+2]],CHARACTER.hat);rect(x-12-side*2,hatY-10,24,10,CHARACTER.hatCrown);ellipse(x-side*2,hatY-10,12,4.5,CHARACTER.hatCrown);rect(x-12-side*2,hatY-4,24,3,'#b99760');}
  if(holding==='tea'||holding==='cake'){ellipse(x+29,top+29,20,5,'#d6c6a4');if(holding==='tea')cup(x+29,top+24,true);else cake(x+29,top+24);}
  if(holding==='bag'){c.save();c.translate(x+(side<0?-34:34)+(walking?Math.sin(time*7)*2:0),by-5);c.scale(1.45,1.45);bag(0,0);c.restore();}
  c.restore();
 }
 function table(x,y,w=130){rect(x+10,y+5,8,33,'#867253');rect(x+w-18,y+5,8,33,'#867253');rect(x,y-28,w,42,'#ad946b');rect(x,y-28,w,5,'#c3ab7e');for(let i=1;i<4;i++)line([[x,y-28+i*10],[x+w,y-28+i*10]],'#967d5755',1);}
 function draw(s,time,path=[],moving=false){if(w<600){const vp=courtyardViewport(w,h,s.player);scale=vp.scale;ox=vp.ox;oy=vp.oy;}shopName=s.shopName||'邻里小铺';
 c.save();c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);c.clearRect(0,0,w,h);rect(0,0,w,h,'#dfe4cd');const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#eef0df');g.addColorStop(1,'#d4dcbc');c.fillStyle=g;c.fillRect(0,0,w,h);c.translate(ox,oy);c.scale(scale,scale);
 // Entire world is a saved artistic scene, deliberately not a geographic map.
 poly([[45,320],[1125,300],[1180,730],[70,740]],'#b7c5a0');poly([[145,285],[1040,285],[1110,605],[1030,705],[180,705],[90,610]],'#e1d8bb');poly([[70,592],[1120,592],[1150,703],[65,703]],'#c7c8b4');line([[80,601],[1110,601]],'#ebe9d4',5);line([[80,695],[1125,695]],'#b1b6a0',3);
 for(let y=320;y<590;y+=36)for(let x=150+(y%72?14:0);x<1060;x+=58){line([[x,y],[x+45,y]],'#c5bfa235',1);line([[x,y],[x,y+25]],'#c5bfa230',1);}
 for(let i=0;i<18;i++){rect(80+i*62,655,24,2,'#e5e4cf');}
 scene.buildings.forEach(house);scene.trees.filter(t=>t.y<500).forEach(t=>tree(t.x,t.y,t.s));
 // Work counter, low awning keeps all interaction visible.
 rect(400,299,280,55,'#a48458');rect(410,310,260,34,'#b79869');for(let i=0;i<6;i++)rect(410+i*43,312,2,30,'#95774f');rect(392,280,296,25,'#e0cba0');rect(392,280,296,5,'#f5e2b5');rect(410,230,6,50,'#7c7250');rect(664,230,6,50,'#7c7250');poly([[390,235],[415,211],[666,211],[690,235]],'#688372');for(let i=0;i<10;i++)rect(390+i*30,235,30,8,i%2?'#e2dbc1':'#79917b');text('清 茶  /  米 饼',540,336,16,'#f6eccf');if(s.economy?.upgraded){rect(421,215,238,27,'#d7ad5e');rect(426,218,228,21,'#496d58');text(shopName,540,234,Math.min(19,210/graphemes(shopName).length),'#ffe5a6');for(const x of [408,672]){ellipse(x,258,10,14,'#dfad5f');rect(x-5,271,10,3,'#9b7143');}}
 ellipse(444,286,19,6,'#8d8566');rect(429,264,30,21,'#536c5c');ellipse(444,264,16,5,'#7d9072');ellipse(444,259,8,3,'#7d9072');line([[460,267],[470,270],[460,280]],'#536c5c',5);
 if(s.craft){for(let i=0;i<3;i++){const t=(time*.7+i*.3)%1;line([[440+i*7,254-t*30],[435+i*7,247-t*30],[442+i*7,239-t*30]],`rgba(255,250,229,${1-t})`,2);}text('制作中…',540,268,12,'#4c6754');}
 for(let i=0;i<Math.min(6,s.shelf.tea);i++)cup(500+i*22,289);for(let i=0;i<Math.min(5,s.shelf.cake);i++)cake(563+i*22,293);
 if(!s.shelf.tea&&!s.shelf.cake){rect(498,280,122,14,'#c5ac7d');text('等待上架',559,291,10,'#7b7057');}label('制作台 · 点此经营',540,372);if(s.takeaways){for(let i=0;i<Math.min(4,s.takeaways);i++){rect(637+i*2,285-i*2,18,9,'#f0dcb9');line([[640+i*2,288-i*2],[650+i*2,288-i*2]],'#a78a59',1);}text('外带单',648,309,9,'#7a775b');}
 table(195,458,110);for(let i=0;i<3;i++){ellipse(214+i*30,439,12,10,'#a48a56');ellipse(214+i*30,435,11,5,i===0?'#829360':'#e7d6b0');}label('原料采购 · 扣模拟币',250,496);
 table(760,391);table(920,496,90);rect(780,437,80,13,'#aa926a');rect(790,450,6,12,'#8d7959');rect(846,450,6,12,'#8d7959');rect(798,426,34,6,'#8b7756');for(const xx of [800,811,822,830])rect(xx,426,3,17,'#9d8965');rect(798,442,34,7,'#baa37a');rect(800,449,4,14,'#7e7255');rect(827,449,4,14,'#7e7255');const diner=visitVisual(s.order);if(diner?.mealOnTable){ellipse(815,401,18,7,'#f6ebcf');if((Math.sin(time*2.8)+1)/2<=.35){if(s.order.product==='tea')cup(815,399);else cake(815,399);}}
 for(let i=0;i<Math.min(s.cups,9);i++)cup(777+(i%5)*22,380+Math.floor(i/5)*18,true);for(let i=0;i<Math.min(s.plates,6);i++){ellipse(850+(i%2)*22,378+Math.floor(i/2)*14,10,4,'#efe8cd');ellipse(850+(i%2)*22,378+Math.floor(i/2)*14,4,2,'#c59e66');}if(s.cups>9)text(`共 ${s.cups} 杯`,825,414,10);if(s.plates>6)text(`共 ${s.plates} 碟`,865,414,10);
 if(s.decor==='plants'){plant(735,430);plant(895,395);plant(350,355);}if(s.decor==='reading'){rect(840,372,30,8,'#b27b52');rect(836,366,32,6,'#719081');rect(840,360,26,6,'#c4ad7c');label(decorName('reading'),825,337);}if(s.decor==='lanterns'){line([[320,200],[540,220],[760,200]],'#7a7151',2);for(let i=0;i<7;i++){const x=330+i*68,y=204+Math.sin(i/6*Math.PI)*16;line([[x,y],[x,y+20]],'#7c7255',1);ellipse(x,y+28,11,14,'#cd9360');rect(x-6,y+40,12,3,'#aa7650');}}const looks=shopLooks(s.economy);if(looks.plant){const px=200,py=560;ellipse(px,py+6,18,7,'#50644524');rect(px-14,py-18,28,22,'#d95b43');rect(px-16,py-22,32,6,'#ffd56a');rect(px-6,py-16,12,16,'#fffaf0');line([[px,py-22],[px,py-52]],'#2f8f6a',4);ellipse(px,py-62,22,20,'#1f7a58');ellipse(px-12,py-66,12,10,'#3ca97a');ellipse(px+11,py-70,11,9,'#7edc9a');ellipse(px+8,py-74,5,5,'#ff5a3c');ellipse(px-8,py-76,4,4,'#ffd56a');label('新绿植',px,py-88);}if(looks.lantern){line([[560,188],[560,232]],'#7c7255',2);ellipse(560,246,13,16,'#ff7a45');ellipse(560,246,6,7,'#ffd978');}if(looks.stool){rect(748,478,36,7,'#c48a4e');rect(750,485,6,16,'#8d6238');rect(776,485,6,16,'#8d6238');rect(748,470,36,8,'#b07a48');}if(looks.warmth){ellipse(600,210,90,18,'#ffd29a33');}if(looks.planter){for(const xx of [250,310,370]){rect(xx-16,552,32,16,'#c45c38');rect(xx-18,548,36,6,'#8d4a32');ellipse(xx,540,12,10,'#2f8f6a');ellipse(xx-6,534,5,5,'#ff7a45');ellipse(xx+6,532,4,4,'#ffd56a');}label('花箱',310,518);}if(looks.signlet){rect(470,198,8,36,'#8d6238');rect(448,230,52,28,'#f3e0b8');rect(450,232,48,24,'#c45c38');label('小牌',474,224);}if(looks.glow){ellipse(600,206,140,28,'#ffb07044');ellipse(430,280,36,22,'#ffe08a33');}if(looks.curtain){rect(500,210,140,70,'#c45c38cc');rect(500,210,140,8,'#8d4a32');label('门帘',570,200);}if(looks.string){for(const xx of [430,490,550,610,670]){line([[xx,188],[xx,210]],'#8d6238',1);ellipse(xx,218,7,9,'#ffd56a');}label('灯串',550,176);}if(looks.stoop){rect(470,500,180,14,'#c4b49a');rect(490,514,140,14,'#b9a88c');ellipse(620,248,16,22,'#ffe08a88');label('石阶',560,492);}if(looks.tableset){ellipse(250,620,36,16,'#c48a4e');rect(232,628,16,18,'#8d6238');rect(252,628,16,18,'#8d6238');rect(300,560,10,50,'#8d6238');rect(288,548,40,28,'#f3e0b8');label('桌椅',250,600);label('菜牌',308,536);}if(looks.lanelife){ellipse(820,560,28,22,'#2f8f6a');rect(814,572,12,36,'#6a4a32');rect(760,600,70,14,'#c4b49a');ellipse(900,250,22,16,'#ffd08988');ellipse(940,270,18,14,'#ffd08966');label('小树',820,540);label('石凳',795,590);}
 if(s.economy.flowerStand){rect(683,350,7,75,'#8d7752');rect(749,350,7,75,'#8d7752');for(const yy of [365,408]){rect(679,yy,81,7,'#b49a70');for(const xx of [693,719,745]){plant(xx,yy-6);ellipse(xx+4,yy-36,5,5,xx===719?'#d3a399':'#e3c879');}}}
 if(path.length){const p=path[path.length-1];ellipse(p.x,p.y,10+Math.sin(time*4)*2,5,'#6a8d6b44');}
 if(s.market?.sold>=3){line([[890,290],[980,290]],'#9a805e',3);rect(896,291,78,62,'#e9d7a8');line([[896,353],[935,365],[974,353]],'#d1bb83',3);text(s.shopName||'邻里小铺',935,312,Math.min(11,72/graphemes(s.shopName||'邻里小铺').length),'#46664e');text('街口开张',935,331,10,'#89704c');if(s.market.tea)cup(s.market.cake?920:935,346,true);if(s.market.cake)cake(s.market.tea?952:935,344);}drawCatProps(c,s.cat);const cat=catVisual(s.cat);
 const npc=visitVisual(s.order);const actors=[{y:s.player.y,draw:()=>{person(s.player.x,s.player.y,characterShirt(0,true),time,moving,true,false,null,{facing:s.player.facing||'up'});if(!npc||Math.hypot(npc.x-s.player.x,npc.y-s.player.y)>150)label('你 · 小铺主人',s.player.x,s.player.y-102);}}];if(npc)actors.push({y:npc.y,draw:()=>{person(npc.x,npc.y,characterShirt(s.order.shirt??s.order.no-1),time,npc.walking,false,npc.pickup,npc.carry,{...npc,product:s.order.product});label(`${s.order.guestName||'街坊'} · ${s.order.repeat?'熟客 · ':''}${s.order.service==='dine'?'堂食':'带走'}`,npc.x,npc.y-104);}});if(cat)actors.push({y:cat.y,draw:()=>drawNeighbor(c,s.cat,time)});actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());scene.trees.filter(t=>t.y>=500).forEach(t=>tree(t.x,t.y,t.s));scene.flowers.forEach((f,i)=>{rect(f.x,f.y-8,2,8,'#8c9c6a');ellipse(f.x,f.y-10,3,3,i%2?'#cbb082':'#eee5c5');});
 text('巷口试营业 · 独立艺术化庭院 / 非实测街区',610,765,12,'#7d8b6a');c.restore();
 }
 resize();return{draw,resize,point:(x,y)=>({x:(x-ox)/scale,y:(y-oy)/scale})};
}
