/* Güvenli Alan — Community Sharing, EXIF-Safe Images & Calm Discussions Client
   Supports Sade / Lavanta × Siyah OLED / Açık, iOS Safari & Android Chrome PWA */
(function () {
  const { icon, roomIcon, roomTile, roomTagClass, avatarForAlias } = window.GAArt;

  const POST_TYPE_LABELS = {
    post: "Paylaşım",
    forum: "Forum Konusu",
    poll: "Anket",
    qa: "Soru / Çözüm",
  };

  const DEFAULT_REACTIONS = [
    { key: "strength", label: "Güç Diliyorum", icon: "sparkles" },
    { key: "same", label: "Yalnız Değilsin", icon: "heart" },
    { key: "useful", label: "Faydalı Bilgi", icon: "check" },
  ];

  const SAVED_KEY = "guvenli_alan_saved_posts_v1";

  const state = {
    meta: null,
    user: null,
    mode: "feed", // feed | forum | pollqa | ai | friends | settings
    selectedRoom: "",
    sort: "active",
    mediaFilter: "all", // all | media | saved
    commentSort: "chrono",
    searchQuery: "",
    composerType: "post",
    composerImages: [],
    replyImage: "",
    unblurredPosts: new Set(),
    savedPostIds: new Set(),
    activePostId: null,
    activeThreadData: null,
    replyToComment: null,
    threadTimer: null,
    selectedFriendId: null,
    lightboxImages: [],
    lightboxIndex: 0,
    guestAiMessages: [],
    isCamouflaged: false,
    originalTitle: document.title,
    postsCache: [],
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function toast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add("hidden"), 2800);
  }

  function escapeHtml(text) {
    const d = document.createElement("div");
    d.textContent = text ?? "";
    return d.innerHTML;
  }

  function renderFormattedText(raw) {
    return escapeHtml(raw)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|\s)_([^_\n]+)_/g, "$1<em>$2</em>");
  }

  function timeAgo(iso) {
    const ts = Date.parse(iso || "");
    if (!ts) return "";
    const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diff < 60) return "şimdi";
    if (diff < 3600) return `${Math.floor(diff / 60)} dk`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} sa`;
    const days = Math.floor(diff / 86400);
    if (days < 30) return `${days} g`;
    return new Date(ts).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
  }

  function loadSavedPosts() {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) state.savedPostIds = new Set(JSON.parse(raw).map(Number));
    } catch {}
  }

  function toggleSavedPost(postId) {
    const id = Number(postId);
    if (state.savedPostIds.has(id)) state.savedPostIds.delete(id);
    else state.savedPostIds.add(id);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify([...state.savedPostIds]));
    } catch {}
    return state.savedPostIds.has(id);
  }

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

  function catColorFor(needKey) {
    const found = (state.meta?.problem_catalog || []).find((c) => c.key === needKey);
    return found ? found.color : "var(--accent)";
  }

  function labelFor(list, key, field = "label") {
    const found = (list || []).find((x) => x.key === key || x.slug === key);
    return found ? found[field] : key;
  }

  function showFeedback(el, msg, isOk = true) {
    if (!el) return;
    el.textContent = msg;
    el.className = `feedback ${isOk ? "ok" : "err"}`;
    el.classList.remove("hidden");
  }

  function sizeTextarea(field) {
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${Math.min(field.scrollHeight, 170)}px`;
  }

  const SAFE_RENDER_IMG_RE = /^(?:data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+|\.\/images\/[a-zA-Z0-9._-]+\.(?:webp|png|jpg|jpeg|gif))$/;
  function safeImgSrc(raw) {
    const s = String(raw || "").trim();
    return SAFE_RENDER_IMG_RE.test(s) ? s : "";
  }

  /* ================= PRIVACY-SAFE CLIENT-SIDE EXIF/GPS SCRUBBER (iOS Safari + Android) ================= */
  async function loadDrawableImage(file) {
    if (typeof createImageBitmap === "function") {
      try {
        return await createImageBitmap(file, { imageOrientation: "from-image" });
      } catch {
        // Fallback below for older WebKit / unsupported formats
      }
    }
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Görsel okunamadı."));
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
    });
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Görsel biçimi çözümlenemedi. iPhone'da HEIC yerine JPEG/ekran görüntüsü deneyebilirsin."));
      img.onload = () => resolve(img);
      img.src = dataUrl;
    });
  }

  async function scrubAndCompressImageFile(file, maxEdge = 820, quality = 0.72) {
    const mime = String(file?.type || "").toLowerCase();
    const extOk = /\.(jpe?g|png|webp|gif|heic|heif)$/i.test(String(file?.name || ""));
    if (!file || (!mime.startsWith("image/") && !extOk)) {
      throw new Error("Lütfen geçerli bir görsel dosyası seç.");
    }
    if (file.size > 18 * 1024 * 1024) {
      throw new Error("Görsel çok büyük (en fazla 18 MB).");
    }
    const srcImg = await loadDrawableImage(file);
    try {
      let w = srcImg.naturalWidth || srcImg.width || 640;
      let h = srcImg.naturalHeight || srcImg.height || 480;
      if (w > maxEdge || h > maxEdge) {
        const scale = maxEdge / Math.max(w, h);
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = window.GATheme.getMode() === "dark" ? "#0b0a0f" : "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(srcImg, 0, 0, w, h);
      let out = canvas.toDataURL("image/webp", quality);
      if (!out.startsWith("data:image/webp")) out = canvas.toDataURL("image/jpeg", quality);
      if (out.length > 480_000) out = canvas.toDataURL("image/jpeg", 0.58);
      if (out.length > 480_000) {
        const c2 = document.createElement("canvas");
        c2.width = Math.max(1, Math.round(w * 0.72));
        c2.height = Math.max(1, Math.round(h * 0.72));
        c2.getContext("2d").drawImage(canvas, 0, 0, c2.width, c2.height);
        out = c2.toDataURL("image/jpeg", 0.54);
      }
      return out;
    } finally {
      if (srcImg && typeof srcImg.close === "function") {
        try { srcImg.close(); } catch {}
      }
    }
  }

  /* ================= HYDRATE ICONS ================= */
  function hydrateStaticIcons() {
    $("#navIcFeed").innerHTML = icon("home", 18);
    $("#navIcForum").innerHTML = icon("forum", 18);
    $("#navIcPoll").innerHTML = icon("poll", 18);
    $("#navIcAi").innerHTML = icon("ai", 18);
    $("#navIcChat").innerHTML = icon("chat", 18);
    $("#navIcSettings").innerHTML = icon("settings", 18);

    $("#hdrMapIcon").innerHTML = icon("map", 15);
    $("#toggleSearchBtn").innerHTML = icon("search", 19);
    $("#panicBtn").innerHTML = icon("hide", 19);
    $("#sideAllBtn").innerHTML = `${icon("community", 18)}<span class="side-label">Tüm konular</span>`;
    $("#sideMediaBtn").innerHTML = `${icon("image", 18)}<span class="side-label">Görselli</span>`;
    $("#sideSavedBtn").innerHTML = `${icon("save", 18)}<span class="side-label">Kaydedilenler</span>`;
    $("#sideNewRoomBtn").innerHTML = icon("plus", 16);
    $("#sideMapLink").innerHTML = `${icon("map", 18)}<span class="side-label">81 İl Harita &amp; Katalog</span>`;
    $("#sideLegalBtn").innerHTML = `${icon("scale", 18)}<span class="side-label">6284 &amp; Haklar</span>`;
    $("#sideEmergencyBtn").innerHTML = `${icon("phone", 18)}<span class="side-label">Acil hatlar</span>`;
    $("#sideHideBtn").innerHTML = `${icon("hide", 18)}<span class="side-label">Hızlı gizle</span>`;
    $("#browseChevronIcon").innerHTML = icon("down", 17);
    $("#sortLeadIcon").innerHTML = icon("clock", 15);
    $("#sortChevronIcon").innerHTML = icon("down", 14);
    $("#searchIconInline").innerHTML = icon("search", 17);
    $("#clearSearchBtn").innerHTML = icon("close", 17);
    $("#replyAttachIcon").innerHTML = icon("image", 18);
    $("#promoAiIcon").innerHTML = icon("ai", 16);
    $("#popularTrendIcon").innerHTML = icon("trend", 16);
    $("#helpShieldIcon").innerHTML = icon("shield", 22);
    $("#helpArrowIcon").innerHTML = icon("next", 17);
    $("#rightAiQuickBtn").innerHTML = `${icon("ai", 18)}<span>AI ile konuş</span>`;
    $("#aiOptionsBtn").innerHTML = icon("more", 20);
    $("#aiSendBtn").innerHTML = icon("send", 20);
    $("#dmSendBtn").innerHTML = icon("send", 20);

    $("#mobTabFeed").innerHTML = `${icon("home", 20)}<span>Akış</span>`;
    $("#mobTabForum").innerHTML = `${icon("forum", 20)}<span>Forum</span>`;
    $("#mobComposeBtn").innerHTML = `<span class="mob-fab-circle">${icon("plus", 20)}</span>`;
    $("#mobTabAi").innerHTML = `${icon("ai", 20)}<span>AI</span>`;
    $("#mobTabFriendsInner").innerHTML = `<span style="display:flex;flex-direction:column;align-items:center;gap:3px;">${icon("chat", 20)}<span>DM</span></span>`;
  }

  /* ================= IN-APP PROMPT SHEET ================= */
  function askActionPrompt({ title, description, defaultValue = "", confirmLabel = "Gönder", requireInput = true }) {
    return new Promise((resolve) => {
      const modal = $("#actionSheetModal");
      const form = $("#actionSheetForm");
      const inp = $("#actionSheetInput");
      $("#actionSheetTitle").textContent = title;
      $("#actionSheetDesc").textContent = description;
      $("#confirmActionSheetBtn").textContent = confirmLabel;
      if (requireInput) {
        inp.classList.remove("hidden");
        inp.value = defaultValue;
        inp.required = true;
      } else {
        inp.classList.add("hidden");
        inp.required = false;
      }
      modal.classList.remove("hidden");
      if (requireInput) setTimeout(() => inp.focus(), 60);

      const finish = (val) => {
        modal.classList.add("hidden");
        form.onsubmit = null;
        $("#cancelActionSheetBtn").onclick = null;
        $("#closeActionSheetBtn").onclick = null;
        resolve(val);
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        finish(requireInput ? inp.value.trim() : true);
      };
      $("#cancelActionSheetBtn").onclick = () => finish(null);
      $("#closeActionSheetBtn").onclick = () => finish(null);
    });
  }

  /* ================= LIGHTBOX (touch swipe + keyboard) ================= */
  function openLightbox(images, startIndex = 0) {
    if (!images || !images.length) return;
    state.lightboxImages = images;
    state.lightboxIndex = Math.max(0, Math.min(images.length - 1, startIndex));
    updateLightboxDom();
    $("#lightboxModal").classList.remove("hidden");
  }
  function updateLightboxDom() {
    const imgs = state.lightboxImages;
    $("#lightboxImg").src = imgs[state.lightboxIndex] || "";
    $("#lightboxCounter").textContent = `${state.lightboxIndex + 1} / ${imgs.length}`;
    $("#lightboxPrevBtn").classList.toggle("hidden", imgs.length <= 1);
    $("#lightboxNextBtn").classList.toggle("hidden", imgs.length <= 1);
  }
  function closeLightbox() {
    $("#lightboxModal").classList.add("hidden");
    $("#lightboxImg").src = "";
  }

  /* ================= REGION PAIR HELPER ================= */
  function populateRegionPair(regionSelect, provinceSelect, emptyLabel = "Paylaşmak istemiyorum") {
    if (!regionSelect || !state.meta) return;
    regionSelect.innerHTML = `<option value="">${emptyLabel}</option>` +
      state.meta.regions.map((r) => `<option value="${r.key}">${escapeHtml(r.name)}</option>`).join("");
    if (!provinceSelect) return;
    const syncProvs = () => {
      const rKey = regionSelect.value;
      const provs = (state.meta.provinces_by_region && state.meta.provinces_by_region[rKey]) || [];
      if (!provs.length) {
        provinceSelect.innerHTML = `<option value="">İl (opsiyonel)</option>`;
        provinceSelect.disabled = true;
        return;
      }
      provinceSelect.disabled = false;
      provinceSelect.innerHTML = `<option value="">İl (opsiyonel)</option>` +
        provs.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join("");
    };
    regionSelect.onchange = syncProvs;
    syncProvs();
  }

  function renderMetadataSelectors() {
    const m = state.meta;
    if (!m) return;

    const roomOpts = m.rooms.map((r) => `<option value="${r.slug}">${escapeHtml(r.title)}</option>`).join("");
    $("#postRoom").innerHTML = roomOpts;

    const moodList = m.mood_tags || [];
    const moodOpts = moodList.map((x) => `<option value="${x.key}">${escapeHtml(x.label)}</option>`).join("");
    $("#postMood").innerHTML = moodOpts;
    $("#regMood").innerHTML = moodOpts;

    const needList = m.need_tags || [];
    const needOpts = needList.map((x) => `<option value="${x.key}">${escapeHtml(x.label)}</option>`).join("");
    $("#postNeed").innerHTML = needOpts;
    $("#regNeed").innerHTML = needOpts;
    $("#roomTopicSelect").innerHTML = needOpts;

    populateRegionPair($("#postRegion"), $("#postProvince"));
    populateRegionPair($("#regRegion"), $("#regProvince"));
    populateRegionPair($("#aiRegionSelect"), null, "Seçme");

    const consentLines = Array.isArray(m.consent_text)
      ? m.consent_text
      : String(m.consent_text || "").split("\n").map((s) => s.trim()).filter(Boolean);
    $("#consentScrollBox").innerHTML = consentLines
      .map((line) => `<p style="margin-bottom:6px;">${escapeHtml(line)}</p>`)
      .join("");

    renderSidebarAndChips();
  }

  function renderSidebarAndChips() {
    const m = state.meta;
    if (!m) return;

    // Desktop side filter active states
    $$("[data-side-filter]").forEach((btn) => {
      const isActive = !state.selectedRoom && state.mediaFilter === btn.dataset.sideFilter;
      btn.classList.toggle("active", isActive);
    });

    $("#desktopRoomsList").innerHTML = m.rooms
      .map((r, i) => `
        <button class="side-item${state.selectedRoom === r.slug ? " active" : ""}" data-room-slug="${r.slug}" type="button">
          ${roomTile(r.slug, 16, i)}
          <span class="side-label">${escapeHtml(r.title)}</span>
        </button>`)
      .join("");

    $("#desktopRoomsList").querySelectorAll("[data-room-slug]").forEach((btn) => {
      btn.onclick = () => selectRoom(btn.dataset.roomSlug);
    });

    // Mobile clean chip rail
    const rail = $("#mobileChipsRail");
    const chips = [
      `<button class="chip${!state.selectedRoom && state.mediaFilter === "all" ? " active" : ""}" data-mchip="all" type="button">Tümü</button>`,
      `<button class="chip${state.mediaFilter === "media" ? " active" : ""}" data-mchip="media" type="button">${icon("image", 14)} Görselli</button>`,
      `<button class="chip${state.mediaFilter === "saved" ? " active" : ""}" data-mchip="saved" type="button">${icon("save", 14)} Kayıtlı</button>`,
      ...m.rooms.map((r) => `<button class="chip${state.selectedRoom === r.slug ? " active" : ""}" data-mroom="${r.slug}" type="button">${escapeHtml(r.title)}</button>`),
      `<button class="chip" id="mobNewRoomChip" type="button">${icon("plus", 14)} Oda</button>`,
    ];
    rail.innerHTML = chips.join("");
    rail.querySelectorAll("[data-mchip]").forEach((b) => {
      b.onclick = () => {
        state.mediaFilter = b.dataset.mchip;
        if (b.dataset.mchip === "all") state.selectedRoom = "";
        renderSidebarAndChips();
        loadPosts();
      };
    });
    rail.querySelectorAll("[data-mroom]").forEach((b) => {
      b.onclick = () => selectRoom(b.dataset.mroom);
    });
    const nr = $("#mobNewRoomChip");
    if (nr) nr.onclick = openNewRoomModal;

    // Update stream toolbar title
    const rObj = state.selectedRoom ? m.rooms.find((r) => r.slug === state.selectedRoom) : null;
    let title = "Tüm konular";
    if (rObj) title = rObj.title;
    else if (state.mode === "forum") title = "Forum konuları";
    else if (state.mode === "pollqa") title = "Anket & Soru";
    else if (state.mediaFilter === "media") title = "Görselli konular";
    else if (state.mediaFilter === "saved") title = "Kaydedilenler";
    $("#streamTitleText").textContent = title;

    const introBar = $("#roomIntroBar");
    if (rObj) {
      introBar.innerHTML = `<span>${escapeHtml(rObj.short || rObj.description || "")}</span><button class="text-link" type="button" id="clearRoomIntroBtn">Tüm odalara dön</button>`;
      introBar.classList.remove("hidden");
      $("#clearRoomIntroBtn").onclick = () => selectRoom("");
    } else {
      introBar.classList.add("hidden");
    }
  }

  function renderAuthState() {
    const authBtn = $("#authStatusBtn");
    const matchOpt = $("#sortMatchOpt");
    if (state.user) {
      authBtn.className = "avatar-btn";
      authBtn.innerHTML = avatarForAlias(state.user.alias, 32);
      authBtn.title = `u/${state.user.alias} — Ayarlar`;
      if (matchOpt) matchOpt.disabled = false;
      $("#aiGuestNotice").textContent = `u/${state.user.alias} olarak sohbet geçmişin cihazında saklanır.`;
    } else {
      authBtn.className = "login-link";
      authBtn.textContent = "Giriş";
      authBtn.title = "Anonim giriş veya yeni takma ad";
      if (matchOpt) matchOpt.disabled = true;
      if (state.sort === "match") state.sort = "active";
      $("#aiGuestNotice").textContent = "Giriş yapmadan deneme modundasın; sohbetin hesabına kaydedilmez.";
    }
    renderMoodPanel();
  }

  function renderMoodPanel() {
    const mount = $("#moodPanelContent");
    if (!mount || !state.meta) return;
    if (!state.user) {
      mount.innerHTML = `
        <p class="small muted">Anonim takma adınla giriş yaparak paylaşım açabilir, görsel yükleyebilir, arkadaşlık isteği gönderebilir ve özel sohbet başlatabilirsin.</p>
        <div><button id="settingsLoginBtn" class="btn btn-primary solid-cta btn-sm" type="button">Giriş yap / Takma ad al</button></div>`;
      $("#settingsLoginBtn").onclick = openAuthModal;
      return;
    }
    mount.innerHTML = `
      <div class="between" style="flex-wrap:wrap;gap:10px;">
        <div class="row-gap">
          ${avatarForAlias(state.user.alias, 44)}
          <div>
            <strong>u/${escapeHtml(state.user.alias)}</strong>
            <div class="tiny muted">${escapeHtml(labelFor(state.meta.mood_tags, state.user.mood_tag))} · ${escapeHtml(labelFor(state.meta.need_tags, state.user.need_tag))}</div>
          </div>
        </div>
        <button id="logoutBtn" class="btn btn-ghost btn-sm" type="button">Çıkış yap</button>
      </div>
      <form id="moodForm" class="stack-sm" style="margin-top:8px;">
        <div class="split-2">
          <label class="field-label">Şu anki modun
            <select id="editMoodSel">${(state.meta.mood_tags || []).map((x) => `<option value="${x.key}"${x.key === state.user.mood_tag ? " selected" : ""}>${escapeHtml(x.label)}</option>`).join("")}</select>
          </label>
          <label class="field-label">Odak konun
            <select id="editNeedSel">${(state.meta.need_tags || []).map((x) => `<option value="${x.key}"${x.key === state.user.need_tag ? " selected" : ""}>${escapeHtml(x.label)}</option>`).join("")}</select>
          </label>
        </div>
        <label class="field-label">Kısa not (isteğe bağlı)
          <input id="editBioInput" type="text" maxlength="160" value="${escapeHtml(state.user.bio_note || "")}" placeholder="Seni kısaca anlatan güvenli bir not…" />
        </label>
        <div><button type="submit" class="btn btn-primary solid-cta btn-sm">Kaydet</button></div>
      </form>`;
    $("#logoutBtn").onclick = async () => {
      await api("/api/auth/logout", { method: "POST" });
      state.user = null;
      renderAuthState();
      toast("Çıkış yapıldı.");
      await loadPosts();
    };
    $("#moodForm").onsubmit = async (e) => {
      e.preventDefault();
      try {
        const res = await api("/api/me/mood", {
          method: "PATCH",
          body: JSON.stringify({
            mood_tag: $("#editMoodSel").value,
            need_tag: $("#editNeedSel").value,
            bio_note: $("#editBioInput").value,
          }),
        });
        state.user = res.user;
        renderAuthState();
        toast("Profil modun güncellendi.");
      } catch (err) {
        toast(err.message);
      }
    };
  }

  /* ================= MODE & NAVIGATION ================= */
  function stopThreadPolling() {
    if (state.threadTimer) {
      clearInterval(state.threadTimer);
      state.threadTimer = null;
    }
  }

  function switchMode(mode) {
    state.mode = mode;
    stopThreadPolling();

    $$(".nav-tab[data-mode]").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
    $$("[data-mob-mode]").forEach((b) => b.classList.toggle("active", b.dataset.mobMode === mode));

    const panelId = ["feed", "forum", "pollqa"].includes(mode) ? "panel-stream" : `panel-${mode}`;
    $$(".panel").forEach((p) => p.classList.toggle("active", p.id === panelId));

    if (["feed", "forum", "pollqa"].includes(mode)) {
      $("#streamListView").classList.remove("hidden");
      $("#threadView").classList.add("hidden");
      state.activePostId = null;
      renderSidebarAndChips();
      loadPosts();
    } else if (mode === "ai") {
      loadAiHistory();
    } else if (mode === "friends") {
      loadFriends();
    } else if (mode === "settings") {
      const mount = $("#settingsThemeMount");
      if (mount) {
        mount.innerHTML = window.GATheme.renderPickerHtml();
        window.GATheme.bindPickerButtons(mount, () => {
          mount.innerHTML = window.GATheme.renderPickerHtml();
          window.GATheme.bindPickerButtons(mount);
        });
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function selectRoom(slug) {
    state.selectedRoom = slug;
    if (!["feed", "forum", "pollqa"].includes(state.mode)) switchMode("feed");
    else {
      $("#streamListView").classList.remove("hidden");
      $("#threadView").classList.add("hidden");
      state.activePostId = null;
      renderSidebarAndChips();
      loadPosts();
    }
  }

  /* ================= GALLERY, POLLS, FEED ================= */
  function renderGalleryHtml(p) {
    const imgs = Array.isArray(p.images) ? p.images.map(safeImgSrc).filter(Boolean) : [];
    if (!imgs.length) return "";
    const blurred = Boolean(p.images_sensitive) && !state.unblurredPosts.has(p.id);
    const countClass = `count-${Math.min(3, imgs.length)}`;
    return `
      <div class="post-gallery ${countClass}${blurred ? " is-blurred" : ""}" data-gallery-pid="${p.id}">
        ${blurred ? `
          <div class="sensitive-overlay">
            <strong class="small">Hassas görsel içeriği</strong>
            <button type="button" class="btn btn-primary solid-cta btn-sm unblur-post-btn" data-pid="${p.id}">Görseli göster</button>
          </div>` : ""}
        ${imgs.slice(0, 3).map((src, idx) => `
          <button type="button" class="gal-item open-lightbox-btn" data-pid="${p.id}" data-idx="${idx}" aria-label="Görseli büyüt (${idx + 1}/${imgs.length})">
            <img src="${src}" loading="lazy" decoding="async" alt="Anonim paylaşılan görsel ${idx + 1}" />
          </button>`).join("")}
      </div>`;
  }

  function renderReactionStrip(p) {
    const list = state.meta?.reaction_types || DEFAULT_REACTIONS;
    const rxIconMap = { strength: "sparkles", same: "heart", useful: "check" };
    const counts = p.reactions || {};
    const mine = new Set(p.my_reactions || []);
    return `
      <div class="reaction-strip">
        ${list.map((r) => {
          const c = counts[r.key] || 0;
          const active = mine.has(r.key);
          const icName = rxIconMap[r.key] || "heart";
          return `<button type="button" class="rx-pill${active ? " active" : ""} react-btn" data-pid="${p.id}" data-rkey="${r.key}">${icon(icName, 14)} ${escapeHtml(r.label)}${c > 0 ? ` <span class="num">${c}</span>` : ""}</button>`;
        }).join("")}
      </div>`;
  }

  function renderPollBlock(p, interactive = false) {
    if (p.post_type !== "poll" || !p.poll_options?.length) return "";
    const total = Math.max(0, Number(p.poll_total_votes || 0));
    if (!interactive) {
      return `<div class="tiny muted" style="margin:6px 0 4px;">${icon("poll", 14)} Anket · <span class="num">${total}</span> oy (${p.poll_options.length} seçenek)</div>`;
    }
    return `
      <div class="poll-list" data-poll-pid="${p.id}">
        ${p.poll_options.map((opt) => {
          const pct = total > 0 ? Math.round((opt.vote_count / total) * 100) : 0;
          const chosen = Number(p.user_vote_option_id) === Number(opt.id);
          return `
            <button type="button" class="poll-opt${chosen ? " chosen" : ""} vote-opt-btn" data-pid="${p.id}" data-oid="${opt.id}">
              <span class="poll-bar" style="width:${pct}%"></span>
              <span>${escapeHtml(opt.label)}</span>
              <strong class="num small">${pct}% (${opt.vote_count})</strong>
            </button>`;
        }).join("")}
        <span class="tiny muted num">Toplam ${total} anonim oy</span>
      </div>`;
  }

  function renderActiveFilterChips() {
    const row = $("#activeFiltersRow");
    const chips = [];
    if (state.searchQuery) {
      chips.push(`<button class="chip active" type="button" id="clrQChip">“${escapeHtml(state.searchQuery)}” ${icon("close", 13)}</button>`);
    }
    if (state.mediaFilter !== "all") {
      chips.push(`<button class="chip active" type="button" id="clrMedChip">${state.mediaFilter === "media" ? "Görselli" : "Kaydedilenler"} ${icon("close", 13)}</button>`);
    }
    if (!chips.length) {
      row.classList.add("hidden");
      return;
    }
    row.innerHTML = chips.join("");
    row.classList.remove("hidden");
    const cq = $("#clrQChip");
    if (cq) cq.onclick = () => { state.searchQuery = ""; $("#searchInput").value = ""; loadPosts(); };
    const cm = $("#clrMedChip");
    if (cm) cm.onclick = () => { state.mediaFilter = "all"; renderSidebarAndChips(); loadPosts(); };
  }

  function renderPopularSidebar(posts) {
    const list = $("#popularTopicsList");
    if (!list) return;
    const top = [...posts]
      .sort((a, b) => (b.support_count + b.comment_count * 2) - (a.support_count + a.comment_count * 2))
      .slice(0, 4);
    list.innerHTML = top.length
      ? top.map((p) => `
          <button type="button" class="popular-item" data-open-pid="${p.id}">
            <strong>${escapeHtml(p.title)}</strong>
            <small class="muted num">${icon("heart", 12)} ${p.support_count} · ${icon("reply", 12)} ${p.comment_count}</small>
          </button>`).join("")
      : `<p class="tiny muted">Henüz konu yok.</p>`;
    list.querySelectorAll("[data-open-pid]").forEach((b) => {
      b.onclick = () => openThreadView(Number(b.dataset.openPid));
    });
  }

  async function loadPosts() {
    renderActiveFilterChips();
    const params = new URLSearchParams();
    if (state.selectedRoom) params.set("room", state.selectedRoom);
    params.set("sort", state.sort);
    if (state.searchQuery) params.set("q", state.searchQuery);
    if (state.mode === "forum") params.set("type", "forum");
    if (state.mediaFilter === "media") params.set("has_media", "1");

    const data = await api(`/api/posts?${params.toString()}`);
    let posts = data.posts || [];
    state.postsCache = posts;

    // Populate popular sidebar from unfiltered stream if viewing feed
    if (!state.selectedRoom && !state.searchQuery && state.mediaFilter === "all") {
      renderPopularSidebar(posts);
    }

    if (state.mode === "pollqa") {
      posts = posts.filter((p) => p.post_type === "poll" || p.post_type === "qa");
    }
    if (state.mediaFilter === "saved") {
      posts = posts.filter((p) => state.savedPostIds.has(p.id));
    }

    const postsById = new Map(posts.map((p) => [p.id, p]));
    const feed = $("#postsFeed");
    if (!posts.length) {
      feed.innerHTML = `
        <div style="text-align:center;padding:48px 16px;" class="muted">
          <div style="margin-bottom:8px;">${icon("forum", 28)}</div>
          <h3 style="margin-bottom:4px;">Bu filtrede henüz konu yok</h3>
          <p class="small">Başka bir oda seçebilir ya da ilk paylaşımı sen açabilirsin.</p>
        </div>`;
      return;
    }

    feed.innerHTML = posts
      .map((p) => {
        const roomLabel = p.room_title || labelFor(state.meta.rooms, p.room_slug, "title");
        const color = catColorFor(p.need_tag);
        const tagCls = roomTagClass(p.room_slug);
        const isSaved = state.savedPostIds.has(p.id);
        const typeLabel = POST_TYPE_LABELS[p.post_type] || "Paylaşım";
        const ago = timeAgo(p.created_at);
        return `
          <article class="post-card" data-post-id="${p.id}">
            <div class="post-head">
              <span class="post-avatar-slot">${avatarForAlias(p.author_alias, 38)}</span>
              <div class="post-head-meta">
                <span class="post-author">${escapeHtml(p.author_alias)}</span>
                ${ago ? `<span class="post-time">· ${ago}</span>` : ""}
                <span class="post-cat tag-pill ${tagCls}" style="--cat-color:${color};"><span class="cat-dot-sep">· </span>${escapeHtml(roomLabel)}</span>
                ${p.post_type !== "post" ? `<span class="pill tiny">${escapeHtml(typeLabel)}</span>` : ""}
                ${p.crisis_flag ? `<span class="pill pill-warn">Hassas</span>` : ""}
              </div>
              <button class="icon-btn open-post-menu-btn" data-pid="${p.id}" type="button" aria-label="Konu işlemleri">${icon("more", 18)}</button>
            </div>

            <button class="post-title-btn open-thread-btn" data-id="${p.id}" type="button">${escapeHtml(p.title)}</button>
            <div class="post-excerpt">${escapeHtml(p.content)}</div>
            ${renderGalleryHtml(p)}
            ${renderPollBlock(p, false)}

            <footer class="post-foot">
              <button class="foot-btn${p.i_supported ? " active" : ""} support-btn" data-id="${p.id}" type="button">
                ${icon("heart", 17)} <span class="num">${p.support_count}</span> <span class="hide-xs">destek</span>
              </button>
              <button class="foot-btn open-thread-btn" data-id="${p.id}" type="button">
                ${icon("reply", 17)} <span class="num">${p.comment_count}</span> <span class="hide-xs">yanıt</span>
              </button>
              <span class="foot-spacer"></span>
              <button class="foot-btn${isSaved ? " active" : ""} save-post-btn" data-id="${p.id}" type="button" aria-label="Kaydet" title="${isSaved ? "Kaydedildi" : "Kaydet"}">
                ${icon("save", 17)}
              </button>
            </footer>
          </article>`;
      })
      .join("");

    bindPostHandlers(feed, postsById);
  }

  function bindPostHandlers(container, postsById) {
    container.querySelectorAll(".open-thread-btn").forEach((b) => {
      b.onclick = () => openThreadView(Number(b.dataset.id));
    });
    container.querySelectorAll(".support-btn").forEach((b) => {
      b.onclick = async () => {
        if (!state.user) return openAuthModal();
        const res = await api(`/api/posts/${b.dataset.id}/support`, { method: "POST" });
        b.classList.toggle("active", res.i_supported);
        b.innerHTML = `${icon("heart", 17)} <span class="num">${res.support_count}</span> <span class="hide-xs">destek</span>`;
      };
    });
    container.querySelectorAll(".save-post-btn").forEach((b) => {
      b.onclick = () => {
        const saved = toggleSavedPost(b.dataset.id);
        b.classList.toggle("active", saved);
        toast(saved ? "Kaydedilenlere eklendi." : "Kaydedilenlerden çıkarıldı.");
        if (state.mediaFilter === "saved" && !saved) loadPosts();
      };
    });
    container.querySelectorAll(".unblur-post-btn").forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        const pid = Number(b.dataset.pid);
        state.unblurredPosts.add(pid);
        const gal = container.querySelector(`[data-gallery-pid="${pid}"]`);
        if (gal) {
          gal.classList.remove("is-blurred");
          gal.querySelector(".sensitive-overlay")?.remove();
        }
      };
    });
    container.querySelectorAll(".open-lightbox-btn").forEach((b) => {
      b.onclick = () => {
        const p = postsById.get(Number(b.dataset.pid));
        if (!p) return;
        if (p.images_sensitive && !state.unblurredPosts.has(p.id)) {
          state.unblurredPosts.add(p.id);
          loadPosts();
          return;
        }
    const imgs = (p.images || []).map(safeImgSrc).filter(Boolean);
        openLightbox(imgs, Number(b.dataset.idx || 0));
      };
    });
    container.querySelectorAll(".open-post-menu-btn").forEach((b) => {
      b.onclick = () => {
        const p = postsById.get(Number(b.dataset.pid));
        if (p) openPostMenu(p);
      };
    });
    container.querySelectorAll(".react-btn").forEach((b) => {
      b.onclick = async () => {
        if (!state.user) return openAuthModal();
        const pid = Number(b.dataset.pid);
        await api(`/api/posts/${pid}/react`, {
          method: "POST",
          body: JSON.stringify({ reaction: b.dataset.rkey }),
        });
        if (state.activePostId === pid) await refreshThreadView(false);
        else await loadPosts();
      };
    });
  }

  function openPostMenu(p) {
    const isMe = state.user && state.user.id === p.author_id;
    const isSaved = state.savedPostIds.has(p.id);
    const body = $("#postMenuBody");
    body.innerHTML = `
      <button type="button" class="action-sheet-item" id="pmSave">${icon("save", 18)}<span>${isSaved ? "Kaydı kaldır" : "Kaydet"}</span></button>
      <button type="button" class="action-sheet-item" id="pmRoom">${roomIcon(p.room_slug, 18)}<span>${escapeHtml(p.room_title || p.room_slug)} odasına git</span></button>
      ${!isMe ? `<button type="button" class="action-sheet-item" id="pmFriend">${icon("user", 18)}<span>${escapeHtml(p.author_alias)} ile arkadaş ol</span></button>` : ""}
      <button type="button" class="action-sheet-item danger" id="pmReport">${icon("flag", 18)}<span>Bildir / Şikayet et</span></button>`;
    $("#postMenuModal").classList.remove("hidden");

    $("#pmSave").onclick = () => {
      const saved = toggleSavedPost(p.id);
      $("#postMenuModal").classList.add("hidden");
      toast(saved ? "Kaydedilenlere eklendi." : "Kaydı kaldırıldı.");
      loadPosts();
    };
    $("#pmRoom").onclick = () => {
      $("#postMenuModal").classList.add("hidden");
      selectRoom(p.room_slug);
    };
    const pf = $("#pmFriend");
    if (pf) {
      pf.onclick = () => {
        $("#postMenuModal").classList.add("hidden");
        promptFriendRequest(p.author_id, p.author_alias);
      };
    }
    $("#pmReport").onclick = async () => {
      $("#postMenuModal").classList.add("hidden");
      if (!state.user) return openAuthModal();
      const reason = await askActionPrompt({
        title: "İçeriği Bildir",
        description: "Bu paylaşımı neden bildirmek istediğini kısaca yaz.",
        confirmLabel: "Bildir",
      });
      if (!reason) return;
      try {
        const res = await api("/api/safety/report", {
          method: "POST",
          body: JSON.stringify({ target_type: "post", target_id: p.id, reason }),
        });
        toast(res.message || "Bildirim kaydedildi.");
      } catch (err) {
        toast(err.message);
      }
    };
  }

  async function promptFriendRequest(targetId, alias) {
    if (!state.user) return openAuthModal();
    const note = await askActionPrompt({
      title: `${alias} ile arkadaş ol`,
      description: "Karşılıklı onay olmadan özel mesaj açılamaz. İstersen kısa bir selam notu ekle:",
      defaultValue: "Yazdıkların iyi geldi, istersen konuşabiliriz.",
      confirmLabel: "İstek gönder",
    });
    if (note === null) return;
    try {
      const res = await api("/api/friends/request", {
        method: "POST",
        body: JSON.stringify({ target_id: targetId, intro_note: note }),
      });
      toast(res.status === "accepted" ? `${alias} artık arkadaşın!` : "Arkadaşlık isteği gönderildi.");
      loadFriendsBadge();
    } catch (err) {
      toast(err.message);
    }
  }

  /* ================= THREAD VIEW ================= */
  async function openThreadView(postId) {
    state.activePostId = postId;
    state.replyToComment = null;
    clearReplyImage();
    $("#streamListView").classList.add("hidden");
    $("#threadView").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
    await refreshThreadView(false);
    stopThreadPolling();
    state.threadTimer = setInterval(() => {
      if (state.activePostId && !document.hidden) refreshThreadView(true).catch(() => {});
    }, 5500);
  }

  async function refreshThreadView(commentsOnly = false) {
    if (!state.activePostId) return;
    const data = await api(`/api/posts/${state.activePostId}`);
    state.activeThreadData = data;
    const p = data.post;
    const comments = data.comments || [];

    if (!commentsOnly) {
      const color = catColorFor(p.need_tag);
      const tagCls = roomTagClass(p.room_slug);
      const isSaved = state.savedPostIds.has(p.id);
      const ago = timeAgo(p.created_at);
      const head = $("#threadHead");
      head.innerHTML = `
        <div class="post-head">
          ${avatarForAlias(p.author_alias, 40)}
          <div class="post-head-meta">
            <span class="post-author">${escapeHtml(p.author_alias)}</span>
            ${ago ? `<span>· ${ago}</span>` : ""}
            <span class="post-cat tag-pill ${tagCls}" style="--cat-color:${color};"><span class="cat-dot-sep">· </span>${escapeHtml(p.room_title || p.room_slug)}</span>
          </div>
          <button class="icon-btn open-post-menu-btn" data-pid="${p.id}" type="button" aria-label="İşlemler">${icon("more", 18)}</button>
        </div>
        <h1 style="margin:8px 0 12px;font-size:clamp(1.28rem,2.4vw,1.62rem);">${escapeHtml(p.title)}</h1>
        <div class="post-body-full">${renderFormattedText(p.content)}</div>
        ${renderGalleryHtml(p)}
        ${renderReactionStrip(p)}
        <footer class="post-foot" style="margin-top:14px;">
          <button class="foot-btn${p.i_supported ? " active" : ""} support-btn" data-id="${p.id}" type="button">${icon("heart", 17)} <span class="num">${p.support_count}</span> destek</button>
          <span class="foot-btn">${icon("reply", 17)} <span class="num">${comments.length}</span> yanıt</span>
          <span class="foot-spacer"></span>
          <button class="foot-btn${isSaved ? " active" : ""} save-post-btn" data-id="${p.id}" type="button">${icon("save", 17)} ${isSaved ? "Kaydedildi" : "Kaydet"}</button>
        </footer>`;
      bindPostHandlers(head, new Map([[p.id, p]]));

      const pollBox = $("#threadPollBox");
      if (p.post_type === "poll" && p.poll_options?.length) {
        pollBox.innerHTML = renderPollBlock(p, true);
        pollBox.classList.remove("hidden");
        pollBox.querySelectorAll(".vote-opt-btn").forEach((b) => {
          b.onclick = async () => {
            if (!state.user) return openAuthModal();
            const res = await api(`/api/posts/${p.id}/vote`, {
              method: "POST",
              body: JSON.stringify({ option_id: Number(b.dataset.oid) }),
            });
            p.poll_options = res.poll_options;
            p.user_vote_option_id = res.user_vote_option_id;
            p.poll_total_votes = res.poll_total_votes;
            refreshThreadView(false);
          };
        });
      } else {
        pollBox.classList.add("hidden");
      }
    }

    $("#threadRepliesCount").textContent = `${comments.length} yanıt`;
    let ordered = [...comments];
    if (state.commentSort === "helpful") {
      ordered.sort((a, b) => (b.helpful_count || 0) - (a.helpful_count || 0) || a.id - b.id);
    } else {
      ordered.sort((a, b) => a.id - b.id);
    }
    const byId = new Map(comments.map((c) => [c.id, c]));
    const list = $("#threadCommentsList");
    list.innerHTML = ordered.length
      ? ordered.map((c) => {
          const parent = c.parent_id ? byId.get(c.parent_id) : null;
          const safeCImg = safeImgSrc(c.image_url);
          const imgHtml = safeCImg ? `<img class="comment-img open-cimg-btn" src="${safeCImg}" loading="lazy" decoding="async" alt="Yanıt görseli" data-src="${safeCImg}" />` : "";
          return `
            <div class="comment-item${parent ? " nested" : ""}" id="comment-${c.id}">
              <div class="comment-head">
                ${avatarForAlias(c.author_alias, 28)}
                <span class="post-author" style="font-size:0.84rem;">${escapeHtml(c.author_alias)}</span>
                <span>#${c.id}</span>
                <span>· ${timeAgo(c.created_at)}</span>
              </div>
              <div class="comment-text">${parent ? `<span class="reply-quote">@${escapeHtml(parent.author_alias)} (#${parent.id})</span> ` : ""}${escapeHtml(c.content)}</div>
              ${imgHtml}
              <div class="comment-foot">
                <button type="button" class="foot-btn${c.i_helpful ? " active" : ""} helpful-btn" data-cid="${c.id}">
                  ${icon("check", 15)} Faydalı (${c.helpful_count || 0})
                </button>
                <button type="button" class="foot-btn reply-to-btn" data-cid="${c.id}" data-alias="${escapeHtml(c.author_alias)}">Yanıtla</button>
              </div>
            </div>`;
        }).join("")
      : `<p class="small muted" style="padding:20px 0;">Henüz yanıt yok. İlk destek mesajını sen yazabilirsin.</p>`;

    list.querySelectorAll(".helpful-btn").forEach((b) => {
      b.onclick = async () => {
        if (!state.user) return openAuthModal();
        await api(`/api/comments/${b.dataset.cid}/helpful`, { method: "POST" });
        refreshThreadView(true);
      };
    });
    list.querySelectorAll(".reply-to-btn").forEach((b) => {
      b.onclick = () => {
        state.replyToComment = { id: Number(b.dataset.cid), alias: b.dataset.alias };
        const ban = $("#replyingToBanner");
        ban.innerHTML = `@${escapeHtml(b.dataset.alias)} (#${b.dataset.cid}) <button type="button" id="cancelReplyTo" style="color:inherit;">×</button>`;
        ban.classList.remove("hidden");
        $("#cancelReplyTo").onclick = () => { state.replyToComment = null; ban.classList.add("hidden"); };
        $("#threadReplyInput").focus();
      };
    });
    list.querySelectorAll(".open-cimg-btn").forEach((img) => {
      img.onclick = () => openLightbox([img.dataset.src], 0);
    });
  }

  /* ================= COMPOSER & REPLY IMAGES ================= */
  function renderComposerImagePreviews() {
    const grid = $("#composerImagesPreview");
    const sens = $("#sensitiveImgToggleWrap");
    if (!state.composerImages.length) {
      grid.classList.add("hidden");
      sens.classList.add("hidden");
      grid.innerHTML = "";
      return;
    }
    grid.classList.remove("hidden");
    sens.classList.remove("hidden");
    grid.innerHTML = state.composerImages.map((src, i) => `
      <div class="upload-thumb">
        <img src="${src}" alt="Yüklenen görsel ${i + 1}" />
        <button type="button" data-rm-img="${i}" aria-label="Görseli kaldır">×</button>
      </div>`).join("");
    grid.querySelectorAll("[data-rm-img]").forEach((b) => {
      b.onclick = () => {
        state.composerImages.splice(Number(b.dataset.rmImg), 1);
        renderComposerImagePreviews();
      };
    });
  }

  function clearReplyImage() {
    state.replyImage = "";
    const wrap = $("#replyImagePreviewWrap");
    if (wrap) { wrap.classList.add("hidden"); wrap.innerHTML = ""; }
    const inp = $("#replyImageInput");
    if (inp) inp.value = "";
  }

  function renderReplyImagePreview() {
    const wrap = $("#replyImagePreviewWrap");
    if (!state.replyImage) return clearReplyImage();
    wrap.classList.remove("hidden");
    wrap.innerHTML = `
      <div class="row-gap">
        <img src="${state.replyImage}" style="width:52px;height:52px;object-fit:cover;border-radius:10px;border:1px solid var(--rule);" alt="Yanıt görsel önizleme" />
        <span class="tiny muted">EXIF temizlendi</span>
        <button type="button" class="text-link" id="removeReplyImgBtn">Kaldır</button>
      </div>`;
    $("#removeReplyImgBtn").onclick = clearReplyImage;
  }

  /* ================= AI REHBER ================= */
  async function loadAiHistory() {
    const data = await api("/api/ai/history");
    const msgs = state.user ? (data.messages || []) : state.guestAiMessages;
    renderAiLog(msgs);
  }

  function renderAiLog(messages) {
    const log = $("#aiChatLog");
    if (!messages.length) {
      log.innerHTML = `
        <div class="chat-empty">
          <h1>Ne konuşalım?</h1>
          <p class="small muted">Burada yargılanmadan yazabilir, nefes egzersizi veya 6284 / ŞÖNİM yönlendirmesi alabilirsin.</p>
          <div class="quick-chips">
            <button class="chip ai-quick-chip" data-prompt="Çok kaygılıyım, kalbim hızlı atıyor ve nefes almakta zorlanıyorum." type="button">Kaygı &amp; Nefes</button>
            <button class="chip ai-quick-chip" data-prompt="Evdeki şiddet ve tehdit nedeniyle 6284 uzaklaştırma kararı nasıl alınır?" type="button">6284 Uzaklaştırma</button>
            <button class="chip ai-quick-chip" data-prompt="Maddi gelirim yok, sığınma evi ve ücretsiz avukat için nereye başvurabilirim?" type="button">Sığınma &amp; Baro</button>
            <button class="chip ai-quick-chip" data-prompt="Şu an kendimi çok yalnız hissediyorum, sadece konuşmaya ihtiyacım var." type="button">Yalnızım</button>
          </div>
        </div>`;
      log.querySelectorAll(".ai-quick-chip").forEach((c) => {
        c.onclick = () => sendAiMessage(c.dataset.prompt);
      });
      return;
    }

    log.innerHTML = messages.map((m) => {
      const mine = m.role === "user";
      return `
        <div class="msg-line${mine ? " mine" : ""}">
          <div class="msg-bubble">
            <span class="msg-who">${mine ? "Sen" : "AI Rehber"}</span>
            <div class="msg-text">${renderFormattedText(m.content)}</div>
          </div>
        </div>`;
    }).join("");
    log.scrollTop = log.scrollHeight;
  }

  async function sendAiMessage(text) {
    const clean = String(text || "").trim();
    if (clean.length < 2) return;
    try {
      const res = await api("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: clean, region_key: $("#aiRegionSelect").value || "" }),
      });
      if (!state.user) {
        state.guestAiMessages.push(
          { role: "user", content: clean },
          { role: "assistant", content: res.reply }
        );
      }
      $("#aiInput").value = "";
      sizeTextarea($("#aiInput"));
      await loadAiHistory();
      const card = $("#aiCrisisCard");
      if (res.triage_level && res.triage_level !== "normal" && res.emergency_contacts?.length) {
        card.innerHTML = `<strong>Acil Destek Kanalları (7/24):</strong> ` +
          res.emergency_contacts.map((c) => `<span><strong>${escapeHtml(c.name)}:</strong> ${escapeHtml(c.contact)}</span>`).join(" · ");
        card.classList.remove("hidden");
      } else {
        card.classList.add("hidden");
      }
    } catch (err) {
      toast(err.message);
    }
  }

  function openAiOptions() {
    openInfoModal(
      "AI Sohbet Ayarları",
      `<p class="small muted">Bu rehber psikolojik ilk yardım ve 6284 / ŞÖNİM bilgi adımlarını sunar; doktor, psikolog veya avukat yerine geçmez.</p>
       <div class="action-sheet-list">
         <button type="button" class="action-sheet-item" id="aiOptLegal">${icon("scale", 18)}<span>6284 &amp; Yasal Haklar</span></button>
         <button type="button" class="action-sheet-item" id="aiOptEmerg">${icon("phone", 18)}<span>Acil Destek Hatları</span></button>
         <button type="button" class="action-sheet-item danger" id="aiOptClear">${icon("trash", 18)}<span>Sohbet geçmişini sil</span></button>
       </div>`
    );
    $("#aiOptLegal").onclick = () => showLegalGuideModal();
    $("#aiOptEmerg").onclick = () => showEmergencyModal();
    $("#aiOptClear").onclick = async () => {
      await api("/api/ai/history", { method: "DELETE" });
      state.guestAiMessages = [];
      $("#aiCrisisCard").classList.add("hidden");
      $("#infoModal").classList.add("hidden");
      await loadAiHistory();
      toast("Sohbet geçmişi temizlendi.");
    };
  }

  /* ================= MUTUAL FRIENDS & DM ================= */
  async function loadFriendsBadge() {
    if (!state.user) {
      $("#reqBadge").classList.add("hidden");
      $("#mobReqBadge").classList.add("hidden");
      return;
    }
    try {
      const ov = await api("/api/friends/overview");
      const n = (ov.incoming || []).length;
      $("#reqBadge").textContent = n;
      $("#reqBadge").classList.toggle("hidden", !n);
      $("#mobReqBadge").textContent = n;
      $("#mobReqBadge").classList.toggle("hidden", !n);
    } catch {}
  }

  async function loadFriends() {
    if (!state.user) {
      $("#friendsList").innerHTML = `<button class="btn btn-primary solid-cta btn-sm" id="dmLoginBtn" type="button">Giriş yap</button>`;
      $("#incomingList").innerHTML = "";
      $("#suggestionsList").innerHTML = "";
      $("#dmLog").innerHTML = `<div class="chat-empty"><p class="small muted">Özel mesajlaşma yalnızca karşılıklı onaylı arkadaşlar arasında çalışır.</p></div>`;
      $("#dmForm").classList.add("hidden");
      $("#dmLoginBtn").onclick = openAuthModal;
      return;
    }
    const ov = await api("/api/friends/overview");
    const incCount = (ov.incoming || []).length;
    $("#reqBadge").textContent = incCount;
    $("#reqBadge").classList.toggle("hidden", !incCount);
    $("#mobReqBadge").textContent = incCount;
    $("#mobReqBadge").classList.toggle("hidden", !incCount);

    $("#friendsList").innerHTML = ov.friends?.length
      ? ov.friends.map((f) => `
          <button class="dm-person${state.selectedFriendId === f.id ? " active" : ""}" data-fid="${f.id}" type="button">
            <span class="row-gap" style="gap:8px;">${avatarForAlias(f.alias, 30)}<strong class="small">${escapeHtml(f.alias)}</strong></span>
            ${icon("next", 14)}
          </button>`).join("")
      : `<p class="tiny muted">Henüz arkadaşın yok.</p>`;
    $("#friendsList").querySelectorAll("[data-fid]").forEach((b) => {
      b.onclick = () => openDm(Number(b.dataset.fid));
    });

    $("#incomingList").innerHTML = ov.incoming?.length
      ? ov.incoming.map((r) => `
          <div class="sub-card stack-xs">
            <strong class="small">${escapeHtml(r.sender_alias)}</strong>
            <div class="tiny muted">${escapeHtml(r.intro_note || "")}</div>
            <div class="row-gap">
              <button class="btn btn-primary solid-cta btn-sm fr-resp-btn" data-rid="${r.id}" data-act="accept" type="button">Kabul</button>
              <button class="btn btn-ghost btn-sm fr-resp-btn" data-rid="${r.id}" data-act="decline" type="button">Reddet</button>
            </div>
          </div>`).join("")
      : `<p class="tiny muted">Bekleyen istek yok.</p>`;
    $("#incomingList").querySelectorAll(".fr-resp-btn").forEach((b) => {
      b.onclick = async () => {
        await api("/api/friends/respond", { method: "POST", body: JSON.stringify({ request_id: Number(b.dataset.rid), action: b.dataset.act }) });
        loadFriends();
      };
    });

    $("#suggestionsList").innerHTML = ov.suggestions?.length
      ? ov.suggestions.slice(0, 4).map((s) => `
          <div class="between">
            <span class="row-gap" style="gap:8px;">${avatarForAlias(s.alias, 26)}<span class="small">${escapeHtml(s.alias)}</span></span>
            <button class="text-link add-sug-btn" data-uid="${s.id}" data-alias="${escapeHtml(s.alias)}" type="button">+ Ekle</button>
          </div>`).join("")
      : `<p class="tiny muted">Yeni öneri yok.</p>`;
    $("#suggestionsList").querySelectorAll(".add-sug-btn").forEach((b) => {
      b.onclick = () => promptFriendRequest(Number(b.dataset.uid), b.dataset.alias);
    });

    if (state.selectedFriendId && ov.friends?.some((f) => f.id === state.selectedFriendId)) {
      await openDm(state.selectedFriendId);
    } else {
      $("#dmLog").innerHTML = `<div class="chat-empty"><p class="small muted">Soldan bir arkadaşını seçerek yazışmaya başla.</p></div>`;
    }
  }

  async function openDm(friendId) {
    state.selectedFriendId = friendId;
    const data = await api(`/api/dm/${friendId}`);
    $("#dmTitle").textContent = data.friend.alias;
    $("#dmSub").textContent = "Karşılıklı onaylı özel sohbet";
    $("#dmActions").classList.remove("hidden");
    $("#dmForm").classList.remove("hidden");
    const log = $("#dmLog");
    log.innerHTML = data.messages.length
      ? data.messages.map((m) => {
          const mine = m.sender_id === state.user.id;
          return `<div class="msg-line${mine ? " mine" : ""}"><div class="msg-bubble"><span class="msg-who">${mine ? "Sen" : escapeHtml(data.friend.alias)}</span><div class="msg-text">${escapeHtml(m.content)}</div></div></div>`;
        }).join("")
      : `<div class="chat-empty"><p class="small muted">Henüz mesaj yok.</p></div>`;
    log.scrollTop = log.scrollHeight;
  }

  /* ================= MODALS & CAMOUFLAGE ================= */
  function openAuthModal() { $("#authModal").classList.remove("hidden"); }
  function openComposerModal() {
    if (!state.user) return openAuthModal();
    if (state.selectedRoom) $("#postRoom").value = state.selectedRoom;
    setComposerType(state.mode === "forum" ? "forum" : state.mode === "pollqa" ? "qa" : "post");
    $("#composerModal").classList.remove("hidden");
  }
  function openNewRoomModal() {
    if (!state.user) return openAuthModal();
    $("#roomModal").classList.remove("hidden");
  }
  function setComposerType(ptype) {
    state.composerType = ptype;
    $$(".format-btn").forEach((b) => b.classList.toggle("active", b.dataset.ptype === ptype));
    $("#pollBuilder").classList.toggle("hidden", ptype !== "poll");
  }
  function openInfoModal(title, html) {
    $("#infoModalTitle").textContent = title;
    $("#infoModalBody").innerHTML = html;
    $("#infoModal").classList.remove("hidden");
  }
  function showEmergencyModal() {
    openInfoModal(
      "Resmî Acil & Sosyal Destek Hatları (7/24)",
      (state.meta?.emergency_contacts || []).map((c) => `
        <div class="sub-card">
          <strong>${escapeHtml(c.name)} — ${escapeHtml(c.contact)}</strong>
          <div class="small">${escapeHtml(c.scope)}</div>
          <div class="tiny muted">${escapeHtml(c.note)}</div>
        </div>`).join("")
    );
  }
  function showLegalGuideModal() {
    openInfoModal(
      "Yasal Başvuru Yolları (6284, Delil & Konukevi)",
      (state.meta?.legal_pathways || []).map((lp) => `
        <div class="sub-card">
          <strong>${escapeHtml(lp.title)}</strong>
          <ol class="small" style="padding-left:18px;margin-top:6px;">
            ${lp.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
          </ol>
        </div>`).join("")
    );
  }
  function openBrowseModal() {
    const rooms = (state.meta?.rooms || []).map((r, i) => `
      <button class="action-sheet-item" data-br-room="${r.slug}" type="button">${roomTile(r.slug, 17, i)}<span>${escapeHtml(r.title)}</span></button>`).join("");
    $("#browseModalBody").innerHTML = `
      <button class="action-sheet-item" data-br-filter="all" type="button">${icon("home", 18)}<span>Tüm konular</span></button>
      <button class="action-sheet-item" data-br-filter="media" type="button">${icon("image", 18)}<span>Görselli konular</span></button>
      <button class="action-sheet-item" data-br-filter="saved" type="button">${icon("save", 18)}<span>Kaydedilenler</span></button>
      <hr class="side-hr" />
      <div class="side-heading"><span>Odalar</span></div>
      ${rooms}
      <button class="action-sheet-item" id="brNewRoom" type="button" style="color:var(--accent);">${icon("plus", 18)}<span>Yeni oda oluştur</span></button>
      <hr class="side-hr" />
      <a class="action-sheet-item" href="./analiz.html">${icon("map", 18)}<span>81 İl Harita &amp; Katalog ↗</span></a>
      <button class="action-sheet-item" id="brSettings" type="button">${icon("settings", 18)}<span>Ayarlar &amp; Tema</span></button>`;
    $("#browseModal").classList.remove("hidden");

    const close = () => $("#browseModal").classList.add("hidden");
    $("#browseModalBody").querySelectorAll("[data-br-filter]").forEach((b) => {
      b.onclick = () => {
        state.mediaFilter = b.dataset.brFilter;
        state.selectedRoom = "";
        close();
        switchMode("feed");
      };
    });
    $("#browseModalBody").querySelectorAll("[data-br-room]").forEach((b) => {
      b.onclick = () => { close(); selectRoom(b.dataset.brRoom); };
    });
    $("#brNewRoom").onclick = () => { close(); openNewRoomModal(); };
    $("#brSettings").onclick = () => { close(); switchMode("settings"); };
  }

  function toggleCamouflage(enable) {
    state.isCamouflaged = enable;
    closeLightbox();
    $("#sanctuaryRoot").classList.toggle("hidden", enable);
    $("#camouflageView").classList.toggle("hidden", !enable);
    $("#camouflageView").setAttribute("aria-hidden", enable ? "false" : "true");
    document.title = enable ? "Ev Usulü Süzme Mercimek Çorbası Tarifi" : state.originalTitle;
  }

  /* ================= EVENTS ================= */
  function bindEvents() {
    $("#brandHomeBtn").onclick = () => { state.selectedRoom = ""; state.mediaFilter = "all"; switchMode("feed"); };
    $$(".nav-tab[data-mode]").forEach((b) => (b.onclick = () => switchMode(b.dataset.mode)));
    $$("[data-mob-mode]").forEach((b) => (b.onclick = () => switchMode(b.dataset.mobMode)));
    $("#mobComposeBtn").onclick = openComposerModal;
    $("#openComposerBtn").onclick = openComposerModal;
    $("#bannerComposeBtn").onclick = openComposerModal;
    $("#browseSheetBtn").onclick = openBrowseModal;

    $("#toggleSearchBtn").onclick = () => {
      if (!["feed", "forum", "pollqa"].includes(state.mode)) switchMode("feed");
      const wrap = $("#searchBarWrap");
      wrap.classList.toggle("hidden");
      if (!wrap.classList.contains("hidden")) $("#searchInput").focus();
    };
    $("#clearSearchBtn").onclick = () => {
      $("#searchInput").value = "";
      state.searchQuery = "";
      $("#searchBarWrap").classList.add("hidden");
      loadPosts();
    };
    let sTimer;
    $("#searchInput").oninput = (e) => {
      clearTimeout(sTimer);
      sTimer = setTimeout(() => {
        state.searchQuery = e.target.value.trim();
        loadPosts();
      }, 220);
    };

    $("#themeCycleBtn").onclick = () => window.GATheme.openThemeModal();
    $("#authStatusBtn").onclick = () => (state.user ? switchMode("settings") : openAuthModal());
    $("#panicBtn").onclick = () => toggleCamouflage(true);
    $("#restoreSanctuaryBtn").onclick = () => toggleCamouflage(false);

    $$("[data-side-filter]").forEach((b) => {
      b.onclick = () => {
        state.selectedRoom = "";
        state.mediaFilter = b.dataset.sideFilter;
        switchMode("feed");
      };
    });
    $("#sideNewRoomBtn").onclick = openNewRoomModal;
    $("#sideLegalBtn").onclick = showLegalGuideModal;
    $("#bannerLegalBtn").onclick = showLegalGuideModal;
    $("#rightLegalBtn").onclick = showLegalGuideModal;
    $("#openLegalFromSettingsBtn").onclick = showLegalGuideModal;
    $("#sideEmergencyBtn").onclick = showEmergencyModal;
    $("#rightEmergencyBtn").onclick = showEmergencyModal;
    $("#rightHelpCardBtn").onclick = showEmergencyModal;
    $("#openCrisisModalBtn").onclick = showEmergencyModal;
    $("#sideHideBtn").onclick = () => toggleCamouflage(true);
    $("#promoAiBtn").onclick = () => switchMode("ai");
    $("#rightAiQuickBtn").onclick = () => switchMode("ai");
    $("#aiOptionsBtn").onclick = openAiOptions;

    $("#openConsentBtn").onclick = () => {
      const lines = Array.isArray(state.meta?.consent_text)
        ? state.meta.consent_text
        : String(state.meta?.consent_text || "").split("\n").map((s) => s.trim()).filter(Boolean);
      openInfoModal(
        "Kullanıcı Sözleşmesi & Sıfır-Kimlik İlkesi",
        lines.map((l) => `<p class="small">${escapeHtml(l)}</p>`).join("")
      );
    };

    $("#sortSelect").onchange = (e) => {
      state.sort = e.target.value;
      loadPosts();
    };
    $("#commentSortSelect").onchange = (e) => {
      state.commentSort = e.target.value;
      refreshThreadView(true);
    };
    $("#backToFeedBtn").onclick = () => {
      stopThreadPolling();
      state.activePostId = null;
      $("#threadView").classList.add("hidden");
      $("#streamListView").classList.remove("hidden");
      loadPosts();
    };

    // Modal close buttons & backdrop click
    $$("[data-close-modal]").forEach((b) => {
      b.onclick = () => $(`#${b.dataset.closeModal}`).classList.add("hidden");
    });
    $$(".modal").forEach((m) => {
      m.addEventListener("click", (e) => {
        if (e.target === m) m.classList.add("hidden");
      });
    });

    // Auth tabs & forms
    $$(".auth-tab").forEach((tab) => {
      tab.onclick = () => {
        $$(".auth-tab").forEach((t) => t.classList.toggle("active", t === tab));
        const reg = tab.dataset.authmode === "register";
        $("#registerForm").classList.toggle("hidden", !reg);
        $("#loginForm").classList.toggle("hidden", reg);
        $("#authFeedback").classList.add("hidden");
      };
    });
    $("#registerForm").onsubmit = async (e) => {
      e.preventDefault();
      try {
        const res = await api("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            alias: $("#regAlias").value,
            passcode: $("#regPass").value,
            mood_tag: $("#regMood").value,
            need_tag: $("#regNeed").value,
            region_key: $("#regRegion").value,
            province_name: $("#regProvince").value,
            is_adult_confirmed: $("#regAdult").checked,
            consent_accepted: $("#regConsent").checked,
          }),
        });
        state.user = res.user;
        $("#authModal").classList.add("hidden");
        renderAuthState();
        toast(`Hoş geldin, u/${res.user.alias}!`);
        await loadPosts();
      } catch (err) {
        showFeedback($("#authFeedback"), err.message, false);
      }
    };
    $("#loginForm").onsubmit = async (e) => {
      e.preventDefault();
      try {
        const res = await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ alias: $("#loginAlias").value, passcode: $("#loginPass").value }),
        });
        state.user = res.user;
        $("#authModal").classList.add("hidden");
        renderAuthState();
        toast(`Tekrar hoş geldin, u/${res.user.alias}!`);
        await loadPosts();
      } catch (err) {
        showFeedback($("#authFeedback"), err.message, false);
      }
    };

    // Composer
    $$(".format-btn").forEach((b) => (b.onclick = () => setComposerType(b.dataset.ptype)));
    $("#postImageInput").onchange = async (e) => {
      const files = Array.from(e.target.files || []);
      for (const f of files) {
        if (state.composerImages.length >= 3) break;
        try {
          const clean = await scrubAndCompressImageFile(f);
          state.composerImages.push(clean);
        } catch (err) {
          toast(err.message);
        }
      }
      e.target.value = "";
      renderComposerImagePreviews();
    };
    $("#newPostForm").onsubmit = async (e) => {
      e.preventDefault();
      const pollOpts = $$(".poll-opt-input").map((i) => i.value.trim()).filter(Boolean);
      try {
        const res = await api("/api/posts", {
          method: "POST",
          body: JSON.stringify({
            room_slug: $("#postRoom").value,
            post_type: state.composerType,
            mood_tag: $("#postMood").value,
            need_tag: $("#postNeed").value,
            title: $("#postTitle").value,
            content: $("#postContent").value,
            images: state.composerImages,
            images_sensitive: $("#postImagesSensitive").checked,
            poll_options: pollOpts,
            region_key: $("#postRegion").value,
            province_name: $("#postProvince").value,
          }),
        });
        $("#newPostForm").reset();
        state.composerImages = [];
        renderComposerImagePreviews();
        $("#composerModal").classList.add("hidden");
        toast("Paylaşımın yayınlandı.");
        if (res.triage_level && res.triage_level !== "normal") showEmergencyModal();
        switchMode("feed");
      } catch (err) {
        showFeedback($("#postFeedback"), err.message, false);
      }
    };

    // New room
    $("#newRoomForm").onsubmit = async (e) => {
      e.preventDefault();
      try {
        const res = await api("/api/rooms", {
          method: "POST",
          body: JSON.stringify({
            title: $("#roomTitleInput").value,
            short: $("#roomShortInput").value,
            default_topic: $("#roomTopicSelect").value,
          }),
        });
        $("#newRoomForm").reset();
        $("#roomModal").classList.add("hidden");
        state.meta.rooms.push(res.room);
        renderMetadataSelectors();
        selectRoom(res.room.slug);
        toast(`"${res.room.title}" odası açıldı.`);
      } catch (err) {
        showFeedback($("#roomFeedback"), err.message, false);
      }
    };

    // Reply image & submit
    $("#replyImageInput").onchange = async (e) => {
      const f = (e.target.files || [])[0];
      if (!f) return;
      try {
        state.replyImage = await scrubAndCompressImageFile(f, 820, 0.78);
        renderReplyImagePreview();
      } catch (err) {
        toast(err.message);
      }
    };
    $("#threadReplyForm").onsubmit = async (e) => {
      e.preventDefault();
      if (!state.user) return openAuthModal();
      const inp = $("#threadReplyInput");
      try {
        await api(`/api/posts/${state.activePostId}/comments`, {
          method: "POST",
          body: JSON.stringify({
            content: inp.value,
            image_url: state.replyImage,
            parent_id: state.replyToComment ? state.replyToComment.id : null,
          }),
        });
        inp.value = "";
        clearReplyImage();
        state.replyToComment = null;
        $("#replyingToBanner").classList.add("hidden");
        $("#threadReplyFeedback").classList.add("hidden");
        await refreshThreadView(false);
      } catch (err) {
        showFeedback($("#threadReplyFeedback"), err.message, false);
      }
    };

    // AI composer (auto-resize + Enter send, Shift+Enter newline)
    const aiInp = $("#aiInput");
    aiInp.oninput = () => sizeTextarea(aiInp);
    aiInp.onkeydown = (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendAiMessage(aiInp.value);
      }
    };
    $("#aiChatForm").onsubmit = (e) => {
      e.preventDefault();
      sendAiMessage(aiInp.value);
    };

    // DM composer
    const dmInp = $("#dmInput");
    dmInp.oninput = () => sizeTextarea(dmInp);
    dmInp.onkeydown = (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        $("#dmForm").requestSubmit();
      }
    };
    $("#dmForm").onsubmit = async (e) => {
      e.preventDefault();
      if (!state.selectedFriendId) return;
      try {
        await api(`/api/dm/${state.selectedFriendId}`, {
          method: "POST",
          body: JSON.stringify({ content: dmInp.value }),
        });
        dmInp.value = "";
        sizeTextarea(dmInp);
        $("#dmFeedback").classList.add("hidden");
        await openDm(state.selectedFriendId);
      } catch (err) {
        showFeedback($("#dmFeedback"), err.message, false);
      }
    };
    $("#unfriendBtn").onclick = async () => {
      if (!state.selectedFriendId) return;
      await api(`/api/friends/${state.selectedFriendId}`, { method: "DELETE" });
      state.selectedFriendId = null;
      $("#dmActions").classList.add("hidden");
      $("#dmForm").classList.add("hidden");
      loadFriends();
      toast("Arkadaş listesinden çıkarıldı.");
    };
    $("#blockFriendBtn").onclick = async () => {
      if (!state.selectedFriendId) return;
      await api("/api/safety/block", { method: "POST", body: JSON.stringify({ target_id: state.selectedFriendId }) });
      state.selectedFriendId = null;
      $("#dmActions").classList.add("hidden");
      $("#dmForm").classList.add("hidden");
      loadFriends();
      toast("Kullanıcı engellendi.");
    };

    // Lightbox buttons + swipe
    $("#closeLightboxBtn").onclick = closeLightbox;
    $("#lightboxPrevBtn").onclick = () => {
      state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxImages.length) % state.lightboxImages.length;
      updateLightboxDom();
    };
    $("#lightboxNextBtn").onclick = () => {
      state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxImages.length;
      updateLightboxDom();
    };
    let swipeX = null;
    $("#lightboxStage").addEventListener("touchstart", (e) => { swipeX = e.touches[0]?.clientX ?? null; }, { passive: true });
    $("#lightboxStage").addEventListener("touchend", (e) => {
      if (swipeX == null || state.lightboxImages.length <= 1) return;
      const dx = (e.changedTouches[0]?.clientX ?? swipeX) - swipeX;
      if (dx > 50) $("#lightboxPrevBtn").click();
      else if (dx < -50) $("#lightboxNextBtn").click();
      swipeX = null;
    }, { passive: true });

    // ESC closes topmost overlay first, otherwise triggers Camouflage
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!$("#lightboxModal").classList.contains("hidden")) { closeLightbox(); return; }
      const openModal = $$(".modal").find((m) => !m.classList.contains("hidden"));
      if (openModal) { openModal.classList.add("hidden"); return; }
      toggleCamouflage(!state.isCamouflaged);
    });

    // Reset demo button
    const resetBtn = $("#resetDemoBtn");
    if (typeof window.guvenliAlanResetDemo === "function") {
      resetBtn.classList.remove("hidden");
      resetBtn.onclick = async () => {
        window.guvenliAlanResetDemo();
        state.guestAiMessages = [];
        const boot = await api("/api/bootstrap");
        state.meta = boot;
        state.user = boot.user || null;
        renderMetadataSelectors();
        renderAuthState();
        await loadPosts();
        toast("Demo verileri sıfırlandı.");
      };
    }
  }

  function renderSyncPanelState(st) {
    const badge = $("#syncStatusBadge");
    const detail = $("#syncStatusDetail");
    const defBtn = $("#syncDefaultBtn");
    const nowBtn = $("#syncNowBtn");
    const copyBtn = $("#syncCopyLinkBtn");
    const discBtn = $("#syncDisconnectBtn");
    const cfg = window.GASync ? window.GASync.loadConfig() : null;

    if (badge) {
      if (st.state === "connected") {
        badge.textContent = cfg?.mode === "api" ? "Sunucu API" : (cfg?.isDefault ? "Canlı · faruk-e6aed" : "Canlı Bağlı");
        badge.className = "pill pill-live";
      } else if (st.state === "connecting") {
        badge.textContent = "Bağlanıyor…";
        badge.className = "pill pill-warn";
      } else if (st.state === "error") {
        badge.textContent = "Bağlantı Hatası";
        badge.className = "pill pill-err";
      } else {
        badge.textContent = "Yerel Demo";
        badge.className = "pill";
      }
    }
    if (detail) detail.textContent = st.message || "";
    const isFb = Boolean(cfg && cfg.mode === "firebase");
    if (defBtn) defBtn.classList.toggle("hidden", isFb && cfg.url === window.GASync.DEFAULT_FIREBASE_URL);
    if (nowBtn) nowBtn.classList.toggle("hidden", !isFb);
    if (copyBtn) copyBtn.classList.toggle("hidden", !cfg);
    if (discBtn) discBtn.classList.toggle("hidden", !cfg);

    const footer = $("#demoModeFooter");
    if (footer) {
      if (st.state === "connected") footer.textContent = st.message;
      else footer.textContent = "Statik güvenli mod · Veriler yalnızca cihazında (localStorage) tutulur";
    }
  }

  function hydrateSyncFormInputs() {
    if (!window.GASync) return;
    const cfg = window.GASync.loadConfig();
    if (cfg?.mode === "firebase") {
      if ($("#syncFbUrl")) $("#syncFbUrl").value = cfg.url || window.GASync.DEFAULT_FIREBASE_URL || "";
      if ($("#syncFbChannel")) $("#syncFbChannel").value = cfg.channel || "demo-ortak";
    } else if (cfg?.mode === "api") {
      if ($("#syncApiUrl")) $("#syncApiUrl").value = cfg.url || "";
      if ($("#syncFbUrl") && !$("#syncFbUrl").value) $("#syncFbUrl").value = window.GASync.DEFAULT_FIREBASE_URL || "";
    } else {
      if ($("#syncFbUrl") && !$("#syncFbUrl").value) $("#syncFbUrl").value = window.GASync.DEFAULT_FIREBASE_URL || "";
    }
    renderSyncPanelState(window.GASync.getStatus());
  }

  function bindSyncEvents() {
    if (!window.GASync) return;
    window.GASync.onStatus(renderSyncPanelState);

    $("#syncExportBtn").onclick = () => {
      try {
        const json = window.GASync.exportSnapshotJson();
        const blob = new Blob([json], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `guvenli-alan-demo-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast("Demo verisi (.json) indirildi.");
      } catch (err) {
        showFeedback($("#syncFeedback"), err.message, false);
      }
    };

    $("#syncImportInput").onchange = async (e) => {
      const f = (e.target.files || [])[0];
      e.target.value = "";
      if (!f) return;
      try {
        const text = await f.text();
        const res = window.GASync.importSnapshotJson(text);
        const boot = await api("/api/bootstrap");
        state.meta = boot;
        state.user = boot.user || null;
        renderMetadataSelectors();
        renderAuthState();
        await loadPosts();
        loadFriendsBadge();
        showFeedback($("#syncFeedback"), `Birleştirildi: ${res.users} hesap, ${res.posts} konu, ${res.dms} DM.`, true);
        toast("Mesajlar ve konular birleştirildi!");
      } catch (err) {
        showFeedback($("#syncFeedback"), err.message, false);
      }
    };

    $("#syncFirebaseForm").onsubmit = async (e) => {
      e.preventDefault();
      try {
        await window.GASync.connectFirebase(
          $("#syncFbUrl").value,
          $("#syncFbChannel").value,
          $("#syncFbAuth").value
        );
        const boot = await api("/api/bootstrap");
        state.meta = boot;
        state.user = boot.user || null;
        renderMetadataSelectors();
        renderAuthState();
        await loadPosts();
        loadFriendsBadge();
        showFeedback($("#syncFeedback"), "Canlı demo veritabanına bağlanıldı! Davet linkini arkadaşına gönderebilirsin.", true);
      } catch (err) {
        showFeedback($("#syncFeedback"), err.message, false);
      }
    };

    $("#syncApiForm").onsubmit = async (e) => {
      e.preventDefault();
      try {
        window.GASync.connectApiServer($("#syncApiUrl").value);
        const boot = await api("/api/bootstrap");
        state.meta = boot;
        state.user = boot.user || null;
        renderMetadataSelectors();
        renderAuthState();
        await loadPosts();
        showFeedback($("#syncFeedback"), "Özel API sunucusuna bağlanıldı.", true);
      } catch (err) {
        window.GASync.disconnect();
        showFeedback($("#syncFeedback"), `Sunucuya ulaşılamadı: ${err.message}`, false);
      }
    };

    const defBtn = $("#syncDefaultBtn");
    if (defBtn) {
      defBtn.onclick = async () => {
        try {
          await window.GASync.reconnectDefaultFirebase();
          hydrateSyncFormInputs();
          const boot = await api("/api/bootstrap");
          state.meta = boot;
          state.user = boot.user || null;
          renderMetadataSelectors();
          renderAuthState();
          await loadPosts();
          loadFriendsBadge();
          showFeedback($("#syncFeedback"), "Varsayılan canlı veritabanına (faruk-e6aed) bağlanıldı!", true);
        } catch (err) {
          showFeedback($("#syncFeedback"), err.message, false);
        }
      };
    }

    $("#syncNowBtn").onclick = async () => {
      const res = await window.GASync.syncNow();
      if (res.ok) toast("Senkronizasyon tamamlandı.");
      else if (res.error) showFeedback($("#syncFeedback"), res.error, false);
    };

    $("#syncCopyLinkBtn").onclick = async () => {
      const link = window.GASync.buildShareLink();
      if (!link) return;
      try {
        await navigator.clipboard.writeText(link);
        toast("Davet linki kopyalandı! Arkadaşına gönder.");
      } catch {
        askActionPrompt({
          title: "Davet Linki",
          description: "Bu linki kopyalayıp arkadaşına gönder:",
          defaultValue: link,
          confirmLabel: "Tamam",
        });
      }
    };

    $("#syncDisconnectBtn").onclick = async () => {
      window.GASync.disconnect();
      const boot = await api("/api/bootstrap");
      state.meta = boot;
      state.user = boot.user || null;
      renderMetadataSelectors();
      renderAuthState();
      await loadPosts();
      toast("Yerel demo moduna dönüldü.");
    };

    window.addEventListener("guvenli:syncupdate", async () => {
      try {
        const boot = await api("/api/bootstrap");
        state.meta = boot;
        state.user = boot.user || null;
        renderAuthState();
        loadFriendsBadge();
        if (state.mode === "friends") {
          const dmDraft = $("#dmInput")?.value || "";
          await loadFriends();
          if ($("#dmInput") && dmDraft && !$("#dmInput").value) $("#dmInput").value = dmDraft;
        } else if (state.activePostId) {
          await refreshThreadView(true);
        } else if (["feed", "forum", "pollqa"].includes(state.mode)) {
          await loadPosts();
        }
      } catch {}
    });
  }

  function bindMobileViewportAndModalLock() {
    const syncLock = () => {
      const anyOpen = $$(".modal, .lightbox").some((el) => !el.classList.contains("hidden"));
      document.body.classList.toggle("modal-open", anyOpen);
    };
    const obs = new MutationObserver(syncLock);
    $$(".modal, .lightbox").forEach((el) => obs.observe(el, { attributes: true, attributeFilter: ["class"] }));
    syncLock();

    if (window.visualViewport) {
      const applyKb = () => {
        const inset = Math.max(0, window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop);
        document.documentElement.style.setProperty("--kb-inset", `${Math.round(inset)}px`);
        document.body.classList.toggle("kb-open", inset > 120);
      };
      window.visualViewport.addEventListener("resize", applyKb);
      window.visualViewport.addEventListener("scroll", applyKb);
      applyKb();
    }
  }

  function applyComposerDeepLink() {
    try {
      const sp = new URLSearchParams(location.search);
      const rKey = sp.get("region") || "";
      const prov = sp.get("province") || "";
      if (!rKey || !state.meta?.regions?.some((r) => r.key === rKey)) return;
      const regSel = $("#postRegion");
      const provSel = $("#postProvince");
      if (regSel) {
        regSel.value = rKey;
        regSel.dispatchEvent(new Event("change"));
      }
      if (provSel && prov) {
        provSel.value = prov;
      }
      if (history?.replaceState) history.replaceState(null, "", location.pathname + location.hash);
      toast(`${prov || rKey} için anonim sayaç seçildi — paylaşımını yazabilirsin.`);
      if (state.user) openComposerModal();
    } catch {}
  }

  async function init() {
    hydrateStaticIcons();
    window.GATheme.applyTheme(undefined, undefined, false);
    loadSavedPosts();
    bindMobileViewportAndModalLock();

    let syncInit = { fromHash: false, cfg: null };
    if (window.GASync && typeof window.GASync.init === "function") {
      syncInit = window.GASync.init();
    } else if (typeof window.guvenliAlanStaticApi === "function") {
      $("#demoModeFooter").textContent = "Statik güvenli mod · Veriler yalnızca cihazında (localStorage) tutulur";
    }

    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    state.meta = await api("/api/bootstrap");
    state.user = state.meta.user || null;
    renderMetadataSelectors();
    renderAuthState();
    bindEvents();
    bindSyncEvents();
    hydrateSyncFormInputs();
    if (syncInit.fromHash) toast("Canlı demo bağlantısı davet linkiyle etkinleştirildi!");
    await loadPosts();
    loadFriendsBadge();
    if (location.hash === "#sync") {
      switchMode("settings");
      if (history?.replaceState) history.replaceState(null, "", location.pathname + location.search);
      setTimeout(() => $("#syncSettingsCard")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    } else {
      applyComposerDeepLink();
    }
  }

  init().catch((err) => console.error("Güvenli Alan init error:", err));
})();
