import * as T from './vendor/three.module.min.js';
import {nearest,pointAt} from './network.js';
export const ROAD_SURFACE=.105;
// Fictional shop moved into the free west-side wedge; source roads and all 159 data houses stay fixed.
export function shopPlacement(net){const[x,z]=net.nodes[net.shop_node].world;return{x:x-12,z:z+2,yaw:Math.PI/2,w:11,d:9,h:6.4,palette:0,variant:0};}
export function shopExitHeading(net){const h=shopPlacement(net),gate=net.nodes[net.shop_node].world;return Math.atan2(gate[0]-h.x-Math.sin(h.yaw)*5.2,gate[1]-h.z-Math.cos(h.yaw)*5.2);}
export function pointerNDC(clientX,clientY,rect){if(!(rect.width>0&&rect.height>0))return null;const x=(clientX-rect.left)/rect.width,y=(clientY-rect.top)/rect.height;if(x<0||x>1||y<0||y>1)return null;return new T.Vector2(x*2-1,1-y*2);}
// The actor and buildings use ONE depth buffer. Never clear depth to make an actor visible.
export function renderDepthScene(renderer,scene,camera){camera.layers.set(0);renderer.autoClear=true;renderer.render(scene,camera);}
export function roadPick(raycaster,solids,net){const hit=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),-ROAD_SURFACE);if(!raycaster.ray.intersectPlane(plane,hit))return null;const distance=raycaster.ray.origin.distanceTo(hit),far=raycaster.far;raycaster.far=distance-.025;const blocked=raycaster.intersectObjects(solids,false).length>0;raycaster.far=far;if(blocked)return{kind:'building'};const road=nearest(net,hit.x,hit.z),p=pointAt(net,road),edge=net.edges.get(road.edge);if(Math.hypot(hit.x-p.x,hit.z-p.z)>edge.width/2+1.5)return{kind:'outside'};const gate=net.nodes[net.shop_node].world;return{x:hit.x,z:hit.z,kind:Math.hypot(hit.x-gate[0],hit.z-gate[1])<1.3?'entrance':'road'};}
