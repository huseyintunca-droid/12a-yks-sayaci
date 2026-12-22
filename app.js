/* ==========================================================================
   YKS 2027 Gün Sayacı — Etkileşim ve Canlı Zamanlayıcı Mantığı
   ========================================================================== */

(() => {
  "use strict";

  const DAY_MS = 86_400_000;
  const PREP_START_MS = new Date(PREP_START_ISO).getTime();

  const state = {
    sessionKey: "tyt",
    duaOffset: 0,
    motivationOffset: 0,
    cityOffset: 0,
    erasmusTab: "kentler",
    lastRenderedDayKey: ""
  };

  /* Yardımcı Tarih Fonksiyonları */
  function getLocalDayKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function getLocalDayIndex(offset = 0) {
    const now = new Date();
    const utcMidnight = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.floor(utcMidnight / DAY_MS) + offset;
  }

  function positiveMod(n, m) {
    return ((n % m) + m) % m;
  }

  function formatRelativeDateLabel(offset) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offset);
    const formatted = d.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      weekday: "short"
    });
    if (offset === 0) return `Bugün • ${formatted}`;
    if (offset === -1) return `Dün • ${formatted}`;
    if (offset === 1) return `Yarın • ${formatted}`;
    return formatted;
  }

  function formatIstanbulClock(date) {
    try {
      return new Intl.DateTimeFormat("tr-TR", {
        timeZone: "Europe/Istanbul",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }).format(date);
    } catch {
      return date.toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
    }
  }

  function formatFullTurkishDate(date) {
    try {
      return new Intl.DateTimeFormat("tr-TR", {
        timeZone: "Europe/Istanbul",
        day: "numeric",
        month: "long",
        year: "numeric",
        weekday: "long"
      }).format(date);
    } catch {
      return date.toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        weekday: "long"
      });
    }
  }

  function pad(num, length = 2) {
    return String(num).padStart(length, "0");
  }

  /* DOM Referansları */
  const el = {
    liveDateDisplay: document.getElementById("live-date-display"),
    headerExamPillText: document.getElementById("header-exam-pill-text"),
    sessionBadgeLabel: document.getElementById("session-badge-label"),
    sessionDateLabel: document.getElementById("session-date-label"),
    clockLiveNow: document.getElementById("clock-live-now"),
    clockDigitsArea: document.getElementById("clock-digits-area"),
    clockFinishedMsg: document.getElementById("clock-finished-msg"),
    cdDays: document.getElementById("cd-days"),
    cdHours: document.getElementById("cd-hours"),
    cdMinutes: document.getElementById("cd-minutes"),
    cdSeconds: document.getElementById("cd-seconds"),
    statWeeks: document.getElementById("stat-weeks"),
    statTotalHours: document.getElementById("stat-total-hours"),
    statProgressPct: document.getElementById("stat-progress-pct"),
    progressEndLabel: document.getElementById("progress-end-label"),
    progressCaption: document.getElementById("progress-caption"),
    progressBarRole: document.getElementById("progress-bar-role"),
    progressFill: document.getElementById("progress-fill"),
    sessionTabs: document.querySelectorAll(".session-tab"),

    // Motivasyon
    motDatePill: document.getElementById("motivation-date-pill"),
    motTitle: document.getElementById("motivation-title"),
    motText: document.getElementById("motivation-text"),
    motFocus: document.getElementById("motivation-focus"),
    motPrev: document.getElementById("mot-prev"),
    motToday: document.getElementById("mot-today"),
    motNext: document.getElementById("mot-next"),

    // Dua
    duaDatePill: document.getElementById("dua-date-pill"),
    duaTitle: document.getElementById("dua-title"),
    duaText: document.getElementById("dua-text"),
    duaTheme: document.getElementById("dua-theme"),
    duaSource: document.getElementById("dua-source"),
    duaPrev: document.getElementById("dua-prev"),
    duaToday: document.getElementById("dua-today"),
    duaNext: document.getElementById("dua-next"),

    // Erasmus+
    erasmusTabs: document.querySelectorAll("[data-erasmus]"),
    erasmusContent: document.getElementById("erasmus-content"),

    // Üniversite & Bölüm 2026 Sıralama Seçicisi
    uniCountBadge: document.getElementById("uni-count-badge"),
    uniSelect: document.getElementById("uni-select"),
    deptCountBadge: document.getElementById("dept-count-badge"),
    deptSelect: document.getElementById("dept-select"),
    resScoreType: document.getElementById("res-score-type"),
    resUniName: document.getElementById("res-uni-name"),
    resDeptName: document.getElementById("res-dept-name"),
    resRankValue: document.getElementById("res-rank-value"),
    resCity: document.getElementById("res-city"),
    resUniType: document.getElementById("res-uni-type"),

    // YKS Puan Hesaplama
    calcForm: document.getElementById("calc-form"),
    calcObp: document.getElementById("calc-obp"),
    calcObpPreview: document.getElementById("calc-obp-preview"),
    calcBrokenObp: document.getElementById("calc-broken-obp"),
    calcExtraObp: document.getElementById("calc-extra-obp"),
    calcTytFields: document.getElementById("calc-tyt-fields"),
    calcAytSayFields: document.getElementById("calc-ayt-say-fields"),
    calcAytEaFields: document.getElementById("calc-ayt-ea-fields"),
    calcAytSozFields: document.getElementById("calc-ayt-soz-fields"),
    calcYdtFields: document.getElementById("calc-ydt-fields"),
    tytTotalNet: document.getElementById("tyt-total-net"),
    aytTotalNet: document.getElementById("ayt-total-net"),
    calcWarning: document.getElementById("calc-warning"),
    calcSampleBtn: document.getElementById("calc-sample-btn"),
    calcResetBtn: document.getElementById("calc-reset-btn"),
    calcCopyBtn: document.getElementById("calc-copy-btn"),
    resTytNet: document.getElementById("res-tyt-net"),
    resAytNet: document.getElementById("res-ayt-net"),
    resAobpVal: document.getElementById("res-aobp-val"),
    calcScoreCards: document.getElementById("calc-score-cards"),

    // YouTube Müzik Oynatıcı
    ytPlayBtn: document.getElementById("yt-play-btn"),
    ytMuteBtn: document.getElementById("yt-mute-btn"),
    ytStatusBadge: document.getElementById("yt-status-badge"),
    ytStatusText: document.getElementById("yt-status-text"),
    ytTrackTitle: document.getElementById("yt-track-title"),
    ytEmbedError: document.getElementById("yt-embed-error"),
    ytErrorOpenLink: document.getElementById("yt-error-open-link"),
    ytOpenLink: document.getElementById("yt-open-link"),
    ytUrlForm: document.getElementById("yt-url-form"),
    ytUrlInput: document.getElementById("yt-url-input"),
    ytDefaultBtn: document.getElementById("yt-default-btn"),
    ytUrlMsg: document.getElementById("yt-url-msg"),
    floatingMusicBtn: document.getElementById("floating-music-btn"),
    floatingMusicLabel: document.getElementById("floating-music-label")
  };

  /* 1. Canlı Dijital Geri Sayım */
  function updateCountdown() {
    const now = new Date();
    const nowMs = now.getTime();
    const session = YKS_SESSIONS[state.sessionKey];
    const targetMs = new Date(session.targetISO).getTime();
    const diffMs = targetMs - nowMs;

    el.liveDateDisplay.textContent = formatFullTurkishDate(now);
    el.clockLiveNow.textContent = `TSİ ${formatIstanbulClock(now)}`;
    el.sessionBadgeLabel.textContent = session.badge;
    el.sessionDateLabel.textContent = session.displayDate;
    el.headerExamPillText.textContent = session.shortDate;
    el.progressEndLabel.textContent = session.endLabel;

    if (diffMs <= 0) {
      el.clockDigitsArea.hidden = true;
      el.clockFinishedMsg.hidden = false;
      el.statWeeks.textContent = "0";
      el.statTotalHours.textContent = "0";
      el.statProgressPct.textContent = "%100";
      el.progressFill.style.width = "100%";
      el.progressBarRole.setAttribute("aria-valuenow", "100");
      el.progressCaption.textContent = "Sınav günü geldi";
    } else {
      el.clockDigitsArea.hidden = false;
      el.clockFinishedMsg.hidden = true;

      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      el.cdDays.textContent = pad(days, days >= 100 ? 3 : 2);
      el.cdHours.textContent = pad(hours);
      el.cdMinutes.textContent = pad(minutes);
      el.cdSeconds.textContent = pad(seconds);

      const weeksLeft = (diffMs / (DAY_MS * 7)).toFixed(1).replace(".", ",");
      const totalHoursLeft = Math.floor(diffMs / 3_600_000).toLocaleString("tr-TR");
      el.statWeeks.textContent = weeksLeft;
      el.statTotalHours.textContent = totalHoursLeft;

      const totalSpan = Math.max(1, targetMs - PREP_START_MS);
      const elapsed = Math.min(totalSpan, Math.max(0, nowMs - PREP_START_MS));
      const pct = Math.round((elapsed / totalSpan) * 100);
      el.statProgressPct.textContent = `%${pct}`;
      el.progressFill.style.width = `${pct}%`;
      el.progressBarRole.setAttribute("aria-valuenow", String(pct));
      el.progressCaption.textContent = `%${pct} tamamlandı`;
    }

    // Gece yarısı geçişinde günlük dua, motivasyon ve Erasmus kentini otomatik yenile
    const currentDayKey = getLocalDayKey(now);
    if (state.lastRenderedDayKey && state.lastRenderedDayKey !== currentDayKey) {
      state.duaOffset = 0;
      state.motivationOffset = 0;
      state.cityOffset = 0;
      renderMotivation();
      renderDua();
      if (state.erasmusTab === "kentler") renderErasmus();
    }
    state.lastRenderedDayKey = currentDayKey;
  }

  /* 2. Günlük Motivasyon */
  function renderMotivation() {
    const idx = positiveMod(getLocalDayIndex(state.motivationOffset), MOTIVASYONLAR.length);
    const entry = MOTIVASYONLAR[idx];
    el.motDatePill.textContent = formatRelativeDateLabel(state.motivationOffset);
    el.motTitle.textContent = entry.title;
    el.motText.textContent = entry.text;
    el.motFocus.textContent = entry.focus;
  }

  /* 3. Günlük Dua */
  function renderDua() {
    const idx = positiveMod(getLocalDayIndex(state.duaOffset), DUALAR.length);
    const entry = DUALAR[idx];
    el.duaDatePill.textContent = formatRelativeDateLabel(state.duaOffset);
    el.duaTitle.textContent = entry.title;
    el.duaText.textContent = entry.text;
    el.duaTheme.textContent = entry.theme;
    el.duaSource.textContent = entry.source;
  }

  /* 4. Avrupa'da Erasmus+ Sekmeleri (Kentler / Şartlar / Hibeler / Süreç) */
  function renderErasmus() {
    if (state.erasmusTab === "kentler") {
      const idx = positiveMod(getLocalDayIndex(state.cityOffset), EUROPEAN_CITIES.length);
      const city = EUROPEAN_CITIES[idx];
      const highlightTags = city.highlights
        .map((tag) => `<span class="city-highlight-tag">${tag}</span>`)
        .join("");

      el.erasmusContent.innerHTML = `
        <div class="city-feature-card">
          <div class="city-top-row">
            <div class="city-heading-group">
              <span class="city-rank-pill">Avrupa #${city.rank} / ${EUROPEAN_CITIES.length}</span>
              <h3 class="city-name">${city.name}</h3>
              <span class="city-country">${city.country}</span>
            </div>
            <div class="day-controls" role="group" aria-label="Avrupa kenti değiştir">
              <button type="button" class="day-btn" id="city-prev" title="Önceki kent" aria-label="Önceki kent">‹</button>
              <button type="button" class="day-btn day-btn-today" id="city-today" title="Günün kentine dön">Bugün</button>
              <button type="button" class="day-btn" id="city-next" title="Sonraki kent" aria-label="Sonraki kent">›</button>
            </div>
          </div>

          <div class="city-meta-pills">
            <span class="city-meta-badge">Nüfus: ${city.population}</span>
            <span class="city-meta-badge city-meta-badge-amber">Erasmus: ${city.grant}</span>
          </div>

          <p class="city-description">${city.description}</p>

          <div class="city-highlights">${highlightTags}</div>
        </div>
      `;

      const prevBtn = document.getElementById("city-prev");
      const todayBtn = document.getElementById("city-today");
      const nextBtn = document.getElementById("city-next");
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          state.cityOffset -= 1;
          renderErasmus();
        });
      }
      if (todayBtn) {
        todayBtn.addEventListener("click", () => {
          state.cityOffset = 0;
          renderErasmus();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          state.cityOffset += 1;
          renderErasmus();
        });
      }
      return;
    }

    const tabData = ERASMUS_TABS[state.erasmusTab];
    const badgeClass = tabData.amberBadge ? "erasmus-badge erasmus-badge-amber" : "erasmus-badge";

    const listItems = tabData.items
      .map(
        (item) => `
        <li class="erasmus-item">
          <span class="${badgeClass}">${item.badge}</span>
          <span>${item.text}</span>
        </li>`
      )
      .join("");

    el.erasmusContent.innerHTML = `
      <p class="erasmus-intro">${tabData.intro}</p>
      <ul class="erasmus-list">${listItems}</ul>
    `;
  }

  /* 5. Üniversite → Bölüm → 2026 ÖSYM Taban Sıralaması Seçicisi */
  function getScoreTypeClass(scoreType) {
    if (scoreType === "SAY") return "score-type-pill score-say";
    if (scoreType === "EA") return "score-type-pill score-ea";
    if (scoreType === "SÖZ") return "score-type-pill score-soz";
    return "score-type-pill score-dil";
  }

  function renderRankingResult() {
    const uni = UNIVERSITY_CATALOG.find((item) => item.id === el.uniSelect.value) || UNIVERSITY_CATALOG[0];
    const deptIdx = Number(el.deptSelect.value) || 0;
    const dept = uni.departments[deptIdx] || uni.departments[0];

    el.resScoreType.textContent = dept.scoreType;
    el.resScoreType.className = getScoreTypeClass(dept.scoreType);
    el.resUniName.textContent = uni.name;
    el.resDeptName.textContent = dept.name;
    el.resRankValue.textContent = dept.rankText;
    el.resCity.textContent = uni.city;
    el.resUniType.textContent = uni.type;
  }

  function populateDepartments(uniId) {
    const uni = UNIVERSITY_CATALOG.find((item) => item.id === uniId) || UNIVERSITY_CATALOG[0];
    el.deptCountBadge.textContent = `${uni.departments.length} Bölüm`;
    el.deptSelect.innerHTML = uni.departments
      .map((dept, index) => `<option value="${index}">${dept.name} (${dept.scoreType})</option>`)
      .join("");
    el.deptSelect.value = "0";
    renderRankingResult();
  }

  function initUniversitySelector() {
    el.uniCountBadge.textContent = `${UNIVERSITY_CATALOG.length} Üniversite`;

    const devletList = UNIVERSITY_CATALOG.filter((u) => u.type === "Devlet");
    const vakifList = UNIVERSITY_CATALOG.filter((u) => u.type !== "Devlet");

    const buildOptions = (items) =>
      items.map((u) => `<option value="${u.id}">${u.name} (${u.city})</option>`).join("");

    el.uniSelect.innerHTML = `
      <optgroup label="Devlet Üniversiteleri (${devletList.length})">${buildOptions(devletList)}</optgroup>
      <optgroup label="Vakıf Üniversiteleri — Burslu (${vakifList.length})">${buildOptions(vakifList)}</optgroup>
    `;
    el.uniSelect.value = UNIVERSITY_CATALOG[0].id;
    populateDepartments(UNIVERSITY_CATALOG[0].id);
  }

  /* Olay Dinleyicileri */
  function bindEvents() {
    el.sessionTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.session;
        if (!YKS_SESSIONS[key]) return;
        state.sessionKey = key;
        el.sessionTabs.forEach((t) => {
          const active = t.dataset.session === key;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        updateCountdown();
      });
    });

    el.motPrev.addEventListener("click", () => {
      state.motivationOffset -= 1;
      renderMotivation();
    });
    el.motToday.addEventListener("click", () => {
      state.motivationOffset = 0;
      renderMotivation();
    });
    el.motNext.addEventListener("click", () => {
      state.motivationOffset += 1;
      renderMotivation();
    });

    el.duaPrev.addEventListener("click", () => {
      state.duaOffset -= 1;
      renderDua();
    });
    el.duaToday.addEventListener("click", () => {
      state.duaOffset = 0;
      renderDua();
    });
    el.duaNext.addEventListener("click", () => {
      state.duaOffset += 1;
      renderDua();
    });

    el.erasmusTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const tabKey = btn.dataset.erasmus;
        if (tabKey !== "kentler" && !ERASMUS_TABS[tabKey]) return;
        state.erasmusTab = tabKey;
        el.erasmusTabs.forEach((t) => {
          const active = t.dataset.erasmus === tabKey;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        renderErasmus();
      });
    });

    el.uniSelect.addEventListener("change", () => {
      populateDepartments(el.uniSelect.value);
    });

    el.deptSelect.addEventListener("change", () => {
      renderRankingResult();
    });

    if (el.calcForm) {
      el.calcForm.addEventListener("input", calculateYksScores);
      el.calcForm.addEventListener("change", calculateYksScores);
      el.calcForm.addEventListener("submit", (event) => {
        event.preventDefault();
        calculateYksScores();
        el.calcScoreCards.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }

    if (el.calcSampleBtn) {
      el.calcSampleBtn.addEventListener("click", fillCalculatorSample);
    }

    if (el.calcResetBtn) {
      el.calcResetBtn.addEventListener("click", resetCalculator);
    }

    if (el.calcCopyBtn) {
      el.calcCopyBtn.addEventListener("click", copyCalculatorResults);
    }

    if (el.ytPlayBtn) {
      el.ytPlayBtn.addEventListener("click", toggleYouTubePlayback);
    }
    if (el.floatingMusicBtn) {
      el.floatingMusicBtn.addEventListener("click", toggleYouTubePlayback);
    }
    if (el.ytMuteBtn) {
      el.ytMuteBtn.addEventListener("click", toggleYouTubeMute);
    }
    if (el.ytUrlForm) {
      el.ytUrlForm.addEventListener("submit", handleCustomYouTubeSubmit);
    }
    if (el.ytDefaultBtn) {
      el.ytDefaultBtn.addEventListener("click", () => {
        el.ytUrlInput.value = "";
        showYtUrlMessage("");
        loadYouTubeVideo(DEFAULT_YOUTUBE_VIDEO.id);
      });
    }
  }

  /* 7. Sürekli Çalan YouTube Çalışma Müziği (IFrame API) */
  let ytPlayer = null;
  let ytReady = false;
  let ytPlaying = false;
  let ytUserPaused = false;
  let ytMuted = false;
  let ytCurrentId = DEFAULT_YOUTUBE_VIDEO.id;
  let ytInteractionBound = false;

  function extractYouTubeId(raw) {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
    try {
      const parsed = new URL(trimmed);
      if (parsed.hostname.includes("youtu.be")) {
        const id = parsed.pathname.replace("/", "").slice(0, 11);
        return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
      }
      if (parsed.searchParams.get("v")) {
        const id = parsed.searchParams.get("v").slice(0, 11);
        return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
      }
      const match = parsed.pathname.match(/\/(embed|shorts|live)\/([A-Za-z0-9_-]{11})/);
      if (match) return match[2];
    } catch {
      return null;
    }
    return null;
  }

  function showYtUrlMessage(text) {
    if (!el.ytUrlMsg) return;
    if (!text) {
      el.ytUrlMsg.hidden = true;
      el.ytUrlMsg.textContent = "";
    } else {
      el.ytUrlMsg.hidden = false;
      el.ytUrlMsg.textContent = text;
    }
  }

  function updateMusicUI() {
    if (el.ytStatusBadge) el.ytStatusBadge.classList.toggle("is-playing", ytPlaying);
    if (el.floatingMusicBtn) el.floatingMusicBtn.classList.toggle("is-playing", ytPlaying);
    if (el.ytStatusText) {
      el.ytStatusText.textContent = ytPlaying ? "Çalıyor • Sürekli Döngü" : "Başlatmaya Hazır";
    }
    if (el.ytPlayBtn) {
      el.ytPlayBtn.textContent = ytPlaying ? "⏸ Durdur" : "▶ Müziği Başlat";
    }
    if (el.floatingMusicLabel) {
      el.floatingMusicLabel.textContent = ytPlaying ? "⏸ Durdur" : "▶ Müzik";
    }
    if (el.ytMuteBtn) {
      el.ytMuteBtn.textContent = ytMuted ? "🔇 Sessiz" : "🔊 Ses Açık";
    }
  }

  function syncYouTubeLinks(videoId) {
    const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
    if (el.ytOpenLink) el.ytOpenLink.href = watchUrl;
    if (el.ytErrorOpenLink) el.ytErrorOpenLink.href = watchUrl;
  }

  function updateYouTubeTitle() {
    if (!ytPlayer || typeof ytPlayer.getVideoData !== "function") return;
    try {
      const info = ytPlayer.getVideoData();
      if (info && info.title && el.ytTrackTitle) {
        el.ytTrackTitle.textContent = info.title;
      }
    } catch {
      // Yoksay
    }
  }

  function bindFirstInteractionAutoplay() {
    if (ytInteractionBound) return;
    ytInteractionBound = true;
    const onFirstInteract = (event) => {
      if (event.target.closest("#yt-play-btn, #floating-music-btn, #yt-mute-btn, #yt-url-form")) {
        return;
      }
      if (!ytUserPaused && !ytPlaying && ytReady && ytPlayer) {
        try {
          ytPlayer.playVideo();
        } catch {
          // Tarayıcı engeli
        }
      }
    };
    document.addEventListener("pointerdown", onFirstInteract, { once: true });
    document.addEventListener("keydown", onFirstInteract, { once: true });
  }

  function toggleYouTubePlayback() {
    if (!ytReady || !ytPlayer) {
      const fallback = document.getElementById("yt-fallback-iframe");
      if (fallback) {
        fallback.src = `https://www.youtube.com/embed/${ytCurrentId}?autoplay=1&loop=1&playlist=${ytCurrentId}&rel=0&modestbranding=1&playsinline=1&enablejsapi=1`;
        ytPlaying = true;
        updateMusicUI();
      }
      return;
    }
    try {
      if (ytPlaying) {
        ytUserPaused = true;
        ytPlayer.pauseVideo();
      } else {
        ytUserPaused = false;
        ytPlayer.unMute();
        ytMuted = false;
        ytPlayer.playVideo();
      }
    } catch {
      // Yoksay
    }
    updateMusicUI();
  }

  function toggleYouTubeMute() {
    if (!ytReady || !ytPlayer) return;
    try {
      if (ytMuted) {
        ytPlayer.unMute();
        ytMuted = false;
      } else {
        ytPlayer.mute();
        ytMuted = true;
      }
    } catch {
      // Yoksay
    }
    updateMusicUI();
  }

  function loadYouTubeVideo(videoId) {
    ytCurrentId = videoId;
    ytUserPaused = false;
    if (el.ytEmbedError) el.ytEmbedError.hidden = true;
    syncYouTubeLinks(videoId);
    if (el.ytTrackTitle) el.ytTrackTitle.textContent = DEFAULT_YOUTUBE_VIDEO.fallbackTitle;

    if (ytReady && ytPlayer && typeof ytPlayer.loadVideoById === "function") {
      ytPlayer.loadVideoById(videoId);
      window.setTimeout(updateYouTubeTitle, 1200);
    } else {
      const fallback = document.getElementById("yt-fallback-iframe");
      if (fallback) {
        fallback.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}&rel=0&modestbranding=1&playsinline=1&enablejsapi=1`;
      }
    }
  }

  function handleCustomYouTubeSubmit(event) {
    event.preventDefault();
    const id = extractYouTubeId(el.ytUrlInput.value);
    if (!id) {
      showYtUrlMessage("Lütfen geçerli bir YouTube video bağlantısı girin.");
      return;
    }
    showYtUrlMessage("Yeni parça yüklendi ve sürekli döngüye alındı.");
    loadYouTubeVideo(id);
  }

  function initYouTubePlayer() {
    syncYouTubeLinks(DEFAULT_YOUTUBE_VIDEO.id);
    updateMusicUI();
    bindFirstInteractionAutoplay();

    window.onYouTubeIframeAPIReady = () => {
      try {
        ytPlayer = new window.YT.Player("yt-player-mount", {
          videoId: DEFAULT_YOUTUBE_VIDEO.id,
          playerVars: {
            autoplay: 1,
            loop: 1,
            playlist: DEFAULT_YOUTUBE_VIDEO.id,
            rel: 0,
            modestbranding: 1,
            playsinline: 1
          },
          events: {
            onReady: (ev) => {
              ytReady = true;
              updateYouTubeTitle();
              try {
                ev.target.playVideo();
              } catch {
                // Tarayıcı otomatik oynatmayı engellerse ilk tıklamayla başlar
              }
            },
            onStateChange: (ev) => {
              const YTState = window.YT.PlayerState;
              if (ev.data === YTState.PLAYING) {
                ytPlaying = true;
                updateYouTubeTitle();
                if (el.ytEmbedError) el.ytEmbedError.hidden = true;
              } else if (ev.data === YTState.PAUSED) {
                ytPlaying = false;
              } else if (ev.data === YTState.ENDED) {
                // Sayfa açık olduğu sürece sürekli başa sar ve devam et
                ev.target.seekTo(0);
                ev.target.playVideo();
                ytPlaying = true;
              }
              updateMusicUI();
            },
            onError: (ev) => {
              if (ev.data === 101 || ev.data === 150) {
                ytPlaying = false;
                if (el.ytEmbedError) el.ytEmbedError.hidden = false;
                updateMusicUI();
              }
            }
          }
        });
      } catch {
        // Fallback iframe devrede kalır
      }
    };

    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  }

  /* 6. TYT & AYT & YDT YKS Puan Hesaplama (yks-puan.hesaplama.net 2026 Sistemi) */
  let lastCalcSummaryText = "";

  function allCalcTests() {
    return [
      ...YKS_CALC_TESTS.tyt,
      ...YKS_CALC_TESTS.aytSay,
      ...YKS_CALC_TESTS.aytEa,
      ...YKS_CALC_TESTS.aytSoz,
      ...YKS_CALC_TESTS.ydt
    ];
  }

  function formatTrNumber(val, decimals = 2) {
    return val.toLocaleString("tr-TR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function buildTestGroupRows(container, list) {
    if (!container) return;
    container.innerHTML = list
      .map(
        (t) => `
        <div class="test-row" data-test-row="${t.key}">
          <span class="test-name">${t.label}<small>En fazla ${t.max} soru</small></span>
          <input
            type="number"
            class="calc-number-input"
            id="d-${t.key}"
            data-calc-d="${t.key}"
            min="0"
            max="${t.max}"
            step="0.25"
            placeholder="0"
            aria-label="${t.label} Doğru"
          />
          <input
            type="number"
            class="calc-number-input"
            id="y-${t.key}"
            data-calc-y="${t.key}"
            min="0"
            max="${t.max}"
            step="1"
            placeholder="0"
            aria-label="${t.label} Yanlış"
          />
          <span class="net-pill" id="net-${t.key}">0,00</span>
        </div>`
      )
      .join("");
  }

  function initCalculator() {
    buildTestGroupRows(el.calcTytFields, YKS_CALC_TESTS.tyt);
    buildTestGroupRows(el.calcAytSayFields, YKS_CALC_TESTS.aytSay);
    buildTestGroupRows(el.calcAytEaFields, YKS_CALC_TESTS.aytEa);
    buildTestGroupRows(el.calcAytSozFields, YKS_CALC_TESTS.aytSoz);
    buildTestGroupRows(el.calcYdtFields, YKS_CALC_TESTS.ydt);
    calculateYksScores();
  }

  function estimateRank2026(scoreType, score) {
    const curve = YKS_RANK_CURVES_2026[scoreType];
    if (!curve || score < 115) return null;
    const pts = curve.points;
    if (score >= pts[0][0]) return 1;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [sHigh, rHigh] = pts[i];
      const [sLow, rLow] = pts[i + 1];
      if (score <= sHigh && score >= sLow) {
        const t = (sHigh - score) / (sHigh - sLow);
        const logRank = Math.log(Math.max(1, rHigh)) + t * (Math.log(Math.max(1, rLow)) - Math.log(Math.max(1, rHigh)));
        return Math.min(curve.totalCandidates, Math.max(1, Math.round(Math.exp(logRank))));
      }
    }
    return curve.totalCandidates;
  }

  function parseInputNum(inputEl) {
    if (!inputEl || inputEl.value.trim() === "") return 0;
    const parsed = parseFloat(inputEl.value.replace(",", "."));
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function calculateYksScores() {
    const nets = {};
    const warnings = [];

    allCalcTests().forEach((t) => {
      const dEl = document.getElementById(`d-${t.key}`);
      const yEl = document.getElementById(`y-${t.key}`);
      const rowEl = document.querySelector(`[data-test-row="${t.key}"]`);
      const netEl = document.getElementById(`net-${t.key}`);

      const d = parseInputNum(dEl);
      const y = parseInputNum(yEl);
      let rowError = false;

      if (d < 0 || y < 0 || d + y > t.max) {
        rowError = true;
        warnings.push(`${t.label}: Doğru + Yanlış toplamı 0–${t.max} aralığında olmalıdır.`);
      }

      if (rowEl) rowEl.classList.toggle("has-error", rowError);
      const net = Math.max(-t.max / 4, d - y / 4);
      nets[t.key] = net;
      if (netEl) netEl.textContent = formatTrNumber(net, 2);
    });

    const tytNetTotal = nets.tr + nets.sos + nets.mat + nets.fen;
    const aytNetTotal =
      nets.aytMat + nets.fiz + nets.kim + nets.bio +
      nets.edb + nets.tar1 + nets.cog1 +
      nets.tar2 + nets.cog2 + nets.fel + nets.din;

    el.tytTotalNet.textContent = `${formatTrNumber(tytNetTotal, 2)} Net`;
    el.aytTotalNet.textContent = `AYT: ${formatTrNumber(aytNetTotal, 2)} Net`;
    el.resTytNet.textContent = formatTrNumber(tytNetTotal, 2);
    el.resAytNet.textContent = formatTrNumber(aytNetTotal, 2);

    // OBP / AOBP Hesabı
    const obpRawStr = el.calcObp.value.trim();
    const broken = el.calcBrokenObp.checked;
    const extra = el.calcExtraObp.checked;
    let obp = null;
    let aobp = 0;
    let aobpExtra = 0;

    if (obpRawStr !== "") {
      const obpRaw = parseFloat(obpRawStr.replace(",", "."));
      if (Number.isFinite(obpRaw) && obpRaw >= 50 && obpRaw <= 100) {
        obp = obpRaw * 5;
      } else if (Number.isFinite(obpRaw) && obpRaw >= 250 && obpRaw <= 500) {
        obp = obpRaw;
      } else {
        warnings.push("Diploma notu 50–100, OBP ise 250–500 aralığında olmalıdır.");
      }
    }

    if (obp !== null) {
      const coeff = broken ? 0.06 : 0.12;
      aobp = obp * coeff;
      aobpExtra = extra ? aobp + obp * (broken ? 0.03 : 0.06) : aobp;
      el.calcObpPreview.textContent = `OBP: ${formatTrNumber(obp, 2)} • +${formatTrNumber(aobp, 2)}`;
      el.resAobpVal.textContent = `+${formatTrNumber(aobp, 2)}`;
    } else {
      el.calcObpPreview.textContent = "OBP: —";
      el.resAobpVal.textContent = "—";
    }

    if (warnings.length > 0) {
      el.calcWarning.hidden = false;
      el.calcWarning.textContent = warnings[0];
    } else {
      el.calcWarning.hidden = true;
      el.calcWarning.textContent = "";
    }

    // 0,5 Net Uygunluk Kuralları (ÖSYM)
    const tytValid = nets.tr >= 0.5 || nets.mat >= 0.5;
    const eligibility = {
      tyt: tytValid,
      say: tytValid && (nets.aytMat >= 0.5 || nets.fiz >= 0.5 || nets.kim >= 0.5 || nets.bio >= 0.5),
      ea: tytValid && (nets.aytMat >= 0.5 || nets.edb >= 0.5 || nets.tar1 >= 0.5 || nets.cog1 >= 0.5),
      soz: tytValid && (nets.edb >= 0.5 || nets.tar1 >= 0.5 || nets.cog1 >= 0.5 || nets.tar2 >= 0.5 || nets.cog2 >= 0.5 || nets.fel >= 0.5 || nets.din >= 0.5),
      dil: tytValid && nets.ydt >= 0.5
    };

    const pillClasses = {
      tyt: "score-type-pill score-say",
      say: "score-type-pill score-say",
      ea: "score-type-pill score-ea",
      soz: "score-type-pill score-soz",
      dil: "score-type-pill score-dil"
    };

    const summaryLines = [
      "12 A YKS Sayacı — 2026 YKS Puan Hesaplama Sonuçları",
      `TYT Toplam Net: ${formatTrNumber(tytNetTotal, 2)} | AYT Toplam Net: ${formatTrNumber(aytNetTotal, 2)} | YDT Net: ${formatTrNumber(nets.ydt, 2)}`,
      obp !== null ? `OBP: ${formatTrNumber(obp, 2)} | AOBP: +${formatTrNumber(aobp, 2)}${broken ? " (Kırık OBP)" : ""}` : "OBP: Girilmedi"
    ];

    el.calcScoreCards.innerHTML = ["tyt", "say", "ea", "soz", "dil"]
      .map((typeKey) => {
        const cfg = YKS_CALC_2026[typeKey];
        const isActive = eligibility[typeKey];

        if (!isActive) {
          return `
          <div class="score-result-card">
            <div class="score-card-top">
              <span class="${pillClasses[typeKey]}">${cfg.label}</span>
              <span class="score-rank-badge">En az 0,5 net gerekli</span>
            </div>
            <div class="score-values-grid">
              <div class="score-val-cell">
                <span>Ham Puan</span>
                <strong class="score-ham">—</strong>
              </div>
              <div class="score-val-cell">
                <span>Yerleştirme (Y-${cfg.label})</span>
                <strong class="score-yerl">—</strong>
              </div>
            </div>
          </div>`;
        }

        let rawScore = cfg.base;
        Object.entries(cfg.weights).forEach(([fieldKey, weight]) => {
          rawScore += nets[fieldKey] * weight;
        });
        rawScore = Math.min(500, Math.max(100, rawScore));

        const placedScore = obp !== null ? rawScore + aobp : null;
        const extraScore = obp !== null && extra ? rawScore + aobpExtra : null;
        const rankBasis = placedScore !== null ? placedScore : rawScore;
        const estRank = estimateRank2026(typeKey, rankBasis);
        const rankLabel = estRank ? `2026 Tahmini: ~${estRank.toLocaleString("tr-TR")}.` : "Hesaplandı";

        summaryLines.push(
          `${cfg.label}: Ham ${formatTrNumber(rawScore, 3)}${placedScore !== null ? ` | Y-${cfg.label} ${formatTrNumber(placedScore, 3)}` : ""}${extraScore !== null ? ` | Ek Puanlı ${formatTrNumber(extraScore, 3)}` : ""}${estRank ? ` (~${estRank.toLocaleString("tr-TR")}.)` : ""}`
        );

        return `
        <div class="score-result-card is-active">
          <div class="score-card-top">
            <span class="${pillClasses[typeKey]}">${cfg.label}</span>
            <span class="score-rank-badge">${rankLabel}</span>
          </div>
          <div class="score-values-grid">
            <div class="score-val-cell">
              <span>Ham Puan</span>
              <strong class="score-ham">${formatTrNumber(rawScore, 3)}</strong>
            </div>
            <div class="score-val-cell">
              <span>Yerleştirme (Y-${cfg.label})</span>
              <strong class="score-yerl">${placedScore !== null ? formatTrNumber(placedScore, 3) : "—"}</strong>
            </div>
          </div>
          ${
            extraScore !== null
              ? `<div class="score-extra-row"><span>Ek Puanlı (Y-${cfg.label})</span><strong>${formatTrNumber(extraScore, 3)}</strong></div>`
              : ""
          }
        </div>`;
      })
      .join("");

    lastCalcSummaryText = summaryLines.join("\n");
  }

  function fillCalculatorSample() {
    el.calcObp.value = String(YKS_CALC_SAMPLE.obp);
    el.calcBrokenObp.checked = YKS_CALC_SAMPLE.broken;
    el.calcExtraObp.checked = YKS_CALC_SAMPLE.extra;
    Object.entries(YKS_CALC_SAMPLE.fields).forEach(([key, [d, y]]) => {
      const dEl = document.getElementById(`d-${key}`);
      const yEl = document.getElementById(`y-${key}`);
      if (dEl) dEl.value = d === "" ? "" : String(d);
      if (yEl) yEl.value = y === "" ? "" : String(y);
    });
    calculateYksScores();
  }

  function resetCalculator() {
    el.calcObp.value = "";
    el.calcBrokenObp.checked = false;
    el.calcExtraObp.checked = false;
    allCalcTests().forEach((t) => {
      const dEl = document.getElementById(`d-${t.key}`);
      const yEl = document.getElementById(`y-${t.key}`);
      if (dEl) dEl.value = "";
      if (yEl) yEl.value = "";
    });
    calculateYksScores();
  }

  function copyCalculatorResults() {
    if (!lastCalcSummaryText) return;
    const done = () => {
      const orig = el.calcCopyBtn.textContent;
      el.calcCopyBtn.textContent = "Kopyalandı ✓";
      window.setTimeout(() => {
        el.calcCopyBtn.textContent = orig;
      }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastCalcSummaryText).then(done).catch(() => {});
    }
  }

  /* Başlat */
  function init() {
    state.lastRenderedDayKey = getLocalDayKey();
    renderMotivation();
    renderDua();
    renderErasmus();
    initUniversitySelector();
    initCalculator();
    initYouTubePlayer();
    updateCountdown();
    bindEvents();
    window.setInterval(updateCountdown, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
