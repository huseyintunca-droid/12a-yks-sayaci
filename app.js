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
    resUniType: document.getElementById("res-uni-type")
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
  }

  /* Başlat */
  function init() {
    state.lastRenderedDayKey = getLocalDayKey();
    renderMotivation();
    renderDua();
    renderErasmus();
    initUniversitySelector();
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
