/* Güvenli Alan — Standalone 81-Province Interactive Turkey Map, City Analysis & Problem Catalogue
   Theme-aware (Sade / Lavanta × Siyah OLED / Açık), True 2-finger pinch-zoom & double-tap zoom for iOS Safari / Android */
(function () {
  const { icon } = window.GAArt;

  const state = {
    meta: null,
    analytics: null,
    research: null,
    view: "map",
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

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  async function api(url, options = {}) {
    const apiBase = window.GASync && typeof window.GASync.getApiBase === "function" ? window.GASync.getApiBase() : "";
    if (!apiBase && typeof window.guvenliAlanStaticApi === "function") {
      return window.guvenliAlanStaticApi(url, options);
    }
    const targetUrl = apiBase ? `${apiBase}${url}` : url;
    const res = await fetch(targetUrl, {
      credentials: apiBase ? "include" : "same-origin",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Bir hata oluştu.");
    return data;
  }

  function escapeHtml(text) {
    const d = document.createElement("div");
    d.textContent = text ?? "";
    return d.innerHTML;
  }

  function showFeedback(el, msg, isOk = true) {
    if (!el) return;
    el.textContent = msg;
    el.className = `feedback ${isOk ? "ok" : "err"}`;
    el.classList.remove("hidden");
  }

  function getThemeMapVars() {
    const cs = getComputedStyle(document.documentElement);
    return {
      empty: (cs.getPropertyValue("--map-empty") || "#161519").trim(),
      r: parseInt(cs.getPropertyValue("--map-base-r"), 10) || 22,
      g: parseInt(cs.getPropertyValue("--map-base-g"), 10) || 21,
      b: parseInt(cs.getPropertyValue("--map-base-b"), 10) || 25,
    };
  }

  function hexToRgb(hex) {
    const h = (hex || "#3ec6ad").replace("#", "");
    return [
      parseInt(h.slice(0, 2), 16) || 62,
      parseInt(h.slice(2, 4), 16) || 198,
      parseInt(h.slice(4, 6), 16) || 173,
    ];
  }

  function blendWithThemeBase(hex, ratio) {
    const t = Math.max(0.24, Math.min(1, ratio));
    const [r, g, b] = hexToRgb(hex);
    const base = getThemeMapVars();
    const mr = Math.round(base.r + (r - base.r) * t);
    const mg = Math.round(base.g + (g - base.g) * t);
    const mb = Math.round(base.b + (b - base.b) * t);
    return `rgb(${mr}, ${mg}, ${mb})`;
  }

  function catalogList() {
    return (state.analytics?.problem_catalog) || (state.meta?.problem_catalog) || [];
  }
  function catalogMap() {
    const m = {};
    catalogList().forEach((c) => { m[c.key] = c; });
    return m;
  }
  function regionNameFor(key) {
    const found = (state.meta?.regions || []).find((r) => r.key === key);
    return found ? found.name : key;
  }
  function shortTopicLabel(label) {
    if (!label) return "";
    if (label.startsWith("Psikolojik")) return "Psikolojik";
    if (label.startsWith("Hukuki")) return "Hukuki";
    if (label.startsWith("Şiddet")) return "Güvenlik";
    if (label.startsWith("Ekonomik")) return "Ekonomi";
    if (label.startsWith("Sohbet")) return "Dayanışma";
    return label.split(" & ")[0];
  }

  function metricForProvince(pName) {
    const rec = state.analytics?.by_province?.[pName] || null;
    if (!rec) return { total: 0, value: 0, color: getThemeMapVars().empty, dominant_topic: "", dominant_label: "Kayıt yok", share_pct: 0, topics: {} };
    if (state.activeTopic) {
      const cat = catalogMap()[state.activeTopic];
      return { ...rec, value: rec.topics?.[state.activeTopic] || 0, color: cat ? cat.color : "#3ec6ad" };
    }
    return { ...rec, value: rec.total, color: rec.dominant_color || "#3ec6ad" };
  }

  function hydrateIcons() {
    $("#navIcMap").innerHTML = icon("map", 17);
    $("#navIcCities").innerHTML = icon("list", 17);
    $("#navIcCatalog").innerHTML = icon("grid", 17);
    $("#navIcResearch").innerHTML = icon("poll", 17);

    $("#hdrBackIcon").innerHTML = icon("back", 15);
    $("#csvExportIconBtn").innerHTML = icon("download", 18);
    $("#panicBtn").innerHTML = icon("hide", 19);
    $("#mapZoomInBtn").innerHTML = icon("plus", 16);
    $("#mapZoomOutBtn").innerHTML = icon("minus", 16);

    $("#mobMapTab").innerHTML = `${icon("map", 20)}<span>Harita</span>`;
    $("#mobCitiesTab").innerHTML = `${icon("list", 20)}<span>81 İl</span>`;
    $("#mobCatalogTab").innerHTML = `${icon("grid", 20)}<span>Katalog</span>`;
    $("#mobResearchTab").innerHTML = `${icon("poll", 20)}<span>Ölçek</span>`;
    $("#mobCommunityLink").innerHTML = `${icon("back", 20)}<span>Paylaşım</span>`;
  }

  function switchView(view) {
    state.view = view;
    $$(".nav-tab[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    $$("[data-mob-view]").forEach((b) => b.classList.toggle("active", b.dataset.mobView === view));
    $$(".panel").forEach((p) => p.classList.toggle("active", p.id === `view-${view}`));
    if (view === "cities") renderCityCatalog();
    if (view === "catalog") renderProblemCatalog();
    if (view === "research") renderResearch();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderKPIs() {
    const a = state.analytics;
    if (!a) return;
    const topRegion = a.regions[0];
    const topTopic = a.topic_totals[0];
    const cat = topTopic ? catalogMap()[topTopic.topic_key] : null;
    const coverage = Math.round(((a.active_provinces || 0) / 81) * 100);

    $("#kpiTotal").textContent = a.grand_total.toLocaleString("tr-TR");
    $("#kpiTotalSub").textContent = "Profilden kopuk sayaç";
    $("#kpiCoverage").textContent = `${a.active_provinces} / 81`;
    $("#kpiCoverageSub").textContent = `Türkiye kapsamı %${coverage}`;
    $("#kpiTopRegion").textContent = topRegion ? topRegion.region_name.replace(" Bölgesi", "") : "—";
    $("#kpiTopRegionSub").textContent = topRegion ? `${topRegion.total} kayıt (%${topRegion.share_pct})` : "—";
    $("#kpiTopTopic").innerHTML = topTopic
      ? `<span class="cat-dot" style="background:${cat ? cat.color : "#3ec6ad"};margin-right:7px;"></span>${escapeHtml(shortTopicLabel(topTopic.topic_label))}`
      : "—";
    $("#kpiTopTopicSub").textContent = topTopic ? `${topTopic.total} kayıt (%${topTopic.share_pct})` : "";
  }

  function renderFilters() {
    const topicBar = $("#mapTopicFilters");
    topicBar.innerHTML = `<span class="filter-label">Sorun:</span>` +
      `<button type="button" class="chip${state.activeTopic === "" ? " active" : ""}" data-tf="">Tümü (Baskın)</button>` +
      catalogList().map((c) => `
        <button type="button" class="chip${state.activeTopic === c.key ? " active" : ""}" data-tf="${c.key}" ${state.activeTopic === c.key ? `style="border-color:${c.color};"` : ""}>
          <span class="cat-dot" style="background:${c.color};"></span>${escapeHtml(shortTopicLabel(c.label))}
        </button>`).join("");
    topicBar.querySelectorAll("[data-tf]").forEach((b) => {
      b.onclick = () => { state.activeTopic = b.dataset.tf; refreshMapView(); };
    });

    const regBar = $("#mapRegionFilters");
    regBar.innerHTML = `<span class="filter-label">Bölge:</span>` +
      `<button type="button" class="chip${state.activeRegion === "" ? " active" : ""}" data-rf="">Tümü</button>` +
      (state.meta?.regions || []).map((r) => `
        <button type="button" class="chip${state.activeRegion === r.key ? " active" : ""}" data-rf="${r.key}">${escapeHtml(r.name.replace(" Bölgesi", ""))}</button>`).join("");
    regBar.querySelectorAll("[data-rf]").forEach((b) => {
      b.onclick = () => { state.activeRegion = b.dataset.rf; refreshMapView(); };
    });
  }

  /* ================= SVG ZOOM, PAN, 2-FINGER PINCH & DOUBLE-TAP ================= */
  function applySvgZoomBox() {
    const wrap = $("#turkeyMapContainer");
    const svg = wrap ? wrap.querySelector("svg") : null;
    if (!svg) return;
    const [, , bw, bh] = state.baseBox;
    const vw = bw / state.zoom;
    const vh = bh / state.zoom;
    state.panX = Math.max(0, Math.min(Math.max(0, bw - vw), state.panX));
    state.panY = Math.max(0, Math.min(Math.max(0, bh - vh), state.panY));
    svg.setAttribute("viewBox", `${state.panX.toFixed(2)} ${state.panY.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`);
    wrap.classList.toggle("is-zoomed", state.zoom > 1.02);
  }

  function zoomMapBy(factor, focusCx = null, focusCy = null) {
    const [, , bw, bh] = state.baseBox;
    const prevZoom = state.zoom;
    const nextZoom = Math.max(1, Math.min(4.5, Math.round(prevZoom * factor * 100) / 100));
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
    const wrap = $("#turkeyMapContainer");
    if (!wrap || !window.TURKEY_MAP_DATA || wrap.dataset.built === "1") return;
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
    const gLabels = document.createElementNS(ns, "g");
    const tooltip = $("#mapTooltip");
    const isCoarse = () => window.matchMedia?.("(pointer: coarse)").matches;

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
        if (isCoarse()) return;
        const m = metricForProvince(prov.name);
        const cat = state.activeTopic ? catalogMap()[state.activeTopic] : catalogMap()[m.dominant_topic];
        const topicLine = state.activeTopic
          ? `${escapeHtml(cat ? cat.label : state.activeTopic)}: <strong>${m.value}</strong>`
          : m.total > 0
            ? `Baskın: <strong style="color:${m.color};">${escapeHtml(m.dominant_label)}</strong>`
            : `<span class="muted">Henüz kayıt yok</span>`;
        tooltip.innerHTML = `
          <div class="between" style="margin-bottom:4px;"><strong>${escapeHtml(prov.name)}</strong><span class="pill num">${prov.plate}</span></div>
          <div class="tiny muted" style="margin-bottom:4px;">${escapeHtml(regionNameFor(prov.region))}</div>
          <div class="num">Toplam: <strong>${m.total}</strong> ${m.total > 0 ? `<span class="muted tiny">(%${m.share_pct})</span>` : ""}</div>
          <div class="tiny">${topicLine}</div>`;
        tooltip.classList.remove("hidden");
        const rect = tooltip.getBoundingClientRect();
        let left = clientX + 14;
        let top = clientY + 14;
        if (left + rect.width > window.innerWidth - 10) left = clientX - rect.width - 14;
        if (top + rect.height > window.innerHeight - 10) top = clientY - rect.height - 14;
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

    // Helper: client point to SVG coordinate
    const clientToSvg = (cx, cy) => {
      const rect = wrap.getBoundingClientRect();
      const [, , bw, bh] = state.baseBox;
      const vw = bw / state.zoom;
      const vh = bh / state.zoom;
      return [
        state.panX + ((cx - rect.left) / Math.max(1, rect.width)) * vw,
        state.panY + ((cy - rect.top) / Math.max(1, rect.height)) * vh,
      ];
    };

    // Mouse / single-pointer pan when zoomed
    let dragStart = null;
    wrap.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return; // handled by touch events below for clean pinch
      if (state.zoom <= 1.02) return;
      dragStart = { x: e.clientX, y: e.clientY, px: state.panX, py: state.panY, moved: false };
      wrap.dataset.dragging = "0";
    });
    window.addEventListener("pointermove", (e) => {
      if (!dragStart) return;
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) { dragStart.moved = true; wrap.dataset.dragging = "1"; }
      if (!dragStart.moved) return;
      const rect = wrap.getBoundingClientRect();
      const [, , bw, bh] = state.baseBox;
      state.panX = dragStart.px - dx * ((bw / state.zoom) / Math.max(1, rect.width));
      state.panY = dragStart.py - dy * ((bh / state.zoom) / Math.max(1, rect.height));
      applySvgZoomBox();
    });
    window.addEventListener("pointerup", () => {
      if (!dragStart) return;
      setTimeout(() => { wrap.dataset.dragging = "0"; }, 40);
      dragStart = null;
    });

    // Touch pinch-to-zoom (2 fingers) + 1-finger pan when zoomed + double-tap zoom
    let pinch = null;
    let tPan = null;
    let lastTap = 0;
    const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

    wrap.addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) {
        const [a, b] = [e.touches[0], e.touches[1]];
        const [fx, fy] = clientToSvg((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
        pinch = { startDist: Math.max(10, dist(a, b)), startZoom: state.zoom, fx, fy };
        tPan = null;
        wrap.dataset.dragging = "1";
      } else if (e.touches.length === 1) {
        const now = Date.now();
        if (now - lastTap < 280) {
          const [fx, fy] = clientToSvg(e.touches[0].clientX, e.touches[0].clientY);
          if (state.zoom > 1.2) { state.zoom = 1; state.panX = 0; state.panY = 0; applySvgZoomBox(); }
          else zoomMapBy(2.0, fx, fy);
          lastTap = 0;
          return;
        }
        lastTap = now;
        if (state.zoom > 1.02) {
          tPan = { x: e.touches[0].clientX, y: e.touches[0].clientY, px: state.panX, py: state.panY, moved: false };
          wrap.dataset.dragging = "0";
        }
      }
    }, { passive: true });

    wrap.addEventListener("touchmove", (e) => {
      if (pinch && e.touches.length === 2) {
        e.preventDefault();
        const [a, b] = [e.touches[0], e.touches[1]];
        const midX = (a.clientX + b.clientX) / 2;
        const midY = (a.clientY + b.clientY) / 2;
        const factor = dist(a, b) / pinch.startDist;
        const targetZoom = Math.max(1, Math.min(4.5, pinch.startZoom * factor));
        const rect = wrap.getBoundingClientRect();
        const [, , bw, bh] = state.baseBox;
        const vw = bw / targetZoom;
        const vh = bh / targetZoom;
        const relX = (midX - rect.left) / Math.max(1, rect.width);
        const relY = (midY - rect.top) / Math.max(1, rect.height);
        state.zoom = targetZoom;
        state.panX = pinch.fx - relX * vw;
        state.panY = pinch.fy - relY * vh;
        applySvgZoomBox();
      } else if (tPan && e.touches.length === 1 && state.zoom > 1.02) {
        const dx = e.touches[0].clientX - tPan.x;
        const dy = e.touches[0].clientY - tPan.y;
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
          tPan.moved = true;
          wrap.dataset.dragging = "1";
          e.preventDefault();
        }
        if (tPan.moved) {
          const rect = wrap.getBoundingClientRect();
          const [, , bw, bh] = state.baseBox;
          state.panX = tPan.px - dx * ((bw / state.zoom) / Math.max(1, rect.width));
          state.panY = tPan.py - dy * ((bh / state.zoom) / Math.max(1, rect.height));
          applySvgZoomBox();
        }
      }
    }, { passive: false });

    wrap.addEventListener("touchend", (e) => {
      if (e.touches.length < 2) pinch = null;
      if (e.touches.length === 0) {
        setTimeout(() => { wrap.dataset.dragging = "0"; }, 60);
        tPan = null;
      }
    }, { passive: true });

    // Prevent iOS Safari from zooming the whole page during map pinch gestures
    ["gesturestart", "gesturechange"].forEach((ev) => {
      wrap.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
    });

    // Ctrl/Meta wheel zoom on desktop trackpad/mouse
    wrap.addEventListener("wheel", (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const [fx, fy] = clientToSvg(e.clientX, e.clientY);
      zoomMapBy(e.deltaY < 0 ? 1.2 : 1 / 1.2, fx, fy);
    }, { passive: false });
  }

  function updateMapChoropleth() {
    buildTurkeySvgOnce();
    if (!window.TURKEY_MAP_DATA || !state.analytics) return;
    const base = getThemeMapVars();

    const vals = window.TURKEY_MAP_DATA.provinces.map((p) => {
      if (state.activeRegion && p.region !== state.activeRegion) return 0;
      return metricForProvince(p.name).value;
    });
    const maxVal = Math.max(1, ...vals);

    $$(".tr-province").forEach((g) => {
      const m = metricForProvince(g.dataset.name);
      const dimmed = state.activeRegion !== "" && g.dataset.region !== state.activeRegion;
      g.classList.toggle("dimmed", dimmed);
      g.classList.toggle("selected", g.dataset.name === state.selectedCityName);
      const fill = m.value > 0 ? blendWithThemeBase(m.color, 0.28 + Math.sqrt(m.value / maxVal) * 0.72) : base.empty;
      g.querySelectorAll("path").forEach((p) => p.setAttribute("fill", fill));
    });

    $$(".tr-label").forEach((t) => {
      t.classList.toggle("dimmed", state.activeRegion !== "" && t.dataset.region !== state.activeRegion);
      t.style.display = state.showLabels ? "" : "none";
    });

    const legend = $("#mapLegend");
    if (state.activeTopic) {
      const c = catalogMap()[state.activeTopic];
      const col = c ? c.color : "#3ec6ad";
      legend.innerHTML = `
        <div class="legend-ramp"><span>Az (0)</span><span class="ramp-bar" style="background:linear-gradient(90deg, ${base.empty}, ${col});"></span><span class="num">Yoğun (${maxVal})</span></div>
        <span>Kategori: <strong style="color:${col};">${escapeHtml(c ? c.label : state.activeTopic)}</strong></span>`;
    } else {
      legend.innerHTML = `
        <div class="row-gap">${catalogList().map((c) => `<span class="tiny" style="display:inline-flex;align-items:center;gap:5px;"><span class="cat-dot" style="background:${c.color};"></span>${escapeHtml(shortTopicLabel(c.label))}</span>`).join("")}</div>
        <span class="tiny">Renk = Baskın sorun · Koyuluk = Yoğunluk (Maks: <span class="num">${maxVal}</span>)</span>`;
    }
  }

  function selectCity(name, fromUserTap = false) {
    state.selectedCityName = name;
    const quickSel = $("#quickJumpCitySelect");
    if (quickSel) quickSel.value = name;
    updateMapChoropleth();
    renderCityInspector();
    if (fromUserTap) {
      const m = metricForProvince(name);
      $("#mobileCityBannerText").innerHTML = `<strong>${escapeHtml(name)}</strong> · <span class="num">${m.total}</span> kayıt · <span style="color:${m.color};">${escapeHtml(shortTopicLabel(m.dominant_label))}</span>`;
      $("#mobileCityBanner").classList.remove("hidden");
    }
  }

  function renderCityInspector() {
    const el = $("#cityInspector");
    const a = state.analytics;
    if (!el || !a) return;
    const prov = window.TURKEY_MAP_DATA?.provinces.find((p) => p.name === state.selectedCityName);
    const rec = a.by_province[state.selectedCityName];
    const plate = prov ? prov.plate : (rec?.plate || "—");
    const regionName = prov ? regionNameFor(prov.region) : (rec?.region_name || "");

    const ranked = Object.entries(a.by_province).sort((x, y) => y[1].total - x[1].total);
    const rankIdx = ranked.findIndex(([n]) => n === state.selectedCityName);
    const rankText = rankIdx >= 0 ? `#${rankIdx + 1} / 81` : "—";

    const trTotals = {};
    a.topic_totals.forEach((t) => { trTotals[t.topic_key] = t.share_pct; });

    if (!rec || rec.total === 0) {
      el.innerHTML = `
        <div class="row-gap" style="gap:12px;">
          <span class="inspector-plate num">${plate}</span>
          <div><h3>${escapeHtml(state.selectedCityName)}</h3><div class="tiny muted">${escapeHtml(regionName)}</div></div>
        </div>
        <p class="small muted" style="margin-top:12px;">Bu il için henüz anonim kayıt bulunmuyor.</p>`;
      return;
    }

    const domCat = catalogMap()[rec.dominant_topic];
    el.innerHTML = `
      <div class="stack-sm">
        <div class="between" style="align-items:flex-start;">
          <div class="row-gap" style="gap:12px;">
            <span class="inspector-plate num">${plate}</span>
            <div>
              <h3 style="margin-bottom:2px;">${escapeHtml(state.selectedCityName)}</h3>
              <div class="tiny muted">${escapeHtml(regionName)} · <strong class="num">${rec.total}</strong> kayıt (%${rec.share_pct})</div>
            </div>
          </div>
          <span class="pill num">${rankText}</span>
        </div>

        <div class="row-gap">
          <span class="pill" style="background:var(--surface-2);color:${rec.dominant_color};"><span class="cat-dot" style="background:${rec.dominant_color};"></span>${escapeHtml(rec.dominant_label)}</span>
          <button type="button" class="text-link" id="openCatalogFromInspectorBtn">Katalog çözümü →</button>
        </div>

        <div class="stack-sm" style="margin-top:4px;">
          ${catalogList().map((c) => {
            const cnt = rec.topics[c.key] || 0;
            const pct = rec.total > 0 ? Math.round((cnt / rec.total) * 100) : 0;
            const delta = Math.round(pct - (trTotals[c.key] || 0));
            return `
              <div class="stack-xs" style="gap:4px;">
                <div class="between tiny">
                  <span class="row-gap" style="gap:6px;"><span class="cat-dot" style="background:${c.color};"></span>${escapeHtml(c.label)}</span>
                  <span class="num"><strong>${cnt}</strong> <span class="muted">(%${pct} · TR ${delta >= 0 ? "+" : ""}${delta}p)</span></span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${c.color};"></div></div>
              </div>`;
          }).join("")}
        </div>

        ${domCat?.first_steps?.length ? `
          <div class="sub-card stack-xs" style="margin-top:6px;">
            <strong class="tiny" style="color:${domCat.color};">${escapeHtml(state.selectedCityName)} için öne çıkan ilk adım:</strong>
            <p class="tiny muted">${escapeHtml(domCat.first_steps[0])}</p>
          </div>` : ""}
        ${prov ? `<a class="btn btn-soft btn-sm" style="margin-top:6px;width:100%;" href="./index.html?region=${encodeURIComponent(prov.region)}&province=${encodeURIComponent(state.selectedCityName)}">${escapeHtml(state.selectedCityName)} için anonim paylaşım aç →</a>` : ""}
      </div>`;
    $("#openCatalogFromInspectorBtn").onclick = () => {
      switchView("catalog");
      const target = document.getElementById(`catalog-${rec.dominant_topic}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.classList.add("is-highlighted");
        setTimeout(() => target.classList.remove("is-highlighted"), 2000);
      }
    };
  }

  function renderRegionOverview() {
    const a = state.analytics;
    if (!a) return;
    const maxR = Math.max(1, ...a.regions.map((r) => r.total));
    $("#regionRankings").innerHTML = a.regions.map((r) => `
      <button type="button" class="region-row${state.activeRegion === r.region_key ? " active" : ""}" data-rr="${r.region_key}">
        <div class="between small"><strong>${escapeHtml(r.region_name)}</strong><span class="num">${r.total} (%${r.share_pct})</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((r.total / maxR) * 100)}%;background:var(--accent);"></div></div>
      </button>`).join("");
    $("#regionRankings").querySelectorAll("[data-rr]").forEach((b) => {
      b.onclick = () => {
        state.activeRegion = state.activeRegion === b.dataset.rr ? "" : b.dataset.rr;
        refreshMapView();
      };
    });

    $("#topicDistribution").innerHTML = a.topic_totals.map((t) => {
      const cat = catalogMap()[t.topic_key];
      const col = cat ? cat.color : "#3ec6ad";
      return `
        <div class="stack-xs" style="gap:4px;">
          <div class="between small">
            <span class="row-gap" style="gap:6px;"><span class="cat-dot" style="background:${col};"></span>${escapeHtml(t.topic_label)}</span>
            <span class="num"><strong>${t.total}</strong> <span class="muted">(%${t.share_pct})</span></span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${t.share_pct}%;background:${col};"></div></div>
        </div>`;
    }).join("");
  }

  function renderCityCatalog() {
    const a = state.analytics;
    if (!a || !window.TURKEY_MAP_DATA) return;
    const q = state.cityQuery.trim().toLowerCase();
    let rows = window.TURKEY_MAP_DATA.provinces.map((p) => {
      const rec = a.by_province[p.name] || { total: 0, share_pct: 0, dominant_topic: "", dominant_label: "Kayıt yok", dominant_color: "var(--muted)", topics: {} };
      return { ...p, ...rec, region_name: regionNameFor(p.region) };
    });
    if (q) rows = rows.filter((r) => r.name.toLowerCase().includes(q) || r.plate.includes(q) || r.region_name.toLowerCase().includes(q));
    if (state.cityFilterRegion) rows = rows.filter((r) => r.region === state.cityFilterRegion);
    if (state.cityFilterTopic) rows = rows.filter((r) => (r.topics?.[state.cityFilterTopic] || 0) > 0);
    if (state.onlyWithData) rows = rows.filter((r) => r.total > 0);

    if (state.sortCities === "plate_asc") rows.sort((x, y) => x.plate.localeCompare(y.plate));
    else if (state.sortCities === "name_asc") rows.sort((x, y) => x.name.localeCompare(y.name, "tr"));
    else rows.sort((x, y) => (state.cityFilterTopic ? (y.topics[state.cityFilterTopic] || 0) - (x.topics[state.cityFilterTopic] || 0) : y.total - x.total) || x.plate.localeCompare(y.plate));

    $("#cityCatalogCount").textContent = `${rows.length} / 81 il listeleniyor`;

    const miniBars = (r) => catalogList().map((c) => {
      const pct = r.total > 0 ? ((r.topics[c.key] || 0) / r.total) * 100 : 0;
      return `<span style="width:${pct}%;background:${c.color};" title="${escapeHtml(c.label)}: ${r.topics[c.key] || 0}"></span>`;
    }).join("");

    $("#cityCatalogBody").innerHTML = rows.map((r) => `
      <tr>
        <td class="num muted">${r.plate}</td>
        <td><strong>${escapeHtml(r.name)}</strong></td>
        <td class="muted small">${escapeHtml(r.region_name.replace(" Bölgesi", ""))}</td>
        <td class="num"><strong>${r.total}</strong></td>
        <td><span class="row-gap" style="gap:6px;"><span class="cat-dot" style="background:${r.dominant_color};"></span><span class="small">${escapeHtml(shortTopicLabel(r.dominant_label))}</span></span></td>
        <td><div class="mini-stack-bar">${miniBars(r)}</div></td>
        <td style="text-align:right;"><button class="text-link inspect-city-btn" data-name="${escapeHtml(r.name)}" type="button">Haritada aç →</button></td>
      </tr>`).join("");

    $("#cityCatalogMobileCards").innerHTML = rows.map((r) => `
      <div class="city-mob-card">
        <div class="between">
          <div class="row-gap" style="gap:10px;"><span class="pill num">${r.plate}</span><strong>${escapeHtml(r.name)}</strong></div>
          <span class="num small"><strong>${r.total}</strong> kayıt</span>
        </div>
        <div class="between tiny muted">
          <span>${escapeHtml(r.region_name.replace(" Bölgesi", ""))}</span>
          <span style="color:${r.dominant_color};font-weight:600;">${escapeHtml(shortTopicLabel(r.dominant_label))}</span>
        </div>
        <div class="mini-stack-bar">${miniBars(r)}</div>
        <div style="text-align:right;"><button class="text-link inspect-city-btn" data-name="${escapeHtml(r.name)}" type="button">Haritada aç →</button></div>
      </div>`).join("");

    $$(".inspect-city-btn").forEach((b) => {
      b.onclick = () => {
        switchView("map");
        selectCity(b.dataset.name, false);
        $("#turkeyMapContainer")?.scrollIntoView({ behavior: "smooth", block: "center" });
      };
    });
  }

  function renderProblemCatalog() {
    const a = state.analytics;
    if (!a) return;
    $("#problemCatalogGrid").innerHTML = catalogList().map((c) => {
      const topCities = Object.entries(a.by_province)
        .map(([name, rec]) => ({ name, count: rec.topics[c.key] || 0 }))
        .sort((x, y) => y.count - x.count)
        .slice(0, 4);
      const total = a.topic_totals.find((t) => t.topic_key === c.key)?.total || 0;
      return `
        <article class="problem-card" id="catalog-${escapeHtml(c.key)}" style="border-top-color:${c.color};">
          <div class="between">
            <h3 style="color:${c.color};">${escapeHtml(c.label)}</h3>
            <span class="pill num">${total} kayıt</span>
          </div>
          <p class="small secondary">${escapeHtml(c.summary || "")}</p>
          ${c.signals?.length ? `<div><strong class="tiny muted">SIK GÖRÜLEN BELİRTİLER</strong><ul class="small" style="padding-left:18px;margin-top:4px;">${c.signals.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul></div>` : ""}
          ${c.first_steps?.length ? `<div><strong class="tiny muted">İLK ADIMLAR</strong><ol class="small" style="padding-left:18px;margin-top:4px;">${c.first_steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol></div>` : ""}
          <div class="row-gap" style="margin-top:4px;">
            <span class="tiny muted">Yoğun iller:</span>
            ${topCities.map((tc) => `<button type="button" class="chip cat-city-btn" data-name="${escapeHtml(tc.name)}" style="min-height:28px;font-size:0.76rem;">${escapeHtml(tc.name)} (${tc.count})</button>`).join("")}
          </div>
        </article>`;
    }).join("");
    $$(".cat-city-btn").forEach((b) => {
      b.onclick = () => {
        switchView("map");
        selectCity(b.dataset.name, false);
      };
    });
  }

  function renderResearch() {
    const r = state.research;
    if (!r) return;
    $("#resPreCount").textContent = r.pre_count;
    $("#resPostCount").textContent = r.post_count;
    $("#resPairedCount").textContent = r.paired_count;

    const labels = [
      ["safety_score", "Dijital Güvenlik Algısı"],
      ["help_seeking_score", "Yardım Arama Niyeti"],
      ["legal_awareness_score", "Yasal Hak Farkındalığı"],
      ["emotional_relief_score", "Duygusal Rahatlama"],
    ];
    $("#researchMetrics").innerHTML = labels.map(([k, lbl]) => {
      const m = r.metrics?.[k] || { pre_avg: 0, post_avg: 0, delta: 0 };
      const preW = Math.round((m.pre_avg / 5) * 100);
      const postW = Math.round((m.post_avg / 5) * 100);
      return `
        <div class="surface-card stack-xs">
          <div class="between"><strong class="small">${lbl}</strong><span class="pill pill-accent num">Δ ${m.delta >= 0 ? "+" : ""}${m.delta}</span></div>
          <div class="tiny muted num">Ön-Test: ${m.pre_avg} / 5</div>
          <div class="bar-track"><div class="bar-fill" style="width:${preW}%;background:var(--muted);"></div></div>
          <div class="tiny muted num">Son-Test: ${m.post_avg} / 5</div>
          <div class="bar-track"><div class="bar-fill" style="width:${postW}%;background:var(--accent);"></div></div>
        </div>`;
    }).join("");

    const notes = r.recent_notes || [];
    $("#researchNotes").innerHTML = notes.length
      ? notes.map((n) => `<div class="sub-card tiny"><strong>${escapeHtml(n.anonymous_code)}</strong> (${n.phase === "post" ? "Son" : "Ön"}): ${escapeHtml(n.feedback_note)}</div>`).join("")
      : `<p class="tiny muted">Henüz not yok.</p>`;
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
    if (state.view === "research") renderResearch();
  }

  function toggleCamouflage(on) {
    state.isCamouflaged = on;
    $("#sanctuaryRoot").classList.toggle("hidden", on);
    $("#camouflageView").classList.toggle("hidden", !on);
    $("#camouflageView").setAttribute("aria-hidden", on ? "false" : "true");
    document.title = on ? "Süzme Mercimek Çorbası Tarifi" : state.originalTitle;
  }

  function bindEvents() {
    $$(".nav-tab[data-view]").forEach((b) => (b.onclick = () => switchView(b.dataset.view)));
    $$("[data-mob-view]").forEach((b) => (b.onclick = () => switchView(b.dataset.mobView)));
    $("#themeCycleBtn").onclick = () => window.GATheme.openThemeModal();

    $("#mapZoomInBtn").onclick = () => zoomMapBy(1.38);
    $("#mapZoomOutBtn").onclick = () => zoomMapBy(1 / 1.38);
    $("#mapZoomResetBtn").onclick = () => { state.zoom = 1; state.panX = 0; state.panY = 0; applySvgZoomBox(); };

    const qj = $("#quickJumpCitySelect");
    if (qj && window.TURKEY_MAP_DATA) {
      const sorted = [...window.TURKEY_MAP_DATA.provinces].sort((a, b) => a.plate.localeCompare(b.plate));
      qj.innerHTML = `<option value="">Hızlı İl Seç (01–81)…</option>` +
        sorted.map((p) => `<option value="${escapeHtml(p.name)}">${p.plate} — ${escapeHtml(p.name)}</option>`).join("");
      qj.onchange = (e) => {
        const val = e.target.value;
        if (!val) return;
        const p = window.TURKEY_MAP_DATA.provinces.find((x) => x.name === val);
        if (p && state.zoom > 1.05) {
          const [, , bw, bh] = state.baseBox;
          state.panX = p.cx - (bw / state.zoom) / 2;
          state.panY = p.cy - (bh / state.zoom) / 2;
          applySvgZoomBox();
        }
        selectCity(val, true);
      };
    }

    $("#scrollToInspectorBtn").onclick = () => $("#cityInspector").scrollIntoView({ behavior: "smooth", block: "start" });
    $("#toggleLabelsChk").onchange = (e) => { state.showLabels = e.target.checked; updateMapChoropleth(); };

    $("#citySearchInput").oninput = (e) => { state.cityQuery = e.target.value; renderCityCatalog(); };
    $("#cityRegionSelect").onchange = (e) => { state.cityFilterRegion = e.target.value; renderCityCatalog(); };
    $("#cityTopicSelect").onchange = (e) => { state.cityFilterTopic = e.target.value; renderCityCatalog(); };
    $("#citySortSelect").onchange = (e) => { state.sortCities = e.target.value; renderCityCatalog(); };
    $("#onlyWithDataChk").onchange = (e) => { state.onlyWithData = e.target.checked; renderCityCatalog(); };

    $("#surveyForm").onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api("/api/research/survey", {
          method: "POST",
          body: JSON.stringify({
            anonymous_code: $("#surveyCode").value,
            phase: $("#surveyPhase").value,
            safety_score: Number($("#qSafety").value),
            help_seeking_score: Number($("#qHelp").value),
            legal_awareness_score: Number($("#qLegal").value),
            emotional_relief_score: Number($("#qRelief").value),
            feedback_note: $("#surveyNote").value,
          }),
        });
        $("#surveyNote").value = "";
        showFeedback($("#surveyFeedback"), "Kaydedildi — özet güncellendi.", true);
        await reloadResearch();
      } catch (err) {
        showFeedback($("#surveyFeedback"), err.message, false);
      }
    };

    $("#panicBtn").onclick = () => toggleCamouflage(true);
    $("#restoreSanctuaryBtn").onclick = () => toggleCamouflage(false);
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const openModal = $$(".modal").find((m) => !m.classList.contains("hidden"));
      if (openModal) { openModal.classList.add("hidden"); return; }
      toggleCamouflage(!state.isCamouflaged);
    });

    document.addEventListener("click", (e) => {
      const csv = e.target.closest("[data-csv-export]");
      if (csv && typeof window.guvenliAlanDownloadCsv === "function") {
        e.preventDefault();
        window.guvenliAlanDownloadCsv(csv.dataset.csvExport);
      }
    });

    const resetBtn = $("#resetDemoBtn");
    if (typeof window.guvenliAlanResetDemo === "function") {
      resetBtn.classList.remove("hidden");
      resetBtn.onclick = async () => {
        window.guvenliAlanResetDemo();
        await Promise.all([reloadAnalytics(), reloadResearch()]);
      };
    }

    // Re-color Turkey SVG map instantly when Sade/Lavanta or Dark/Light changes!
    window.addEventListener("guvenli:themechange", () => {
      updateMapChoropleth();
      renderCityInspector();
    });
  }

  function renderAnalizSyncState(st) {
    const badge = $("#analizSyncBadge");
    const footer = $("#demoModeFooter");
    const cfg = window.GASync ? window.GASync.loadConfig() : null;
    if (badge) {
      if (st.state === "connected") {
        badge.textContent = cfg?.mode === "api" ? "Sunucu API" : "Canlı";
        badge.className = "pill pill-live sync-pill-link";
      } else if (st.state === "connecting") {
        badge.textContent = "Bağlanıyor…";
        badge.className = "pill pill-warn sync-pill-link";
      } else if (st.state === "error") {
        badge.textContent = "Çevrimdışı";
        badge.className = "pill pill-err sync-pill-link";
      } else {
        badge.textContent = "Bağlanıyor…";
        badge.className = "pill pill-warn sync-pill-link";
      }
      badge.title = st.message || "Otomatik canlı bağlantı";
    }
    if (footer && st.state === "connected") footer.textContent = st.message;
  }

  async function init() {
    hydrateIcons();
    window.GATheme.applyTheme(undefined, undefined, false);

    if (window.GASync && typeof window.GASync.init === "function") {
      window.GASync.onStatus(renderAnalizSyncState);
      window.GASync.init();
      window.addEventListener("guvenli:syncupdate", () => {
        Promise.all([reloadAnalytics(), reloadResearch()]).catch(() => {});
      });
    } else if (typeof window.guvenliAlanStaticApi === "function") {
      $("#demoModeFooter").textContent = "Statik güvenli mod · Veriler yalnızca cihazında (localStorage) tutulur";
    }
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    state.meta = await api("/api/bootstrap");
    $("#cityRegionSelect").innerHTML = `<option value="">Tüm bölgeler (7)</option>` +
      state.meta.regions.map((r) => `<option value="${r.key}">${escapeHtml(r.name)}</option>`).join("");
    $("#cityTopicSelect").innerHTML = `<option value="">Tüm sorunlar (5)</option>` +
      (state.meta.problem_catalog || []).map((c) => `<option value="${c.key}">${escapeHtml(c.label)}</option>`).join("");

    bindEvents();
    await Promise.all([reloadAnalytics(), reloadResearch()]);
  }

  init().catch((err) => console.error("Analiz init error:", err));
})();
