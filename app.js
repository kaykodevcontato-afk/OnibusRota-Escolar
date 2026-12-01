const routes={
 "ST-01":{bus:"BUS-01",name:"Centro → São Cristóvão → Pôr do Sol → ETE",stops:[
  ["Praça da Bandeira / Av. Cel. Antônio Japiassu","Centro","06:30",-8.419,-37.055],
  ["Corredor São Cristóvão (Prox. Escola Industrial)","São Cristóvão","06:40",-8.4106,-37.0652],
  ["Ponto Rua Antônio Castro Alves (São Cristóvão)","São Cristóvão","06:46",-8.408,-37.068],
  ["Acesso Pôr do Sol (BR-424)","Pôr do Sol","06:56",-8.4239,-37.0689],
  ["Portaria ETE Prof. Francisco Jonas Feitosa Costa","Pôr do Sol","07:08",-8.423,-37.057]
 ],vehicle:[-8.4148,-37.0598],next:1,eta:4},
 "ST-02":{bus:"BUS-02",name:"Boa Esperança → Centro → EREM Carlos Rios / ETE",stops:[
  ["Terminal Boa Esperança (Prox. EREM Mons. José Kehrle)","Boa Esperança","06:35",-8.442,-37.073],
  ["Acesso Pôr do Sol / Distrito Industrial","Pôr do Sol","06:48",-8.4239,-37.0689],
  ["Ponto EREM Carlos Rios (Centro)","Centro","06:58",-8.4223,-37.0559],
  ["Portaria ETE Prof. Francisco Jonas Feitosa Costa","Pôr do Sol","07:10",-8.423,-37.057]
 ],vehicle:[-8.431,-37.071],next:1,eta:5},
 "ST-03":{bus:"BUS-03",name:"Santa Luzia → São Miguel → Centro Escolar",stops:[
  ["Ponto Santa Luzia (Trav. Padre Roma)","Santa Luzia","06:40",-8.4148,-37.0598],
  ["Ponto São Miguel (E. M. Barão do Rio Branco)","São Miguel","06:50",-8.4168,-37.0532],
  ["Av. Dom Pedro II (Colégios Centrais)","Centro","07:02",-8.4198,-37.0544]
 ],vehicle:[-8.4168,-37.0532],next:2,eta:6}
};
let current="ST-01", map, stopMarkers=[], busMarker, lineLayer, gpsWatch=null;
const $=s=>document.querySelector(s);
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function initMap(){
 if(!window.L){$("#map").innerHTML='<div style="padding:30px">Mapa indisponível. Verifique sua conexão com a internet.</div>';return}
 map=L.map("map",{scrollWheelZoom:false}).setView([-8.4195,-37.061],13);
 L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);
 busMarker=L.marker([-8.4148,-37.0598],{icon:L.divIcon({className:"bus-marker",html:'<div style="background:#2563eb;border:3px solid white;border-radius:13px;padding:6px;font-size:20px;box-shadow:0 3px 12px #0004">🚌</div>',iconSize:[42,42],iconAnchor:[21,21]})}).addTo(map).bindPopup("Ônibus demonstrativo");
 renderRoute();
}
function renderRoute(){
 const r=routes[current];$("#busCode").textContent=r.bus;$("#nextStop").textContent=r.stops[r.next][0];$("#eta").textContent=r.eta+" min";
 $("#stopList").innerHTML=r.stops.map((s,i)=>`<li class="${i===r.next?'current':''}"><b>${s[0]}</b><small>${s[1]}</small><time>${s[2]}</time></li>`).join("");
 if(!map)return;
 stopMarkers.forEach(m=>map.removeLayer(m));stopMarkers=[];
 if(lineLayer)map.removeLayer(lineLayer);
 const latlngs=r.stops.map(s=>[s[3],s[4]]);
 lineLayer=L.polyline(latlngs,{color:"#2563eb",weight:5,opacity:.8,dashArray:"8 8"}).addTo(map);
 r.stops.forEach((s,i)=>{const m=L.circleMarker([s[3],s[4]],{radius:7,color:"#2563eb",weight:3,fillColor:"#fff",fillOpacity:1}).addTo(map).bindPopup(`<b>${s[0]}</b><br>${s[2]} · horário demonstrativo`);stopMarkers.push(m)});
 busMarker.setLatLng(r.vehicle);map.fitBounds(lineLayer.getBounds().pad(.22));
}
function renderCards(){
 $("#routeCards").innerHTML=Object.entries(routes).map(([code,r])=>`<article class="route-card"><div class="route-card-head"><span class="route-code">${code}</span><span class="shift">MANHÃ · DEMO</span></div><h3>${r.name}</h3><p>Veículo ${r.bus} · ${r.stops.length} paradas</p><ol>${r.stops.map(s=>`<li><span>${s[0]}</span><b>${s[2]}</b></li>`).join("")}</ol><button class="btn btn-primary" data-route="${code}">Acompanhar esta linha →</button></article>`).join("");
}
function setPage(page){
 document.querySelectorAll(".page-section").forEach(s=>s.classList.remove("active"));
 $("#page-"+page).classList.add("active");
 document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 $("#hero").style.display=page==="acompanhar"?"flex":"none";
 document.querySelector(".stats").style.display=page==="acompanhar"?"grid":"none";
 $(".main-nav").classList.remove("open");
 if(page==="acompanhar"&&map)setTimeout(()=>map.invalidateSize(),100);
 window.scrollTo({top:page==="acompanhar"?0:$("#page-"+page).offsetTop-90,behavior:"smooth"});
}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.goto)));
$("#routeSelect").addEventListener("change",e=>{current=e.target.value;renderRoute()});
$("#routeCards").addEventListener("click",e=>{const b=e.target.closest("[data-route]");if(!b)return;current=b.dataset.route;$("#routeSelect").value=current;renderRoute();setPage("acompanhar")});
$("#fitMap").addEventListener("click",()=>{if(lineLayer)map.fitBounds(lineLayer.getBounds().pad(.22))});
$("#menuToggle").addEventListener("click",()=>$(".main-nav").classList.toggle("open"));
$("#helpBtn").addEventListener("click",()=>$("#helpModal").classList.add("show"));
$("#closeHelp").addEventListener("click",()=>$("#helpModal").classList.remove("show"));
$("#understood").addEventListener("click",()=>$("#helpModal").classList.remove("show"));
$("#gpsStart").addEventListener("click",()=>{
 if(!navigator.geolocation){$("#gpsFeedback").textContent="Este navegador não oferece suporte à geolocalização.";return}
 if(!window.isSecureContext){$("#gpsFeedback").textContent="Para acessar o GPS, abra o site por HTTPS ou localhost.";return}
 $("#gpsFeedback").textContent="Solicitando permissão de localização…";
 gpsWatch=navigator.geolocation.watchPosition(pos=>{
  const {latitude,longitude,accuracy}=pos.coords;
  $("#gpsFeedback").textContent=`GPS ativo neste dispositivo · precisão aproximada ${Math.round(accuracy)} m. A posição não está sendo enviada ao servidor.`;
  if(busMarker){busMarker.setLatLng([latitude,longitude]);map.setView([latitude,longitude],15)}
  $("#gpsStart").disabled=true;$("#gpsStop").disabled=false;
 },err=>{$("#gpsFeedback").textContent="Não foi possível obter GPS: "+err.message}, {enableHighAccuracy:true,maximumAge:5000,timeout:12000});
});
$("#gpsStop").addEventListener("click",()=>{if(gpsWatch!==null)navigator.geolocation.clearWatch(gpsWatch);gpsWatch=null;$("#gpsFeedback").textContent="Compartilhamento local encerrado.";$("#gpsStart").disabled=false;$("#gpsStop").disabled=true;renderRoute()});
renderCards();initMap();
