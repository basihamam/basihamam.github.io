/* GüvenliAlan — Standalone 81-Province Interactive Turkey Map, City Analysis & Problem Catalogue (iOS Safari / Android Adapted) */

const THEME_ORDER = ["obsidian", "twilight", "oled"];
const THEME_HEX = { obsidian: "#070b11", twilight: "#0c0f1d", oled: "#000000" };
const THEME_KEY = "guvenli_alan_theme_v1";

const state = {
  meta: null,
  analytics: null,
  research: null,
  view: "map", // map | cities | catalog | research
  activeTopic: "",
  activeRegion: "",
  showLabels: true,
  selectedCityName: "İstanbul",
  sortCities: "count_desc",
  cityQuery: "",
  cityFilterRegion: "",
  cityFilterTopic: "",
  onlyWithData: false,
  zoom: 1,
  panX: 0,
  panY: 0,
  baseBox: [0, 0, 1007.478, 527.323],
  isCamouflaged: false,
  originalTitle: document.title,
};

function applyTheme(themeName) {
  const t = THEME_ORDER.includes(themeName) ? themeName : "obsidian";
  document.documentElement.setAttribute("data-theme", t);
  const metaColor = document.getElementById("metaThemeColor");
  if (metaColor) metaColor.setAttribute("content", THEME_HEX[t] || "#070b11");
  try { localStorage.setItem(THEME_KEY, t); } catch {}
}

function initTheme() {
  let saved = "obsidian";
  try { saved = localStorage.getItem(THEME_KEY) || "obsidian"; } catch {}
  applyTheme(saved);
}

function cycleTheme() {
  const cur = document.documentElement.getAttribute("data-theme") || "obsidian";
  const next = THEME_ORDER[(THEME_ORDER.indexOf(cur) + 1) % THEME_ORDER.length];
  applyTheme(next);
}

async function api(url, options = {}) {
  if (typeof window.guvenliAlanStaticApi === "function") {
    return window.guvenliAlanStaticApi(url, options);
  }
  const res = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Bir hata oluştu.");
  return data;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

function showFeedback(el, msg, isOk = true) {
  if (!el) return;
  el.textContent = msg;
  el.className = `feedback ${isOk ? "ok" : "err"}`;
  el.classList.remove("hidden");
}

function hexToRgb(hex) {
  const h = (hex || "#3ec6ad").replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16) || 62,
    parseInt(h.slice(2, 4), 16) || 198,
    parseInt(h.slice(4, 6), 16) || 173,
  ];
}

function blendWithBase(hex, ratio) {
  const t = Math.max(0.18, Math.min(1, ratio));
  const [r, g, b] = hexToRgb(hex);
  const mr = Math.round(22 + (r - 22) * t);
  const mg = Math.round(31 + (g - 31) * t);
  const mb = Math.round(48 + (b - 48) * t);
  return `rgb(${mr}, ${mg}, ${mb})`;
}

function catalogList() {
  return (state.analytics && state.analytics.problem_catalog) || (state.meta && state.meta.problem_catalog) || [];
}

function catalogMap() {
  const m = {};
  catalogList().forEach((c) => { m[c.key] = c; });
  return m;
}

function regionNameFor(key) {
  const found = ((state.meta && state.meta.regions) || []).find((r) => r.key === key);
  return found ? found.name : key;
}

function metricForProvince(pName) {
  const rec = (state.analytics && state.analytics.by_province && state.analytics.by_province[pName]) || null;
  if (!rec) return { total: 0, value: 0, color: "#151e2d", dominant_topic: "", dominant_label: "Kayıt yok", share_pct: 0, topics: {} };
  if (state.activeTopic) {
    const val = (rec.topics && rec.topics[state.activeTopic]) || 0;
    const cat = catalogMap()[state.activeTopic];
    return {
      ...rec,
      value: val,
      color: cat ? cat.color : "#3ec6ad",
    };
  }
  return { ...rec, value: rec.total, color: rec.dominant_color || "#3ec6ad" };
}

function renderModeTabs() {
  document.querySelectorAll(".mode-btn[data-view]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === state.view);
  });
  document.querySelectorAll("[data-mob-view]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mobView === state.view);
  });
  document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
  const target = document.getElementById(`view-${state.view}`);
  if (target) target.classList.add("active");
}

function switchView(view) {
  state.view = view;
  renderModeTabs();
  if (view === "cities") renderCityCatalog();
  if (view === "catalog") renderProblemCatalog();
  if (view === "research") renderResearch();
}

function renderKPIs() {
  const a = state.analytics;
  if (!a) return;
  const topRegion = a.regions[0];
  const topTopic = a.topic_totals[0];
  const cat = topTopic ? catalogMap()[topTopic.topic_key] : null;
  const coverage = Math.round(((a.active_provinces || 0) / 81) * 100);

  document.getElementById("kpiTotal").textContent = a.grand_total.toLocaleString("tr-TR");
  document.getElementById("kpiTotalSub").textContent = "Profillerden kopuk toplu sayaç";
  document.getElementById("kpiCoverage").textContent = `${a.active_provinces} / 81`;
  document.getElementById("kpiCoverageSub").textContent = `Türkiye il kapsamı %${coverage}`;
  document.getElementById("kpiTopRegion").textContent = topRegion ? topRegion.region_name.replace(" Bölgesi", "") : "—";
  document.getElementById("kpiTopRegionSub").textContent = topRegion ? `${topRegion.total} kayıt (%${topRegion.share_pct})` : "Veri bekleniyor";
  document.getElementById("kpiTopTopic").innerHTML = topTopic
    ? `<span class="cat-dot" style="background:${cat ? cat.color : "#3ec6ad"};margin-right:6px;"></span>${escapeHtml(topTopic.topic_label.split(" & ")[0])}`
    : "—";
  document.getElementById("kpiTopTopicSub").textContent = topTopic ? `${topTopic.total} kayıt (%${topTopic.share_pct})` : "";
}

function renderFilters() {
  const cats = catalogList();
  const topicBar = document.getElementById("mapTopicFilters");
  topicBar.innerHTML = `<span class="filter-label">Sorun:</span>`;

  const allT = document.createElement("button");
  allT.type = "button";
  allT.className = `filter-pill ${state.activeTopic === "" ? "active" : ""}`;
  allT.textContent = "Tümü (Baskın)";
  allT.onclick = () => {
    state.activeTopic = "";
    refreshMapView();
  };
  topicBar.appendChild(allT);

  const shortTopicLabel = (label) => {
    if (label.startsWith("Psikolojik")) return "Psikolojik Destek";
    if (label.startsWith("Hukuki")) return "Hukuki Yol";
    if (label.startsWith("Ekonomik")) return "Ekonomi & Barınma";
    if (label.startsWith("Sohbet")) return "Sohbet & Yalnızlık";
    return label;
  };

  cats.forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `filter-pill ${state.activeTopic === c.key ? "active" : ""}`;
    b.title = c.label;
    b.innerHTML = `<span class="cat-dot" style="background:${c.color}"></span>${escapeHtml(shortTopicLabel(c.label))}`;
    if (state.activeTopic === c.key) b.style.borderColor = c.color;
    b.onclick = () => {
      state.activeTopic = c.key;
      refreshMapView();
    };
    topicBar.appendChild(b);
  });

  const regBar = document.getElementById("mapRegionFilters");
  regBar.innerHTML = `<span class="filter-label">Bölge:</span>`;

  const allR = document.createElement("button");
  allR.type = "button";
  allR.className = `filter-pill ${state.activeRegion === "" ? "active" : ""}`;
  allR.textContent = "Tüm Türkiye";
  allR.onclick = () => {
    state.activeRegion = "";
    refreshMapView();
  };
  regBar.appendChild(allR);

  state.meta.regions.forEach((r) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `filter-pill ${state.activeRegion === r.key ? "active" : ""}`;
    b.textContent = r.name.replace(" Bölgesi", "");
    b.onclick = () => {
      state.activeRegion = r.key;
      refreshMapView();
    };
    regBar.appendChild(b);
  });
}

/* ================= SVG ZOOM & TOUCH-SAFE PAN ================= */
function applySvgZoomBox() {
  const wrap = document.getElementById("turkeyMapContainer");
  const svg = wrap ? wrap.querySelector("svg") : null;
  if (!svg) return;
  const [, , bw, bh] = state.baseBox;
  const vw = bw / state.zoom;
  const vh = bh / state.zoom;
  const maxX = Math.max(0, bw - vw);
  const maxY = Math.max(0, bh - vh);
  state.panX = Math.max(0, Math.min(maxX, state.panX));
  state.panY = Math.max(0, Math.min(maxY, state.panY));
  svg.setAttribute("viewBox", `${state.panX.toFixed(2)} ${state.panY.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`);
  wrap.classList.toggle("is-zoomed", state.zoom > 1.02);
}

function zoomMapBy(factor, focusCx = null, focusCy = null) {
  const [, , bw, bh] = state.baseBox;
  const prevZoom = state.zoom;
  const nextZoom = Math.max(1, Math.min(4.2, Math.round(prevZoom * factor * 100) / 100));
  if (nextZoom === 1) {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
  } else {
    const oldW = bw / prevZoom;
    const oldH = bh / prevZoom;
    const cx = focusCx != null ? focusCx : state.panX + oldW / 2;
    const cy = focusCy != null ? focusCy : state.panY + oldH / 2;
    const newW = bw / nextZoom;
    const newH = bh / nextZoom;
    state.zoom = nextZoom;
    state.panX = cx - newW / 2;
    state.panY = cy - newH / 2;
  }
  applySvgZoomBox();
}

function buildTurkeySvgOnce() {
  const wrap = document.getElementById("turkeyMapContainer");
  if (!wrap || !window.TURKEY_MAP_DATA) return;
  if (wrap.dataset.built === "1") return;

  const parts = String(window.TURKEY_MAP_DATA.viewBox || "0 0 1007.478 527.323").split(/\s+/).map(Number);
  if (parts.length === 4) state.baseBox = parts;

  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", window.TURKEY_MAP_DATA.viewBox);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "81 illik etkileşimli Türkiye ihtiyaç analizi haritası");

  (window.TURKEY_MAP_DATA.context || []).forEach((d) => {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    p.setAttribute("class", "tr-context-path");
    svg.appendChild(p);
  });

  const gProvs = document.createElementNS(ns, "g");
  gProvs.setAttribute("id", "trProvincesLayer");

  const gLabels = document.createElementNS(ns, "g");
  gLabels.setAttribute("id", "trLabelsLayer");

  const tooltip = document.getElementById("mapTooltip");
  const isCoarsePointer = () => window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

  window.TURKEY_MAP_DATA.provinces.forEach((prov) => {
    const g = document.createElementNS(ns, "g");
    g.setAttribute("class", "tr-province");
    g.dataset.name = prov.name;
    g.dataset.plate = prov.plate;
    g.dataset.region = prov.region;
    g.setAttribute("tabindex", "0");
    g.setAttribute("aria-label", `${prov.plate} ${prov.name}`);

    prov.d.forEach((d) => {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      g.appendChild(path);
    });

    const showTip = (clientX, clientY) => {
      if (isCoarsePointer()) return;
      const m = metricForProvince(prov.name);
      const cat = state.activeTopic ? catalogMap()[state.activeTopic] : catalogMap()[m.dominant_topic];
      const topicLine = state.activeTopic
        ? `${escapeHtml(cat ? cat.label : state.activeTopic)}: <strong>${m.value}</strong>`
        : m.total > 0
          ? `Baskın: <span style="color:${m.color};font-weight:650;">${escapeHtml(m.dominant_label)}</span>`
          : `<span class="muted">Henüz anonim kayıt yok</span>`;

      tooltip.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:4px;">
          <strong>${escapeHtml(prov.name)}</strong>
          <span class="pill tiny num">${prov.plate}</span>
        </div>
        <div class="tiny muted" style="margin-bottom:5px;">${escapeHtml(regionNameFor(prov.region))}</div>
        <div class="num" style="margin-bottom:2px;">Toplam: <strong>${m.total}</strong> ${m.total > 0 ? `<span class="muted tiny">(%${m.share_pct})</span>` : ""}</div>
        <div class="tiny">${topicLine}</div>
      `;
      tooltip.classList.remove("hidden");
      const pad = 16;
      const rect = tooltip.getBoundingClientRect();
      let left = clientX + pad;
      let top = clientY + pad;
      if (left + rect.width > window.innerWidth - 10) left = clientX - rect.width - pad;
      if (top + rect.height > window.innerHeight - 10) top = clientY - rect.height - pad;
      tooltip.style.left = `${Math.max(8, left)}px`;
      tooltip.style.top = `${Math.max(8, top)}px`;
    };

    g.addEventListener("mousemove", (e) => showTip(e.clientX, e.clientY));
    g.addEventListener("mouseleave", () => tooltip.classList.add("hidden"));
    g.addEventListener("click", () => {
      if (wrap.dataset.dragging === "1") return;
      tooltip.classList.add("hidden");
      selectCity(prov.name, true);
    });
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectCity(prov.name, true);
      }
    });

    gProvs.appendChild(g);

    const lbl = document.createElementNS(ns, "text");
    lbl.setAttribute("class", "tr-label");
    lbl.setAttribute("x", String(prov.cx));
    lbl.setAttribute("y", String(prov.cy));
    lbl.dataset.name = prov.name;
    lbl.dataset.region = prov.region;
    lbl.textContent = prov.name === "Afyonkarahisar" ? "Afyon" : prov.name === "Kahramanmaraş" ? "K.Maraş" : prov.name;
    gLabels.appendChild(lbl);
  });

  svg.appendChild(gProvs);
  svg.appendChild(gLabels);
  wrap.innerHTML = "";
  wrap.appendChild(svg);
  wrap.dataset.built = "1";

  // Drag-to-pan when zoomed (supports touch & mouse)
  let dragStart = null;
  wrap.addEventListener("pointerdown", (e) => {
    if (state.zoom <= 1.02) return;
    dragStart = { x: e.clientX, y: e.clientY, px: state.panX, py: state.panY, moved: false };
    wrap.dataset.dragging = "0";
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      dragStart.moved = true;
      wrap.dataset.dragging = "1";
    }
    if (!dragStart.moved) return;
    const rect = wrap.getBoundingClientRect();
    const [, , bw, bh] = state.baseBox;
    const scaleX = (bw / state.zoom) / Math.max(1, rect.width);
    const scaleY = (bh / state.zoom) / Math.max(1, rect.height);
    state.panX = dragStart.px - dx * scaleX;
    state.panY = dragStart.py - dy * scaleY;
    applySvgZoomBox();
  });
  window.addEventListener("pointerup", () => {
    if (!dragStart) return;
    setTimeout(() => { wrap.dataset.dragging = "0"; }, 40);
    dragStart = null;
  });
}

function updateMapChoropleth() {
  buildTurkeySvgOnce();
  if (!window.TURKEY_MAP_DATA || !state.analytics) return;

  const vals = window.TURKEY_MAP_DATA.provinces.map((p) => {
    const m = metricForProvince(p.name);
    if (state.activeRegion && p.region !== state.activeRegion) return 0;
    return m.value;
  });
  const maxVal = Math.max(1, ...vals);

  document.querySelectorAll(".tr-province").forEach((g) => {
    const name = g.dataset.name;
    const region = g.dataset.region;
    const m = metricForProvince(name);
    const dimmed = state.activeRegion !== "" && region !== state.activeRegion;
    g.classList.toggle("dimmed", dimmed);
    g.classList.toggle("selected", name === state.selectedCityName);

    let fill = "#141d2c";
    if (m.value > 0) {
      const intensity = Math.sqrt(m.value / maxVal);
      fill = blendWithBase(m.color, 0.24 + intensity * 0.76);
    }
    g.querySelectorAll("path").forEach((p) => p.setAttribute("fill", fill));
  });

  document.querySelectorAll(".tr-label").forEach((t) => {
    const dimmed = state.activeRegion !== "" && t.dataset.region !== state.activeRegion;
    t.classList.toggle("dimmed", dimmed);
    t.style.display = state.showLabels ? "" : "none";
  });

  const legend = document.getElementById("mapLegend");
  if (state.activeTopic) {
    const c = catalogMap()[state.activeTopic];
    const col = c ? c.color : "#3ec6ad";
    legend.innerHTML = `
      <div class="legend-ramp">
        <span>Az (0)</span>
        <span class="ramp-bar" style="background:linear-gradient(90deg, #141d2c, ${col});"></span>
        <span class="num">Yoğun (${maxVal})</span>
      </div>
      <span>Seçili kategori: <strong style="color:${col};">${escapeHtml(c ? c.label : state.activeTopic)}</strong></span>
    `;
  } else {
    legend.innerHTML = `
      <div class="row-gap">
        ${catalogList()
          .map((c) => `<span class="tiny" style="display:inline-flex;align-items:center;gap:5px;"><span class="cat-dot" style="background:${c.color}"></span>${escapeHtml(c.label.split(" & ")[0])}</span>`)
          .join("")}
      </div>
      <span class="tiny">Renk = İldeki baskın sorun · Koyuluk = Yoğunluk (Maks: <span class="num">${maxVal}</span>)</span>
    `;
  }
}

function selectCity(name, fromUserTap = false) {
  state.selectedCityName = name;
  const quickSel = document.getElementById("quickJumpCitySelect");
  if (quickSel) quickSel.value = name;
  updateMapChoropleth();
  renderCityInspector();

  const mobBanner = document.getElementById("mobileCityBanner");
  const mobText = document.getElementById("mobileCityBannerText");
  if (mobBanner && mobText && fromUserTap) {
    const m = metricForProvince(name);
    mobText.innerHTML = `<strong>${escapeHtml(name)}</strong> · <span class="num">${m.total}</span> kayıt · <span style="color:${m.color};">${escapeHtml(m.dominant_label)}</span>`;
    mobBanner.classList.remove("hidden");
  }
}

function renderCityInspector() {
  const box = document.getElementById("cityInspector");
  if (!box || !window.TURKEY_MAP_DATA || !state.analytics) return;

  const provMeta = window.TURKEY_MAP_DATA.provinces.find((p) => p.name === state.selectedCityName)
    || window.TURKEY_MAP_DATA.provinces.find((p) => p.plate === "34");
  const rec = (state.analytics.by_province && state.analytics.by_province[provMeta.name]) || null;
  const total = rec ? rec.total : 0;
  const cats = catalogList();
  const maxCatVal = rec ? Math.max(1, ...Object.values(rec.topics || {})) : 1;

  // Compute rank among 81 provinces & national topic share comparison
  const rankIdx = (state.analytics.provinces || []).findIndex((p) => p.province_name === provMeta.name);
  const rankBadge = rankIdx >= 0 ? `Türkiye #${rankIdx + 1} / 81` : "Kayıt bekleniyor";
  const natTopicPct = {};
  (state.analytics.topic_totals || []).forEach((t) => { natTopicPct[t.topic_key] = t.share_pct || 0; });

  const domCat = rec && rec.dominant_topic ? catalogMap()[rec.dominant_topic] : null;

  const breakdownHtml = cats.map((c) => {
    const cnt = (rec && rec.topics && rec.topics[c.key]) || 0;
    const pct = total ? Math.round((cnt / total) * 100) : 0;
    const natPct = Math.round(natTopicPct[c.key] || 0);
    const diff = pct - natPct;
    const diffText = total ? (diff > 0 ? `TR ort. +${diff}p` : diff < 0 ? `TR ort. ${diff}p` : "TR ort.") : "";
    const w = total ? Math.max(cnt ? 6 : 0, Math.round((cnt / maxCatVal) * 100)) : 0;
    return `
      <div class="bar-row">
        <div class="clean-header" style="margin-bottom:0;font-size:0.81rem;">
          <span style="display:inline-flex;align-items:center;gap:6px;">
            <span class="cat-dot" style="background:${c.color};"></span>${escapeHtml(c.label)}
          </span>
          <strong class="num">${cnt} <span class="muted tiny">(%${pct}${diffText ? ` · ${diffText}` : ""})</span></strong>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${w}%;background:${c.color};"></div>
        </div>
      </div>
    `;
  }).join("");

  box.innerHTML = `
    <div class="city-header">
      <div class="plate-badge">${provMeta.plate}</div>
      <div style="flex:1;">
        <div class="clean-header" style="margin-bottom:2px;">
          <h3 style="margin-bottom:0;">${escapeHtml(provMeta.name)}</h3>
          <span class="pill tiny num">${escapeHtml(rankBadge)}</span>
        </div>
        <div class="muted tiny">${escapeHtml(regionNameFor(provMeta.region))} · ${total > 0 ? `<strong class="num" style="color:var(--text);">${total} anonim kayıt</strong> (%${rec.share_pct})` : "Henüz kayıt girilmemiş"}</div>
      </div>
    </div>

    ${rec && rec.dominant_label
      ? `<div class="row-gap">
           <span class="pill" style="border-color:${rec.dominant_color}55;color:${rec.dominant_color};background:${rec.dominant_color}18;">
             <span class="cat-dot" style="background:${rec.dominant_color};"></span>Baskın sorun: ${escapeHtml(rec.dominant_label)}
           </span>
           <button type="button" id="jumpToCatFromCityBtn" class="act-btn tiny">Katalog Çözümü →</button>
         </div>`
      : `<div class="muted small">Bu il için henüz gönüllü anonim kayıt eklenmedi.</div>`}

    <div class="stack-sm">${breakdownHtml}</div>

    ${domCat
      ? `<div class="sub-card tiny">
           <strong style="color:${domCat.color};">${escapeHtml(provMeta.name)} İçin Öne Çıkan İlk Adım:</strong>
           <div class="muted" style="margin-top:3px;">${escapeHtml(domCat.first_steps[0] || "")}</div>
         </div>`
      : ""}

    <hr class="sep" style="margin:4px 0;" />

    <form id="quickCityContribForm" class="stack-sm">
      <label class="tiny muted">${escapeHtml(provMeta.name)} için anonim sorun bildirimi ekle (kimlik/IP tutulmaz):
        <select id="quickCityTopic">
          ${cats.map((c) => `<option value="${c.key}">${escapeHtml(c.label)}</option>`).join("")}
        </select>
      </label>
      <button type="submit" class="btn btn-primary btn-sm">+ ${escapeHtml(provMeta.name)} İçin Anonim Kayıt Ekle</button>
      <div id="quickCityMsg" class="feedback hidden"></div>
    </form>

    <div class="optional-box tiny muted">
      <strong style="color:var(--text-soft);">Yerel &amp; Resmî Kanallar:</strong> ${escapeHtml(provMeta.name)} Barosu Adli Yardım Bürosu, ${escapeHtml(provMeta.name)} ŞÖNİM Müdürlüğü, <strong>Alo 183</strong>, <strong>KADES</strong> ve acil durumda <strong>112</strong>.
    </div>
  `;

  const jumpBtn = document.getElementById("jumpToCatFromCityBtn");
  if (jumpBtn) {
    jumpBtn.onclick = () => {
      switchView("catalog");
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  }

  document.getElementById("quickCityContribForm").onsubmit = async (e) => {
    e.preventDefault();
    const topic = document.getElementById("quickCityTopic").value;
    await api("/api/analytics/contribute", {
      method: "POST",
      body: JSON.stringify({
        region_key: provMeta.region,
        province_name: provMeta.name,
        topic_key: topic,
      }),
    });
    await reloadAnalytics();
    const msg = document.getElementById("quickCityMsg");
    if (msg) showFeedback(msg, `${provMeta.name} için anonim kayıt eklendi.`, true);
  };
}

function renderRegionOverview() {
  const regBox = document.getElementById("regionRankings");
  const topBox = document.getElementById("topicDistribution");
  const a = state.analytics;
  if (!a) return;

  const maxR = Math.max(1, ...a.regions.map((r) => r.total));
  regBox.innerHTML = a.regions.map((r) => `
    <div class="region-mini-card" data-jump-region="${r.region_key}">
      <div class="clean-header" style="margin-bottom:6px;flex-wrap:nowrap;gap:6px;">
        <strong class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.rank}. ${escapeHtml(r.region_name.replace(" Bölgesi", ""))}</strong>
        <span class="pill tiny num" style="flex-shrink:0;">${r.total} (%${r.share_pct})</span>
      </div>
      <div class="bar-track" style="margin-bottom:7px;">
        <div class="bar-fill" style="width:${Math.round((r.total / maxR) * 100)}%;background:${r.top_topic ? r.top_topic.color : "#3ec6ad"};"></div>
      </div>
      <div class="tiny muted">Öne çıkan: <span style="color:var(--text-soft);">${r.top_topic ? escapeHtml(r.top_topic.topic_label) : "—"}</span></div>
    </div>
  `).join("");

  regBox.querySelectorAll("[data-jump-region]").forEach((card) => {
    card.onclick = () => {
      state.activeRegion = card.dataset.jumpRegion;
      refreshMapView();
      document.getElementById("turkeyMapContainer").scrollIntoView({ behavior: "smooth", block: "center" });
    };
  });

  topBox.innerHTML = a.topic_totals.map((t) => `
    <div class="bar-row">
      <div class="clean-header" style="margin-bottom:0;font-size:0.84rem;">
        <span style="display:inline-flex;align-items:center;gap:7px;">
          <span class="cat-dot" style="background:${t.color};"></span>${escapeHtml(t.topic_label)}
        </span>
        <strong class="num">${t.total} <span class="muted tiny">(%${t.share_pct})</span></strong>
      </div>
      <div class="bar-track bar-track-lg">
        <div class="bar-fill" style="width:${t.share_pct}%;background:${t.color};"></div>
      </div>
    </div>
  `).join("");
}

function renderCityCatalog() {
  const tbody = document.getElementById("cityCatalogBody");
  const mobCards = document.getElementById("cityCatalogMobileCards");
  const countEl = document.getElementById("cityCatalogCount");
  if (!tbody || !window.TURKEY_MAP_DATA || !state.analytics) return;

  const cats = catalogList();
  const q = state.cityQuery.trim().toLocaleLowerCase("tr");
  let rows = window.TURKEY_MAP_DATA.provinces.map((p) => {
    const rec = state.analytics.by_province[p.name] || null;
    const total = rec ? rec.total : 0;
    const topics = rec ? rec.topics : {};
    const domTopic = rec ? rec.dominant_topic : "";
    const domLabel = rec ? rec.dominant_label : "Kayıt yok";
    const domColor = rec ? rec.dominant_color : "#64748b";
    const topicVal = state.cityFilterTopic ? (topics[state.cityFilterTopic] || 0) : total;
    return { ...p, total, topics, domTopic, domLabel, domColor, topicVal };
  });

  if (q) {
    rows = rows.filter((r) =>
      r.name.toLocaleLowerCase("tr").includes(q) ||
      r.plate.includes(q) ||
      regionNameFor(r.region).toLocaleLowerCase("tr").includes(q)
    );
  }
  if (state.cityFilterRegion) rows = rows.filter((r) => r.region === state.cityFilterRegion);
  if (state.cityFilterTopic) rows = rows.filter((r) => r.topicVal > 0);
  if (state.onlyWithData) rows = rows.filter((r) => r.total > 0);

  if (state.sortCities === "count_desc") {
    rows.sort((a, b) => (b.topicVal - a.topicVal) || a.plate.localeCompare(b.plate));
  } else if (state.sortCities === "plate_asc") {
    rows.sort((a, b) => a.plate.localeCompare(b.plate));
  } else if (state.sortCities === "name_asc") {
    rows.sort((a, b) => a.name.localeCompare(b.name, "tr"));
  }

  const maxTotal = Math.max(1, ...rows.map((r) => r.total));
  countEl.textContent = `${rows.length} / 81 il listeleniyor · Her ilin 5 sorun kategorisi dağılımı`;

  const makeStackSegs = (r) =>
    r.total > 0
      ? cats.map((c) => {
          const v = r.topics[c.key] || 0;
          if (!v) return "";
          return `<span title="${escapeHtml(c.label)}: ${v}" style="width:${(v / r.total) * 100}%;background:${c.color};"></span>`;
        }).join("")
      : "";

  tbody.innerHTML = rows.length ? rows.map((r) => `
      <tr data-pick-city="${escapeHtml(r.name)}">
        <td class="num muted">${r.plate}</td>
        <td><strong>${escapeHtml(r.name)}</strong></td>
        <td class="muted small">${escapeHtml(regionNameFor(r.region).replace(" Bölgesi", ""))}</td>
        <td class="num"><strong>${state.cityFilterTopic ? r.topicVal : r.total}</strong>${state.cityFilterTopic ? ` <span class="tiny muted">/ ${r.total}</span>` : ""}</td>
        <td>
          ${r.total > 0
            ? `<span class="pill" style="border-color:${r.domColor}55;color:${r.domColor};background:${r.domColor}14;"><span class="cat-dot" style="background:${r.domColor};"></span>${escapeHtml(r.domLabel)}</span>`
            : `<span class="tiny muted">Kayıt yok</span>`}
        </td>
        <td>
          <div class="stacked-bar" style="width:${Math.max(r.total ? 36 : 0, Math.round((r.total / maxTotal) * 130))}px;">${makeStackSegs(r)}</div>
        </td>
        <td style="text-align:right;">
          <button type="button" class="btn btn-ghost btn-sm">Haritada Gör</button>
        </td>
      </tr>
    `).join("") : `<tr><td colspan="7" class="muted" style="text-align:center;padding:22px;">Aramana uyan il bulunamadı.</td></tr>`;

  if (mobCards) {
    mobCards.innerHTML = rows.length ? rows.map((r) => `
      <article class="city-mob-card" data-pick-city="${escapeHtml(r.name)}">
        <div class="clean-header" style="margin-bottom:0;">
          <div class="row-gap">
            <span class="pill tiny num">${r.plate}</span>
            <strong>${escapeHtml(r.name)}</strong>
            <span class="tiny muted">· ${escapeHtml(regionNameFor(r.region).replace(" Bölgesi", ""))}</span>
          </div>
          <strong class="num">${r.total} kayıt</strong>
        </div>
        <div class="stacked-bar" style="width:100%;height:8px;">${makeStackSegs(r)}</div>
        <div class="row-gap">
          ${cats.map((c) => {
            const v = r.topics[c.key] || 0;
            return v ? `<span class="tiny muted" style="display:inline-flex;align-items:center;gap:4px;"><span class="cat-dot" style="background:${c.color};"></span>${escapeHtml(c.label.split(" & ")[0])}: <strong style="color:var(--text);">${v}</strong></span>` : "";
          }).join("")}
        </div>
      </article>
    `).join("") : `<div class="card-elevated muted" style="text-align:center;">Aramana uyan il bulunamadı.</div>`;
  }

  document.querySelectorAll("[data-pick-city]").forEach((el) => {
    el.onclick = () => {
      state.selectedCityName = el.dataset.pickCity;
      switchView("map");
      refreshMapView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  });
}

function renderProblemCatalog() {
  const grid = document.getElementById("problemCatalogGrid");
  if (!grid || !state.analytics) return;

  const totalsMap = {};
  state.analytics.topic_totals.forEach((t) => { totalsMap[t.topic_key] = t; });

  grid.innerHTML = catalogList().map((c) => {
    const stat = totalsMap[c.key] || { total: 0, share_pct: 0 };
    const topCities = [...state.analytics.provinces]
      .filter((p) => (p.topics[c.key] || 0) > 0)
      .sort((a, b) => (b.topics[c.key] || 0) - (a.topics[c.key] || 0))
      .slice(0, 5);

    return `
      <article class="problem-card" style="border-top-color:${c.color};">
        <div class="clean-header" style="margin-bottom:0;">
          <h3 style="display:flex;align-items:center;gap:8px;">
            <span class="cat-dot" style="background:${c.color};width:10px;height:10px;"></span>${escapeHtml(c.label)}
          </h3>
          <span class="pill num" style="border-color:${c.color}55;color:${c.color};">${stat.total} kayıt · %${stat.share_pct}</span>
        </div>
        <p class="small muted">${escapeHtml(c.description)}</p>

        <div class="tiny" style="color:var(--text-soft);font-weight:680;">Sık Görülen Durumlar</div>
        <ul>${c.examples.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>

        <div class="tiny" style="color:var(--text-soft);font-weight:680;">Önerilen İlk Adımlar</div>
        <ul>${c.first_steps.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>

        <div class="row-gap" style="margin-top:2px;">
          ${c.channels.map((ch) => `<span class="pill tiny">${escapeHtml(ch)}</span>`).join("")}
        </div>

        <hr class="sep" style="margin:6px 0;" />

        <div class="clean-header" style="margin-bottom:0;">
          <div class="row-gap">
            <span class="tiny muted">En yoğun iller:</span>
            ${topCities.map((tc) => `<button type="button" class="act-btn" data-cat-city="${escapeHtml(tc.province_name)}" data-cat-topic="${c.key}">${escapeHtml(tc.province_name)} (${tc.topics[c.key]})</button>`).join("")}
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-filter-topic="${c.key}">Haritada Filtrele →</button>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-filter-topic]").forEach((btn) => {
    btn.onclick = () => {
      state.activeTopic = btn.dataset.filterTopic;
      state.activeRegion = "";
      switchView("map");
      refreshMapView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  });

  grid.querySelectorAll("[data-cat-city]").forEach((btn) => {
    btn.onclick = () => {
      state.activeTopic = btn.dataset.catTopic;
      state.selectedCityName = btn.dataset.catCity;
      switchView("map");
      refreshMapView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  });
}

function renderResearch() {
  const data = state.research;
  if (!data) return;

  document.getElementById("resPreCount").textContent = String(data.pre_count);
  document.getElementById("resPostCount").textContent = String(data.post_count);
  document.getElementById("resPairedCount").textContent = String(data.paired_count);

  document.getElementById("researchMetrics").innerHTML = data.comparisons.map((c) => {
    const sign = c.delta > 0 ? "+" : "";
    return `
      <div class="card-elevated" style="padding:12px 14px;">
        <div class="clean-header" style="margin-bottom:8px;">
          <strong class="small">${escapeHtml(c.label)}</strong>
          <span class="delta-pill ${c.delta < 0 ? "neg" : ""} num">${sign}${c.delta}</span>
        </div>
        <div class="bar-row" style="margin-bottom:6px;">
          <div class="tiny muted" style="display:flex;justify-content:space-between;"><span>Ön-Test</span><span class="num">${c.pre_mean} / 5</span></div>
          <div class="bar-track"><div class="bar-fill bar-fill-pre" style="width:${(c.pre_mean / 5) * 100}%;"></div></div>
        </div>
        <div class="bar-row">
          <div class="tiny" style="display:flex;justify-content:space-between;color:var(--accent);"><span>Son-Test</span><span class="num">${c.post_mean} / 5</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${(c.post_mean / 5) * 100}%;"></div></div>
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("researchNotes").innerHTML = data.recent_notes.length
    ? data.recent_notes.map((n) => `
        <div class="sub-card small">
          <span class="pill tiny">${n.phase === "pre" ? "Ön-Test" : "Son-Test"}</span>
          <span style="margin-left:6px;color:var(--text-soft);">${escapeHtml(n.note)}</span>
        </div>
      `).join("")
    : `<p class="muted small">Henüz geri bildirim notu eklenmemiş.</p>`;
}

function refreshMapView() {
  renderKPIs();
  renderFilters();
  updateMapChoropleth();
  renderCityInspector();
  renderRegionOverview();
}

async function reloadAnalytics() {
  state.analytics = await api("/api/analytics/regional");
  refreshMapView();
  if (state.view === "cities") renderCityCatalog();
  if (state.view === "catalog") renderProblemCatalog();
}

async function reloadResearch() {
  state.research = await api("/api/research/summary");
  renderResearch();
}

function toggleCamouflage(on) {
  state.isCamouflaged = on;
  const root = document.getElementById("sanctuaryRoot");
  const camo = document.getElementById("camouflageView");
  if (on) {
    root.classList.add("hidden");
    camo.classList.remove("hidden");
    camo.setAttribute("aria-hidden", "false");
    document.title = "Süzme Mercimek Çorbası Tarifi - Günlük Mutfak";
  } else {
    camo.classList.add("hidden");
    camo.setAttribute("aria-hidden", "true");
    root.classList.remove("hidden");
    document.title = state.originalTitle;
  }
}

function bindEvents() {
  document.querySelectorAll(".mode-btn[data-view]").forEach((btn) => {
    btn.onclick = () => switchView(btn.dataset.view);
  });
  document.querySelectorAll("[data-mob-view]").forEach((btn) => {
    btn.onclick = () => switchView(btn.dataset.mobView);
  });

  document.getElementById("themeCycleBtn").onclick = cycleTheme;

  document.getElementById("mapZoomInBtn").onclick = () => zoomMapBy(1.38);
  document.getElementById("mapZoomOutBtn").onclick = () => zoomMapBy(1 / 1.38);
  document.getElementById("mapZoomResetBtn").onclick = () => {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    applySvgZoomBox();
  };

  const quickJump = document.getElementById("quickJumpCitySelect");
  if (quickJump && window.TURKEY_MAP_DATA) {
    const sortedProvs = [...window.TURKEY_MAP_DATA.provinces].sort((a, b) => a.plate.localeCompare(b.plate));
    quickJump.innerHTML = `<option value="">Hızlı İl Seç (01–81)...</option>` +
      sortedProvs.map((p) => `<option value="${escapeHtml(p.name)}">${p.plate} — ${escapeHtml(p.name)}</option>`).join("");
    quickJump.onchange = (e) => {
      const val = e.target.value;
      if (!val) return;
      const pMeta = window.TURKEY_MAP_DATA.provinces.find((p) => p.name === val);
      if (pMeta && state.zoom > 1.05) {
        const [, , bw, bh] = state.baseBox;
        state.panX = pMeta.cx - (bw / state.zoom) / 2;
        state.panY = pMeta.cy - (bh / state.zoom) / 2;
        applySvgZoomBox();
      }
      selectCity(val, true);
    };
  }

  const scrollInsp = document.getElementById("scrollToInspectorBtn");
  if (scrollInsp) {
    scrollInsp.onclick = () => {
      document.getElementById("cityInspector").scrollIntoView({ behavior: "smooth", block: "start" });
    };
  }

  document.getElementById("toggleLabelsChk").onchange = (e) => {
    state.showLabels = e.target.checked;
    updateMapChoropleth();
  };

  document.getElementById("citySearchInput").oninput = (e) => {
    state.cityQuery = e.target.value;
    renderCityCatalog();
  };
  document.getElementById("cityRegionSelect").onchange = (e) => {
    state.cityFilterRegion = e.target.value;
    renderCityCatalog();
  };
  document.getElementById("cityTopicSelect").onchange = (e) => {
    state.cityFilterTopic = e.target.value;
    renderCityCatalog();
  };
  document.getElementById("citySortSelect").onchange = (e) => {
    state.sortCities = e.target.value;
    renderCityCatalog();
  };
  document.getElementById("onlyWithDataChk").onchange = (e) => {
    state.onlyWithData = e.target.checked;
    renderCityCatalog();
  };

  document.getElementById("surveyForm").onsubmit = async (e) => {
    e.preventDefault();
    const fb = document.getElementById("surveyFeedback");
    try {
      await api("/api/research/survey", {
        method: "POST",
        body: JSON.stringify({
          anonymous_code: document.getElementById("surveyCode").value,
          phase: document.getElementById("surveyPhase").value,
          safety_score: Number(document.getElementById("qSafety").value),
          help_seeking_score: Number(document.getElementById("qHelp").value),
          legal_awareness_score: Number(document.getElementById("qLegal").value),
          emotional_relief_score: Number(document.getElementById("qRelief").value),
          feedback_note: document.getElementById("surveyNote").value,
        }),
      });
      document.getElementById("surveyNote").value = "";
      showFeedback(fb, "Kaydedildi — analiz özeti güncellendi.", true);
      await reloadResearch();
    } catch (err) {
      showFeedback(fb, err.message, false);
    }
  };

  document.getElementById("panicBtn").onclick = () => toggleCamouflage(true);
  document.getElementById("restoreSanctuaryBtn").onclick = () => toggleCamouflage(false);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggleCamouflage(!state.isCamouflaged);
  });

  document.addEventListener("click", (e) => {
    const csvLink = e.target.closest("[data-csv-export]");
    if (csvLink && typeof window.guvenliAlanDownloadCsv === "function") {
      e.preventDefault();
      window.guvenliAlanDownloadCsv(csvLink.dataset.csvExport);
    }
  });

  const resetBtn = document.getElementById("resetDemoBtn");
  if (resetBtn) {
    if (typeof window.guvenliAlanResetDemo === "function") {
      resetBtn.classList.remove("hidden");
      resetBtn.onclick = async () => {
        window.guvenliAlanResetDemo();
        await Promise.all([reloadAnalytics(), reloadResearch()]);
      };
    }
  }
}

async function init() {
  initTheme();
  state.meta = await api("/api/bootstrap");
  const rSel = document.getElementById("cityRegionSelect");
  rSel.innerHTML = `<option value="">Tüm bölgeler (7)</option>` +
    state.meta.regions.map((r) => `<option value="${r.key}">${escapeHtml(r.name)}</option>`).join("");

  const tSel = document.getElementById("cityTopicSelect");
  tSel.innerHTML = `<option value="">Tüm sorun türleri (5)</option>` +
    (state.meta.problem_catalog || []).map((c) => `<option value="${c.key}">${escapeHtml(c.label)}</option>`).join("");

  const demoTag = document.getElementById("demoModeFooter");
  if (demoTag && typeof window.guvenliAlanStaticApi === "function") {
    demoTag.textContent = "Statik güvenli mod · Veriler yalnızca cihazında (localStorage) tutulur";
  }

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  bindEvents();
  await Promise.all([reloadAnalytics(), reloadResearch()]);
}

init().catch((err) => console.error("Analiz init error:", err));
