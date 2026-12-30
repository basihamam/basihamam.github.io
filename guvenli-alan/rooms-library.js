/* Güvenli Alan — Discord-style Live Channels (Odalar) & Calm Philosophy Library (Kitaplık) */
(function () {
  "use strict";

  const { icon, roomIcon, avatarForAlias } = window.GAArt;

  let ctx = null;
  let activeSlug = "genel";
  let replyTo = null;
  let roomCounts = {};
  let activeSchool = "all";
  let libQuery = "";
  let activeBookId = null;
  let activeChapterIdx = 0;

  const $ = (s) => document.querySelector(s);

  const CHANNEL_GROUPS = [
    { label: "Topluluk", slugs: ["genel", "icini-dok", "gece-nobeti"] },
    { label: "Kütüphane & Düşünce", slugs: ["felsefe-ve-kitaplar"] },
    { label: "Destek & Haklar", slugs: ["hukuki-haklar", "aile-ici-siddet", "psikolojik-dayanisma", "ekonomik-bagimsizlik"] },
  ];

  function groupedRooms(rooms) {
    const used = new Set();
    const groups = CHANNEL_GROUPS.map((g) => {
      const items = g.slugs.map((sl) => rooms.find((r) => r.slug === sl)).filter(Boolean);
      items.forEach((r) => used.add(r.slug));
      return { label: g.label, items };
    }).filter((g) => g.items.length > 0);
    const custom = rooms.filter((r) => !used.has(r.slug));
    if (custom.length) groups.push({ label: "Özel Kanallar", items: custom });
    return groups;
  }

  /* ==================== DISCORD-STYLE ROOMS ==================== */
  async function refreshRoomCounts() {
    try {
      const res = await ctx.api("/api/rooms");
      const m = {};
      (res.rooms || []).forEach((r) => { m[r.slug] = Number(r.message_count || 0); });
      roomCounts = m;
    } catch {}
  }

  function renderChannelList(targetEl, onPick) {
    const st = ctx.getState();
    const rooms = st.meta?.rooms || [];
    const groups = groupedRooms(rooms);
    const esc = ctx.escapeHtml;

    let html = groups.map((g) => `
      <div class="dc-group">
        <div class="dc-group-label">${esc(g.label)}</div>
        ${g.items.map((r) => `
          <button type="button" class="dc-channel${r.slug === activeSlug ? " active" : ""}" data-dc-slug="${r.slug}">
            <span class="dc-ch-icon">${roomIcon(r.slug, 16)}</span>
            <span class="dc-ch-name">${esc(r.title)}</span>
            ${roomCounts[r.slug] ? `<span class="dc-ch-count num">${roomCounts[r.slug]}</span>` : ""}
          </button>`).join("")}
      </div>`).join("");

    html += `
      <div class="dc-group" style="margin-top:8px;padding-top:10px;border-top:1px solid var(--rule);">
        <div class="dc-group-label">Özel Mesajlar</div>
        <button type="button" class="dc-channel" id="dcOpenDmBtn">
          <span class="dc-ch-icon">${icon("chat", 16)}</span>
          <span class="dc-ch-name">Arkadaşlarla DM</span>
        </button>
        <button type="button" class="dc-channel" id="dcOpenLibBtn">
          <span class="dc-ch-icon">${icon("book", 16)}</span>
          <span class="dc-ch-name">Felsefe Kitaplığı</span>
        </button>
      </div>`;

    targetEl.innerHTML = html;
    targetEl.querySelectorAll("[data-dc-slug]").forEach((b) => {
      b.onclick = () => onPick(b.dataset.dcSlug);
    });
    const dmBtn = targetEl.querySelector("#dcOpenDmBtn");
    if (dmBtn) dmBtn.onclick = () => ctx.switchMode("friends");
    const lbBtn = targetEl.querySelector("#dcOpenLibBtn");
    if (lbBtn) lbBtn.onclick = () => ctx.switchMode("library");
  }

  function updateRoomsStatusBadge() {
    const badge = $("#roomsLiveBadge");
    if (!badge || !window.GASync) return;
    const st = window.GASync.getStatus();
    if (st.state === "connected") {
      badge.textContent = "Canlı";
      badge.className = "pill pill-live live-status-pill";
    } else if (st.state === "error") {
      badge.textContent = "Çevrimdışı";
      badge.className = "pill pill-err live-status-pill";
    } else {
      badge.textContent = "Bağlanıyor…";
      badge.className = "pill pill-warn live-status-pill";
    }
  }

  function updateGuestComposerState() {
    if (!ctx) return;
    const loggedIn = Boolean(ctx.getState().user);
    const form = $("#discordComposer");
    const guest = $("#discordGuestBar");
    if (form) form.classList.toggle("hidden", !loggedIn);
    if (guest) guest.classList.toggle("hidden", loggedIn);
  }

  async function loadChannelMessages(scrollToBottom = true) {
    const st = ctx.getState();
    const rooms = st.meta?.rooms || [];
    if (!rooms.some((r) => r.slug === activeSlug) && rooms.length) activeSlug = rooms[0].slug;

    const rObj = rooms.find((r) => r.slug === activeSlug);
    $("#discordRoomTitle").textContent = `# ${rObj ? rObj.title : activeSlug}`;
    $("#discordTopicBar").textContent = rObj ? (rObj.short || rObj.description || "") : "";
    const inp = $("#discordInput");
    if (inp) inp.placeholder = `#${rObj ? rObj.title.toLowerCase() : activeSlug} kanalına yaz…`;

    const jumpLib = $("#discordJumpContextBtn");
    if (jumpLib) {
      const showLib = activeSlug === "felsefe-ve-kitaplar";
      jumpLib.classList.toggle("hidden", !showLib);
      jumpLib.onclick = () => ctx.switchMode("library");
    }

    const listEl = $("#discordMessages");
    const wasNearBottom = listEl.scrollHeight - listEl.scrollTop - listEl.clientHeight < 90;

    try {
      const data = await ctx.api(`/api/rooms/${activeSlug}/messages`);
      const msgs = data.messages || [];
      roomCounts[activeSlug] = msgs.length;
      const listContainer = $("#discordChannelList");
      if (listContainer) renderChannelList(listContainer, selectChannel);

      if (!msgs.length) {
        listEl.innerHTML = `<div class="chat-empty"><p class="small muted">Bu kanalda henüz mesaj yok. İlk selamı sen bırakabilirsin.</p></div>`;
      } else {
        const esc = ctx.escapeHtml;
        const rxMeta = [
          { key: "heart", ic: "heart", lbl: "Kalp" },
          { key: "spark", ic: "sparkles", lbl: "Güç" },
          { key: "idea", ic: "bulb", lbl: "Düşünce" },
        ];
        listEl.innerHTML = msgs.map((m, idx) => {
          const prev = idx > 0 ? msgs[idx - 1] : null;
          const compact = prev && prev.author_alias === m.author_alias && !m.reply_to_id &&
            (Date.parse(m.created_at || 0) - Date.parse(prev.created_at || 0) < 5 * 60 * 1000);
          const rxHtml = rxMeta.map((rx) => {
            const cnt = Number((m.reactions && m.reactions[rx.key]) || 0);
            return `<button type="button" class="dc-rx-btn${cnt ? " has" : ""}" data-mid="${m.id}" data-rkey="${rx.key}" aria-label="${rx.lbl}">${icon(rx.ic, 13)}${cnt ? ` <span class="num">${cnt}</span>` : ""}</button>`;
          }).join("");

          return `
            <div class="dc-msg${compact ? " compact" : ""}" data-dc-mid="${m.id}">
              <div class="dc-msg-av">${compact ? "" : avatarForAlias(m.author_alias, 36)}</div>
              <div class="dc-msg-body">
                ${m.reply_alias ? `<div class="dc-reply-ref">${icon("reply", 12)} <strong>${esc(m.reply_alias)}</strong>: ${esc(m.reply_excerpt || "")}</div>` : ""}
                ${compact ? "" : `<div class="dc-msg-meta"><strong>${esc(m.author_alias)}</strong><span class="tiny muted">${ctx.timeAgo(m.created_at)}</span></div>`}
                <div class="dc-msg-text">${esc(m.content)}</div>
                <div class="dc-msg-actions">
                  ${rxHtml}
                  <button type="button" class="dc-rx-btn dc-reply-btn" data-mid="${m.id}" data-alias="${esc(m.author_alias)}" data-excerpt="${esc(String(m.content || "").slice(0, 72))}">Yanıtla</button>
                </div>
              </div>
            </div>`;
        }).join("");

        listEl.querySelectorAll(".dc-rx-btn[data-rkey]").forEach((b) => {
          b.onclick = async () => {
            if (!ctx.getState().user) return ctx.openAuthModal();
            try {
              await ctx.api(`/api/rooms/${activeSlug}/messages/${b.dataset.mid}/react`, {
                method: "POST",
                body: JSON.stringify({ reaction: b.dataset.rkey }),
              });
              loadChannelMessages(false);
            } catch (err) { ctx.toast(err.message); }
          };
        });
        listEl.querySelectorAll(".dc-reply-btn").forEach((b) => {
          b.onclick = () => {
            if (!ctx.getState().user) return ctx.openAuthModal();
            replyTo = { id: Number(b.dataset.mid), alias: b.dataset.alias, excerpt: b.dataset.excerpt };
            const ban = $("#discordReplyBanner");
            ban.innerHTML = `<span class="tiny"><strong>${ctx.escapeHtml(replyTo.alias)}</strong> kişisine yanıt: ${ctx.escapeHtml(replyTo.excerpt)}</span><button type="button" class="icon-btn" id="cancelDcReplyBtn" style="width:24px;min-width:24px;height:24px;">×</button>`;
            ban.classList.remove("hidden");
            $("#cancelDcReplyBtn").onclick = () => { replyTo = null; ban.classList.add("hidden"); };
            $("#discordInput").focus();
          };
        });
      }

      if (scrollToBottom || wasNearBottom) listEl.scrollTop = listEl.scrollHeight;
    } catch (err) {
      listEl.innerHTML = `<div class="chat-empty"><p class="small muted">${ctx.escapeHtml(err.message)}</p></div>`;
    }
  }

  function selectChannel(slug) {
    activeSlug = slug;
    replyTo = null;
    $("#discordReplyBanner")?.classList.add("hidden");
    renderChannelList($("#discordChannelList"), selectChannel);
    loadChannelMessages(true);
  }

  function openMobileChannelPicker() {
    const body = $("#browseModalBody");
    const modal = $("#browseModal");
    if (!body || !modal) return;
    $("#browseModalTitle").textContent = "Kanallar";
    renderChannelList(body, (slug) => {
      modal.classList.add("hidden");
      selectChannel(slug);
    });
    modal.classList.remove("hidden");
  }

  async function openRooms(targetSlug = null) {
    if (targetSlug) activeSlug = targetSlug;
    updateGuestComposerState();
    updateRoomsStatusBadge();
    await refreshRoomCounts();
    renderChannelList($("#discordChannelList"), selectChannel);
    await loadChannelMessages(true);
  }

  /* ==================== PHILOSOPHY LIBRARY ==================== */
  function renderLibraryShelf() {
    const lib = window.GALibrary;
    if (!lib) return;
    const progress = lib.loadProgress();
    const esc = ctx.escapeHtml;

    const chipsEl = $("#librarySchoolChips");
    chipsEl.innerHTML = lib.SCHOOLS.map((s) =>
      `<button type="button" class="chip${activeSchool === s.key ? " active" : ""}" data-school="${s.key}">${esc(s.label)}</button>`
    ).join("");
    chipsEl.querySelectorAll("[data-school]").forEach((b) => {
      b.onclick = () => { activeSchool = b.dataset.school; renderLibraryShelf(); };
    });

    const q = libQuery.trim().toLowerCase();
    const filtered = lib.BOOKS.filter((b) => {
      if (activeSchool === "saved" && !progress[b.id]?.saved) return false;
      if (activeSchool !== "all" && activeSchool !== "saved" && b.schoolKey !== activeSchool) return false;
      if (q && !`${b.title} ${b.author} ${b.school} ${b.summary}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const grid = $("#libraryGrid");
    if (!filtered.length) {
      grid.innerHTML = `<p class="small muted" style="grid-column:1/-1;padding:28px 0;text-align:center;">Bu filtrede henüz kitap yok.</p>`;
      return;
    }

    grid.innerHTML = filtered.map((b) => {
      const pr = progress[b.id] || {};
      const chCount = b.chapters.length;
      const statusText = pr.done ? "Okundu" : pr.chapter > 0 ? `Bölüm ${pr.chapter + 1}/${chCount}` : `${b.minutes} dk`;
      return `
        <button type="button" class="book-card" data-book-id="${b.id}" style="--spine:${b.color};">
          <div class="book-spine" aria-hidden="true"></div>
          <div class="book-card-body">
            <div class="between" style="gap:8px;width:100%;">
              <span class="tiny" style="color:${b.color};font-weight:650;">${esc(b.school)}</span>
              <span class="tiny muted num">${pr.saved ? "★ " : ""}${statusText}</span>
            </div>
            <h3>${esc(b.title)}</h3>
            <div class="tiny muted">${esc(b.author)} · ${esc(b.year)}</div>
            <p class="small secondary book-summary">${esc(b.summary)}</p>
          </div>
        </button>`;
    }).join("");

    grid.querySelectorAll("[data-book-id]").forEach((btn) => {
      btn.onclick = () => openBook(btn.dataset.bookId);
    });
  }

  function openBook(bookId) {
    const lib = window.GALibrary;
    const book = lib?.getBook(bookId);
    if (!book) return;
    activeBookId = bookId;
    const progress = lib.loadProgress();
    const pr = progress[bookId] || {};
    activeChapterIdx = Math.max(0, Math.min(book.chapters.length - 1, Number(pr.chapter || 0)));
    $("#libraryShelfView").classList.add("hidden");
    $("#libraryReaderView").classList.remove("hidden");
    renderReader();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderReader() {
    const lib = window.GALibrary;
    const book = lib?.getBook(activeBookId);
    if (!book) return;
    const esc = ctx.escapeHtml;
    const progress = lib.loadProgress();
    const pr = progress[book.id] || {};
    pr.chapter = activeChapterIdx;
    progress[book.id] = pr;
    lib.saveProgress(progress);

    const ch = book.chapters[activeChapterIdx];
    const fontPx = lib.getFontSize();
    const content = $("#readerContent");
    content.style.setProperty("--reader-size", `${fontPx}px`);

    content.innerHTML = `
      <div class="reader-meta">
        <span class="pill" style="color:${book.color};">${esc(book.school)}</span>
        <span class="tiny muted">${esc(book.author)} · ${esc(book.year)}</span>
      </div>
      <h1 style="margin:8px 0 4px;">${esc(book.title)}</h1>
      <p class="tiny muted" style="margin-bottom:18px;">${esc(book.sourceNote)}</p>
      <div class="reader-chapter-pills">
        ${book.chapters.map((c, i) => `<button type="button" class="chip${i === activeChapterIdx ? " active" : ""}" data-ch-idx="${i}">${i + 1}. bölüm</button>`).join("")}
      </div>
      <h2 style="margin:20px 0 12px;color:${book.color};">${esc(ch.title)}</h2>
      <div class="reader-prose">
        ${ch.body.map((p) => `<p>${esc(p)}</p>`).join("")}
      </div>
      ${ch.reflection ? `<blockquote class="reader-quote">“${esc(ch.reflection)}”</blockquote>` : ""}`;

    content.querySelectorAll("[data-ch-idx]").forEach((b) => {
      b.onclick = () => { activeChapterIdx = Number(b.dataset.chIdx); renderReader(); window.scrollTo({ top: 0, behavior: "smooth" }); };
    });

    $("#readerProgressText").textContent = `${activeChapterIdx + 1} / ${book.chapters.length}`;
    $("#readerPrevBtn").disabled = activeChapterIdx <= 0;
    $("#readerNextBtn").disabled = activeChapterIdx >= book.chapters.length - 1;
    $("#readerSaveBtn").textContent = pr.saved ? "★ Kayıtlı" : "Kaydet";
    $("#readerSaveBtn").classList.toggle("btn-soft", Boolean(pr.saved));
    $("#readerDoneBtn").textContent = pr.done ? "✓ Okundu" : "Okundu işaretle";
    $("#readerNoteInput").value = pr.note || "";
    $("#readerNoteSaved").textContent = pr.note ? "Not cihazında kayıtlı." : "";
  }

  function openLibrary() {
    if (activeBookId && $("#libraryReaderView") && !$("#libraryReaderView").classList.contains("hidden")) {
      renderReader();
    } else {
      $("#libraryShelfView")?.classList.remove("hidden");
      $("#libraryReaderView")?.classList.add("hidden");
      renderLibraryShelf();
    }
  }

  /* ==================== INIT & EVENTS ==================== */
  function init(options) {
    ctx = options;
    if ($("#roomsNewChannelBtn")) $("#roomsNewChannelBtn").innerHTML = icon("plus", 16);
    if ($("#discordRoomChevron")) $("#discordRoomChevron").innerHTML = icon("down", 16);
    if ($("#discordSendBtn")) $("#discordSendBtn").innerHTML = icon("send", 19);

    if (window.GASync) {
      window.GASync.onStatus(updateRoomsStatusBadge);
    }

    $("#roomsNewChannelBtn")?.addEventListener("click", () => ctx.openNewRoomModal());
    $("#discordMobilePickerBtn")?.addEventListener("click", openMobileChannelPicker);
    $("#discordJumpForumBtn")?.addEventListener("click", () => ctx.selectForumRoom(activeSlug));
    $("#discordGuestLoginBtn")?.addEventListener("click", () => ctx.openAuthModal());

    const dcInp = $("#discordInput");
    if (dcInp) {
      dcInp.oninput = () => ctx.sizeTextarea(dcInp);
      dcInp.onkeydown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          $("#discordComposer").requestSubmit();
        }
      };
    }
    $("#discordComposer")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!ctx.getState().user) return ctx.openAuthModal();
      const text = (dcInp.value || "").trim();
      if (!text) return;
      try {
        await ctx.api(`/api/rooms/${activeSlug}/messages`, {
          method: "POST",
          body: JSON.stringify({ content: text, reply_to_id: replyTo ? replyTo.id : null }),
        });
        dcInp.value = "";
        ctx.sizeTextarea(dcInp);
        replyTo = null;
        $("#discordReplyBanner")?.classList.add("hidden");
        await loadChannelMessages(true);
      } catch (err) {
        ctx.toast(err.message);
      }
    });

    // Library bindings
    $("#librarySearchInput")?.addEventListener("input", (e) => {
      libQuery = e.target.value;
      renderLibraryShelf();
    });
    $("#libraryOpenDiscussBtn")?.addEventListener("click", () => {
      activeSlug = "felsefe-ve-kitaplar";
      ctx.switchMode("rooms");
    });
    $("#readerBackBtn")?.addEventListener("click", () => {
      activeBookId = null;
      $("#libraryReaderView").classList.add("hidden");
      $("#libraryShelfView").classList.remove("hidden");
      renderLibraryShelf();
    });
    $("#readerPrevBtn")?.addEventListener("click", () => {
      if (activeChapterIdx > 0) { activeChapterIdx -= 1; renderReader(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    });
    $("#readerNextBtn")?.addEventListener("click", () => {
      const book = window.GALibrary.getBook(activeBookId);
      if (book && activeChapterIdx < book.chapters.length - 1) { activeChapterIdx += 1; renderReader(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    });
    $("#readerFontDecBtn")?.addEventListener("click", () => {
      window.GALibrary.setFontSize(window.GALibrary.getFontSize() - 1);
      renderReader();
    });
    $("#readerFontIncBtn")?.addEventListener("click", () => {
      window.GALibrary.setFontSize(window.GALibrary.getFontSize() + 1);
      renderReader();
    });
    $("#readerSaveBtn")?.addEventListener("click", () => {
      const p = window.GALibrary.loadProgress();
      const rec = p[activeBookId] || {};
      rec.saved = !rec.saved;
      p[activeBookId] = rec;
      window.GALibrary.saveProgress(p);
      renderReader();
      ctx.toast(rec.saved ? "Kitap kaydedildi." : "Kaydı kaldırıldı.");
    });
    $("#readerDoneBtn")?.addEventListener("click", () => {
      const p = window.GALibrary.loadProgress();
      const rec = p[activeBookId] || {};
      rec.done = !rec.done;
      p[activeBookId] = rec;
      window.GALibrary.saveProgress(p);
      renderReader();
    });
    let noteTimer;
    $("#readerNoteInput")?.addEventListener("input", (e) => {
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => {
        const p = window.GALibrary.loadProgress();
        const rec = p[activeBookId] || {};
        rec.note = e.target.value;
        p[activeBookId] = rec;
        window.GALibrary.saveProgress(p);
        $("#readerNoteSaved").textContent = "Kaydedildi.";
      }, 250);
    });
    $("#readerDiscussBtn")?.addEventListener("click", () => {
      activeSlug = "felsefe-ve-kitaplar";
      ctx.switchMode("rooms");
    });
  }

  window.GARoomsLibrary = {
    init,
    openRooms,
    openLibrary,
    onSyncUpdate: () => {
      if (!ctx) return;
      refreshRoomCounts().then(() => loadChannelMessages(false));
    },
    onUserChange: () => {
      if (!ctx) return;
      updateGuestComposerState();
    },
  };
})();
