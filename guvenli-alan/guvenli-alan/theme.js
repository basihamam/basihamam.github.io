/* GüvenliAlan — Shared Theme Engine (Sade / Lavanta × Siyah OLED / Açık) */
(function () {
  const LOOK_KEY = "guvenli_alan_look_v2";
  const MODE_KEY = "guvenli_alan_mode_v2";
  const VALID_LOOKS = ["sade", "lavanta"];
  const VALID_MODES = ["dark", "light"];

  function readStorage(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v || fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch {}
  }

  function getLook() {
    const v = readStorage(LOOK_KEY, "sade");
    return VALID_LOOKS.includes(v) ? v : "sade";
  }

  function getMode() {
    const v = readStorage(MODE_KEY, "dark");
    return VALID_MODES.includes(v) ? v : "dark";
  }

  function themeColorFor(look, mode) {
    if (mode === "dark") return "#000000";
    return look === "lavanta" ? "#f8f8fd" : "#fffefa";
  }

  function applyTheme(look = getLook(), mode = getMode(), broadcast = true) {
    const safeLook = VALID_LOOKS.includes(look) ? look : "sade";
    const safeMode = VALID_MODES.includes(mode) ? mode : "dark";
    const root = document.documentElement;
    root.dataset.look = safeLook;
    root.dataset.mode = safeMode;

    const hex = themeColorFor(safeLook, safeMode);
    const meta = document.getElementById("metaThemeColor") || document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", hex);

    const iconHref = safeLook === "sade" ? "./heart.svg" : "./mark.svg";
    const fav = document.getElementById("siteFavicon");
    if (fav) fav.setAttribute("href", iconHref);

    document.querySelectorAll(".brand-mark-img").forEach((img) => {
      img.setAttribute("src", iconHref);
    });

    document.querySelectorAll("[data-pick-look]").forEach((btn) => {
      const active = btn.dataset.pickLook === safeLook;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    document.querySelectorAll("[data-pick-mode]").forEach((btn) => {
      const active = btn.dataset.pickMode === safeMode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const themeBtn = document.getElementById("themeCycleBtn");
    if (themeBtn && window.GAArt) {
      themeBtn.innerHTML = window.GAArt.icon(safeMode === "dark" ? "sun" : "moon", 19);
      themeBtn.title = `Görünüm (${safeLook === "sade" ? "Sade" : "Lavanta"} · ${safeMode === "dark" ? "Siyah" : "Açık"})`;
    }

    if (broadcast) {
      window.dispatchEvent(new CustomEvent("guvenli:themechange", { detail: { look: safeLook, mode: safeMode } }));
    }
    return { look: safeLook, mode: safeMode };
  }

  function setLook(look) {
    if (!VALID_LOOKS.includes(look)) return getLook();
    writeStorage(LOOK_KEY, look);
    return applyTheme(look, getMode(), true);
  }

  function setMode(mode) {
    if (!VALID_MODES.includes(mode)) return getMode();
    writeStorage(MODE_KEY, mode);
    return applyTheme(getLook(), mode, true);
  }

  function renderPickerHtml() {
    const curLook = getLook();
    const curMode = getMode();
    const check = window.GAArt ? window.GAArt.icon("check", 16) : "✓";
    const mk = (attr, val, title, desc, swatchClass, active) => `
      <button type="button" class="look-option${active ? " active" : ""}" data-pick-${attr}="${val}" aria-pressed="${active ? "true" : "false"}">
        <span class="look-swatch ${swatchClass}" aria-hidden="true"></span>
        <span class="look-option-copy">
          <strong>${title}</strong>
          <small>${desc}</small>
        </span>
        <span class="look-check" aria-hidden="true">${active ? check : ""}</span>
      </button>`;

    return `
      <div class="look-menu">
        <div class="look-section">
          <div class="look-label">Tema</div>
          <div class="look-grid">
            ${mk("look", "sade", "Sade", "Çizgili, sakin editoryal akış", "sw-sade", curLook === "sade")}
            ${mk("look", "lavanta", "Lavanta", "Kartlı akış & yumuşak vadi başlığı", "sw-lavanta", curLook === "lavanta")}
          </div>
        </div>
        <div class="look-section">
          <div class="look-label">Zemin</div>
          <div class="look-grid">
            ${mk("mode", "dark", "Siyah (OLED)", "Pil dostu tam siyah gece ekranı", "sw-dark", curMode === "dark")}
            ${mk("mode", "light", "Açık", "Ferah gündüz okuma kâğıdı", "sw-light", curMode === "light")}
          </div>
        </div>
      </div>`;
  }

  function openThemeModal() {
    let modal = document.getElementById("gaThemeModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "gaThemeModal";
      modal.className = "modal hidden";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-labelledby", "gaThemeModalTitle");
      modal.innerHTML = `
        <div class="modal-card modal-sm">
          <div class="sheet-grabber" aria-hidden="true"></div>
          <div class="modal-head">
            <h3 id="gaThemeModalTitle">Görünüm</h3>
            <button type="button" class="icon-btn" id="gaThemeCloseBtn" aria-label="Kapat">${window.GAArt ? window.GAArt.icon("close", 19) : "×"}</button>
          </div>
          <div id="gaThemeModalBody"></div>
        </div>`;
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.add("hidden");
      });
      modal.querySelector("#gaThemeCloseBtn").addEventListener("click", () => {
        modal.classList.add("hidden");
      });
    }
    const body = modal.querySelector("#gaThemeModalBody");
    body.innerHTML = renderPickerHtml();
    bindPickerButtons(body, () => {
      body.innerHTML = renderPickerHtml();
      bindPickerButtons(body);
    });
    modal.classList.remove("hidden");
  }

  function bindPickerButtons(root = document, onAfter = null) {
    root.querySelectorAll("[data-pick-look]").forEach((btn) => {
      btn.onclick = () => {
        setLook(btn.dataset.pickLook);
        if (onAfter) onAfter();
      };
    });
    root.querySelectorAll("[data-pick-mode]").forEach((btn) => {
      btn.onclick = () => {
        setMode(btn.dataset.pickMode);
        if (onAfter) onAfter();
      };
    });
  }

  // Sync if changed in the other tab/app
  window.addEventListener("storage", (e) => {
    if (e.key === LOOK_KEY || e.key === MODE_KEY) applyTheme(getLook(), getMode(), true);
  });

  window.GATheme = { getLook, getMode, applyTheme, setLook, setMode, openThemeModal, renderPickerHtml, bindPickerButtons };
})();
