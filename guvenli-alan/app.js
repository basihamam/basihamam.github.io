/* GüvenliAlan — Community Sharing, EXIF-Safe Pictures & Discussions Client (iOS Safari / Android Adapted) */

const POST_TYPE_LABELS = {
  post: "Paylaşım",
  forum: "Sohbet Konusu",
  poll: "Anket",
  qa: "Soru / Çözüm",
};

const DEFAULT_REACTIONS = [
  { key: "strength", label: "Güç Diliyorum", icon: "✦" },
  { key: "same", label: "Yalnız Değilsin", icon: "◈" },
  { key: "useful", label: "Faydalı Bilgi", icon: "✓" },
];

const THEME_ORDER = ["obsidian", "twilight", "oled"];
const THEME_HEX = { obsidian: "#070b11", twilight: "#0c0f1d", oled: "#000000" };
const THEME_KEY = "guvenli_alan_theme_v1";
const SAVED_KEY = "guvenli_alan_saved_posts_v1";

const state = {
  meta: null,
  user: null,
  mode: "feed", // feed | forum | pollqa | ai | friends | settings
  selectedRoom: "",
  sort: "recent",
  mediaFilter: "all", // all | media | saved
  commentSort: "chrono", // chrono | helpful
  searchQuery: "",
  composerType: "post",
  composerImages: [], // scrubbed data:image/... URIs (max 3)
  replyImage: "", // scrubbed data:image/... URI (max 1)
  unblurredPosts: new Set(),
  savedPostIds: new Set(),
  activePostId: null,
  activeThreadData: null,
  replyToComment: null,
  threadTimer: null,
  selectedFriendId: null,
  lightboxImages: [],
  lightboxIndex: 0,
  isCamouflaged: false,
  originalTitle: document.title,
};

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

function applyTheme(themeName) {
  const t = THEME_ORDER.includes(themeName) ? themeName : "obsidian";
  document.documentElement.setAttribute("data-theme", t);
  const metaColor = document.getElementById("metaThemeColor");
  if (metaColor) metaColor.setAttribute("content", THEME_HEX[t] || "#070b11");
  try { localStorage.setItem(THEME_KEY, t); } catch {}
  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.setTheme === t);
  });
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

function renderFormattedText(raw) {
  return escapeHtml(raw)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|\s)_([^_\n]+)_/g, "$1<em>$2</em>");
}

function catColorFor(needKey) {
  const found = (state.meta?.problem_catalog || []).find((c) => c.key === needKey);
  return found ? found.color : "#3ec6ad";
}

function reactionMetaList() {
  return state.meta?.reaction_types || DEFAULT_REACTIONS;
}

function avatarDotHtml(alias) {
  const palette = ["#3ec6ad", "#6ea8fe", "#a78bfa", "#e9b949", "#f28b82", "#5eead4"];
  let h = 0;
  const s = String(alias || "?");
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) % palette.length;
  return `<span class="avatar-dot" style="background:${palette[h]};">${escapeHtml(s[0].toUpperCase())}</span>`;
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

/* ================= PRIVACY-SAFE CLIENT-SIDE EXIF/GPS SCRUBBER ================= */
function scrubAndCompressImageFile(file, maxEdge = 960, quality = 0.80) {
  return new Promise((resolve, reject) => {
    if (!file || !String(file.type || "").startsWith("image/")) {
      reject(new Error("Lütfen geçerli bir görsel dosyası seç."));
      return;
    }
    if (file.size > 18 * 1024 * 1024) {
      reject(new Error("Görsel dosyası çok büyük (maksimum 18 MB)."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Görsel okunamadı."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Görsel biçimi çözümlenemedi."));
      img.onload = () => {
        let w = img.naturalWidth || img.width || 640;
        let h = img.naturalHeight || img.height || 480;
        if (w > maxEdge || h > maxEdge) {
          const scale = maxEdge / Math.max(w, h);
          w = Math.max(1, Math.round(w * scale));
          h = Math.max(1, Math.round(h * scale));
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#0b1019";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        // Re-encoding via canvas strips 100% of EXIF GPS, camera model, and timestamp metadata
        let out = canvas.toDataURL("image/webp", quality);
        if (!out.startsWith("data:image/webp")) {
          out = canvas.toDataURL("image/jpeg", quality);
        }
        if (out.length > 920_000) {
          out = canvas.toDataURL("image/jpeg", 0.64);
        }
        resolve(out);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/* ================= IN-APP ACTION SHEET (iOS Safari PWA safe replacement for prompt()) ================= */
function askActionPrompt({ title, description, defaultValue = "", confirmLabel = "Gönder", requireInput = true }) {
  return new Promise((resolve) => {
    const modal = document.getElementById("actionSheetModal");
    const form = document.getElementById("actionSheetForm");
    const inp = document.getElementById("actionSheetInput");
    document.getElementById("actionSheetTitle").textContent = title;
    document.getElementById("actionSheetDesc").textContent = description;
    document.getElementById("confirmActionSheetBtn").textContent = confirmLabel;

    if (requireInput) {
      inp.classList.remove("hidden");
      inp.value = defaultValue;
    } else {
      inp.classList.add("hidden");
      inp.value = "";
    }
    modal.classList.remove("hidden");
    if (requireInput) setTimeout(() => inp.focus(), 60);

    const cleanup = (val) => {
      modal.classList.add("hidden");
      form.onsubmit = null;
      resolve(val);
    };
    document.getElementById("closeActionSheetBtn").onclick = () => cleanup(null);
    document.getElementById("cancelActionSheetBtn").onclick = () => cleanup(null);
    form.onsubmit = (e) => {
      e.preventDefault();
      cleanup(requireInput ? inp.value.trim() : true);
    };
  });
}

/* ================= LIGHTBOX VIEWER ================= */
function openLightbox(images, startIndex = 0) {
  if (!images || !images.length) return;
  state.lightboxImages = images;
  state.lightboxIndex = Math.max(0, Math.min(startIndex, images.length - 1));
  updateLightboxDom();
  document.getElementById("lightboxModal").classList.remove("hidden");
}

function updateLightboxDom() {
  const imgs = state.lightboxImages;
  const idx = state.lightboxIndex;
  document.getElementById("lightboxImg").src = imgs[idx] || "";
  document.getElementById("lightboxCounter").textContent = `${idx + 1} / ${imgs.length}`;
  document.getElementById("lightboxPrevBtn").classList.toggle("hidden", imgs.length <= 1);
  document.getElementById("lightboxNextBtn").classList.toggle("hidden", imgs.length <= 1);
}

function closeLightbox() {
  document.getElementById("lightboxModal").classList.add("hidden");
  document.getElementById("lightboxImg").src = "";
}

function renderGalleryHtml(post) {
  const imgs = Array.isArray(post.images) ? post.images.filter(Boolean) : [];
  if (!imgs.length) return "";
  const cols = Math.min(3, imgs.length);
  const isBlurred = Boolean(post.images_sensitive) && !state.unblurredPosts.has(post.id);
  const overlay = isBlurred
    ? `<div class="sensitive-overlay">
         <span class="pill pill-warn">Hassas Görsel</span>
         <button type="button" class="btn btn-ghost btn-sm unblur-post-btn" data-pid="${post.id}">Görseli Göster</button>
       </div>`
    : "";

  return `
    <div class="post-gallery cols-${cols} ${isBlurred ? "is-blurred" : ""}" data-gallery-pid="${post.id}">
      ${overlay}
      ${imgs
        .map(
          (src, idx) => `
          <button type="button" class="gallery-thumb-btn open-lightbox-btn" data-pid="${post.id}" data-idx="${idx}" aria-label="Görsel ${idx + 1}">
            <img src="${escapeHtml(src)}" alt="Paylaşılan anonim görsel ${idx + 1}" loading="lazy" />
          </button>`
        )
        .join("")}
    </div>`;
}

function renderReactionButtonsHtml(p) {
  const rMap = p.reactions || {};
  const myList = new Set(p.my_reactions || []);
  return reactionMetaList()
    .map((rt) => {
      const cnt = rMap[rt.key] || 0;
      const active = myList.has(rt.key);
      return `
        <button class="act-btn react-btn ${active ? "voted" : ""}" data-pid="${p.id}" data-rkey="${rt.key}" type="button" title="${escapeHtml(rt.label)}">
          <span>${rt.icon}</span>
          <span>${escapeHtml(rt.label)}${cnt > 0 ? ` (${cnt})` : ""}</span>
        </button>`;
    })
    .join("");
}

function populateRegionPair(regionSelect, provinceSelect, emptyLabel = "Paylaşmak istemiyorum") {
  regionSelect.innerHTML = `<option value="">${escapeHtml(emptyLabel)}</option>`;
  state.meta.regions.forEach((r) => {
    const opt = document.createElement("option");
    opt.value = r.key;
    opt.textContent = r.name;
    regionSelect.appendChild(opt);
  });

  regionSelect.onchange = () => {
    const reg = regionSelect.value;
    provinceSelect.innerHTML = `<option value="">İl (opsiyonel)</option>`;
    if (!reg) {
      provinceSelect.disabled = true;
      return;
    }
    (state.meta.provinces_by_region[reg] || []).forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p;
      opt.textContent = p;
      provinceSelect.appendChild(opt);
    });
    provinceSelect.disabled = false;
  };
}

function renderMetadataSelectors() {
  const { rooms, mood_tags, need_tags, regions, consent_text } = state.meta;

  const strip = document.getElementById("roomsStrip");
  strip.innerHTML = "";
  const allChip = document.createElement("button");
  allChip.type = "button";
  allChip.className = `room-chip ${state.selectedRoom === "" ? "active" : ""}`;
  allChip.textContent = "Tümü";
  allChip.onclick = () => selectRoom("");
  strip.appendChild(allChip);

  rooms.forEach((r) => {
    const c = document.createElement("button");
    c.type = "button";
    c.className = `room-chip ${state.selectedRoom === r.slug ? "active" : ""}`;
    c.textContent = r.name;
    c.title = r.short;
    c.onclick = () => selectRoom(r.slug);
    strip.appendChild(c);
  });

  const fillOptions = (sel, items, valKey = "key", lblKey = "label") => {
    if (!sel) return;
    sel.innerHTML = "";
    items.forEach((item) => {
      const o = document.createElement("option");
      o.value = item[valKey];
      o.textContent = item[lblKey];
      sel.appendChild(o);
    });
  };

  fillOptions(document.getElementById("postRoom"), rooms, "slug", "name");
  fillOptions(document.getElementById("postMood"), mood_tags);
  fillOptions(document.getElementById("postNeed"), need_tags);
  fillOptions(document.getElementById("regMood"), mood_tags);
  fillOptions(document.getElementById("regNeed"), need_tags);
  fillOptions(document.getElementById("roomTopicSelect"), need_tags);

  populateRegionPair(document.getElementById("postRegion"), document.getElementById("postProvince"), "Paylaşmak istemiyorum");
  populateRegionPair(document.getElementById("regRegion"), document.getElementById("regProvince"), "Paylaşmak istemiyorum");

  const aiReg = document.getElementById("aiRegionSelect");
  aiReg.innerHTML = `<option value="">Bölge seçme</option>`;
  regions.forEach((r) => {
    const o = document.createElement("option");
    o.value = r.key;
    o.textContent = r.name;
    aiReg.appendChild(o);
  });

  document.getElementById("consentScrollBox").textContent = consent_text;
}

function renderAuthState() {
  const btn = document.getElementById("authStatusBtn");
  const moodBox = document.getElementById("moodPanelContent");

  if (!state.user) {
    btn.textContent = "Giriş";
    btn.onclick = openAuthModal;
    moodBox.innerHTML = `
      <p class="muted small">Anonim takma adla giriş yaparak modunu, fotoğraf paylaşımlarını ve özel sohbetlerini yönetebilirsin.</p>
      <button class="btn btn-primary btn-sm" type="button" onclick="openAuthModal()">Anonim Giriş / Katıl</button>
    `;
    return;
  }

  btn.textContent = `u/${state.user.alias}`;
  btn.title = "Çıkış yapmak için dokun";
  btn.onclick = async () => {
    const ok = await askActionPrompt({
      title: `u/${state.user.alias} Oturumu`,
      description: "Anonim oturumundan çıkış yapmak istiyor musun?",
      confirmLabel: "Çıkış Yap",
      requireInput: false,
    });
    if (!ok) return;
    await api("/api/auth/logout", { method: "POST" });
    state.user = null;
    state.selectedFriendId = null;
    renderAuthState();
    await Promise.all([loadPosts(), loadFriends(), loadAiHistory()]);
  };

  moodBox.innerHTML = `
    <form id="moodUpdateForm" class="stack-sm">
      <div class="split-2">
        <label>Modum
          <select id="myMoodSel">
            ${state.meta.mood_tags
              .map((m) => `<option value="${m.key}" ${m.key === state.user.mood_tag ? "selected" : ""}>${escapeHtml(m.label)}</option>`)
              .join("")}
          </select>
        </label>
        <label>Odak Konum
          <select id="myNeedSel">
            ${state.meta.need_tags
              .map((n) => `<option value="${n.key}" ${n.key === state.user.need_tag ? "selected" : ""}>${escapeHtml(n.label)}</option>`)
              .join("")}
          </select>
        </label>
      </div>
      <button type="submit" class="btn btn-ghost btn-sm" style="align-self:flex-start;">Güncelle</button>
    </form>
  `;
  document.getElementById("moodUpdateForm").onsubmit = async (e) => {
    e.preventDefault();
    const res = await api("/api/me/mood", {
      method: "PATCH",
      body: JSON.stringify({
        mood_tag: document.getElementById("myMoodSel").value,
        need_tag: document.getElementById("myNeedSel").value,
      }),
    });
    state.user = res.user;
    await Promise.all([loadPosts(), loadFriends()]);
  };
}

function stopThreadPolling() {
  if (state.threadTimer) {
    clearInterval(state.threadTimer);
    state.threadTimer = null;
  }
}

function switchMode(mode) {
  state.mode = mode;
  stopThreadPolling();
  document.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
  document.querySelectorAll("[data-mob-mode]").forEach((b) => b.classList.toggle("active", b.dataset.mobMode === mode));
  document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));

  if (mode === "feed" || mode === "forum" || mode === "pollqa") {
    document.getElementById("panel-stream").classList.add("active");
    closeThreadView(false);
    loadPosts();
  } else {
    const panel = document.getElementById(`panel-${mode}`);
    if (panel) panel.classList.add("active");
    if (mode === "ai") loadAiHistory();
    if (mode === "friends") loadFriends();
  }
}

function selectRoom(slug) {
  state.selectedRoom = slug;
  document.querySelectorAll(".room-chip").forEach((el, idx) => {
    const isAll = idx === 0 && slug === "";
    const r = idx > 0 ? state.meta.rooms[idx - 1] : null;
    el.classList.toggle("active", isAll || (r && r.slug === slug));
  });
  if (slug) document.getElementById("postRoom").value = slug;
  closeThreadView(false);
  loadPosts();
}

function bindPostInteractionHandlers(container, postsById) {
  container.querySelectorAll(".unblur-post-btn").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const pid = Number(btn.dataset.pid);
      state.unblurredPosts.add(pid);
      const gal = container.querySelector(`[data-gallery-pid="${pid}"]`);
      if (gal) {
        gal.classList.remove("is-blurred");
        const ov = gal.querySelector(".sensitive-overlay");
        if (ov) ov.remove();
      }
    };
  });

  container.querySelectorAll(".open-lightbox-btn").forEach((btn) => {
    btn.onclick = () => {
      const pid = Number(btn.dataset.pid);
      const p = postsById.get(pid);
      if (!p) return;
      if (p.images_sensitive && !state.unblurredPosts.has(pid)) {
        state.unblurredPosts.add(pid);
        loadPosts();
        return;
      }
      openLightbox(p.images || [], Number(btn.dataset.idx || 0));
    };
  });

  container.querySelectorAll(".react-btn").forEach((btn) => {
    btn.onclick = async () => {
      if (!state.user) return openAuthModal();
      const pid = Number(btn.dataset.pid);
      const rkey = btn.dataset.rkey;
      const res = await api(`/api/posts/${pid}/react`, {
        method: "POST",
        body: JSON.stringify({ reaction: rkey }),
      });
      const p = postsById.get(pid);
      if (p) {
        p.reactions = res.reactions;
        p.my_reactions = res.my_reactions;
      }
      if (state.activePostId === pid) await refreshThreadView(false);
      else await loadPosts();
    };
  });

  container.querySelectorAll(".save-post-btn").forEach((btn) => {
    btn.onclick = () => {
      const pid = Number(btn.dataset.id);
      const saved = toggleSavedPost(pid);
      btn.classList.toggle("voted", saved);
      btn.textContent = saved ? "★ Kaydedildi" : "☆ Kaydet";
      if (state.mediaFilter === "saved" && !saved) loadPosts();
    };
  });
}

async function loadPosts() {
  const params = new URLSearchParams();
  if (state.selectedRoom) params.set("room", state.selectedRoom);
  params.set("sort", state.sort);
  if (state.searchQuery) params.set("q", state.searchQuery);
  if (state.mode === "forum") params.set("type", "forum");
  if (state.mediaFilter === "media") params.set("has_media", "1");

  const data = await api(`/api/posts?${params.toString()}`);
  let posts = data.posts || [];
  if (state.mode === "pollqa") {
    posts = posts.filter((p) => p.post_type === "poll" || p.post_type === "qa");
  }
  if (state.mediaFilter === "saved") {
    posts = posts.filter((p) => state.savedPostIds.has(p.id));
  }

  const postsById = new Map(posts.map((p) => [p.id, p]));
  const feed = document.getElementById("postsFeed");
  if (!posts.length) {
    feed.innerHTML = `<div class="card-elevated muted" style="text-align:center;padding:26px 16px;">Bu filtrede henüz paylaşım yok. İlk konuyu veya görseli sen paylaşabilirsin.</div>`;
    return;
  }

  feed.innerHTML = posts
    .map((p) => {
      const roomLabel = p.room_name || labelFor(state.meta.rooms, p.room_slug, "name");
      const typeLabel = POST_TYPE_LABELS[p.post_type] || "Paylaşım";
      const isMe = state.user && state.user.id === p.author_id;
      const color = catColorFor(p.need_tag);
      const isSaved = state.savedPostIds.has(p.id);
      const imgCount = Array.isArray(p.images) ? p.images.length : 0;
      const pollPreview =
        p.post_type === "poll" && p.poll_options?.length
          ? `<div class="muted small" style="margin-bottom:8px;">📊 Anket · <span class="num">${p.poll_total_votes}</span> oy (${p.poll_options.length} seçenek)</div>`
          : "";

      return `
        <article class="post-row" data-post-id="${p.id}">
          <div class="post-meta-line">
            ${avatarDotHtml(p.author_alias)}
            <span class="type-label" style="color:${color};"><span class="cat-dot" style="background:${color};"></span>${escapeHtml(typeLabel)}</span>
            <span>·</span>
            <span>${escapeHtml(roomLabel)}</span>
            <span>·</span>
            <span>u/${escapeHtml(p.author_alias)}</span>
            ${imgCount > 0 ? `<span class="pill tiny">📷 ${imgCount}</span>` : ""}
            ${p.crisis_flag ? `<span class="pill pill-warn">Hassas</span>` : ""}
          </div>
          <button class="post-title-btn open-thread-btn" data-id="${p.id}" type="button">${escapeHtml(p.title)}</button>
          <div class="post-excerpt">${escapeHtml(p.content)}</div>
          ${renderGalleryHtml(p)}
          ${pollPreview}
          <div class="post-actions">
            <button class="act-btn ${p.i_supported ? "voted" : ""} support-btn" data-id="${p.id}" type="button">
              ▲ Yanındayım (${p.support_count})
            </button>
            <button class="act-btn open-thread-btn" data-id="${p.id}" type="button">
              💬 ${p.post_type === "forum" ? "Tartışmaya Katıl" : "Tartışma"} (${p.comment_count})
            </button>
            ${renderReactionButtonsHtml(p)}
            <button class="act-btn subtle save-post-btn ${isSaved ? "voted" : ""}" data-id="${p.id}" type="button">
              ${isSaved ? "★ Kaydedildi" : "☆ Kaydet"}
            </button>
            ${
              !isMe
                ? `<button class="act-btn subtle friend-req-btn" data-uid="${p.author_id}" data-alias="${escapeHtml(p.author_alias)}" type="button">+ Arkadaş</button>`
                : ""
            }
          </div>
        </article>`;
    })
    .join("");

  feed.querySelectorAll(".open-thread-btn").forEach((btn) => {
    btn.onclick = () => openThreadView(Number(btn.dataset.id));
  });

  feed.querySelectorAll(".support-btn").forEach((btn) => {
    btn.onclick = async () => {
      if (!state.user) return openAuthModal();
      const res = await api(`/api/posts/${btn.dataset.id}/support`, { method: "POST" });
      btn.textContent = `▲ Yanındayım (${res.support_count})`;
      btn.classList.toggle("voted", res.i_supported);
    };
  });

  feed.querySelectorAll(".friend-req-btn").forEach((btn) => {
    btn.onclick = () => promptFriendRequest(Number(btn.dataset.uid), btn.dataset.alias);
  });

  bindPostInteractionHandlers(feed, postsById);
}

async function promptFriendRequest(targetId, alias) {
  if (!state.user) return openAuthModal();
  const note = await askActionPrompt({
    title: `u/${alias} İçin Arkadaşlık İsteği`,
    description: "Karşılıklı onaylandığında özel sohbet (DM) açılır. Gerçek adını veya telefonunu yazma:",
    defaultValue: "Paylaşımın çok iyi geldi, istersen konuşabiliriz.",
    confirmLabel: "İstek Gönder",
  });
  if (note === null) return;
  try {
    const res = await api("/api/friends/request", {
      method: "POST",
      body: JSON.stringify({ target_id: targetId, intro_note: note }),
    });
    openInfoModal("Arkadaşlık İsteği", `<p class="small">${escapeHtml(res.message)}</p>`);
    await loadFriends();
  } catch (err) {
    openInfoModal("Uyarı", `<p class="small">${escapeHtml(err.message)}</p>`);
  }
}

// ================= FOCUSED TOPIC / FORUM THREAD VIEW =================
function closeThreadView(reload = true) {
  stopThreadPolling();
  state.activePostId = null;
  state.activeThreadData = null;
  state.replyToComment = null;
  clearReplyImage();
  document.getElementById("threadView").classList.add("hidden");
  document.getElementById("streamListView").classList.remove("hidden");
  if (reload) loadPosts();
}

async function openThreadView(postId) {
  state.activePostId = postId;
  state.replyToComment = null;
  clearReplyImage();
  document.getElementById("replyingToBanner").classList.add("hidden");
  document.getElementById("streamListView").classList.add("hidden");
  document.getElementById("threadView").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  await refreshThreadView();

  stopThreadPolling();
  state.threadTimer = setInterval(() => {
    if (state.activePostId && !document.getElementById("threadView").classList.contains("hidden")) {
      refreshThreadView(true).catch(() => {});
    }
  }, 5000);
}

async function refreshThreadView(commentsOnly = false) {
  if (!state.activePostId) return;
  const data = await api(`/api/posts/${state.activePostId}`);
  state.activeThreadData = data;
  const p = data.post;
  const comments = data.comments || [];
  const postsById = new Map([[p.id, p]]);

  if (!commentsOnly) {
    const typeLabel = POST_TYPE_LABELS[p.post_type] || "Paylaşım";
    const roomLabel = p.room_name || labelFor(state.meta.rooms, p.room_slug, "name");
    const isMe = state.user && state.user.id === p.author_id;
    const isSaved = state.savedPostIds.has(p.id);
    const head = document.getElementById("threadHead");
    head.innerHTML = `
      <div class="post-meta-line">
        ${avatarDotHtml(p.author_alias)}
        <span class="type-label">${escapeHtml(typeLabel)}</span>
        <span>·</span>
        <span>${escapeHtml(roomLabel)}</span>
        <span>·</span>
        <span>u/${escapeHtml(p.author_alias)}</span>
      </div>
      <h2>${escapeHtml(p.title)}</h2>
      <div class="thread-body">${escapeHtml(p.content)}</div>
      ${renderGalleryHtml(p)}
      <div class="post-actions">
        <button id="threadSupportBtn" class="act-btn ${p.i_supported ? "voted" : ""}" type="button">▲ Yanındayım (${p.support_count})</button>
        ${renderReactionButtonsHtml(p)}
        <button class="act-btn subtle save-post-btn ${isSaved ? "voted" : ""}" data-id="${p.id}" type="button">${isSaved ? "★ Kaydedildi" : "☆ Kaydet"}</button>
        ${
          !isMe
            ? `<button id="threadFriendBtn" class="act-btn subtle" type="button">+ Arkadaş İsteği</button>
               <button id="threadReportBtn" class="act-btn subtle" type="button">Bildir</button>`
            : ""
        }
      </div>
    `;

    document.getElementById("threadSupportBtn").onclick = async () => {
      if (!state.user) return openAuthModal();
      const res = await api(`/api/posts/${p.id}/support`, { method: "POST" });
      const b = document.getElementById("threadSupportBtn");
      b.textContent = `▲ Yanındayım (${res.support_count})`;
      b.classList.toggle("voted", res.i_supported);
    };

    const tfb = document.getElementById("threadFriendBtn");
    if (tfb) tfb.onclick = () => promptFriendRequest(p.author_id, p.author_alias);

    const trb = document.getElementById("threadReportBtn");
    if (trb) {
      trb.onclick = async () => {
        if (!state.user) return openAuthModal();
        const reason = await askActionPrompt({
          title: "Paylaşımı Bildir",
          description: "Bu paylaşımı bildirme nedenini kısaca yaz:",
          defaultValue: "Topluluk kurallarına aykırı içerik",
          confirmLabel: "Bildir",
        });
        if (!reason) return;
        await api("/api/safety/report", {
          method: "POST",
          body: JSON.stringify({ target_type: "post", target_id: p.id, reason }),
        });
        openInfoModal("Bildirim Alındı", `<p class="small">Bildirimin incelenmek üzere güvenli şekilde kaydedildi.</p>`);
      };
    }

    bindPostInteractionHandlers(head, postsById);
  }

  renderThreadPoll(p);
  renderThreadComments(p, comments);
}

function renderThreadPoll(p) {
  const box = document.getElementById("threadPollBox");
  if (p.post_type !== "poll" || !p.poll_options?.length) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }
  box.classList.remove("hidden");
  const total = p.poll_total_votes || 0;
  box.innerHTML =
    p.poll_options
      .map((o) => {
        const pct = total ? Math.round((o.vote_count / total) * 100) : 0;
        const chosen = p.user_vote_option_id === o.id;
        return `
          <button class="poll-option-btn ${chosen ? "chosen" : ""}" data-oid="${o.id}" type="button">
            <span class="poll-fill" style="width:${pct}%"></span>
            <span class="poll-row-inner">
              <span>${escapeHtml(o.label)}</span>
              <span class="muted small num">${pct}% (${o.vote_count})</span>
            </span>
          </button>`;
      })
      .join("") + `<div class="muted small">Toplam ${total} anonim oy</div>`;

  box.querySelectorAll(".poll-option-btn").forEach((btn) => {
    btn.onclick = async () => {
      if (!state.user) return openAuthModal();
      const res = await api(`/api/posts/${p.id}/vote`, {
        method: "POST",
        body: JSON.stringify({ option_id: Number(btn.dataset.oid) }),
      });
      p.poll_options = res.poll_options;
      p.user_vote_option_id = res.user_vote_option_id;
      p.poll_total_votes = res.poll_total_votes;
      renderThreadPoll(p);
    };
  });
}

function renderThreadComments(p, comments) {
  document.getElementById("threadRepliesCount").textContent = `Tartışma & Yanıtlar (${comments.length})`;
  const list = document.getElementById("threadCommentsList");
  if (!comments.length) {
    list.innerHTML = `<p class="muted small">Henüz kimse yazmadı. İlk yanıtı veya görseli sen ekleyebilirsin.</p>`;
    return;
  }

  const ordered = [...comments];
  if (state.commentSort === "helpful" || p.post_type === "qa") {
    ordered.sort((a, b) => (b.helpful_count - a.helpful_count) || (a.id - b.id));
  }

  list.innerHTML = ordered
    .map(
      (c) => `
      <div class="forum-entry" id="comment-entry-${c.id}">
        <div class="forum-entry-head">
          <span class="row-gap">${avatarDotHtml(c.author_alias)} <strong>#${c.entry_no} u/${escapeHtml(c.author_alias)}</strong></span>
          <div class="row-gap">
            <button class="act-btn helpful-btn ${c.i_helpful ? "voted" : ""}" data-cid="${c.id}" type="button">
              ✓ Faydalı (${c.helpful_count})
            </button>
            <button class="act-btn quote-reply-btn" data-cid="${c.id}" data-alias="${escapeHtml(c.author_alias)}" type="button">
              ↩ Yanıtla
            </button>
          </div>
        </div>
        ${
          c.parent_alias
            ? `<div class="forum-quote">@u/${escapeHtml(c.parent_alias)}: "${escapeHtml(c.parent_excerpt || "")}"</div>`
            : ""
        }
        <div class="forum-entry-body">${escapeHtml(c.content)}</div>
        ${
          c.image_url
            ? `<div class="comment-img-wrap">
                 <img src="${escapeHtml(c.image_url)}" alt="Yanıt görseli" class="comment-lightbox-img" loading="lazy" />
               </div>`
            : ""
        }
      </div>`
    )
    .join("");

  list.querySelectorAll(".comment-lightbox-img").forEach((img) => {
    img.onclick = () => openLightbox([img.getAttribute("src")], 0);
  });

  list.querySelectorAll(".helpful-btn").forEach((btn) => {
    btn.onclick = async () => {
      if (!state.user) return openAuthModal();
      const res = await api(`/api/comments/${btn.dataset.cid}/helpful`, { method: "POST" });
      btn.textContent = `✓ Faydalı (${res.helpful_count})`;
      btn.classList.toggle("voted", res.i_helpful);
    };
  });

  list.querySelectorAll(".quote-reply-btn").forEach((btn) => {
    btn.onclick = () => {
      state.replyToComment = { id: Number(btn.dataset.cid), alias: btn.dataset.alias };
      const banner = document.getElementById("replyingToBanner");
      banner.innerHTML = `@u/${escapeHtml(btn.dataset.alias)} <button id="clearReplyTarget" class="act-btn" style="padding:0 6px;min-height:22px;" type="button">×</button>`;
      banner.classList.remove("hidden");
      document.getElementById("clearReplyTarget").onclick = () => {
        state.replyToComment = null;
        banner.classList.add("hidden");
      };
      document.getElementById("threadReplyInput").focus();
    };
  });
}

// ================= COMPOSER & REPLY IMAGE STATE =================
function renderComposerImagePreviews() {
  const grid = document.getElementById("composerImagesPreview");
  const sensWrap = document.getElementById("sensitiveImgToggleWrap");
  if (!state.composerImages.length) {
    grid.classList.add("hidden");
    sensWrap.classList.add("hidden");
    grid.innerHTML = "";
    return;
  }
  grid.classList.remove("hidden");
  sensWrap.classList.remove("hidden");
  grid.innerHTML = state.composerImages
    .map(
      (uri, idx) => `
      <div class="preview-tile">
        <img src="${escapeHtml(uri)}" alt="Önizleme ${idx + 1}" />
        <span class="exif-clean-tag">EXIF Temiz</span>
        <button type="button" class="preview-remove-btn" data-rm-idx="${idx}" aria-label="Görseli kaldır">×</button>
      </div>`
    )
    .join("");

  grid.querySelectorAll("[data-rm-idx]").forEach((btn) => {
    btn.onclick = () => {
      state.composerImages.splice(Number(btn.dataset.rmIdx), 1);
      renderComposerImagePreviews();
    };
  });
}

function clearReplyImage() {
  state.replyImage = "";
  const wrap = document.getElementById("replyImagePreviewWrap");
  const inp = document.getElementById("replyImageInput");
  if (wrap) {
    wrap.classList.add("hidden");
    wrap.innerHTML = "";
  }
  if (inp) inp.value = "";
}

function renderReplyImagePreview() {
  const wrap = document.getElementById("replyImagePreviewWrap");
  if (!state.replyImage) return clearReplyImage();
  wrap.classList.remove("hidden");
  wrap.innerHTML = `
    <img src="${escapeHtml(state.replyImage)}" alt="Yanıt görseli önizleme" />
    <div style="flex:1;" class="tiny">
      <strong style="color:var(--accent);">Görsel hazır</strong>
      <div class="muted">EXIF &amp; konum verisi otomatik temizlendi</div>
    </div>
    <button type="button" id="removeReplyImgBtn" class="icon-btn" style="width:28px;height:28px;font-size:0.95rem;" aria-label="Görseli kaldır">×</button>
  `;
  document.getElementById("removeReplyImgBtn").onclick = clearReplyImage;
}

// ================= AI ASSISTANT =================
async function loadAiHistory() {
  const log = document.getElementById("aiChatLog");
  if (!state.user) {
    log.innerHTML = `
      <div class="bubble other">
        Merhaba. Ben Psikolojik İlk Yardım ve Hak Rehberi asistanıyım. Sohbet etmek için sağ üstten uydurma bir takma adla giriş yapabilir veya yukarıdaki hazır başlıklardan 6284 / ŞÖNİM bilgilerine bakabilirsin.
      </div>`;
    return;
  }
  const data = await api("/api/ai/history");
  if (!data.messages.length) {
    log.innerHTML = `
      <div class="bubble other">
        Selam u/${escapeHtml(state.user.alias)}. Şu an seni zorlayan bir durumu, nefes egzersizi ihtiyacını ya da merak ettiğin hukuki adımları yazabilirsin.
      </div>`;
    return;
  }
  log.innerHTML = data.messages
    .map(
      (m) => `
      <div class="bubble ${m.role === "user" ? "me" : "other"} ${m.triage_level === "urgent_danger" ? "urgent" : ""}">
        ${m.role === "user" ? escapeHtml(m.content) : renderFormattedText(m.content)}
      </div>`
    )
    .join("");
  log.scrollTop = log.scrollHeight;
}

// ================= FRIENDS & DM =================
async function loadFriends() {
  const badge = document.getElementById("reqBadge");
  const mobBadge = document.getElementById("mobReqBadge");
  const fl = document.getElementById("friendsList");
  const il = document.getElementById("incomingList");
  const sl = document.getElementById("suggestionsList");

  if (!state.user) {
    badge.classList.add("hidden");
    if (mobBadge) mobBadge.classList.add("hidden");
    fl.innerHTML = `<p class="muted small">Giriş yaptıktan sonra arkadaşlarını ve özel mesajları görebilirsin.</p>`;
    il.innerHTML = "";
    sl.innerHTML = "";
    return;
  }

  const data = await api("/api/friends/overview");
  if (data.incoming.length > 0) {
    badge.textContent = data.incoming.length;
    badge.classList.remove("hidden");
    if (mobBadge) {
      mobBadge.textContent = data.incoming.length;
      mobBadge.classList.remove("hidden");
    }
  } else {
    badge.classList.add("hidden");
    if (mobBadge) mobBadge.classList.add("hidden");
  }

  fl.innerHTML = data.friends.length
    ? data.friends
        .map(
          (f) => `
          <div class="sub-card clean-header" style="margin-bottom:0;">
            <div>
              <strong>u/${escapeHtml(f.alias)}</strong>
              <div class="muted small">${escapeHtml(labelFor(state.meta.mood_tags, f.mood_tag))}</div>
            </div>
            <button class="btn btn-primary btn-sm open-dm-btn" data-id="${f.id}" type="button">Sohbet</button>
          </div>`
        )
        .join("")
    : `<p class="muted small">Henüz karşılıklı arkadaşın yok.</p>`;

  il.innerHTML = data.incoming.length
    ? data.incoming
        .map(
          (r) => `
          <div class="sub-card">
            <strong>u/${escapeHtml(r.sender_alias)}</strong>
            <div class="muted small">${escapeHtml(r.intro_note || "Konuşmak istiyor.")}</div>
            <div class="row-gap" style="margin-top:6px;">
              <button class="btn btn-primary btn-sm resp-req-btn" data-id="${r.id}" data-act="accept" type="button">Kabul</button>
              <button class="btn btn-ghost btn-sm resp-req-btn" data-id="${r.id}" data-act="decline" type="button">Reddet</button>
            </div>
          </div>`
        )
        .join("")
    : `<p class="muted small">Bekleyen istek yok.</p>`;

  sl.innerHTML = data.suggestions.length
    ? data.suggestions
        .map(
          (s) => `
          <div class="sub-card">
            <strong>u/${escapeHtml(s.alias)}</strong>
            <div class="muted small">${escapeHtml(labelFor(state.meta.mood_tags, s.mood_tag))}</div>
            <button class="btn btn-ghost btn-sm send-sug-req-btn" style="margin-top:6px;" data-id="${s.id}" data-alias="${escapeHtml(s.alias)}" type="button">İstek Gönder</button>
          </div>`
        )
        .join("")
    : `<p class="muted small">Şu an öneri yok.</p>`;

  fl.querySelectorAll(".open-dm-btn").forEach((b) => {
    b.onclick = () => openDm(Number(b.dataset.id));
  });
  il.querySelectorAll(".resp-req-btn").forEach((b) => {
    b.onclick = async () => {
      await api("/api/friends/respond", {
        method: "POST",
        body: JSON.stringify({ request_id: Number(b.dataset.id), action: b.dataset.act }),
      });
      await loadFriends();
    };
  });
  sl.querySelectorAll(".send-sug-req-btn").forEach((b) => {
    b.onclick = () => promptFriendRequest(Number(b.dataset.id), b.dataset.alias);
  });
}

async function openDm(friendId) {
  state.selectedFriendId = friendId;
  const data = await api(`/api/dm/${friendId}`);
  document.getElementById("dmTitle").textContent = `u/${data.friend.alias}`;
  document.getElementById("dmSub").textContent = "Karşılıklı onaylı özel sohbet";
  document.getElementById("dmActions").classList.remove("hidden");
  document.getElementById("dmForm").classList.remove("hidden");

  const log = document.getElementById("dmLog");
  log.innerHTML = data.messages.length
    ? data.messages.map((m) => `<div class="bubble ${m.sender_id === state.user.id ? "me" : "other"}">${escapeHtml(m.content)}</div>`).join("")
    : `<p class="muted small">Henüz mesaj yok.</p>`;
  log.scrollTop = log.scrollHeight;
}

// ================= MODALS & CAMOUFLAGE =================
function openAuthModal() {
  document.getElementById("authModal").classList.remove("hidden");
}
window.openAuthModal = openAuthModal;

function openComposerModal() {
  if (!state.user) return openAuthModal();
  if (state.selectedRoom) document.getElementById("postRoom").value = state.selectedRoom;
  const defaultType = state.mode === "forum" ? "forum" : state.mode === "pollqa" ? "qa" : "post";
  setComposerType(defaultType);
  document.getElementById("composerModal").classList.remove("hidden");
}

function setComposerType(ptype) {
  state.composerType = ptype;
  document.querySelectorAll(".format-btn").forEach((b) => b.classList.toggle("active", b.dataset.ptype === ptype));
  document.getElementById("pollBuilder").classList.toggle("hidden", ptype !== "poll");
}

function openInfoModal(title, html) {
  document.getElementById("infoModalTitle").textContent = title;
  document.getElementById("infoModalBody").innerHTML = html;
  document.getElementById("infoModal").classList.remove("hidden");
}

function showEmergencyModal() {
  openInfoModal(
    "Resmî Acil & Sosyal Destek Hatları (7/24)",
    state.meta.emergency_contacts
      .map(
        (c) => `
        <div class="sub-card">
          <strong>${escapeHtml(c.name)} — ${escapeHtml(c.contact)}</strong>
          <div class="small">${escapeHtml(c.scope)}</div>
          <div class="muted small">${escapeHtml(c.note)}</div>
        </div>`
      )
      .join("")
  );
}

function showLegalGuideModal() {
  openInfoModal(
    "Yasal Başvuru Yolları (6284, Delil & Konukevi)",
    state.meta.legal_pathways
      .map(
        (lp) => `
        <div class="sub-card">
          <strong>${escapeHtml(lp.title)}</strong>
          <ol class="small" style="padding-left:18px; margin:6px 0 0;">
            ${lp.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
          </ol>
        </div>`
      )
      .join("")
  );
}

function toggleCamouflage(enable) {
  state.isCamouflaged = enable;
  const sanctuary = document.getElementById("sanctuaryRoot");
  const camo = document.getElementById("camouflageView");
  closeLightbox();
  if (enable) {
    sanctuary.classList.add("hidden");
    camo.classList.remove("hidden");
    camo.setAttribute("aria-hidden", "false");
    document.title = "Ev Usulü Süzme Mercimek Çorbası Tarifi";
  } else {
    camo.classList.add("hidden");
    camo.setAttribute("aria-hidden", "true");
    sanctuary.classList.remove("hidden");
    document.title = state.originalTitle;
  }
}

// ================= EVENT BINDINGS =================
function bindEvents() {
  document.getElementById("brandHomeBtn").onclick = () => {
    state.selectedRoom = "";
    switchMode("feed");
  };

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.onclick = () => switchMode(btn.dataset.mode);
  });

  document.querySelectorAll("[data-mob-mode]").forEach((btn) => {
    btn.onclick = () => switchMode(btn.dataset.mobMode);
  });

  const mobCompose = document.getElementById("mobComposeBtn");
  if (mobCompose) mobCompose.onclick = openComposerModal;

  document.getElementById("themeCycleBtn").onclick = cycleTheme;
  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.onclick = () => applyTheme(btn.dataset.setTheme);
  });

  document.querySelectorAll(".sort-link[data-sort]").forEach((btn) => {
    btn.onclick = () => {
      state.sort = btn.dataset.sort;
      document.querySelectorAll(".sort-link[data-sort]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      loadPosts();
    };
  });

  document.querySelectorAll("[data-mediafilter]").forEach((btn) => {
    btn.onclick = () => {
      state.mediaFilter = btn.dataset.mediafilter;
      document.querySelectorAll("[data-mediafilter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      loadPosts();
    };
  });

  document.querySelectorAll("[data-csort]").forEach((btn) => {
    btn.onclick = () => {
      state.commentSort = btn.dataset.csort;
      document.querySelectorAll("[data-csort]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (state.activeThreadData) {
        renderThreadComments(state.activeThreadData.post, state.activeThreadData.comments || []);
      }
    };
  });

  let searchDebounce = null;
  document.getElementById("searchInput").oninput = (e) => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      state.searchQuery = e.target.value.trim();
      loadPosts();
    }, 200);
  };

  document.getElementById("backToFeedBtn").onclick = () => closeThreadView(true);

  // Composer Multi-Image Upload with EXIF Stripping
  document.getElementById("postImageInput").onchange = async (e) => {
    const fb = document.getElementById("postFeedback");
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    const slots = 3 - state.composerImages.length;
    if (slots <= 0) {
      showFeedback(fb, "Bir paylaşıma en fazla 3 görsel ekleyebilirsin.", false);
      return;
    }
    try {
      for (const f of files.slice(0, slots)) {
        const cleanUri = await scrubAndCompressImageFile(f);
        state.composerImages.push(cleanUri);
      }
      fb.classList.add("hidden");
      renderComposerImagePreviews();
    } catch (err) {
      showFeedback(fb, err.message, false);
    }
  };

  // Discussion Reply Image Upload with EXIF Stripping
  document.getElementById("replyImageInput").onchange = async (e) => {
    const fb = document.getElementById("threadReplyFeedback");
    const file = (e.target.files || [])[0];
    e.target.value = "";
    if (!file) return;
    try {
      state.replyImage = await scrubAndCompressImageFile(file, 880, 0.78);
      fb.classList.add("hidden");
      renderReplyImagePreview();
    } catch (err) {
      showFeedback(fb, err.message, false);
    }
  };

  document.getElementById("threadReplyForm").onsubmit = async (e) => {
    e.preventDefault();
    if (!state.user) return openAuthModal();
    if (!state.activePostId) return;
    const input = document.getElementById("threadReplyInput");
    const fb = document.getElementById("threadReplyFeedback");
    const txt = input.value.trim();
    if (!txt && !state.replyImage) {
      showFeedback(fb, "Yanıt metni yaz veya bir görsel seç.", false);
      return;
    }
    try {
      await api(`/api/posts/${state.activePostId}/comments`, {
        method: "POST",
        body: JSON.stringify({
          content: txt,
          image_url: state.replyImage || "",
          parent_id: state.replyToComment ? state.replyToComment.id : null,
        }),
      });
      input.value = "";
      clearReplyImage();
      state.replyToComment = null;
      document.getElementById("replyingToBanner").classList.add("hidden");
      fb.classList.add("hidden");
      await refreshThreadView(true);
    } catch (err) {
      showFeedback(fb, err.message, false);
    }
  };

  document.getElementById("openComposerBtn").onclick = openComposerModal;
  document.getElementById("closeComposerModal").onclick = () => document.getElementById("composerModal").classList.add("hidden");
  document.querySelectorAll(".format-btn").forEach((b) => {
    b.onclick = () => setComposerType(b.dataset.ptype);
  });

  document.getElementById("openNewRoomBtn").onclick = () => {
    if (!state.user) return openAuthModal();
    document.getElementById("roomModal").classList.remove("hidden");
  };
  document.getElementById("closeRoomModal").onclick = () => document.getElementById("roomModal").classList.add("hidden");

  document.getElementById("newRoomForm").onsubmit = async (e) => {
    e.preventDefault();
    const fb = document.getElementById("roomFeedback");
    try {
      const res = await api("/api/rooms", {
        method: "POST",
        body: JSON.stringify({
          title: document.getElementById("roomTitleInput").value,
          short: document.getElementById("roomShortInput").value,
          default_topic: document.getElementById("roomTopicSelect").value,
        }),
      });
      state.meta.rooms.push(res.room);
      renderMetadataSelectors();
      document.getElementById("roomTitleInput").value = "";
      document.getElementById("roomShortInput").value = "";
      document.getElementById("roomModal").classList.add("hidden");
      selectRoom(res.room.slug);
    } catch (err) {
      showFeedback(fb, err.message, false);
    }
  };

  // Lightbox events
  document.getElementById("closeLightboxBtn").onclick = closeLightbox;
  document.getElementById("lightboxStage").onclick = (e) => {
    if (e.target.id === "lightboxStage") closeLightbox();
  };
  document.getElementById("lightboxPrevBtn").onclick = (e) => {
    e.stopPropagation();
    state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxImages.length) % state.lightboxImages.length;
    updateLightboxDom();
  };
  document.getElementById("lightboxNextBtn").onclick = (e) => {
    e.stopPropagation();
    state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxImages.length;
    updateLightboxDom();
  };

  document.getElementById("panicBtn").onclick = () => toggleCamouflage(true);
  document.getElementById("restoreSanctuaryBtn").onclick = () => toggleCamouflage(false);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!document.getElementById("lightboxModal").classList.contains("hidden")) {
        closeLightbox();
      } else if (!document.getElementById("actionSheetModal").classList.contains("hidden")) {
        document.getElementById("actionSheetModal").classList.add("hidden");
      } else if (!document.getElementById("authModal").classList.contains("hidden")) {
        document.getElementById("authModal").classList.add("hidden");
      } else if (!document.getElementById("composerModal").classList.contains("hidden")) {
        document.getElementById("composerModal").classList.add("hidden");
      } else if (!document.getElementById("roomModal").classList.contains("hidden")) {
        document.getElementById("roomModal").classList.add("hidden");
      } else if (!document.getElementById("infoModal").classList.contains("hidden")) {
        document.getElementById("infoModal").classList.add("hidden");
      } else {
        toggleCamouflage(!state.isCamouflaged);
      }
    }
  });

  document.getElementById("closeAuthModal").onclick = () => document.getElementById("authModal").classList.add("hidden");
  document.getElementById("closeInfoModal").onclick = () => document.getElementById("infoModal").classList.add("hidden");

  document.getElementById("openConsentBtn").onclick = () => {
    openInfoModal(
      "Kullanıcı Sözleşmesi ve Anonimlik İlkesi",
      `<pre class="consent-box" style="max-height:360px;">${escapeHtml(state.meta.consent_text)}</pre>`
    );
  };
  document.getElementById("openCrisisModalBtn").onclick = showEmergencyModal;
  document.getElementById("openEmergencyFromAi").onclick = showEmergencyModal;
  document.getElementById("openLegalGuideBtn").onclick = showLegalGuideModal;
  const quickLegal = document.getElementById("quickLegalStripBtn");
  if (quickLegal) quickLegal.onclick = showLegalGuideModal;
  const quickEmerg = document.getElementById("quickEmergencyStripBtn");
  if (quickEmerg) quickEmerg.onclick = showEmergencyModal;

  document.querySelectorAll(".auth-tab").forEach((t) => {
    t.onclick = () => {
      document.querySelectorAll(".auth-tab").forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
      const mode = t.dataset.authmode;
      document.getElementById("registerForm").classList.toggle("hidden", mode !== "register");
      document.getElementById("loginForm").classList.toggle("hidden", mode !== "login");
      document.getElementById("authFeedback").classList.add("hidden");
    };
  });

  document.getElementById("registerForm").onsubmit = async (e) => {
    e.preventDefault();
    const fb = document.getElementById("authFeedback");
    try {
      const res = await api("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          alias: document.getElementById("regAlias").value,
          passcode: document.getElementById("regPass").value,
          mood_tag: document.getElementById("regMood").value,
          need_tag: document.getElementById("regNeed").value,
          region_key: document.getElementById("regRegion").value,
          province_name: document.getElementById("regProvince").value,
          is_adult_confirmed: document.getElementById("regAdult").checked,
          consent_accepted: document.getElementById("regConsent").checked,
        }),
      });
      state.user = res.user;
      document.getElementById("authModal").classList.add("hidden");
      renderAuthState();
      await Promise.all([loadPosts(), loadFriends(), loadAiHistory()]);
    } catch (err) {
      showFeedback(fb, err.message, false);
    }
  };

  document.getElementById("loginForm").onsubmit = async (e) => {
    e.preventDefault();
    const fb = document.getElementById("authFeedback");
    try {
      const res = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          alias: document.getElementById("loginAlias").value,
          passcode: document.getElementById("loginPass").value,
        }),
      });
      state.user = res.user;
      document.getElementById("authModal").classList.add("hidden");
      renderAuthState();
      await Promise.all([loadPosts(), loadFriends(), loadAiHistory()]);
    } catch (err) {
      showFeedback(fb, err.message, false);
    }
  };

  document.getElementById("newPostForm").onsubmit = async (e) => {
    e.preventDefault();
    const fb = document.getElementById("postFeedback");
    const pollOptions = Array.from(document.querySelectorAll(".poll-opt-input"))
      .map((i) => i.value.trim())
      .filter(Boolean);

    try {
      const res = await api("/api/posts", {
        method: "POST",
        body: JSON.stringify({
          room_slug: document.getElementById("postRoom").value,
          post_type: state.composerType,
          mood_tag: document.getElementById("postMood").value,
          need_tag: document.getElementById("postNeed").value,
          title: document.getElementById("postTitle").value,
          content: document.getElementById("postContent").value,
          images: state.composerImages,
          images_sensitive: document.getElementById("postImagesSensitive").checked,
          poll_options: pollOptions,
          region_key: document.getElementById("postRegion").value,
          province_name: document.getElementById("postProvince").value,
        }),
      });
      document.getElementById("postTitle").value = "";
      document.getElementById("postContent").value = "";
      document.getElementById("postImagesSensitive").checked = false;
      state.composerImages = [];
      renderComposerImagePreviews();
      document.querySelectorAll(".poll-opt-input").forEach((i) => (i.value = ""));
      fb.classList.add("hidden");
      document.getElementById("composerModal").classList.add("hidden");
      if (res.triage_level !== "normal") {
        openInfoModal(
          "Yanındayız — Resmî Destek Kanalları",
          `<p class="small">Paylaşımın eklendi. Acil bir risk hissediyorsan <strong>112</strong>, <strong>Alo 183</strong> veya <strong>KADES</strong> üzerinden 7/24 ücretsiz destek alabilirsin.</p>`
        );
      }
      await loadPosts();
      if (state.composerType === "forum" || state.composerType === "poll") {
        openThreadView(res.post.id);
      }
    } catch (err) {
      showFeedback(fb, err.message, false);
    }
  };

  document.querySelectorAll(".chip-btn").forEach((btn) => {
    btn.onclick = () => { document.getElementById("aiInput").value = btn.dataset.prompt; };
  });

  document.getElementById("aiChatForm").onsubmit = async (e) => {
    e.preventDefault();
    if (!state.user) return openAuthModal();
    const input = document.getElementById("aiInput");
    const msgText = input.value.trim();
    if (!msgText) return;
    input.value = "";

    const log = document.getElementById("aiChatLog");
    log.insertAdjacentHTML("beforeend", `<div class="bubble me">${escapeHtml(msgText)}</div>`);
    log.scrollTop = log.scrollHeight;

    try {
      const res = await api("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: msgText,
          region_key: document.getElementById("aiRegionSelect").value,
        }),
      });
      const crisisCard = document.getElementById("aiCrisisCard");
      if (res.triage_level === "urgent_danger") {
        crisisCard.innerHTML = `<strong>ACİL DURUM:</strong> Tehlikedeysen hemen <strong>112</strong> veya <strong>Alo 183</strong>'ü ara ya da <strong>KADES</strong> uygulamasını kullan. Ekranı gizlemek için <strong>Gizlen</strong> butonuna dokunabilirsin.`;
        crisisCard.classList.remove("hidden");
      } else {
        crisisCard.classList.add("hidden");
      }
      log.insertAdjacentHTML(
        "beforeend",
        `<div class="bubble other ${res.triage_level === "urgent_danger" ? "urgent" : ""}">${renderFormattedText(res.reply)}</div>`
      );
      log.scrollTop = log.scrollHeight;
    } catch (err) {
      log.insertAdjacentHTML("beforeend", `<div class="bubble other urgent">${escapeHtml(err.message)}</div>`);
    }
  };

  document.getElementById("dmForm").onsubmit = async (e) => {
    e.preventDefault();
    if (!state.selectedFriendId) return;
    const fb = document.getElementById("dmFeedback");
    const input = document.getElementById("dmInput");
    try {
      await api(`/api/dm/${state.selectedFriendId}`, {
        method: "POST",
        body: JSON.stringify({ content: input.value }),
      });
      input.value = "";
      fb.classList.add("hidden");
      await openDm(state.selectedFriendId);
    } catch (err) {
      showFeedback(fb, err.message, false);
    }
  };

  document.getElementById("unfriendBtn").onclick = async () => {
    if (!state.selectedFriendId) return;
    const ok = await askActionPrompt({
      title: "Arkadaşlığı Sonlandır",
      description: "Karşılıklı arkadaşlığı ve özel mesaj erişimini kapatmak istiyor musun?",
      confirmLabel: "Sonlandır",
      requireInput: false,
    });
    if (!ok) return;
    await api(`/api/friends/${state.selectedFriendId}`, { method: "DELETE" });
    state.selectedFriendId = null;
    document.getElementById("dmActions").classList.add("hidden");
    document.getElementById("dmForm").classList.add("hidden");
    document.getElementById("dmLog").innerHTML = `<p class="muted small">Arkadaşlık sonlandırıldı.</p>`;
    await loadFriends();
  };

  document.getElementById("blockFriendBtn").onclick = async () => {
    if (!state.selectedFriendId) return;
    const ok = await askActionPrompt({
      title: "Kullanıcıyı Engelle",
      description: "Bu kullanıcıyı engellediğinde paylaşımlarınızı ve mesajlarınızı bir daha göremez.",
      confirmLabel: "Engelle",
      requireInput: false,
    });
    if (!ok) return;
    await api("/api/safety/block", {
      method: "POST",
      body: JSON.stringify({ target_id: state.selectedFriendId }),
    });
    state.selectedFriendId = null;
    document.getElementById("dmActions").classList.add("hidden");
    document.getElementById("dmForm").classList.add("hidden");
    document.getElementById("dmLog").innerHTML = `<p class="muted small">Kullanıcı engellendi.</p>`;
    await Promise.all([loadFriends(), loadPosts()]);
  };

  const resetBtn = document.getElementById("resetDemoBtn");
  if (resetBtn && typeof window.guvenliAlanResetDemo === "function") {
    resetBtn.classList.remove("hidden");
    resetBtn.onclick = async () => {
      const ok = await askActionPrompt({
        title: "Demo Veriyi Sıfırla",
        description: "Tarayıcındaki örnek demo verisi başlangıç durumuna sıfırlansın mı?",
        confirmLabel: "Sıfırla",
        requireInput: false,
      });
      if (!ok) return;
      window.guvenliAlanResetDemo();
      state.user = null;
      renderAuthState();
      await Promise.all([loadPosts(), loadAiHistory(), loadFriends()]);
    };
  }
}

function registerPwaServiceWorker() {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}

async function init() {
  initTheme();
  loadSavedPosts();
  state.meta = await api("/api/bootstrap");
  state.user = state.meta.user;
  const demoTag = document.getElementById("demoModeFooter");
  if (demoTag && typeof window.guvenliAlanStaticApi === "function") {
    demoTag.textContent = "Statik güvenli mod · Veriler yalnızca cihazında (localStorage) tutulur";
  }
  renderMetadataSelectors();
  renderAuthState();
  bindEvents();
  registerPwaServiceWorker();
  await Promise.all([loadPosts(), loadAiHistory(), loadFriends()]);
}

init().catch((err) => console.error("Init error:", err));
