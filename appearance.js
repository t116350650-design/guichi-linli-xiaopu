export const DECORS=Object.freeze({plants:{name:'花草小院',description:'陶盆与一抹新绿'},reading:{name:'巷口阅读角',description:'桌面添一摞书，坐着歇一歇'},lanterns:{name:'暖灯茶座',description:'檐下一串暖色小灯'}});
export const decorName=key=>DECORS[key]?.name||DECORS.plants.name;
export const isShopBuilding=b=>String(b.sign||'').replace(/\s+/g,'')==='邻里小铺';
export function graphemes(value){const s=String(value);return typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(s)].map(x=>x.segment):[...s];}
export function cleanShopName(value){const wellFormed=[...String(value??'')].filter(x=>x.length!==1||x.charCodeAt(0)<0xd800||x.charCodeAt(0)>0xdfff).join('');const s=wellFormed.normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069<>]/g,'').replace(/\s+/g,' ').trim();return graphemes(s).filter(g=>g.length<=32).slice(0,16).join('')||'邻里小铺';}
