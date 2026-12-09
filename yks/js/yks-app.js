/* ============================================================================
   YKS Radar & Deneme Stüdyosu — Ana Uygulama Motoru
   ============================================================================ */
(function () {
  "use strict";

  const MATRIX = window.YKS_CURRICULUM_MATRIX || [];
  const BANK = window.YKS_QUESTIONS_BANK || [];
  const YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
  const LETTERS = ["A", "B", "C", "D", "E"];
  const STORAGE_KEY_GEMINI = "yks_radar_gemini_key";
  const STORAGE_KEY_THEME = "yks_radar_theme";

  const state = {
    selectedPack: "tyt-full",
    activeQuestions: [],
    activeTitle: "",
    currentIndex: 0,
    answers: {},
    flags: {},
    finished: false,
    secondsElapsed: 0,
    totalSecondsLimit: 0,
    timerId: null,
    generatedExam: null
  };

  const SUBJECT_ORDER = [
    "Türkçe", "Tarih", "Coğrafya", "Felsefe", "Din Kültürü",
    "Matematik", "Geometri", "Fizik", "Kimya", "Biyoloji",
    "AYT Edebiyat", "AYT Tarih-1", "AYT Coğrafya-1",
    "AYT Matematik", "AYT Geometri", "AYT Fizik", "AYT Kimya", "AYT Biyoloji"
  ];

  function sortExamQuestions(list) {
    return [...list].sort((a, b) => {
      const ia = SUBJECT_ORDER.indexOf(a.subject);
      const ib = SUBJECT_ORDER.indexOf(b.subject);
      if (ia !== ib) return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
      return String(a.id).localeCompare(String(b.id));
    });
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sumYears(yObj) {
    return YEARS.reduce((acc, y) => acc + (Number(yObj[y]) || 0), 0);
  }

  function getCurriculumStatus(item, refYear) {
    return refYear === "2028" ? item.curriculum2028 : item.curriculum2026;
  }

  function getQuestionCurriculumStatus(q, refYear) {
    return refYear === "2028" ? (q.maarif2028 || q.curriculumStatus) : q.curriculumStatus;
  }

  function badgeForStatus(status) {
    if (status === "var") return '<span class="badge badge-var">✓ Müfredatta Var</span>';
    if (status === "daraltildi") return '<span class="badge badge-dar">⚠ Kapsam Daraltıldı</span>';
    return '<span class="badge badge-yok">✗ Müfredattan Kaldırıldı</span>';
  }

  // ==================== TEMA & SEKMELER ====================
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    document.getElementById("themeToggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", cur);
      localStorage.setItem(STORAGE_KEY_THEME, cur);
    });
  }

  function switchTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
  }

  function initTabs() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    document.getElementById("quickSendBtn").addEventListener("click", () => {
      switchTab("uretici");
      runSmartGenerator();
    });
  }

  // ==================== PAKET SEÇİMİ & SINAV BAŞLATMA ====================
  function validBankFor2026() {
    return BANK.filter((q) => q.curriculumStatus !== "kaldirildi");
  }

  function getPackQuestions(packId) {
    const valid = validBankFor2026();
    if (packId === "tyt-full") {
      return {
        title: "TYT Tam Deneme (120 Soru • 165 Dk)",
        minutes: 165,
        questions: sortExamQuestions(valid.filter((q) => q.exam === "TYT"))
      };
    }
    if (packId === "ayt-say") {
      return {
        title: "AYT Sayısal Tam Deneme (80 Soru • 180 Dk)",
        minutes: 180,
        questions: sortExamQuestions(valid.filter((q) => q.exam === "AYT" && q.track === "SAY"))
      };
    }
    if (packId === "ayt-ea") {
      return {
        title: "AYT Eşit Ağırlık Tam Deneme (80 Soru • 180 Dk)",
        minutes: 180,
        questions: sortExamQuestions(valid.filter(
          (q) => q.exam === "AYT" && (q.track === "EA" || q.subject === "AYT Matematik" || q.subject === "AYT Geometri")
        ))
      };
    }
    const subj = document.getElementById("miniSubjectSelect").value;
    const qs = sortExamQuestions(valid.filter((q) => q.subject === subj));
    return {
      title: `${subj} — Tam Branş Tarama (${qs.length} Soru)`,
      minutes: Math.max(15, Math.round(qs.length * 1.6)),
      questions: qs
    };
  }

  function initPackSelector() {
    const valid = validBankFor2026();
    const subjects = [...new Set(valid.map((q) => q.subject))];
    const miniSelect = document.getElementById("miniSubjectSelect");
    miniSelect.innerHTML = subjects.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");

    const updatePackInfo = () => {
      const info = getPackQuestions(state.selectedPack);
      document.getElementById("packInfoText").textContent =
        `Seçili pakette ${info.questions.length} adet müfredat onaylı ÖSYM tarzı soru hazır.`;
    };

    document.querySelectorAll(".pack-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".pack-btn").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        state.selectedPack = btn.dataset.pack;
        document.getElementById("subjectFilterRow").style.display =
          state.selectedPack === "subject-mini" ? "flex" : "none";
        updatePackInfo();
      });
    });

    miniSelect.addEventListener("change", updatePackInfo);
    updatePackInfo();

    document.getElementById("startExamBtn").addEventListener("click", () => {
      const pack = getPackQuestions(state.selectedPack);
      startExam(pack.title, pack.questions, pack.minutes);
    });
  }

  function startExam(title, questions, minutes) {
    if (!questions || questions.length === 0) {
      alert("Seçili kriterlerde soru bulunamadı.");
      return;
    }
    if (state.timerId) clearInterval(state.timerId);

    state.activeTitle = title;
    state.activeQuestions = sortExamQuestions(questions);
    state.currentIndex = 0;
    state.answers = {};
    state.flags = {};
    state.finished = false;
    state.secondsElapsed = 0;
    state.totalSecondsLimit = (minutes || Math.max(20, Math.round(questions.length * 1.5))) * 60;

    document.getElementById("examResultCard").classList.add("hidden");
    document.getElementById("examArena").classList.remove("hidden");
    document.getElementById("activeExamTitle").textContent = title;
    document.getElementById("finishExamBtn").textContent = "✅ Sınavı Bitir";

    updateTimerUI();
    state.timerId = setInterval(() => {
      if (!state.finished) {
        state.secondsElapsed += 1;
        updateTimerUI();
      }
    }, 1000);

    renderSectionJumpers();
    renderQuestion();
    renderPalette();
    document.getElementById("examArena").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function updateTimerUI() {
    const rem = Math.max(0, state.totalSecondsLimit - state.secondsElapsed);
    const hrs = Math.floor(rem / 3600);
    const mins = String(Math.floor((rem % 3600) / 60)).padStart(2, "0");
    const secs = String(rem % 60).padStart(2, "0");
    document.getElementById("examTimer").textContent =
      hrs > 0 ? `⏳ ${hrs}:${mins}:${secs}` : `⏳ ${mins}:${secs}`;
  }

  function renderSectionJumpers() {
    const nav = document.getElementById("paletteSectionNav");
    if (!nav) return;
    const seen = [];
    state.activeQuestions.forEach((q, idx) => {
      if (!seen.some((s) => s.subject === q.subject)) {
        seen.push({ subject: q.subject, idx });
      }
    });
    nav.innerHTML = seen.map((s) =>
      `<button type="button" class="pill-link" style="padding:4px 9px; font-size:11px;" data-jump="${s.idx}">${escapeHtml(s.subject)} (${s.idx + 1})</button>`
    ).join("");
    nav.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.currentIndex = Number(btn.dataset.jump);
        renderQuestion();
        renderPalette();
      });
    });
  }

  function renderQuestion() {
    const q = state.activeQuestions[state.currentIndex];
    const total = state.activeQuestions.length;
    const instant = document.getElementById("instantFeedbackChk").checked;
    const chosen = state.answers[q.id];
    const showKey = state.finished || (instant && chosen !== undefined);

    document.getElementById("activeExamProgress").textContent = `Soru ${state.currentIndex + 1} / ${total}`;

    document.getElementById("qMetaBar").innerHTML = `
      <span class="badge badge-info">${escapeHtml(q.exam)} • ${escapeHtml(q.subject)}</span>
      <span class="badge badge-info">${escapeHtml(q.topic)}</span>
      <span class="badge badge-var">Çıkma İhtimali: %${Number(q.probability || 90)}</span>
      ${badgeForStatus(q.curriculumStatus || "var")}
      <span class="badge badge-info">${escapeHtml(q.yearRef || "ÖSYM Trendi")}</span>
    `;

    document.getElementById("qStem").textContent = `${state.currentIndex + 1}. ${q.stem}`;

    const optWrap = document.getElementById("qOptions");
    optWrap.innerHTML = "";
    q.options.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-btn";
      if (chosen === idx) btn.classList.add("chosen");
      if (showKey) {
        if (idx === q.correct) btn.classList.add("correct");
        else if (chosen === idx && idx !== q.correct) btn.classList.add("wrong");
      }
      btn.innerHTML = `<span class="opt-letter">${LETTERS[idx]}</span><span>${escapeHtml(optText)}</span>`;
      btn.addEventListener("click", () => {
        if (state.finished) return;
        state.answers[q.id] = idx;
        renderQuestion();
        renderPalette();
      });
      optWrap.appendChild(btn);
    });

    const solBox = document.getElementById("qSolution");
    if (showKey) {
      solBox.classList.remove("hidden");
      solBox.innerHTML = `<strong>Doğru Yanıt: ${LETTERS[q.correct]}</strong>\n${escapeHtml(q.solution)}`;
    } else {
      solBox.classList.add("hidden");
    }

    document.getElementById("prevQBtn").disabled = state.currentIndex === 0;
    document.getElementById("nextQBtn").textContent =
      state.currentIndex === total - 1 ? "Sonuçları Gör →" : "Sonraki →";
    document.getElementById("flagQuestionBtn").textContent =
      state.flags[q.id] ? "🚩 İşareti Kaldır" : "🚩 İşaretle";
  }

  function renderPalette() {
    const pal = document.getElementById("qPalette");
    pal.innerHTML = "";
    let answeredCount = 0;

    state.activeQuestions.forEach((q, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pal-btn";
      btn.textContent = idx + 1;
      const ans = state.answers[q.id];
      if (ans !== undefined) answeredCount += 1;

      if (idx === state.currentIndex) btn.classList.add("current");
      if (state.finished) {
        if (ans === q.correct) btn.classList.add("pal-ok");
        else if (ans !== undefined) btn.classList.add("pal-bad");
      } else {
        if (ans !== undefined) btn.classList.add("answered");
        if (state.flags[q.id]) btn.classList.add("flagged");
      }

      btn.addEventListener("click", () => {
        state.currentIndex = idx;
        renderQuestion();
        renderPalette();
      });
      pal.appendChild(btn);
    });

    document.getElementById("liveStatsMini").innerHTML = `
      İşaretlenen: <strong>${answeredCount}</strong> / ${state.activeQuestions.length} •
      Boş: <strong>${state.activeQuestions.length - answeredCount}</strong>
    `;
  }

  function finishExam() {
    state.finished = true;
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }

    let d = 0, y = 0, b = 0;
    const bySubject = {};

    state.activeQuestions.forEach((q) => {
      if (!bySubject[q.subject]) bySubject[q.subject] = { d: 0, y: 0, b: 0, total: 0 };
      bySubject[q.subject].total += 1;
      const ans = state.answers[q.id];
      if (ans === undefined) {
        b += 1;
        bySubject[q.subject].b += 1;
      } else if (ans === q.correct) {
        d += 1;
        bySubject[q.subject].d += 1;
      } else {
        y += 1;
        bySubject[q.subject].y += 1;
      }
    });

    const net = Math.max(0, d - y / 4);
    const ratio = state.activeQuestions.length ? net / state.activeQuestions.length : 0;
    const estScore = (100 + ratio * 400).toFixed(2);
    const mins = Math.floor(state.secondsElapsed / 60);
    const secs = state.secondsElapsed % 60;

    const rows = Object.entries(bySubject).map(([subj, st]) => {
      const sNet = (st.d - st.y / 4).toFixed(2);
      return `<tr>
        <td><strong>${escapeHtml(subj)}</strong></td>
        <td class="num-cell">${st.total}</td>
        <td class="num-cell" style="color:var(--good)">${st.d}</td>
        <td class="num-cell" style="color:var(--bad)">${st.y}</td>
        <td class="num-cell">${st.b}</td>
        <td class="num-cell"><strong>${sNet}</strong></td>
      </tr>`;
    }).join("");

    const resCard = document.getElementById("examResultCard");
    resCard.classList.remove("hidden");
    resCard.innerHTML = `
      <h2>📊 Sınav Sonuç Karnesi — ${escapeHtml(state.activeTitle)}</h2>
      <div class="grid-cards" style="margin:14px 0;">
        <div class="kpi-card">
          <div class="kpi-label">Toplam Net (D - Y/4)</div>
          <div class="kpi-val">${net.toFixed(2)}</div>
          <div class="kpi-sub">${d} Doğru • ${y} Yanlış • ${b} Boş</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Başarı Oranı</div>
          <div class="kpi-val">%${Math.round(ratio * 100)}</div>
          <div class="kpi-sub">Süre: ${mins} dk ${secs} sn</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Tahmini Performans Endeksi</div>
          <div class="kpi-val">${estScore}</div>
          <div class="kpi-sub">500 tam puan ölçeğine göre projeksiyon</div>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Ders</th><th class="num-cell">Soru</th><th class="num-cell">Doğru</th>
              <th class="num-cell">Yanlış</th><th class="num-cell">Boş</th><th class="num-cell">Net</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <p class="muted" style="font-size:13px; margin-top:12px;">
        Yukarıdaki soru paletinden yanlış veya boş bıraktığın sorulara tıklayarak çözümlerini hemen inceleyebilirsin.
      </p>
    `;

    renderQuestion();
    renderPalette();
    resCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function initExamControls() {
    document.getElementById("prevQBtn").addEventListener("click", () => {
      if (state.currentIndex > 0) {
        state.currentIndex -= 1;
        renderQuestion();
        renderPalette();
      }
    });
    document.getElementById("nextQBtn").addEventListener("click", () => {
      if (state.currentIndex < state.activeQuestions.length - 1) {
        state.currentIndex += 1;
        renderQuestion();
        renderPalette();
      } else {
        finishExam();
      }
    });
    document.getElementById("flagQuestionBtn").addEventListener("click", () => {
      const q = state.activeQuestions[state.currentIndex];
      state.flags[q.id] = !state.flags[q.id];
      renderQuestion();
      renderPalette();
    });
    document.getElementById("finishExamBtn").addEventListener("click", finishExam);
    document.getElementById("instantFeedbackChk").addEventListener("change", () => {
      if (state.activeQuestions.length > 0) renderQuestion();
    });
  }

  // ==================== GEÇMİŞ ANALİZ & MÜFREDAT TABLOSU ====================
  function renderAnalysisTab() {
    const refYear = document.getElementById("curriculumYearSelect").value;
    const examF = document.getElementById("filterExam").value;
    const subjF = document.getElementById("filterSubject").value;
    const statusF = document.getElementById("filterStatus").value;
    const query = document.getElementById("filterSearch").value.trim().toLowerCase();

    const filtered = MATRIX.filter((item) => {
      const st = getCurriculumStatus(item, refYear);
      if (examF !== "ALL" && item.exam !== examF) return false;
      if (subjF !== "ALL" && item.subject !== subjF) return false;
      if (statusF !== "ALL" && st !== statusF) return false;
      if (query && !(`${item.subject} ${item.topic} ${item.curriculumNote}`).toLowerCase().includes(query)) return false;
      return true;
    }).sort((a, b) => b.probability - a.probability);

    const totalTopics = MATRIX.length;
    const total8yQuestions = MATRIX.reduce((acc, m) => acc + sumYears(m.years), 0);
    const removedCount = MATRIX.filter((m) => getCurriculumStatus(m, refYear) === "kaldirildi").length;
    const highProbCount = MATRIX.filter((m) => m.probability >= 90 && getCurriculumStatus(m, refYear) !== "kaldirildi").length;

    document.getElementById("analysisKpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Taranan 8 Yıllık Hacim</div>
        <div class="kpi-val">${total8yQuestions}</div>
        <div class="kpi-sub">2018–2025 ÖSYM TYT + AYT soru dağılımı</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">İzlenen Konu Grubu</div>
        <div class="kpi-val">${totalTopics}</div>
        <div class="kpi-sub">Tüm ana TYT & AYT branşları</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Banko / Yüksek İhtimal (%90+)</div>
        <div class="kpi-val">${highProbCount}</div>
        <div class="kpi-sub">${refYear} müfredatında aktif</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Müfredat Dışı Yakalanan</div>
        <div class="kpi-val" style="color:var(--bad);">${removedCount}</div>
        <div class="kpi-sub">Denemelerden otomatik elenir</div>
      </div>
    `;

    const tbody = document.getElementById("matrixTableBody");
    tbody.innerHTML = filtered.map((m) => {
      const st = getCurriculumStatus(m, refYear);
      const tot = sumYears(m.years);
      return `<tr>
        <td><span class="badge badge-info">${escapeHtml(m.exam)}</span></td>
        <td><strong>${escapeHtml(m.subject)}</strong></td>
        <td>
          <div><strong>${escapeHtml(m.topic)}</strong></div>
          <div class="muted" style="font-size:11px;">${escapeHtml(m.curriculumNote)}</div>
        </td>
        ${YEARS.map((y) => `<td class="num-cell">${m.years[y] || "-"}</td>`).join("")}
        <td class="num-cell"><strong>${tot}</strong></td>
        <td>
          <div class="prob-bar"><span style="width:${m.probability}%"></span></div>
          <strong>%${m.probability}</strong>
        </td>
        <td>${badgeForStatus(st)}</td>
      </tr>`;
    }).join("");
  }

  function initAnalysisFilters() {
    const subjects = [...new Set(MATRIX.map((m) => m.subject))];
    const subjSel = document.getElementById("filterSubject");
    subjects.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s;
      opt.textContent = s;
      subjSel.appendChild(opt);
    });

    ["curriculumYearSelect", "filterExam", "filterSubject", "filterStatus"].forEach((id) => {
      document.getElementById(id).addEventListener("change", renderAnalysisTab);
    });
    document.getElementById("filterSearch").addEventListener("input", renderAnalysisTab);
    renderAnalysisTab();
  }

  // ==================== AKILLI DENEME OLUŞTURUCU & GÖNDERİCİ ====================
  async function generateAiQuestions(apiKey, track, refYear, topTopics) {
    const cleanKey = (apiKey || "").trim();
    const modelCandidates = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];
    const topicSummary = topTopics.slice(0, 8).map((t) => `- ${t.exam} ${t.subject}: ${t.topic} (%${t.probability})`).join("\n");

    const prompt = `Sen uzman bir ÖSYM YKS soru yazarısın. Aşağıdaki ${refYear} müfredatına %100 uygun ve geçmiş yıllarda çıkma ihtimali en yüksek konulardan TAM 5 adet özgün, çözümlü, hatasız Türkçe çoktan seçmeli soru üret.
Alan: ${track}.
Hedef Yüksek İhtimalli Konular:
${topicSummary}

SADECE geçerli bir JSON dizisi döndür (markdown kod bloğu bile koyma, doğrudan [ ... ] döndür). Her eleman şu yapıda olsun:
{
  "exam": "TYT" veya "AYT",
  "subject": "Ders adı",
  "topic": "Konu adı",
  "probability": 95,
  "stem": "Soru metni",
  "options": ["A şıkkı", "B şıkkı", "C şıkkı", "D şıkkı", "E şıkkı"],
  "correct": 0,
  "solution": "Adım adım doğru çözüm"
}`;

    for (const modelName of modelCandidates) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(cleanKey)}`;
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": cleanKey
          },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 3000 }
          })
        });
        if (!res.ok) continue;
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const jsonMatch = rawText.match(/\[[\s\S]*\]/);
        if (!jsonMatch) continue;
        const parsed = JSON.parse(jsonMatch[0]);
        if (!Array.isArray(parsed)) continue;

        return parsed.map((q, idx) => ({
          id: `AI-${Date.now()}-${idx}`,
          exam: q.exam || (track === "TYT" ? "TYT" : "AYT"),
          track: track === "MIX" ? "TYT" : track,
          subject: q.subject || "YKS Karma",
          topic: q.topic || "AI Yüksek İhtimal",
          probability: Number(q.probability) || 94,
          curriculumStatus: "var",
          maarif2028: "var",
          yearRef: `Gemini AI (${refYear} müfredat onaylı)`,
          difficulty: "ÖSYM Tarzı (AI)",
          stem: q.stem,
          options: Array.isArray(q.options) && q.options.length === 5 ? q.options : ["A", "B", "C", "D", "E"],
          correct: Number.isInteger(q.correct) ? q.correct : 0,
          solution: q.solution || "Çözüm belirtilmedi."
        }));
      } catch (e) {
        console.warn("AI soru üretim denemesi başarısız:", e);
      }
    }
    return [];
  }

  async function runSmartGenerator() {
    const track = document.getElementById("genTrack").value;
    const refYear = document.getElementById("genCurriculum").value;
    const minProb = Number(document.getElementById("genMinProb").value);
    const maxCount = Number(document.getElementById("genCount").value);
    const useAi = document.getElementById("useAiToggle").checked;
    const apiKey = document.getElementById("geminiKeyInput").value.trim() || localStorage.getItem(STORAGE_KEY_GEMINI) || "";

    const wrap = document.getElementById("generatorPipelineWrap");
    const logEl = document.getElementById("pipelineLog");
    const deliveryCard = document.getElementById("generatedDeliveryCard");
    wrap.classList.remove("hidden");
    deliveryCard.classList.add("hidden");

    const logs = [];
    const pushLog = (msg) => {
      logs.push(`[${new Date().toLocaleTimeString("tr-TR")}] ${msg}`);
      logEl.textContent = logs.join("\n");
    };

    pushLog("1/4: 2018–2025 ÖSYM geçmiş soru dağılım matrisi taranıyor...");

    const relevantTopics = MATRIX.filter((m) => {
      if (track === "TYT") return m.exam === "TYT";
      if (track === "SAY") return m.exam === "AYT" && m.track === "SAY";
      if (track === "EA") return m.exam === "AYT" && (m.track === "EA" || m.subject === "AYT Matematik" || m.subject === "AYT Geometri");
      return true;
    });

    const excludedTopics = relevantTopics.filter((m) => getCurriculumStatus(m, refYear) === "kaldirildi");
    const activeTopics = relevantTopics
      .filter((m) => getCurriculumStatus(m, refYear) !== "kaldirildi" && m.probability >= minProb)
      .sort((a, b) => b.probability - a.probability);

    pushLog(`2/4: Çıkma ihtimali >= %${minProb} olan ${activeTopics.length} yüksek olasılıklı konu belirlendi.`);

    // Soru havuzunda müfredat kontrolü
    const pool = BANK.filter((q) => {
      if (track === "TYT" && q.exam !== "TYT") return false;
      if (track === "SAY" && !(q.exam === "AYT" && q.track === "SAY")) return false;
      if (track === "EA" && !(q.exam === "AYT" && (q.track === "EA" || q.subject === "AYT Matematik" || q.subject === "AYT Geometri"))) return false;
      return true;
    });

    const rejectedQuestions = pool.filter((q) => getQuestionCurriculumStatus(q, refYear) === "kaldirildi");
    const eligibleQuestions = pool
      .filter((q) => getQuestionCurriculumStatus(q, refYear) !== "kaldirildi" && q.probability >= minProb)
      .sort((a, b) => b.probability - a.probability);

    pushLog(
      `3/4: ${refYear} Müfredat Denetimi tamamlandı -> ` +
      `${excludedTopics.length} müfredat dışı konu ve ${rejectedQuestions.length} müfredat dışı arşiv sorusu ELENDİ.`
    );
    if (rejectedQuestions.length > 0) {
      rejectedQuestions.forEach((rq) => {
        pushLog(`   ✗ ELENDİ: [${rq.subject}] ${rq.topic} (${rq.yearRef})`);
      });
    }

    let selected = eligibleQuestions.slice(0, maxCount);

    if (useAi) {
      if (!apiKey || apiKey.length < 15) {
        pushLog("⚠ Gemini API anahtarı girilmediği için AI üretimi atlandı; doğrulanmış yerel havuz kullanılıyor.");
      } else {
        pushLog("✨ Gemini AI ile yüksek ihtimalli konulara özel 5 ek ÖSYM tarzı soru üretiliyor...");
        const aiQs = await generateAiQuestions(apiKey, track, refYear, activeTopics);
        if (aiQs.length > 0) {
          pushLog(`✓ Gemini AI ${aiQs.length} adet müfredat onaylı özgün soru üretti!`);
          selected = [...aiQs, ...selected].slice(0, maxCount);
        } else {
          pushLog("⚠ Gemini AI yanıtı alınamadı, yerel banka ile devam edildi.");
        }
      }
    }

    const title = `Kişisel ${track} Yüksek İhtimal Denemesi (${refYear} Müfredat Onaylı • ${selected.length} Soru)`;
    state.generatedExam = { title, refYear, track, minProb, questions: selected };

    pushLog(`4/4: HAZIR! ${selected.length} soruluk deneme paketi oluşturuldu ve teslimata açıldı.`);

    document.getElementById("deliveryTitle").textContent = title;
    document.getElementById("deliverySummaryList").innerHTML = `
      <table>
        <thead>
          <tr><th>#</th><th>Oturum / Ders</th><th>Konu</th><th>Çıkma İhtimali</th><th>Müfredat</th></tr>
        </thead>
        <tbody>
          ${selected.map((q, i) => `
            <tr>
              <td><strong>${i + 1}</strong></td>
              <td>${escapeHtml(q.exam)} • ${escapeHtml(q.subject)}</td>
              <td>${escapeHtml(q.topic)}</td>
              <td><strong>%${q.probability}</strong></td>
              <td>${badgeForStatus(getQuestionCurriculumStatus(q, refYear))}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;

    deliveryCard.classList.remove("hidden");
  }

  function buildPrintableHtml(examObj) {
    const qHtml = examObj.questions.map((q, idx) => `
      <div class="q-block">
        <div class="q-head"><strong>Soru ${idx + 1}</strong> — ${escapeHtml(q.exam)} / ${escapeHtml(q.subject)} • ${escapeHtml(q.topic)} (Çıkma İhtimali: %${q.probability})</div>
        <p class="stem">${escapeHtml(q.stem).replace(/\n/g, "<br/>")}</p>
        <ul class="opts">${q.options.map((o, i) => `<li><strong>${LETTERS[i]})</strong> ${escapeHtml(o)}</li>`).join("")}</ul>
      </div>
    `).join("");

    const ansHtml = examObj.questions.map((q, idx) => `
      <div class="ans-item">
        <strong>Soru ${idx + 1} — Doğru Cevap: ${LETTERS[q.correct]}</strong>
        <p>${escapeHtml(q.solution).replace(/\n/g, "<br/>")}</p>
      </div>
    `).join("");

    return `<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"><title>${escapeHtml(examObj.title)}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 820px; margin: 24px auto; padding: 0 16px; color: #111; line-height: 1.5; }
  h1 { border-bottom: 2px solid #2563eb; padding-bottom: 8px; }
  .q-block { border: 1px solid #d1d5db; border-radius: 8px; padding: 14px; margin-bottom: 14px; page-break-inside: avoid; }
  .q-head { font-size: 12px; color: #2563eb; margin-bottom: 6px; }
  .opts { list-style: none; padding: 0; margin: 8px 0 0; }
  .opts li { margin: 4px 0; }
  .ans-section { margin-top: 32px; page-break-before: always; }
  .ans-item { border-bottom: 1px solid #e5e7eb; padding: 8px 0; }
  @media print { .no-print { display: none; } }
</style></head><body>
<button class="no-print" onclick="window.print()" style="padding:10px 16px; font-weight:bold; margin-bottom:14px;">🖨️ Yazdır / PDF Kaydet</button>
<h1>${escapeHtml(examObj.title)}</h1>
<p><strong>Müfredat Denetimi:</strong> ${escapeHtml(examObj.refYear)} MEB/ÖSYM Uygun • <strong>Min. Çıkma İhtimali:</strong> %${examObj.minProb}</p>
${qHtml}
<div class="ans-section"><h2>Cevap Anahtarı & Çözümler</h2>${ansHtml}</div>
</body></html>`;
  }

  function buildMarkdown(examObj) {
    let md = `# ${examObj.title}\n\n`;
    examObj.questions.forEach((q, idx) => {
      md += `### ${idx + 1}. [${q.exam} • ${q.subject}] ${q.topic} (%${q.probability})\n`;
      md += `${q.stem}\n`;
      q.options.forEach((o, i) => { md += `- **${LETTERS[i]})** ${o}\n`; });
      md += `\n`;
    });
    md += `---\n## Cevap Anahtarı\n`;
    examObj.questions.forEach((q, idx) => {
      md += `- **${idx + 1}. ${LETTERS[q.correct]}**: ${q.solution.replace(/\n/g, " ")}\n`;
    });
    return md;
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function initGeneratorControls() {
    const slider = document.getElementById("genMinProb");
    const label = document.getElementById("genMinProbLabel");
    slider.addEventListener("input", () => {
      label.textContent = `%${slider.value}`;
    });

    const savedKey = localStorage.getItem(STORAGE_KEY_GEMINI);
    if (savedKey) document.getElementById("geminiKeyInput").value = savedKey;

    document.getElementById("saveKeyBtn").addEventListener("click", () => {
      const k = document.getElementById("geminiKeyInput").value.trim();
      if (k) {
        localStorage.setItem(STORAGE_KEY_GEMINI, k);
        alert("Gemini API anahtarı tarayıcına (localStorage) kaydedildi.");
      } else {
        localStorage.removeItem(STORAGE_KEY_GEMINI);
        alert("Kayıtlı anahtar temizlendi.");
      }
    });

    document.getElementById("runSmartGeneratorBtn").addEventListener("click", runSmartGenerator);

    document.getElementById("solveGeneratedBtn").addEventListener("click", () => {
      if (!state.generatedExam) return;
      switchTab("deneme");
      startExam(state.generatedExam.title, state.generatedExam.questions);
    });

    document.getElementById("downloadHtmlBtn").addEventListener("click", () => {
      if (!state.generatedExam) return;
      downloadFile("yks-yuksek-ihtimal-deneme.html", buildPrintableHtml(state.generatedExam), "text/html;charset=utf-8");
    });

    document.getElementById("copyMarkdownBtn").addEventListener("click", async () => {
      if (!state.generatedExam) return;
      const md = buildMarkdown(state.generatedExam);
      try {
        await navigator.clipboard.writeText(md);
        alert("Deneme kitapçığı ve cevap anahtarı panoya kopyalandı!");
      } catch {
        downloadFile("yks-deneme.md", md, "text/markdown;charset=utf-8");
      }
    });

    document.getElementById("downloadJsonBtn").addEventListener("click", () => {
      if (!state.generatedExam) return;
      downloadFile("yks-deneme.json", JSON.stringify(state.generatedExam, null, 2), "application/json;charset=utf-8");
    });
  }

  // ==================== BAŞLAT ====================
  initTheme();
  initTabs();
  initPackSelector();
  initExamControls();
  initAnalysisFilters();
  initGeneratorControls();
})();
