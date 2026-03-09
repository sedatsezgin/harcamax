// ===== VERİ =====
const KATEGORILER = [
  { id: "yemek",    label: "🍔 Yemek",    renk: "#FF6B6B" },
  { id: "ulasim",   label: "🚗 Ulaşım",   renk: "#4ECDC4" },
  { id: "eglence",  label: "🎮 Eğlence",  renk: "#FFE66D" },
  { id: "saglik",   label: "💊 Sağlık",   renk: "#A8E6CF" },
  { id: "giyim",    label: "👕 Giyim",    renk: "#C3A6FF" },
  { id: "fatura",   label: "📄 Fatura",   renk: "#FF9F43" },
  { id: "market",   label: "🛒 Market",   renk: "#54A0FF" },
  { id: "diger",    label: "📦 Diğer",    renk: "#FD9644" },
];

const AYLAR = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];

// ===== localStorage =====
function yukle(key, varsayilan) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : varsayilan; }
  catch { return varsayilan; }
}
function kaydet(key, deger) {
  try { localStorage.setItem(key, JSON.stringify(deger)); } catch {}
}

// ===== DURUM =====
let state = {
  harcamalar: yukle("harcamalar", []),
  butceLimitler: yukle("butce", {
    yemek: 1500, ulasim: 500, eglence: 800, saglik: 400,
    giyim: 1000, fatura: 700, market: 2000, diger: 500,
  }),
  aktifSayfa: "dashboard",
  filtre: "hepsi",
  silOnay: null,
  butceEdit: null,
  form: {
    baslik: "", miktar: "", kategori: "yemek",
    tarih: new Date().toISOString().slice(0,10)
  },
};

function setState(partial) {
  state = { ...state, ...partial };
  render();
}

// ===== YARDIMCI =====
const formatTL = n => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 2 }).format(n);

function kategoriToplam() {
  const map = {};
  KATEGORILER.forEach(k => map[k.id] = 0);
  state.harcamalar.forEach(h => { map[h.kategori] = (map[h.kategori] || 0) + h.miktar; });
  return map;
}

function toplamHarcama() {
  return state.harcamalar.reduce((s, h) => s + h.miktar, 0);
}

function aylikVeri() {
  const map = {};
  state.harcamalar.forEach(h => {
    const ay = h.tarih.slice(0,7);
    map[ay] = (map[ay] || 0) + h.miktar;
  });
  return Object.entries(map).sort().slice(-6).map(([ay, miktar]) => ({
    ay: AYLAR[parseInt(ay.slice(5,7)) - 1], miktar
  }));
}

function kat(id) { return KATEGORILER.find(k => k.id === id); }

// ===== AKSIYONLAR =====
function harcamaEkle() {
  const f = state.form;
  if (!f.baslik.trim() || !f.miktar || isNaN(parseFloat(f.miktar))) return;
  const yeni = [...state.harcamalar, { ...f, id: Date.now(), miktar: parseFloat(f.miktar) }];
  kaydet("harcamalar", yeni);
  setState({
    harcamalar: yeni,
    form: { baslik: "", miktar: "", kategori: "yemek", tarih: new Date().toISOString().slice(0,10) }
  });
  toast("Harcama eklendi! ✓");
}

function harcamaSil(id) {
  const yeni = state.harcamalar.filter(h => h.id !== id);
  kaydet("harcamalar", yeni);
  setState({ harcamalar: yeni, silOnay: null });
}

function butceGuncelle(katId, deger) {
  const val = parseFloat(deger);
  if (!isNaN(val) && val > 0) {
    const yeni = { ...state.butceLimitler, [katId]: val };
    kaydet("butce", yeni);
    setState({ butceLimitler: yeni, butceEdit: null });
  } else {
    setState({ butceEdit: null });
  }
}

function toast(mesaj) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = mesaj;
  el.style.display = "block";
  setTimeout(() => { el.style.display = "none"; }, 2500);
}

// ===== RENDER =====
function render() {
  const root = document.getElementById("root");
  const kt = kategoriToplam();
  const toplam = toplamHarcama();
  const aylar = aylikVeri();
  const maxAy = Math.max(...aylar.map(d => d.miktar), 1);

  const filtreliHarcamalar = (state.filtre === "hepsi"
    ? [...state.harcamalar]
    : state.harcamalar.filter(h => h.kategori === state.filtre)
  ).sort((a,b) => b.tarih.localeCompare(a.tarih));

  root.innerHTML = `
  <style>
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;600;700&family=Syne:wght@700;800&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
    body { background: #0A0A0F; color: #E8E8F0; font-family: 'JetBrains Mono', monospace; }
    ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
    .card { background: #111118; border: 1px solid #1E1E2E; border-radius: 16px; padding: 16px; }
    .nav-btn { background: none; border: none; cursor: pointer; padding: 9px 14px; border-radius: 8px; font-family: inherit; font-size: 12px; font-weight: 600; letter-spacing: 0.04em; transition: all 0.2s; color: #888; }
    .nav-btn.active { color: #00F5C4; background: rgba(0,245,196,0.08); border: 1px solid rgba(0,245,196,0.2); }
    .btn-primary { background: #00F5C4; color: #0A0A0F; border: none; border-radius: 10px; padding: 13px 20px; font-family: inherit; font-weight: 700; font-size: 14px; cursor: pointer; transition: all 0.2s; width: 100%; margin-top: 8px; }
    .input { background: #0D0D15; border: 1px solid #2A2A3E; border-radius: 10px; padding: 12px 14px; font-family: inherit; font-size: 14px; color: #E8E8F0; width: 100%; outline: none; transition: border 0.2s; -webkit-appearance: none; }
    .input:focus { border-color: #00F5C4; }
    .select { appearance: none; -webkit-appearance: none; }
    .progress-bar { height: 6px; border-radius: 3px; background: #1E1E2E; overflow: hidden; }
    .progress-fill { height: 100%; border-radius: 3px; }
    .sil-btn { background: none; border: none; cursor: pointer; color: #444; font-size: 18px; padding: 6px 10px; border-radius: 6px; }
    .tag { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 20px; }
    #toast { display: none; position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); background: #00F5C4; color: #0A0A0F; padding: 12px 24px; border-radius: 10px; font-weight: 700; font-size: 13px; z-index: 200; white-space: nowrap; }
    .page { padding: 16px; padding-bottom: 100px; }
    .bottom-nav { position: fixed; bottom: 0; left: 0; right: 0; background: #111118; border-top: 1px solid #1E1E2E; display: flex; z-index: 50; padding-bottom: env(safe-area-inset-bottom); }
    .bottom-btn { flex: 1; background: none; border: none; cursor: pointer; padding: 12px 4px; font-family: inherit; font-size: 10px; font-weight: 600; color: #555; display: flex; flex-direction: column; align-items: center; gap: 4px; transition: color 0.2s; letter-spacing: 0.05em; }
    .bottom-btn.active { color: #00F5C4; }
    .bottom-btn .icon { font-size: 20px; }
    .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
    .stat-full { grid-column: 1 / -1; }
    .bar-container { display: flex; align-items: flex-end; gap: 6px; height: 80px; margin-top: 8px; }
    .bar-col { display: flex; flex-direction: column; align-items: center; gap: 4px; flex: 1; }
    .bar-wrap { width: 100%; display: flex; align-items: flex-end; height: 70px; }
    .bar { width: 100%; border-radius: 4px 4px 0 0; background: linear-gradient(to top, #00F5C4, #0088FF); min-height: 3px; }
    .bar-label { font-size: 9px; color: #555; }
    .harcama-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: #111118; border: 1px solid #1E1E2E; border-radius: 12px; margin-bottom: 8px; }
    .kat-icon { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
    .kat-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 6px; flex-shrink: 0; }
  </style>

  <!-- HEADER -->
  <div style="border-bottom: 1px solid #1E1E2E; padding: 0 16px; position: sticky; top: 0; background: #0A0A0F; z-index: 40;">
    <div style="display: flex; align-items: center; height: 56px; gap: 10px;">
      <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #00F5C4, #0088FF); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; color: #0A0A0F;">₺</div>
      <span style="font-family: 'Syne', sans-serif; font-weight: 800; font-size: 18px; letter-spacing: -0.02em;">HarcamaX</span>
    </div>
  </div>

  <!-- SAYFALAR -->
  ${state.aktifSayfa === "dashboard" ? renderDashboard(kt, toplam, aylar, maxAy) : ""}
  ${state.aktifSayfa === "harcamalar" ? renderHarcamalar(filtreliHarcamalar, kt) : ""}
  ${state.aktifSayfa === "butce" ? renderButce(kt, toplam) : ""}
  ${state.aktifSayfa === "ekle" ? renderEkle() : ""}

  <!-- ALT NAV -->
  <nav class="bottom-nav">
    <button class="bottom-btn ${state.aktifSayfa === 'dashboard' ? 'active' : ''}" onclick="setState({aktifSayfa:'dashboard'})">
      <span class="icon">📊</span>Panel
    </button>
    <button class="bottom-btn ${state.aktifSayfa === 'harcamalar' ? 'active' : ''}" onclick="setState({aktifSayfa:'harcamalar'})">
      <span class="icon">💳</span>Harcamalar
    </button>
    <button class="bottom-btn ${state.aktifSayfa === 'ekle' ? 'active' : ''}" onclick="setState({aktifSayfa:'ekle'})" style="color: ${state.aktifSayfa === 'ekle' ? '#00F5C4' : '#888'}">
      <span class="icon" style="width:36px;height:36px;background:${state.aktifSayfa==='ekle'?'#00F5C4':'#1E1E2E'};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;color:${state.aktifSayfa==='ekle'?'#0A0A0F':'#888'};">+</span>
      Ekle
    </button>
    <button class="bottom-btn ${state.aktifSayfa === 'butce' ? 'active' : ''}" onclick="setState({aktifSayfa:'butce'})">
      <span class="icon">🎯</span>Bütçe
    </button>
  </nav>

  <!-- SİL MODAL -->
  ${state.silOnay ? `
  <div class="modal-overlay" onclick="setState({silOnay:null})">
    <div class="card" style="width:100%;max-width:300px;text-align:center;padding:28px;" onclick="event.stopPropagation()">
      <div style="font-size:36px;margin-bottom:12px;">🗑️</div>
      <div style="font-weight:700;margin-bottom:8px;font-size:15px;">Harcamayı Sil</div>
      <div style="color:#666;font-size:12px;margin-bottom:24px;">Bu işlem geri alınamaz.</div>
      <div style="display:flex;gap:10px;">
        <button onclick="setState({silOnay:null})" style="flex:1;background:none;border:1px solid #2A2A3E;border-radius:10px;color:#888;padding:12px;cursor:pointer;font-family:inherit;font-size:13px;">İptal</button>
        <button onclick="harcamaSil(${state.silOnay})" style="flex:1;background:#FF6B6B;border:none;border-radius:10px;color:#fff;padding:12px;cursor:pointer;font-family:inherit;font-weight:700;font-size:13px;">Sil</button>
      </div>
    </div>
  </div>` : ""}

  <!-- TOAST -->
  <div id="toast"></div>
  `;

  // Form input event listeners
  const inputs = {
    "input-baslik": v => state.form.baslik = v,
    "input-miktar": v => state.form.miktar = v,
    "input-kategori": v => state.form.kategori = v,
    "input-tarih": v => state.form.tarih = v,
  };
  Object.entries(inputs).forEach(([id, setter]) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", e => { setter(e.target.value); });
  });

  // Bütçe edit listener
  const butceInput = document.getElementById("butce-input");
  if (butceInput) {
    butceInput.addEventListener("keydown", e => {
      if (e.key === "Enter") butceGuncelle(state.butceEdit, e.target.value);
    });
    butceInput.focus();
  }
}

function renderDashboard(kt, toplam, aylar, maxAy) {
  const topKat = KATEGORILER.reduce((a,b) => kt[a.id] > kt[b.id] ? a : b);
  const toplamLimit = Object.values(state.butceLimitler).reduce((a,b)=>a+b,0);
  const butceOran = toplamLimit > 0 ? Math.min((toplam / toplamLimit) * 100, 100) : 0;
  const butceRenk = butceOran > 80 ? "#FF6B6B" : butceOran > 60 ? "#FFE66D" : "#00F5C4";

  const katSirali = KATEGORILER.filter(k => kt[k.id] > 0).sort((a,b) => kt[b.id]-kt[a.id]).slice(0,5);

  return `<div class="page">
    <div class="stat-grid">
      <div class="card stat-full" style="border-color:rgba(0,245,196,0.2)">
        <div style="font-size:10px;color:#666;margin-bottom:6px;letter-spacing:0.1em;text-transform:uppercase;">Toplam Harcama</div>
        <div style="font-size:30px;font-weight:700;color:#00F5C4;font-family:'Syne',sans-serif;">${formatTL(toplam)}</div>
        <div style="font-size:11px;color:#555;margin-top:3px;">${state.harcamalar.length} işlem</div>
      </div>
      <div class="card">
        <div style="font-size:10px;color:#666;margin-bottom:6px;letter-spacing:0.1em;text-transform:uppercase;">En Yüksek</div>
        <div style="font-size:16px;font-weight:700;">${topKat.label}</div>
        <div style="font-size:11px;color:#555;margin-top:3px;">${formatTL(kt[topKat.id])}</div>
      </div>
      <div class="card">
        <div style="font-size:10px;color:#666;margin-bottom:6px;letter-spacing:0.1em;text-transform:uppercase;">Bütçe</div>
        <div style="font-size:26px;font-weight:700;color:${butceRenk};font-family:'Syne',sans-serif;">%${butceOran.toFixed(0)}</div>
        <div class="progress-bar" style="margin-top:8px;"><div class="progress-fill" style="width:${butceOran}%;background:${butceRenk};"></div></div>
      </div>
    </div>

    <!-- Aylık Grafik -->
    <div class="card" style="margin-bottom:16px;">
      <div style="font-size:10px;color:#888;margin-bottom:4px;letter-spacing:0.08em;text-transform:uppercase;">Aylık Harcama</div>
      <div class="bar-container">
        ${aylar.length === 0
          ? `<div style="color:#444;font-size:12px;">Henüz veri yok</div>`
          : aylar.map(d => `
          <div class="bar-col">
            <div class="bar-wrap">
              <div class="bar" style="height:${(d.miktar/maxAy)*100}%;" title="${formatTL(d.miktar)}"></div>
            </div>
            <div class="bar-label">${d.ay}</div>
          </div>`).join("")}
      </div>
    </div>

    <!-- Kategori Dağılımı -->
    <div class="card">
      <div style="font-size:10px;color:#888;margin-bottom:14px;letter-spacing:0.08em;text-transform:uppercase;">Kategori Dağılımı</div>
      ${katSirali.length === 0
        ? `<div style="color:#444;font-size:12px;text-align:center;padding:12px;">Henüz harcama yok</div>`
        : katSirali.map(k => {
          const oran = toplam > 0 ? (kt[k.id] / toplam) * 100 : 0;
          return `
          <div style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;font-size:12px;">
              <span style="display:flex;align-items:center;">
                <span class="kat-dot" style="background:${k.renk};"></span>${k.label}
              </span>
              <span style="display:flex;align-items:center;gap:8px;">
                <span style="background:${k.renk}22;color:${k.renk};font-weight:700;font-size:11px;padding:2px 8px;border-radius:20px;">%${oran.toFixed(1)}</span>
                <span style="color:#666;font-size:11px;">${formatTL(kt[k.id])}</span>
              </span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${oran}%;background:${k.renk};"></div></div>
          </div>`;
        }).join("")}
    </div>
  </div>`;
}

function renderHarcamalar(liste, kt) {
  return `<div class="page">
    <!-- Filtre -->
    <div style="display:flex;gap:6px;margin-bottom:14px;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch;">
      <button class="nav-btn ${state.filtre==='hepsi'?'active':''}" onclick="setState({filtre:'hepsi'})" style="white-space:nowrap;font-size:11px;">Tümü (${state.harcamalar.length})</button>
      ${KATEGORILER.filter(k => kt[k.id] > 0).map(k => `
        <button class="nav-btn ${state.filtre===k.id?'active':''}" onclick="setState({filtre:'${k.id}'})" style="white-space:nowrap;font-size:11px;">${k.label}</button>
      `).join("")}
    </div>

    ${liste.length === 0
      ? `<div class="card" style="text-align:center;color:#444;padding:40px;font-size:13px;">Henüz harcama yok</div>`
      : liste.map(h => {
        const k = kat(h.kategori);
        return `
        <div class="harcama-item">
          <div class="kat-icon" style="background:${k?.renk}22;">${k?.label.split(" ")[0]}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${h.baslik}</div>
            <div style="font-size:10px;color:#555;margin-top:3px;">
              <span class="tag" style="background:${k?.renk}22;color:${k?.renk};">${k?.label}</span>
              <span style="margin-left:6px;">${h.tarih}</span>
            </div>
          </div>
          <div style="font-weight:700;font-size:14px;color:#FF6B6B;font-family:'Syne',sans-serif;flex-shrink:0;">-${formatTL(h.miktar)}</div>
          <button class="sil-btn" onclick="setState({silOnay:${h.id}})">✕</button>
        </div>`;
      }).join("")}

    ${liste.length > 0 ? `
    <div style="margin-top:8px;padding:14px 16px;background:#111118;border:1px solid #1E1E2E;border-radius:12px;display:flex;justify-content:space-between;align-items:center;">
      <span style="color:#666;font-size:12px;">${liste.length} işlem</span>
      <span style="font-weight:700;font-size:16px;color:#FF6B6B;font-family:'Syne',sans-serif;">-${formatTL(liste.reduce((s,h)=>s+h.miktar,0))}</span>
    </div>` : ""}
  </div>`;
}

function renderEkle() {
  return `<div class="page">
    <div class="card">
      <div style="font-size:11px;color:#888;margin-bottom:20px;letter-spacing:0.08em;text-transform:uppercase;">Yeni Harcama Ekle</div>
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div>
          <div style="font-size:11px;color:#666;margin-bottom:6px;">Açıklama</div>
          <input id="input-baslik" class="input" placeholder="Örn: Öğle yemeği" value="${state.form.baslik}" />
        </div>
        <div>
          <div style="font-size:11px;color:#666;margin-bottom:6px;">Miktar (₺)</div>
          <input id="input-miktar" class="input" type="number" inputmode="decimal" placeholder="0.00" value="${state.form.miktar}" />
        </div>
        <div>
          <div style="font-size:11px;color:#666;margin-bottom:6px;">Kategori</div>
          <select id="input-kategori" class="input select">
            ${KATEGORILER.map(k => `<option value="${k.id}" ${state.form.kategori===k.id?'selected':''}>${k.label}</option>`).join("")}
          </select>
        </div>
        <div>
          <div style="font-size:11px;color:#666;margin-bottom:6px;">Tarih</div>
          <input id="input-tarih" class="input" type="date" value="${state.form.tarih}" />
        </div>
        <button class="btn-primary" onclick="harcamaEkle()" ${!state.form.baslik.trim() || !state.form.miktar ? 'style="opacity:0.5"' : ''}>
          + HARCAMA EKLE
        </button>
      </div>
    </div>
  </div>`;
}

function renderButce(kt, toplam) {
  return `<div class="page">
    <div style="font-size:11px;color:#666;margin-bottom:16px;">Kategori başına aylık limit belirle. Aşım olunca uyarı alırsın.</div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      ${KATEGORILER.map(k => {
        const harcanan = kt[k.id] || 0;
        const limit = state.butceLimitler[k.id] || 0;
        const oran = limit > 0 ? Math.min((harcanan/limit)*100, 100) : 0;
        const asim = harcanan > limit && limit > 0;
        const renk = asim ? "#FF6B6B" : oran > 70 ? "#FFE66D" : k.renk;
        const duzenle = state.butceEdit === k.id;
        return `
        <div class="card" style="border-color:${asim?'rgba(255,107,107,0.3)':'#1E1E2E'};">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div style="font-weight:600;font-size:13px;">${k.label}</div>
            ${asim ? `<span style="font-size:10px;background:rgba(255,107,107,0.15);color:#FF6B6B;padding:2px 8px;border-radius:20px;font-weight:700;">AŞILDI</span>` : ""}
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:12px;">
            <span style="color:${renk};font-weight:700;">${formatTL(harcanan)}</span>
            <span style="color:#555;">/ ${formatTL(limit)}</span>
          </div>
          <div class="progress-bar" style="margin-bottom:12px;"><div class="progress-fill" style="width:${oran}%;background:${renk};"></div></div>
          ${duzenle ? `
          <div style="display:flex;gap:8px;">
            <input id="butce-input" class="input" type="number" inputmode="decimal" placeholder="Yeni limit" value="${limit}" style="font-size:13px;" />
            <button onclick="butceGuncelle('${k.id}', document.getElementById('butce-input').value)" style="background:#00F5C4;border:none;border-radius:8px;color:#0A0A0F;padding:0 14px;cursor:pointer;font-weight:700;font-size:16px;">✓</button>
            <button onclick="setState({butceEdit:null})" style="background:none;border:1px solid #2A2A3E;border-radius:8px;color:#666;padding:0 12px;cursor:pointer;font-size:14px;">✕</button>
          </div>` : `
          <button onclick="setState({butceEdit:'${k.id}'})" style="background:rgba(255,255,255,0.04);border:1px solid #2A2A3E;border-radius:8px;color:#888;padding:9px;cursor:pointer;font-size:12px;font-family:inherit;width:100%;">
            Limiti Düzenle
          </button>`}
        </div>`;
      }).join("")}
    </div>
  </div>`;
}

// Global erişim için
window.setState = setState;
window.harcamaEkle = harcamaEkle;
window.harcamaSil = harcamaSil;
window.butceGuncelle = butceGuncelle;

// İlk render
render();
