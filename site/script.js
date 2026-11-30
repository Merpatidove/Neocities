/* ================= DATA ================= */
const alternatives = [
  { code:'A1', name:'Pasar Segamas',           harga:14000, kualitas:4, layanan:3, jarak:3.9,  V:0.8151923077, status:'Alternatif Cadangan 1', color:'#0284c7', lat:-7.385, lng:109.362, insight:'Pasar tradisional yang dekat dan harga stabil. Cocok sebagai cadangan ketika supplier utama tidak tersedia.' },
  { code:'A2', name:'Pasar Bobotsari',         harga:14300, kualitas:5, layanan:3, jarak:16,   V:0.7966695804, status:'Tidak Direkomendasikan', color:'#64748b', lat:-7.280, lng:109.400, insight:'Kualitas beras terbaik (skor 5), namun jarak 16 km menambah biaya logistik signifikan.' },
  { code:'A3', name:'Selipan UD Berkah Mandiri',harga:13500,kualitas:3, layanan:2, jarak:2.8,  V:0.77,          status:'Tidak Direkomendasikan', color:'#64748b', lat:-7.380, lng:109.370, insight:'Harga paling murah, namun kualitas & layanan kurang konsisten — berisiko bagi standar rasa UMKM F&B.' },
  { code:'A4', name:'Selipan H. Harjito',      harga:13700, kualitas:4, layanan:5, jarak:4.7,  V:0.8642522131, status:'Rekomendasi Utama',      color:'#16a34a', lat:-7.360, lng:109.370, insight:'Layanan terbaik (skor 5) — antar-jemput, komunikasi responsif, stok selalu tersedia. Pilihan utama pelaku UMKM F&B.' },
  { code:'A5', name:'Pasar Kutasari',          harga:14100, kualitas:4, layanan:4, jarak:12,   V:0.770106383, status:'Tidak Direkomendasikan', color:'#64748b', lat:-7.320, lng:109.350, insight:'Kualitas & layanan baik, tapi jarak 12 km kurang efisien untuk frekuensi pembelian harian.' },
];
const criteria = [
  { id:'C1', name:'Harga',      weight:0.35, type:'Cost',    icon:'💰', insight:'Pelaku UMKM sangat sensitif terhadap fluktuasi harga — selisih Rp100/kg berdampak signifikan pada margin harian.' },
  { id:'C2', name:'Kualitas',   weight:0.35, type:'Benefit', icon:'⭐', insight:'Standar absolut: beras tidak berkutu, pulen, aroma segar. Kualitas buruk = pelanggan kabur. Tidak bisa ditawar.' },
  { id:'C3', name:'Layanan',    weight:0.15, type:'Benefit', icon:'🤝', insight:'Efisiensi delivery selipan: antar-jemput, sistem tempo, respon WA cepat. Pelaku UMKM menghargai "supplier yang bisa diandalkan".' },
  { id:'C4', name:'Jarak',      weight:0.15, type:'Cost',    icon:'📍', insight:'Toleransi jarak ideal < 5 km. Lebih dari itu menambah ongkos & waktu yang memberatkan UMKM skala kecil.' },
];
const center = { lat:-7.388, lng:109.364, name:'Pusat Operasional UMKM F&B' };

// Normalized matrix (R) — computed from formulas
const matrixR = alternatives.map(a => {
  const r1 = 13500/a.harga;   // cost
  const r2 = a.kualitas/5;    // benefit
  const r3 = a.layanan/5;     // benefit
  const r4 = 2.8/a.jarak;     // cost
  return { code:a.code, name:a.name, r:[r1,r2,r3,r4] };
});

/* ================= HELPERS ================= */
const rupiah = v => 'Rp' + v.toLocaleString('id-ID');
const fmtNum = (v,d=4) => v.toFixed(d).replace('.',',');
const stars = n => '⭐'.repeat(n);

/* ================= SIDEBAR LIST ================= */
const listEl = document.getElementById('supplierList');
alternatives.forEach((a,idx)=>{
  const isTop = a.code==='A4';
  const card = document.createElement('div');
  card.className = 'bg-white rounded-2xl p-4 border border-slate-200 shadow-soft hover:shadow-elev transition cursor-pointer flex items-center gap-3';
  card.dataset.code = a.code;
  card.innerHTML = `
    <div class="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-white text-sm shrink-0" style="background:${a.color}">${a.code}</div>
    <div class="flex-1 min-w-0">
      <div class="font-semibold text-sm text-slate-900 truncate">${a.name}</div>
      <div class="text-xs text-slate-500">${a.jarak} km • ${rupiah(a.harga)}</div>
    </div>
    <div class="text-right shrink-0">
      <div class="font-display text-sm ${isTop?'text-teal-700':'text-slate-700'}">${fmtNum(a.V,3)}</div>
      ${isTop?'<div class="text-[10px] font-bold text-amber-600 uppercase">Utama</div>':''}
    </div>`;
  card.addEventListener('click', ()=> openDetail(a.code));
  listEl.appendChild(card);
});

/* ================= MAP ================= */
const map = L.map('map',{ zoomControl:true, scrollWheelZoom:true }).setView([center.lat, center.lng], 12);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution:'© OpenStreetMap', maxZoom:18
}).addTo(map);

// Center marker with pulse
const centerIcon = L.divIcon({
  className:'', html:`
    <div style="position:relative; width:28px; height:28px;">
      <div class="pulse-dot" style="position:absolute; inset:0; width:28px; height:28px; border-radius:999px; background:#0F766E; border:3px solid #fff; box-shadow:0 4px 12px rgba(15,118,110,.5);"></div>
    </div>`,
  iconSize:[28,28], iconAnchor:[14,14]
});
L.marker([center.lat,center.lng],{ icon:centerIcon })
 .addTo(map)
 .bindTooltip(center.name,{ permanent:false, className:'custom-tip' });

// Supplier markers
const markers = {};
const polylines = {};
alternatives.forEach(a=>{
  const icon = L.divIcon({
    className:'',
    html:`<div class="supplier-marker" data-code="${a.code}" style="background:${a.color}; position:relative;">${a.code}<div class="label">${a.name.split(' ').slice(-1)[0]}</div></div>`,
    iconSize:[40,40], iconAnchor:[20,20]
  });
  const m = L.marker([a.lat,a.lng],{ icon }).addTo(map);
  m.bindTooltip(`<b>${a.name}</b><br/>Nilai V: ${fmtNum(a.V,4)}`,{ className:'custom-tip', direction:'top' });
  m.on('click', ()=> openDetail(a.code));
  markers[a.code] = m;
});

/* ================= DETAIL PANEL ================= */
function openDetail(code){
  const a = alternatives.find(x=>x.code===code);
  const panel = document.getElementById('detailPanel');
  const isTop = a.code==='A4';
  document.getElementById('detailContent').innerHTML = `
    <div class="p-6">
      <div class="flex items-start justify-between mb-4">
        <div>
          <div class="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">${a.code}</div>
          <div class="font-display text-lg text-slate-900">${a.name}</div>
        </div>
        <button onclick="closeDetail()" class="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500">✕</button>
      </div>
      <span class="inline-block px-3 py-1 rounded-full text-xs font-bold mb-4 ${isTop?'bg-teal-100 text-teal-700':'bg-slate-100 text-slate-600'}">${a.status}</span>
      <div class="grid grid-cols-2 gap-2 mb-5">
        <div class="bg-slate-50 rounded-xl p-3">
          <div class="text-xs text-slate-500">Harga</div>
          <div class="font-display text-slate-900">${rupiah(a.harga)}</div>
        </div>
        <div class="bg-slate-50 rounded-xl p-3">
          <div class="text-xs text-slate-500">Kualitas</div>
          <div class="font-display text-slate-900">${a.kualitas}/5 <span class="star">${'★'.repeat(a.kualitas)}</span></div>
        </div>
        <div class="bg-slate-50 rounded-xl p-3">
          <div class="text-xs text-slate-500">Layanan</div>
          <div class="font-display text-slate-900">${a.layanan}/5 🤝</div>
        </div>
        <div class="bg-slate-50 rounded-xl p-3">
          <div class="text-xs text-slate-500">Jarak</div>
          <div class="font-display text-slate-900">${a.jarak} km</div>
        </div>
      </div>
      <div class="mb-5">
        <div class="flex justify-between items-end mb-2">
          <span class="text-xs font-bold text-teal-700 uppercase">Nilai Preferensi V</span>
          <span class="font-display text-lg text-teal-700">${fmtNum(a.V,4)}</span>
        </div>
        <div class="h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-teal-700 to-teal-400 rounded-full detailVBar" style="width:0%"></div>
        </div>
      </div>
      <div class="bg-amber-50 border border-amber-100 rounded-xl p-3 mb-5 text-xs text-slate-700 leading-relaxed">
        <span class="font-semibold text-slate-900">📝 Insight lapangan:</span> ${a.insight}
      </div>
      <button class="w-full btn-primary justify-center !py-3" onclick="pickAsRec('${a.code}')">
        ✨ Jadikan Rekomendasi Saya
      </button>
    </div>`;
  panel.classList.add('open');
  map.flyTo([a.lat, a.lng], 13, { duration:1.2 });
  setTimeout(()=>{
    anime({ targets:'.detailVBar', width: (a.V*100)+'%', duration:1200, easing:'easeOutQuart' });
  }, 200);
}
function closeDetail(){ document.getElementById('detailPanel').classList.remove('open'); }
window.closeDetail = closeDetail;
window.pickAsRec = (code)=>{
  const a = alternatives.find(x=>x.code===code);
  alert(`Anda memilih ${a.name} sebagai rekomendasi pribadi. Sistem mencatat preferensi ini.`);
  closeDetail();
};

/* ================= ROUTE ANIMATION ================= */
let animating = false;
document.getElementById('btnRouteAnim').addEventListener('click', animateRoutes);
document.getElementById('btnResetMap').addEventListener('click', resetMap);

function resetMap(){
  Object.values(polylines).forEach(pl=>{ try{ map.removeLayer(pl);}catch(e){} });
  Object.keys(polylines).forEach(k=> delete polylines[k]);
  document.querySelectorAll('.supplier-marker').forEach(m=> m.classList.remove('active'));
  document.getElementById('routeToast').classList.remove('show');
  map.flyTo([center.lat, center.lng], 12, { duration:.8 });
}

function animateRoutes(){
  if(animating) return;
  animating = true;
  resetMap();
  const all = [[center.lat,center.lng], ...alternatives.map(a=>[a.lat,a.lng])];
  map.flyToBounds(all, { padding:[60,60], duration:1.1 });

  const ordered = [...alternatives].sort((a,b)=>a.jarak-b.jarak);
  ordered.forEach((a, i)=>{
    setTimeout(()=> drawRouteTo(a, i===ordered.length-1), 700 + i*1400);
  });
}

function drawRouteTo(a, isLast){
  const toast = document.getElementById('routeToast');
  const toastText = document.getElementById('routeToastText');
  toastText.textContent = `Menghubungkan ke ${a.name} • ${a.jarak} km`;
  toast.classList.add('show');

  const pts = [[center.lat,center.lng],[a.lat,a.lng]];
  const pl = L.polyline(pts, {
    color: a.code==='A4' ? '#F59E0B' : '#0F766E',
    weight: a.code==='A4' ? 4 : 3,
    opacity:.85,
    dashArray:'8 6'
  }).addTo(map);
  polylines[a.code] = pl;

  const pathEl = pl.getElement();
  if(pathEl){
    const len = pathEl.getTotalLength ? pathEl.getTotalLength() : 400;
    pathEl.style.strokeDasharray = len;
    pathEl.style.strokeDashoffset = len;
    pathEl.style.transition = 'none';
    anime({
      targets: pathEl,
      strokeDashoffset:[len,0],
      duration:1100,
      easing:'easeInOutQuart',
      complete:()=>{
        pathEl.style.strokeDasharray = '8 6';
        pathEl.style.strokeDashoffset = 0;
        const markerEl = document.querySelector(`.supplier-marker[data-code="${a.code}"]`);
        if(markerEl){
          markerEl.classList.add('active');
          anime({
            targets:markerEl,
            scale:[1,1.35,1.2],
            duration:700,
            easing:'easeOutElastic(1,.6)'
          });
        }
        if(isLast){
          setTimeout(()=>{
            toastText.textContent = `✓ Semua rute tergambar — A4 Selipan H. Harjito paling direkomendasikan`;
            animating = false;
            setTimeout(()=> toast.classList.remove('show'), 3500);
          }, 400);
        }
      }
    });
  }
}

/* ================= CRITERIA CARDS ================= */
const ccEl = document.getElementById('criteriaCards');
criteria.forEach(c=>{
  const card = document.createElement('div');
  card.className = 'bg-white rounded-2xl p-6 border border-slate-200 shadow-soft hover:shadow-elev transition';
  card.innerHTML = `
    <div class="text-3xl mb-3">${c.icon}</div>
    <div class="flex items-center justify-between mb-2">
      <h4 class="font-display text-lg text-slate-900">${c.name}</h4>
      <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${c.type==='Cost'?'bg-rose-100 text-rose-700':'bg-emerald-100 text-emerald-700'}">${c.type}</span>
    </div>
    <div class="text-xs text-slate-500 mb-3">${c.id} • Bobot <span class="font-bold text-slate-900">${fmtNum(c.weight,2)}</span></div>
    <div class="h-2 bg-slate-100 rounded-full overflow-hidden mb-4">
      <div class="h-full bg-gradient-to-r from-teal-700 to-amber-500 rounded-full" style="width:${c.weight*100}%"></div>
    </div>
    <p class="text-xs text-slate-600 leading-relaxed">${c.insight}</p>`;
  ccEl.appendChild(card);
});

/* ================= TABLE (initial) ================= */
const tableBody = document.getElementById('compareTable');
const statusBadge = a => {
  if(a.code==='A4') return '<span class="px-2 py-0.5 rounded-full bg-teal-100 text-teal-700 text-[11px] font-bold">Utama</span>';
  if(a.code==='A1') return '<span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 text-[11px] font-bold">Cadangan</span>';
  return '<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-bold">—</span>';
};
function renderTable(data){
  tableBody.innerHTML = '';
  data.forEach(a=>{
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50 transition';
    tr.innerHTML = `
      <td class="px-4 py-3 font-bold text-slate-700">${a.code}</td>
      <td class="px-4 py-3 text-slate-900">${a.name}</td>
      <td class="px-4 py-3 text-right font-semibold">${rupiah(a.harga)}</td>
      <td class="px-4 py-3 text-center star">${'★'.repeat(a.kualitas)}</td>
      <td class="px-4 py-3 text-center">${a.layanan}/5</td>
      <td class="px-4 py-3 text-right">${a.jarak} km</td>
      <td class="px-4 py-3 text-right font-display ${a.code==='A4'?'text-teal-700':'text-slate-700'}">${fmtNum(a.V,4)}</td>
      <td class="px-4 py-3">${statusBadge(a)}</td>`;
    tableBody.appendChild(tr);
  });
}
renderTable(alternatives);

/* ================= CHART ================= */
let chartInst = null;
function renderChart(metric){
  const labels = alternatives.map(a=>a.name);
  let data, color, label;
  if(metric==='harga'){ data = alternatives.map(a=>a.harga); color='#F59E0B'; label='Harga (Rp)'; }
  else if(metric==='kualitas'){ data = alternatives.map(a=>a.kualitas); color='#0F766E'; label='Kualitas (1-5)'; }
  else if(metric==='layanan'){ data = alternatives.map(a=>a.layanan); color='#0d9488'; label='Layanan (1-5)'; }
  else if(metric==='jarak'){ data = alternatives.map(a=>a.jarak); color='#64748b'; label='Jarak (km)'; }
  else { data = alternatives.map(a=>a.V); color='#0F766E'; label='Nilai Preferensi V'; }

  const bgColors = alternatives.map(a=> a.code==='A4' ? '#0F766E' : '#cbd5e1');
  if(chartInst) chartInst.destroy();
  chartInst = new Chart(document.getElementById('chartMetric'),{
    type:'bar',
    data:{ labels, datasets:[{ label, data, backgroundColor:bgColors, borderRadius:10, borderSkipped:false }] },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ display:false }, tooltip:{ backgroundColor:'#0f172a', padding:10, titleFont:{size:12}, bodyFont:{size:12} }},
      scales:{
        y:{ beginAtZero:true, grid:{ color:'#f1f5f9' }, ticks:{ color:'#64748b' }},
        x:{ grid:{ display:false }, ticks:{ color:'#64748b', font:{ size:11 } }}
      },
      animation:{ duration:1200, easing:'easeOutQuart' }
    }
  });
}

/* ================= COMPARE CARDS ================= */
function renderCompareCards(data){
  const wrap = document.getElementById('compareCards');
  wrap.innerHTML = '';
  data.forEach((a,i)=>{
    const card = document.createElement('div');
    card.className = 'sort-item bg-white rounded-2xl p-5 border border-slate-200 flex flex-wrap items-center gap-4';
    if(i===0) card.classList.add('ring-2','ring-teal-700','ring-offset-2');
    card.innerHTML = `
      <div class="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-white text-sm shrink-0" style="background:${a.color}">${a.code}</div>
      <div class="flex-1 min-w-[200px]">
        <div class="font-semibold text-slate-900">${a.name}</div>
        <div class="text-xs text-slate-500">${rupiah(a.harga)} • ${a.kualitas}/5 ⭐ • Layanan ${a.layanan} • ${a.jarak} km</div>
      </div>
      <div class="flex-1 min-w-[160px]">
        <div class="flex justify-between text-xs mb-1">
          <span class="text-slate-500">Nilai V</span>
          <span class="font-display ${a.code==='A4'?'text-teal-700':'text-slate-700'}">${fmtNum(a.V,4)}</span>
        </div>
        <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div class="rank-bar" style="width:${a.V*100}%"></div>
        </div>
      </div>
      ${i===0?'<span class="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold uppercase">🏆 Teratas</span>':''}`;
    wrap.appendChild(card);
  });
}

/* ================= VIEW SWITCHER ================= */
const viewTable = document.getElementById('viewTable');
const viewChart = document.getElementById('viewChart');
const viewCompare = document.getElementById('viewCompare');
const sortControls = document.getElementById('sortControls');
document.querySelectorAll('.seg-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.seg-btn').forEach(b=> b.classList.remove('active'));
    btn.classList.add('active');
    const v = btn.dataset.view;
    viewTable.classList.toggle('hidden', v!=='table');
    viewChart.classList.toggle('hidden', v!=='chart');
    viewCompare.classList.toggle('hidden', v!=='compare');
    sortControls.classList.toggle('hidden', v!=='compare');
    if(v==='chart'){ renderChart('harga'); }
    if(v==='compare'){
      renderCompareCards(alternatives);
      setTimeout(()=> anime({ targets:'.sort-item .rank-bar', width:el=>el.style.width, duration:1200, easing:'easeOutQuart', delay:anime.stagger(100) }), 50);
    }
  });
});

document.querySelectorAll('.metric-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.metric-btn').forEach(b=>{ b.classList.remove('bg-teal-700','text-white'); b.classList.add('bg-slate-100','text-slate-600'); });
    btn.classList.add('bg-teal-700','text-white');
    btn.classList.remove('bg-slate-100','text-slate-600');
    renderChart(btn.dataset.metric);
  });
});

document.querySelectorAll('.sort-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const key = btn.dataset.sort;
    anime({
      targets:'.sort-item',
      opacity:[1,0], translateX:[0,-30], duration:250, easing:'easeInQuart',
      complete:()=>{
        let sorted;
        if(key==='harga') sorted = [...alternatives].sort((a,b)=>a.harga-b.harga);
        else if(key==='kualitas') sorted = [...alternatives].sort((a,b)=>b.kualitas-a.kualitas);
        else if(key==='layanan') sorted = [...alternatives].sort((a,b)=>b.layanan-a.layanan);
        else sorted = [...alternatives].sort((a,b)=>a.jarak-b.jarak);
        sorted.forEach((a,i)=>{
          a.color = i===0 ? '#16a34a' : (alternatives.find(x=>x.code===a.code)?.color || '#64748b');
        });
        renderCompareCards(sorted);
        anime({
          targets:'.sort-item',
          opacity:[0,1], translateX:[30,0], duration:450, easing:'easeOutQuart', delay:anime.stagger(70)
        });
        setTimeout(()=> anime({ targets:'.sort-item .rank-bar', width:el=>el.style.width, duration:1200, easing:'easeOutQuart', delay:anime.stagger(100) }), 200);
      }
    });
  });
});

/* ================= SAW STEPS ================= */
function renderMatrixX(){
  const body = document.getElementById('matrixX');
  body.innerHTML = '';
  const minHarga = 13500, maxKualitas = 5, maxLayanan = 5, minJarak = 2.8;
  alternatives.forEach(a=>{
    const tr = document.createElement('tr');
    const cells = [
      { v:rupiah(a.harga), hl:a.harga===minHarga },
      { v:a.kualitas, hl:a.kualitas===maxKualitas },
      { v:a.layanan, hl:a.layanan===maxLayanan },
      { v:a.jarak+' km', hl:a.jarak===minJarak }
    ];
    tr.innerHTML = `
      <td class="px-4 py-3 font-semibold text-slate-700">${a.code} — ${a.name}</td>
      ${cells.map(c=>`<td class="px-4 py-3 text-right matrix-cell ${c.hl?'highlight font-bold text-teal-700':''}">${c.v}</td>`).join('')}
    `;
    body.appendChild(tr);
  });
}
function renderMatrixR(){
  const body = document.getElementById('matrixR');
  body.innerHTML = '';
  matrixR.forEach((row,idx)=>{
    const a = alternatives[idx];
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="px-4 py-3 font-semibold text-slate-700">${row.code} — ${row.name}</td>
      ${row.r.map((v,j)=>`<td class="px-4 py-3 text-right matrix-cell font-mono r-cell" data-target="${v.toFixed(4)}" data-row="${idx}" data-col="${j}">—</td>`).join('')}
    `;
    body.appendChild(tr);
  });
}
function renderPreferensiV(){
  const wrap = document.getElementById('preferensiV');
  wrap.innerHTML = '';
  alternatives.forEach((a,i)=>{
    const r = matrixR[i].r;
    const card = document.createElement('div');
    card.className = 'bg-white rounded-xl p-4 border border-slate-200 v-card';
    const terms = [
      `${fmtNum(r[0],4)} × 0,35`,
      `${fmtNum(r[1],4)} × 0,35`,
      `${fmtNum(r[2],4)} × 0,15`,
      `${fmtNum(r[3],4)} × 0,15`
    ];
    card.innerHTML = `
      <div class="flex items-center justify-between mb-2">
        <span class="font-semibold text-slate-900">${a.code} — ${a.name}</span>
        <span class="font-display text-xl ${a.code==='A4'?'text-teal-700':'text-slate-700'}" data-v="${a.V}">0,0000</span>
      </div>
      <div class="text-[11px] font-mono text-slate-500 leading-relaxed bg-slate-50 rounded-lg p-2 mb-2">
        ${terms.join(' + ')}
      </div>
      <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div class="h-full bg-gradient-to-r ${a.code==='A4'?'from-amber-500 to-teal-500':'from-slate-300 to-slate-400'} rounded-full vbar" style="width:0%"></div>
      </div>
    `;
    wrap.appendChild(card);
  });
}
function renderRanking(){
  const wrap = document.getElementById('rankingList');
  wrap.innerHTML = '';
  const sorted = [...alternatives].sort((a,b)=>b.V-a.V);
  sorted.forEach((a,i)=>{
    const isTop = a.code==='A4';
    const row = document.createElement('div');
    row.className = `rank-item bg-white rounded-2xl p-4 border ${isTop?'border-teal-700 ring-2 ring-teal-700 ring-offset-2 glow':'border-slate-200'} flex flex-wrap items-center gap-4`;
    row.innerHTML = `
      <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${isTop?'bg-amber-400 text-slate-900':'bg-slate-100 text-slate-600'}">
        ${i===0?'🏆':i+1}
      </div>
      <div class="flex-1 min-w-[180px]">
        <div class="font-semibold text-slate-900">${a.code} — ${a.name}</div>
        <div class="text-xs text-slate-500">${a.status}</div>
      </div>
      <div class="flex-1 min-w-[200px]">
        <div class="flex justify-between text-xs mb-1">
          <span class="text-slate-500">Nilai V</span>
          <span class="font-display ${isTop?'text-teal-700':'text-slate-700'}">${fmtNum(a.V,4)}</span>
        </div>
        <div class="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div class="rank-bar ${isTop?'!bg-gradient-to-r !from-amber-500 !to-teal-500':''}" style="width:0%" data-v="${a.V}"></div>
        </div>
      </div>
      ${isTop?'<span class="px-3 py-1 rounded-full bg-teal-700 text-white text-[11px] font-bold uppercase tracking-wider">Rekomendasi Utama</span>':''}
    `;
    wrap.appendChild(row);
  });
}

renderMatrixX();
renderMatrixR();
renderPreferensiV();
renderRanking();

/* ================= STEPPER ================= */
function setStep(n){
  document.querySelectorAll('.step-pill').forEach(p=>{
    const s = parseInt(p.dataset.step);
    p.classList.remove('active','done');
    if(s<n) p.classList.add('done');
    else if(s===n) p.classList.add('active');
  });
  document.querySelectorAll('.saw-step').forEach((el,i)=>{
    el.style.opacity = i+1===n ? 1 : .55;
  });
  if(n) document.querySelector(`.saw-step[data-step="${n}"]`).scrollIntoView({ behavior:'smooth', block:'center' });
}

document.querySelectorAll('.step-pill').forEach(p=>{
  p.addEventListener('click', ()=> setStep(parseInt(p.dataset.step)));
});

/* ================= SAW ANIMATION ================= */
function runSAWTimeline(){
  const tl = anime.timeline({ easing:'easeOutQuart' });

  tl.add({
    targets:{}, duration:1,
    begin:()=> setStep(1)
  }).add({
    targets:'#matrixX tr',
    opacity:[0,1], translateX:[-20,0],
    duration:600, delay:anime.stagger(120),
    begin:()=>{
      anime({ targets:'#matrixX .highlight', scale:[.95,1.02,.98], duration:1200, easing:'easeOutElastic(1,.6)' });
    }
  });

  tl.add({
    targets:{}, duration:1,
    begin:()=> setStep(2)
  }).add({
    targets:{}, duration:1200,
    begin:()=>{
      const cells = document.querySelectorAll('.r-cell');
      cells.forEach((cell, i)=>{
        const target = parseFloat(cell.dataset.target);
        const obj = { v:0 };
        setTimeout(()=>{
          anime({
            targets:obj, v:target, duration:900, easing:'easeOutQuart',
            update:()=>{ cell.textContent = obj.v.toFixed(4).replace('.',','); }
          });
          anime({ targets:cell, backgroundColor:['#ccfbf1','#fff'], duration:1200 });
        }, i*80);
      });
    }
  });

  tl.add({
    targets:{}, duration:1,
    begin:()=> setStep(3)
  }).add({
    targets:{}, duration:1400,
    begin:()=>{
      const cards = document.querySelectorAll('.v-card');
      alternatives.forEach((a,i)=>{
        const card = cards[i];
        const obj = { v:0 };
        setTimeout(()=>{
          anime({
            targets:obj, v:a.V, duration:1300, easing:'easeOutQuart',
            update:()=>{ card.querySelector('[data-v]').textContent = obj.v.toFixed(4).replace('.',','); }
          });
          anime({ targets:card.querySelector('.vbar'), width:(a.V*100)+'%', duration:1300, easing:'easeOutQuart' });
        }, i*180);
      });
    }
  });

  tl.add({
    targets:{}, duration:1,
    begin:()=> setStep(4)
  }).add({
    targets:'.rank-item',
    opacity:[0,1], translateY:[30,0],
    duration:700, delay:anime.stagger(150)
  }).add({
    targets:{}, duration:1,
    begin:()=>{
      document.querySelectorAll('.rank-bar[data-v]').forEach(bar=>{
        anime({ targets:bar, width:(parseFloat(bar.dataset.v)*100)+'%', duration:1200, easing:'easeOutQuart' });
      });
      setTimeout(()=> spawnConfetti(), 600);
    }
  });
}

function spawnConfetti(){
  const top = document.querySelector('.rank-item.glow');
  if(!top) return;
  const rect = top.getBoundingClientRect();
  const colors = ['#F59E0B','#0F766E','#14b8a6','#FBBF24','#ef4444','#22c55e'];
  for(let i=0;i<35;i++){
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.background = colors[i%colors.length];
    c.style.left = (rect.left + rect.width/2 + (Math.random()-.5)*rect.width) + 'px';
    c.style.top = (rect.top + window.scrollY + 20) + 'px';
    c.style.position = 'absolute';
    document.body.appendChild(c);
    anime({
      targets:c,
      translateX: (Math.random()-.5)*400,
      translateY: [0, 200 + Math.random()*200],
      rotate: Math.random()*720,
      opacity:[1,0],
      duration:1500 + Math.random()*600,
      easing:'easeOutQuart',
      complete:()=> c.remove()
    });
  }
}

document.getElementById('btnStartSAW').addEventListener('click', runSAWTimeline);

/* ================= FULL DEMO ================= */
document.getElementById('btnDemo').addEventListener('click', async ()=>{
  document.getElementById('peta').scrollIntoView({ behavior:'smooth' });
  await new Promise(r=> setTimeout(r, 1200));
  animateRoutes();
  await new Promise(r=> setTimeout(r, 9000));
  document.getElementById('kriteria').scrollIntoView({ behavior:'smooth' });
  await new Promise(r=> setTimeout(r, 2500));
  document.getElementById('saw').scrollIntoView({ behavior:'smooth' });
  await new Promise(r=> setTimeout(r, 1200));
  runSAWTimeline();
});

/* ================= HERO ANIMATIONS ================= */
anime.timeline({ easing:'easeOutQuart' })
  .add({ targets:'#heroPill', opacity:[0,1], translateY:[10,0], duration:600 })
  .add({ targets:'#heroTitle', opacity:[0,1], translateY:[20,0], duration:800 },'-=300')
  .add({ targets:'#heroSub', opacity:[0,1], translateY:[20,0], duration:700 },'-=500')
  .add({ targets:'#heroResult', opacity:[0,1], translateX:[-20,0], duration:600 },'-=400')
  .add({ targets:'#heroCTA', opacity:[0,1], translateY:[20,0], duration:600 },'-=400');

/* Initial map fit */
setTimeout(()=>{
  const all = [[center.lat,center.lng], ...alternatives.map(a=>[a.lat,a.lng])];
  map.fitBounds(all, { padding:[40,40] });
}, 400);