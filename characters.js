// One visual language shared by the 3D street and painted courtyard, in model metres.
export const CHARACTER={
  shirt:'#3eb889',npcShirts:['#f08a63','#6ea7e8','#f2c65a'],skin:'#ffd2aa',hair:'#5a4636',pants:'#5d6f82',apron:'#fff0c8',scarf:'#ffb4c8',hat:'#ffd56a',hatCrown:'#f0b64a',shoes:'#4a3b32',height:2.22,headY:1.48,headRadius:.7,bodyY:.74,bodyWidth:1.02,bodyHeight:.58,stepFrequency:9};
export function characterShirt(index=0,player=false){
  return player?CHARACTER.shirt:CHARACTER.npcShirts[((index%3)+3)%3];
}
export function characterShade(color){
  return '#'+color.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*.75).toString(16).padStart(2,'0')).join('');
}
