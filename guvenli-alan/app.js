/* GuvenliAlan — Minimal Trauma-Informed Dark Community Client */

const POST_TYPE_LABELS = {
  post: "Paylaşım",
  forum: "Sohbet Konusu",
  poll: "Anket",
  qa: "Soru / Çözüm",
};

const state = {
  meta: null,
  user: null,
  mode: "feed", // feed | forum | pollqa | ai | friends | insights
  selectedRoom: "",
  sort: "recent",
  searchQuery: "",
  composerType: "post",
  activePostId: null,
  replyToComment: null,
  threadTimer: null,
  selectedFriendId: null,
  isCamouflaged: false,
  originalTitle: document.title,
};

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
  el.textContent = msg;
  el.className = `feedback ${isOk ? "ok" : "err"}`;
  el.classList.remove("hidden");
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
  if (document.getElementById("contribTopic")) fillOptions(document.getElementById("contribTopic"), need_tags);
  fillOptions(document.getElementById("roomTopicSelect"), need_tags);

  populateRegionPair(document.getElementById("postRegion"), document.getElementById("postProvince"), "Paylaşmak istemiyorum");
  populateRegionPair(document.getElementById("regRegion"), document.getElementById("regProvince"), "Paylaşmak istemiyorum");
  if (document.getElementById("contribRegion") && document.getElementById("contribProvince")) {
    populateRegionPair(document.getElementById("contribRegion"), document.getElementById("contribProvince"), "Bölge seç...");
  }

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
      <p class="muted small">Anonim takma adla giriş yaparak modunu ve odak konunu güncelleyebilirsin.</p>
      <button class="btn btn-primary btn-sm" type="button" onclick="openAuthModal()">Giriş / Katıl</button>
    `;
    return;
  }

  btn.textContent = `u/${state.user.alias} (Çıkış)`;
  btn.onclick = async () => {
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
    if (mode === "insights") {
      loadAnalytics();
      loadResearch();
    }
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

async function loadPosts() {
  const params = new URLSearchParams();
  if (state.selectedRoom) params.set("room", state.selectedRoom);
  params.set("sort", state.sort);
  if (state.searchQuery) params.set("q", state.searchQuery);
  if (state.mode === "forum") params.set("type", "forum");

  const data = await api(`/api/posts?${params.toString()}`);
  let posts = data.posts;
  if (state.mode === "pollqa") {
    posts = posts.filter((p) => p.post_type === "poll" || p.post_type === "qa");
  }

  const feed = document.getElementById("postsFeed");
  if (!posts.length) {
    feed.innerHTML = `<p class="muted" style="padding:20px 0;">Burada henüz paylaşım yok. İlk konuyu sen açabilirsin.</p>`;
    return;
  }

  feed.innerHTML = posts
    .map((p) => {
      const roomLabel = p.room_name || labelFor(state.meta.rooms, p.room_slug, "name");
      const typeLabel = POST_TYPE_LABELS[p.post_type] || "Paylaşım";
      const isMe = state.user && state.user.id === p.author_id;
      const color = catColorFor(p.need_tag);
      const pollPreview =
        p.post_type === "poll" && p.poll_options?.length
          ? `<div class="muted small" style="margin-bottom:8px;">Anket · <span class="num">${p.poll_total_votes}</span> oy (${p.poll_options.length} seçenek)</div>`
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
            ${p.crisis_flag ? `<span class="pill pill-warn">Hassas</span>` : ""}
          </div>
          <button class="post-title-btn open-thread-btn" data-id="${p.id}" type="button">${escapeHtml(p.title)}</button>
          <div class="post-excerpt">${escapeHtml(p.content)}</div>
          ${pollPreview}
          <div class="post-actions">
            <button class="act-btn ${p.i_supported ? "voted" : ""} support-btn" data-id="${p.id}" type="button">
              ▲ Yanındayım (${p.support_count})
            </button>
            <button class="act-btn open-thread-btn" data-id="${p.id}" type="button">
              ${p.post_type === "forum" ? "Konuya Gir & Sohbet Et" : "Yanıtlar"} (${p.comment_count})
            </button>
            ${
              !isMe
                ? `<button class="act-btn friend-req-btn" data-uid="${p.author_id}" data-alias="${escapeHtml(p.author_alias)}" type="button">Arkadaş İsteği</button>
                   <button class="act-btn block-btn" data-uid="${p.author_id}" type="button">Engelle</button>`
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
    btn.onclick = async () => {
      if (!state.user) return openAuthModal();
      const note = prompt(
        `u/${btn.dataset.alias} için kısa bir tanışma notu bırak (gerçek adını yazma):`,
        "Yazdıkların iyi geldi, istersen arkadaş olabiliriz."
      );
      if (note === null) return;
      try {
        const res = await api("/api/friends/request", {
          method: "POST",
          body: JSON.stringify({ target_id: Number(btn.dataset.uid), intro_note: note }),
        });
        alert(res.message);
        await loadFriends();
      } catch (err) {
        alert(err.message);
      }
    };
  });

  feed.querySelectorAll(".block-btn").forEach((btn) => {
    btn.onclick = async () => {
      if (!state.user) return openAuthModal();
      if (!confirm("Bu kullanıcıyı engellemek istediğine emin misin?")) return;
      await api("/api/safety/block", {
        method: "POST",
        body: JSON.stringify({ target_id: Number(btn.dataset.uid) }),
      });
      await Promise.all([loadPosts(), loadFriends()]);
    };
  });
}

// ================= FOCUSED TOPIC / FORUM THREAD VIEW =================
function closeThreadView(reload = true) {
  stopThreadPolling();
  state.activePostId = null;
  state.replyToComment = null;
  document.getElementById("threadView").classList.add("hidden");
  document.getElementById("streamListView").classList.remove("hidden");
  if (reload) loadPosts();
}

async function openThreadView(postId) {
  state.activePostId = postId;
  state.replyToComment = null;
  document.getElementById("replyingToBanner").classList.add("hidden");
  document.getElementById("streamListView").classList.add("hidden");
  document.getElementById("threadView").classList.remove("hidden");
  await refreshThreadView();

  stopThreadPolling();
  state.threadTimer = setInterval(() => {
    if (state.activePostId && !document.getElementById("threadView").classList.contains("hidden")) {
      refreshThreadView(true);
    }
  }, 5000);
}

async function refreshThreadView(commentsOnly = false) {
  if (!state.activePostId) return;
  const data = await api(`/api/posts/${state.activePostId}`);
  const p = data.post;
  const comments = data.comments;

  if (!commentsOnly) {
    const typeLabel = POST_TYPE_LABELS[p.post_type] || "Paylaşım";
    const roomLabel = p.room_name || labelFor(state.meta.rooms, p.room_slug, "name");
    const isMe = state.user && state.user.id === p.author_id;
    document.getElementById("threadHead").innerHTML = `
      <div class="post-meta-line">
        <span class="type-label">${escapeHtml(typeLabel)}</span>
        <span>·</span>
        <span>${escapeHtml(roomLabel)}</span>
        <span>·</span>
        <span>u/${escapeHtml(p.author_alias)}</span>
      </div>
      <h2>${escapeHtml(p.title)}</h2>
      <div class="thread-body">${escapeHtml(p.content)}</div>
      <div class="post-actions">
        <button id="threadSupportBtn" class="act-btn ${p.i_supported ? "voted" : ""}" type="button">▲ Yanındayım (${p.support_count})</button>
        ${
          !isMe
            ? `<button id="threadFriendBtn" class="act-btn" type="button">Arkadaş İsteği</button>
               <button id="threadReportBtn" class="act-btn" type="button">Bildir</button>`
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
    if (tfb) {
      tfb.onclick = async () => {
        if (!state.user) return openAuthModal();
        const note = prompt(`u/${p.author_alias} için tanışma notu (gerçek adını yazma):`, "Konudaki paylaşımın çok iyi geldi, konuşmak ister misin?");
        if (note === null) return;
        const res = await api("/api/friends/request", {
          method: "POST",
          body: JSON.stringify({ target_id: p.author_id, intro_note: note }),
        });
        alert(res.message);
      };
    }

    const trb = document.getElementById("threadReportBtn");
    if (trb) {
      trb.onclick = async () => {
        if (!state.user) return openAuthModal();
        const reason = prompt("Bildirme nedenin?", "Rahatsız edici içerik");
        if (!reason) return;
        await api("/api/safety/report", {
          method: "POST",
          body: JSON.stringify({ target_type: "post", target_id: p.id, reason }),
        });
        alert("Bildirimin kaydedildi.");
      };
    }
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
              <span class="muted small">${pct}% (${o.vote_count})</span>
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
  document.getElementById("threadRepliesCount").textContent = `Konu Altı Sohbet (${comments.length})`;
  const list = document.getElementById("threadCommentsList");
  if (!comments.length) {
    list.innerHTML = `<p class="muted small">Henüz kimse yazmadı. İlk mesajı sen yazabilirsin.</p>`;
    return;
  }

  const ordered = [...comments];
  if (p.post_type === "qa") {
    ordered.sort((a, b) => (b.helpful_count - a.helpful_count) || (a.id - b.id));
  }

  list.innerHTML = ordered
    .map(
      (c) => `
      <div class="forum-entry">
        <div class="forum-entry-head">
          <span><strong>#${c.entry_no} u/${escapeHtml(c.author_alias)}</strong></span>
          <div class="row-gap">
            <button class="act-btn helpful-btn ${c.i_helpful ? "voted" : ""}" data-cid="${c.id}" type="button">
              Faydalı (${c.helpful_count})
            </button>
            <button class="act-btn quote-reply-btn" data-cid="${c.id}" data-alias="${escapeHtml(c.author_alias)}" type="button">
              Yanıtla
            </button>
          </div>
        </div>
        ${
          c.parent_alias
            ? `<div class="forum-quote">@u/${escapeHtml(c.parent_alias)}: "${escapeHtml(c.parent_excerpt || "")}"</div>`
            : ""
        }
        <div class="forum-entry-body">${escapeHtml(c.content)}</div>
      </div>`
    )
    .join("");

  list.querySelectorAll(".helpful-btn").forEach((btn) => {
    btn.onclick = async () => {
      if (!state.user) return openAuthModal();
      const res = await api(`/api/comments/${btn.dataset.cid}/helpful`, { method: "POST" });
      btn.textContent = `Faydalı (${res.helpful_count})`;
      btn.classList.toggle("voted", res.i_helpful);
    };
  });

  list.querySelectorAll(".quote-reply-btn").forEach((btn) => {
    btn.onclick = () => {
      state.replyToComment = { id: Number(btn.dataset.cid), alias: btn.dataset.alias };
      const banner = document.getElementById("replyingToBanner");
      banner.innerHTML = `Yanıtlanan: u/${escapeHtml(btn.dataset.alias)} <button id="clearReplyTarget" class="act-btn" style="padding:0 4px;" type="button">×</button>`;
      banner.classList.remove("hidden");
      document.getElementById("clearReplyTarget").onclick = () => {
        state.replyToComment = null;
        banner.classList.add("hidden");
      };
      document.getElementById("threadReplyInput").focus();
    };
  });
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
  const fl = document.getElementById("friendsList");
  const il = document.getElementById("incomingList");
  const sl = document.getElementById("suggestionsList");

  if (!state.user) {
    badge.classList.add("hidden");
    fl.innerHTML = `<p class="muted small">Giriş yaptıktan sonra arkadaşlarını ve mesajları görebilirsin.</p>`;
    il.innerHTML = "";
    sl.innerHTML = "";
    return;
  }

  const data = await api("/api/friends/overview");
  if (data.incoming.length > 0) {
    badge.textContent = data.incoming.length;
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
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
            <button class="btn btn-primary btn-sm open-dm-btn" data-id="${f.id}" type="button">Aç</button>
          </div>`
        )
        .join("")
    : `<p class="muted small">Henüz arkadaşın yok.</p>`;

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
            <button class="btn btn-ghost btn-sm send-sug-req-btn" style="margin-top:6px;" data-id="${s.id}" type="button">İstek Gönder</button>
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
    b.onclick = async () => {
      const res = await api("/api/friends/request", {
        method: "POST",
        body: JSON.stringify({ target_id: Number(b.dataset.id), intro_note: "İstersen arkadaş olup konuşabiliriz." }),
      });
      alert(res.message);
      await loadFriends();
    };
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

// ================= ANALYTICS & RESEARCH =================
async function loadAnalytics() {
  const data = await api("/api/analytics/regional");
  const regBox = document.getElementById("regionRankings");
  const topBox = document.getElementById("topicDistribution");
  const provBox = document.getElementById("provinceRankings");

  const maxReg = data.regions.length ? data.regions[0].total : 1;
  regBox.innerHTML = data.regions.length
    ? data.regions
        .map(
          (r) => `
          <div class="sub-card">
            <div class="clean-header" style="margin-bottom:4px;">
              <strong>#${r.rank} ${escapeHtml(r.region_name)}</strong>
              <span class="small">${r.total} (%${r.share_pct})</span>
            </div>
            <div class="bar-track" style="margin-bottom:4px;">
              <div class="bar-fill" style="width:${Math.max(5, Math.round((r.total / maxReg) * 100))}%"></div>
            </div>
            <div class="muted small">${r.top_topic ? escapeHtml(r.top_topic.topic_label) : "-"}</div>
          </div>`
        )
        .join("")
    : `<p class="muted small">Henüz veri yok.</p>`;

  const maxTop = data.topic_totals.length ? data.topic_totals[0].total : 1;
  topBox.innerHTML = data.topic_totals
    .map(
      (t) => `
      <div class="bar-row">
        <div class="clean-header small" style="margin-bottom:0;">
          <span>${escapeHtml(t.topic_label)}</span>
          <strong>${t.total} (%${t.share_pct})</strong>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.max(4, Math.round((t.total / maxTop) * 100))}%"></div></div>
      </div>`
    )
    .join("");

  provBox.innerHTML = data.provinces.length
    ? data.provinces
        .map(
          (p) => `<div class="clean-header small" style="margin-bottom:2px;"><span>${escapeHtml(p.province_name)}</span><strong>${p.total}</strong></div>`
        )
        .join("")
    : `<p class="muted small">Henüz il girişi yok.</p>`;
}

async function loadResearch() {
  const data = await api("/api/research/summary");
  document.getElementById("researchMetrics").innerHTML =
    `<div class="row-gap"><span class="pill pill-accent">Ön: ${data.pre_count}</span><span class="pill pill-accent">Son: ${data.post_count}</span><span class="pill">Eşleşen: ${data.paired_count}</span></div>` +
    data.comparisons
      .map(
        (c) => `
        <div class="sub-card">
          <div class="clean-header" style="margin-bottom:2px;">
            <strong>${escapeHtml(c.label)}</strong>
            <span class="pill ${c.delta >= 0 ? "pill-accent" : "pill-warn"}">${c.delta >= 0 ? "+" : ""}${c.delta}</span>
          </div>
          <div class="muted small">Ön: ${c.pre_mean}/5 · Son: ${c.post_mean}/5</div>
        </div>`
      )
      .join("");

  document.getElementById("researchNotes").innerHTML = data.recent_notes.length
    ? data.recent_notes
        .map((n) => `<div class="sub-card small"><span class="pill">${n.phase === "pre" ? "Ön" : "Son"}</span> ${escapeHtml(n.note)}</div>`)
        .join("")
    : `<p class="muted small">Henüz not yok.</p>`;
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
  if (enable) {
    sanctuary.classList.add("hidden");
    camo.classList.remove("hidden");
    camo.setAttribute("aria-hidden", "false");
    document.title = "Ev Usulü Süzme Mercimek Çorbası Tarifi";
    try { window.history.replaceState({}, "", "/?tarif=mercimek-corbasi"); } catch {}
  } else {
    camo.classList.add("hidden");
    camo.setAttribute("aria-hidden", "true");
    sanctuary.classList.remove("hidden");
    document.title = state.originalTitle;
    try { window.history.replaceState({}, "", "/"); } catch {}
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

  document.querySelectorAll(".sort-link[data-sort]").forEach((btn) => {
    btn.onclick = () => {
      state.sort = btn.dataset.sort;
      document.querySelectorAll(".sort-link[data-sort]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      loadPosts();
    };
  });

  document.querySelectorAll(".sub-tab").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".sub-tab").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".subpanel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`subtab-${btn.dataset.subtab}`).classList.add("active");
    };
  });

  let searchDebounce = null;
  document.getElementById("searchInput").oninput = (e) => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      state.searchQuery = e.target.value.trim();
      loadPosts();
    }, 220);
  };

  document.getElementById("backToFeedBtn").onclick = () => closeThreadView(true);

  document.getElementById("threadReplyForm").onsubmit = async (e) => {
    e.preventDefault();
    if (!state.user) return openAuthModal();
    if (!state.activePostId) return;
    const input = document.getElementById("threadReplyInput");
    const fb = document.getElementById("threadReplyFeedback");
    try {
      await api(`/api/posts/${state.activePostId}/comments`, {
        method: "POST",
        body: JSON.stringify({
          content: input.value,
          parent_id: state.replyToComment ? state.replyToComment.id : null,
        }),
      });
      input.value = "";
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

  document.getElementById("panicBtn").onclick = () => toggleCamouflage(true);
  document.getElementById("restoreSanctuaryBtn").onclick = () => toggleCamouflage(false);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!document.getElementById("authModal").classList.contains("hidden")) {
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
      await Promise.all([loadPosts(), loadFriends(), loadAiHistory(), loadAnalytics()]);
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
          poll_options: pollOptions,
          region_key: document.getElementById("postRegion").value,
          province_name: document.getElementById("postProvince").value,
        }),
      });
      document.getElementById("postTitle").value = "";
      document.getElementById("postContent").value = "";
      document.querySelectorAll(".poll-opt-input").forEach((i) => (i.value = ""));
      fb.classList.add("hidden");
      document.getElementById("composerModal").classList.add("hidden");
      if (res.triage_level !== "normal") {
        alert("Paylaşımın eklendi. Acil bir durumda 112, Alo 183 veya KADES üzerinden 7/24 destek alabilirsin.");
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
        crisisCard.innerHTML = `<strong>ACİL DURUM:</strong> Tehlikedeysen hemen <strong>112</strong> veya <strong>Alo 183</strong>'ü ara ya da <strong>KADES</strong> uygulamasını kullan. Ekranı gizlemek için <strong>ESC</strong>'ye basabilirsin.`;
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
    if (!confirm("Arkadaşlığı sonlandırmak istiyor musun?")) return;
    await api(`/api/friends/${state.selectedFriendId}`, { method: "DELETE" });
    state.selectedFriendId = null;
    document.getElementById("dmActions").classList.add("hidden");
    document.getElementById("dmForm").classList.add("hidden");
    document.getElementById("dmLog").innerHTML = `<p class="muted small">Arkadaşlık sonlandırıldı.</p>`;
    await loadFriends();
  };

  document.getElementById("blockFriendBtn").onclick = async () => {
    if (!state.selectedFriendId) return;
    if (!confirm("Bu kullanıcıyı engellemek istediğine emin misin?")) return;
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

  const contribForm = document.getElementById("contributeForm");
  if (contribForm) {
    contribForm.onsubmit = async (e) => {
      e.preventDefault();
      await api("/api/analytics/contribute", {
        method: "POST",
        body: JSON.stringify({
          region_key: document.getElementById("contribRegion").value,
          province_name: document.getElementById("contribProvince").value,
          topic_key: document.getElementById("contribTopic").value,
        }),
      });
      document.getElementById("contribMsg").textContent = "Anonim katkı eklendi.";
      await loadAnalytics();
    };
  }

  const surveyForm = document.getElementById("surveyForm");
  if (surveyForm) {
    surveyForm.onsubmit = async (e) => {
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
        showFeedback(fb, "Kaydedildi.", true);
        await loadResearch();
      } catch (err) {
        showFeedback(fb, err.message, false);
      }
    };
  }

  const resetBtn = document.getElementById("resetDemoBtn");
  if (resetBtn && typeof window.guvenliAlanResetDemo === "function") {
    resetBtn.classList.remove("hidden");
    resetBtn.onclick = async () => {
      if (!confirm("Tarayıcındaki örnek demo verisi başlangıç durumuna sıfırlansın mı?")) return;
      window.guvenliAlanResetDemo();
      state.user = null;
      renderAuthState();
      await Promise.all([loadPosts(), loadAiHistory(), loadFriends()]);
    };
  }
}

async function init() {
  state.meta = await api("/api/bootstrap");
  state.user = state.meta.user;
  const demoTag = document.getElementById("demoModeFooter");
  if (demoTag && typeof window.guvenliAlanStaticApi === "function") {
    demoTag.textContent = "Statik demo modu · Veriler yalnızca bu tarayıcıda (localStorage) tutulur";
  }
  renderMetadataSelectors();
  renderAuthState();
  bindEvents();
  const tasks = [loadPosts(), loadAiHistory(), loadFriends()];
  if (document.getElementById("regionRankings")) tasks.push(loadAnalytics());
  if (document.getElementById("researchMetrics")) tasks.push(loadResearch());
  await Promise.all(tasks);
}

document.addEventListener("click", (e) => {
  const csvLink = e.target.closest("[data-csv-export]");
  if (csvLink && typeof window.guvenliAlanDownloadCsv === "function") {
    e.preventDefault();
    window.guvenliAlanDownloadCsv(csvLink.dataset.csvExport);
  }
});
init().catch((err) => console.error("Init error:", err));
