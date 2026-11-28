import * as T from './vendor/three.module.min.js';
// G6 never clips, hides or rescales building geometry. Only labels use screen bounds.
export function labelBounds(sprite,camera){const p=sprite.position.clone().project(camera),distance=Math.max(.1,-sprite.position.clone().applyMatrix4(camera.matrixWorldInverse).z),height=sprite.scale.y/(2*Math.tan(camera.fov*Math.PI/360)*distance),width=height*(sprite.scale.x/sprite.scale.y)/camera.aspect;return{x:p.x-width,y:p.y-height,w:width*2,h:height*2,z:p.z};}
export function overlaps(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}

export function playerBounds(camera,p,viewport){const points=[];for(const x of [-.95,.95])for(const y of [.05,3.4])for(const z of [-.6,.6])points.push(new T.Vector3(p.x+x,y,p.z+z).project(camera));const padX=12/Math.max(1,viewport.width),padY=12/Math.max(1,viewport.height),xs=points.map(v=>v.x),ys=points.map(v=>v.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);return{x:minX-padX,y:minY-padY,w:maxX-minX+2*padX,h:maxY-minY+2*padY};}
