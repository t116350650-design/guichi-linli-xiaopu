// Read-only geography view. Files are pre-generated at build time; no map API calls.
export function roadSummaries(chunks){
 const roads=new Map();
 for(const chunk of chunks)for(const f of chunk.features){
  const p=f.properties;
  if(!roads.has(p.osm_id))roads.set(p.osm_id,{...p,coordinates:[],metric:[],length:0});
  const row=roads.get(p.osm_id);row.coordinates.push(...f.geometry.coordinates);row.metric.push(...p.local_m);row.length+=p.length_m_in_clip;
 }
 return [...roads.values()].sort((a,b)=>(a.tags.name||'未命名道路').localeCompare(b.tags.name||'未命名道路','zh-CN')||a.osm_id-b.osm_id);
}
export function roadDescription(road){
 const point=road.coordinates[0][0],metres=road.metric[0][0];
 return `${road.tags.name||'未命名道路'}\nOSM way/${road.osm_id} · 版本 ${road.version}\n道路类型：${road.tags.highway}\n框内线长约 ${road.length.toFixed(1)} m\n编辑时间（上海）：${road.edited_at_shanghai.replace('T',' ').replace('+08:00',' UTC+08:00')}\n这是对象编辑时间，不是采集日期。\n采集时间：未知；现场核验：未知。\n\n所选道路首个分块顶点（可为裁剪交点）：\n经度 ${point[0].toFixed(7)}° E\n纬度 ${point[1].toFixed(7)}° N\n局部米制 x=${metres[0].toFixed(2)} m\ny=${metres[1].toFixed(2)} m（东 / 北）`;
}
export function setupGeography(){
 const $=id=>document.getElementById(id);let cached=null;
 async function load(){
  const get=async url=>{const r=await fetch(url);if(!r.ok)throw Error(`${url}: ${r.status}`);return r.json();};
  const manifest=await get('data/geography/manifest.json');
  const chunks=await Promise.all(manifest.chunks.map(c=>get('data/geography/'+c.url)));
  const roads=roadSummaries(chunks);
  const select=$('geo-road');select.replaceChildren();
  for(const road of roads){const option=document.createElement('option');option.value=String(road.osm_id);option.textContent=`${road.tags.name||'未命名道路'} · ${road.osm_id}`;select.append(option);}
  const describe=()=>{$('geo-details').textContent=roadDescription(roads.find(r=>String(r.osm_id)===select.value));};
  select.value=String(roads.find(r=>r.tags.name==='牌坊街')?.osm_id||roads[0].osm_id);select.onchange=describe;describe();
  $('geo-summary').textContent=`获取于 ${manifest.acquired_date}（上海） · ${manifest.geographic_features} 条 OSM 道路 way · ${manifest.projection.extent_m[2].toFixed(1)} × ${manifest.projection.extent_m[3].toFixed(1)} m · 非全区、非实时`;
  $('geo-image').src='data/geography/roads.svg';
  $('geo-load').hidden=true;$('geo-content').hidden=false;
 }
 async function open(){
  if($('info').open)$('info').close();
  if(!$('geography').open)$('geography').showModal();
  if(!cached)cached=load().catch(e=>{cached=null;$('geo-load').hidden=false;$('geo-load').textContent='地理文件加载失败：'+e.message+'。可关闭后重试；经营进度不受影响。';});
  await cached;
 }
 $('geo-image').onerror=()=>{$('geo-load').hidden=false;$('geo-load').textContent='道路图加载失败，请检查包内 data/geography/roads.svg。';};
 $('geo-open').onclick=$('info-map').onclick=open;
 $('geo-close').onclick=$('geo-return').onclick=()=>{$('geography').close();$('scene').focus({preventScroll:true});};
 return open;
}
