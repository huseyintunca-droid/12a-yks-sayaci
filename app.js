/* ==========================================================================
   CML YKS SAYACI — Ana Uygulama Mantığı
   Canlı Arka Plan Sayaç + Modül Kutuları + Öğrenci Üyeliği & Net Kayıt +
   2026 Puan Hesaplama + Üniversite Seçici + Dua/Motivasyon/Erasmus + MP3 Müzik
   ========================================================================== */

(() => {
  "use strict";

  const DAY_MS = 86_400_000;
  const PREP_START_MS = new Date(PREP_START_ISO).getTime();
  const USERS_STORAGE_KEY = "cml_yks_users_v1";
  const SESSION_STORAGE_KEY = "cml_yks_active_user_v1";

  const state = {
    sessionKey: "tyt",
    duaOffset: 0,
    motivationOffset: 0,
    cityOffset: 0,
    erasmusTab: "kentler",
    authTab: "register",
    deptScoreFilter: "ALL",
    lbQuestionArea: "ALL",
    lbAytField: "ALL",
    adminFieldFilter: "ALL",
    lastRenderedDayKey: ""
  };

  /* Yardımcı Tarih ve Format Fonksiyonları */
  function getLocalDayKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function getYesterdayDayKey(now = new Date()) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12, 0, 0);
    return getLocalDayKey(d);
  }

  function formatDayKeyTurkish(dayKey) {
    if (!dayKey || !/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return dayKey || "—";
    const [y, m, d] = dayKey.split("-").map(Number);
    const dt = new Date(y, m - 1, d, 12, 0, 0);
    return dt.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  }

  function getLocalDayIndex(offset = 0) {
    const now = new Date();
    return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS) + offset;
  }

  function positiveMod(n, m) {
    return ((n % m) + m) % m;
  }

  function pad(num, length = 2) {
    return String(num).padStart(length, "0");
  }

  function formatTrNumber(val, decimals = 2) {
    return val.toLocaleString("tr-TR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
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
      return date.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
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
      return date.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
    }
  }

  function simpleHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `h_${(h >>> 0).toString(16)}`;
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* DOM Referansları */
  const el = {
    liveDateDisplay: document.getElementById("live-date-display"),
    heroCountdownText: document.getElementById("hero-countdown-text"),
    heroAuthBtn: document.getElementById("hero-auth-btn"),
    heroAuthLabel: document.getElementById("hero-auth-label"),
    sessionButtons: document.querySelectorAll("[data-session]"),

    // Arka Plan Silik Sayaç
    bgCdDays: document.getElementById("bg-cd-days"),
    bgCdHours: document.getElementById("bg-cd-hours"),
    bgCdMinutes: document.getElementById("bg-cd-minutes"),
    bgCdSeconds: document.getElementById("bg-cd-seconds"),
    bgClockSub: document.getElementById("bg-clock-sub"),

    // Modül 1: Dijital Sayaç
    previewSayac: document.getElementById("preview-sayac"),
    pillSayac: document.getElementById("pill-sayac"),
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

    // Modül 2: Öğrenci Üyeliği
    previewUyelik: document.getElementById("preview-uyelik"),
    pillUyelik: document.getElementById("pill-uyelik"),
    authNotice: document.getElementById("auth-notice"),
    authLoggedOut: document.getElementById("auth-logged-out"),
    authLoggedIn: document.getElementById("auth-logged-in"),
    authTabs: document.querySelectorAll("[data-auth-tab]"),
    registerForm: document.getElementById("register-form"),
    loginForm: document.getElementById("login-form"),
    regUsername: document.getElementById("reg-username"),
    regField: document.getElementById("reg-field"),
    regPassword: document.getElementById("reg-password"),
    loginUsername: document.getElementById("login-username"),
    loginPassword: document.getElementById("login-password"),
    profileAvatar: document.getElementById("profile-avatar"),
    profileName: document.getElementById("profile-name"),
    profileRoleBadge: document.getElementById("profile-role-badge"),
    profileMeta: document.getElementById("profile-meta"),
    logoutBtn: document.getElementById("logout-btn"),
    adminShortcutBar: document.getElementById("admin-shortcut-bar"),
    openAdminModuleBtn: document.getElementById("open-admin-module-btn"),
    adminModuleCard: document.getElementById("admin-uyeler-kart"),
    previewAdminUyeler: document.getElementById("preview-admin-uyeler"),
    pillAdminUyeler: document.getElementById("pill-admin-uyeler"),
    adminModNotice: document.getElementById("admin-mod-notice"),
    adminActiveTeacher: document.getElementById("admin-active-teacher"),
    adminExportAllBtn: document.getElementById("admin-export-all-btn"),
    adminImportInput: document.getElementById("admin-import-input"),
    adminStatUsers: document.getElementById("admin-stat-users"),
    adminStatExams: document.getElementById("admin-stat-exams"),
    adminStatQuestions: document.getElementById("admin-stat-questions"),
    adminStatNets: document.getElementById("admin-stat-nets"),
    adminMemberSearch: document.getElementById("admin-member-search"),
    adminMemberSort: document.getElementById("admin-member-sort"),
    adminFieldFilter: document.getElementById("admin-field-filter"),
    adminFilteredCount: document.getElementById("admin-filtered-count"),
    adminStudentsList: document.getElementById("admin-students-list"),
    studentPanel: document.getElementById("student-panel"),
    pStatCount: document.getElementById("p-stat-count"),
    pStatTyt: document.getElementById("p-stat-tyt"),
    pStatAyt: document.getElementById("p-stat-ayt"),
    pStatLastScore: document.getElementById("p-stat-last-score"),
    jumpToQlogBtn: document.getElementById("jump-to-qlog-btn"),
    jumpToCalcBtn: document.getElementById("jump-to-calc-btn"),
    savedExamsList: document.getElementById("saved-exams-list"),
    exportBackupBtn: document.getElementById("export-backup-btn"),
    importBackupInput: document.getElementById("import-backup-input"),

    // Modül 2B: Soru Çözüm & Net Liderlik Tablosu
    previewLiderlik: document.getElementById("preview-liderlik"),
    pillLiderlik: document.getElementById("pill-liderlik"),
    qlogUserPill: document.getElementById("qlog-user-pill"),
    qlogGuestCta: document.getElementById("qlog-guest-cta"),
    qlogLoginJumpBtn: document.getElementById("qlog-login-jump-btn"),
    qlogAdminNote: document.getElementById("qlog-admin-note"),
    qlogStudentArea: document.getElementById("qlog-student-area"),
    qlogForm: document.getElementById("qlog-form"),
    qlogDate: document.getElementById("qlog-date"),
    qlogArea: document.getElementById("qlog-area"),
    qlogSubject: document.getElementById("qlog-subject"),
    qlogCount: document.getElementById("qlog-count"),
    qlogTodaySummary: document.getElementById("qlog-today-summary"),
    qlogFeedback: document.getElementById("qlog-feedback"),
    qlogMyRecent: document.getElementById("qlog-my-recent"),
    lbQAreaFilter: document.getElementById("lb-q-area-filter"),
    lbYesterdayDate: document.getElementById("lb-yesterday-date"),
    lbYesterdayTable: document.getElementById("lb-yesterday-table"),
    lbAlltimeBadge: document.getElementById("lb-alltime-badge"),
    lbAlltimeTable: document.getElementById("lb-alltime-table"),
    lbJumpCalcBtn: document.getElementById("lb-jump-calc-btn"),
    lbTytCountBadge: document.getElementById("lb-tyt-count-badge"),
    lbTytNetTable: document.getElementById("lb-tyt-net-table"),
    lbAytFieldFilter: document.getElementById("lb-ayt-field-filter"),
    lbAytNetTable: document.getElementById("lb-ayt-net-table"),

    // Modül 3: Puan Hesaplama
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
    calcExamName: document.getElementById("calc-exam-name"),
    calcSaveBtn: document.getElementById("calc-save-btn"),
    calcSaveMsg: document.getElementById("calc-save-msg"),
    calcCopyBtn: document.getElementById("calc-copy-btn"),
    resTytNet: document.getElementById("res-tyt-net"),
    resAytNet: document.getElementById("res-ayt-net"),
    resAobpVal: document.getElementById("res-aobp-val"),
    calcScoreCards: document.getElementById("calc-score-cards"),

    // Modül 4: Üniversite Seçici (YÖK Atlas 2026)
    previewUniversiteler: document.getElementById("preview-universiteler"),
    uniCountBadge: document.getElementById("uni-count-badge"),
    uniSearch: document.getElementById("uni-search"),
    uniSelect: document.getElementById("uni-select"),
    deptCountBadge: document.getElementById("dept-count-badge"),
    deptScoreFilter: document.getElementById("dept-score-filter"),
    deptSearch: document.getElementById("dept-search"),
    deptSelect: document.getElementById("dept-select"),
    resScoreType: document.getElementById("res-score-type"),
    resUniName: document.getElementById("res-uni-name"),
    resFacultyName: document.getElementById("res-faculty-name"),
    resDeptName: document.getElementById("res-dept-name"),
    resRankValue: document.getElementById("res-rank-value"),
    resRankSuffix: document.getElementById("res-rank-suffix"),
    resCity: document.getElementById("res-city"),
    resUniType: document.getElementById("res-uni-type"),
    resLevelType: document.getElementById("res-level-type"),
    resBursPill: document.getElementById("res-burs-pill"),
    resMinPuan: document.getElementById("res-min-puan"),
    resKontenjan: document.getElementById("res-kontenjan"),
    resProgramCode: document.getElementById("res-program-code"),

    // Modül 5: Motivasyon
    previewMotivasyon: document.getElementById("preview-motivasyon"),
    motDatePill: document.getElementById("motivation-date-pill"),
    motTitle: document.getElementById("motivation-title"),
    motText: document.getElementById("motivation-text"),
    motFocus: document.getElementById("motivation-focus"),
    motPrev: document.getElementById("mot-prev"),
    motToday: document.getElementById("mot-today"),
    motNext: document.getElementById("mot-next"),

    // Modül 6: Dua
    previewDua: document.getElementById("preview-dua"),
    duaDatePill: document.getElementById("dua-date-pill"),
    duaTitle: document.getElementById("dua-title"),
    duaText: document.getElementById("dua-text"),
    duaTheme: document.getElementById("dua-theme"),
    duaSource: document.getElementById("dua-source"),
    duaPrev: document.getElementById("dua-prev"),
    duaToday: document.getElementById("dua-today"),
    duaNext: document.getElementById("dua-next"),

    // Modül 7: Erasmus+
    previewErasmus: document.getElementById("preview-erasmus"),
    erasmusTabs: document.querySelectorAll("[data-erasmus]"),
    erasmusContent: document.getElementById("erasmus-content"),

    // Modül 8: Arka Plan MP3 Oynatıcı
    bgAudio: document.getElementById("bg-audio"),
    pillMuzik: document.getElementById("pill-muzik"),
    previewMuzik: document.getElementById("preview-muzik"),
    musicPlayBtn: document.getElementById("music-play-btn"),
    musicMuteBtn: document.getElementById("music-mute-btn"),
    musicStatusBadge: document.getElementById("music-status-badge"),
    musicStatusText: document.getElementById("music-status-text"),
    musicCurrentTime: document.getElementById("music-current-time"),
    musicSeek: document.getElementById("music-seek"),
    musicDuration: document.getElementById("music-duration"),
    musicVolume: document.getElementById("music-volume"),
    musicVolumePct: document.getElementById("music-volume-pct"),
    floatingMusicBtn: document.getElementById("floating-music-btn"),
    floatingMusicLabel: document.getElementById("floating-music-label")
  };

  /* Modül Aç / Kapat Kontrolleri */
  function setModuleOpen(moduleId, isOpen, scrollIntoView = false) {
    const box = document.getElementById(moduleId);
    if (!box) return;
    const trigger = box.querySelector(".module-trigger");
    box.classList.toggle("is-open", isOpen);
    if (trigger) trigger.setAttribute("aria-expanded", String(isOpen));
    if (isOpen && scrollIntoView) {
      window.setTimeout(() => {
        box.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }

  function initModuleAccordions() {
    document.querySelectorAll(".module-box").forEach((box) => {
      const trigger = box.querySelector(".module-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", () => {
        const nextOpen = !box.classList.contains("is-open");
        setModuleOpen(box.id, nextOpen, false);
      });
    });
  }

  /* 1. Canlı Dijital Sayaç (Ön Plan + Silik Arka Plan Fonu) */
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
    el.progressEndLabel.textContent = session.endLabel;
    el.previewSayac.textContent = `${session.shortLabel} • ${session.displayDate}`;
    el.bgClockSub.textContent = `2027 YKS • ${session.shortLabel} GERİ SAYIM`;

    if (diffMs <= 0) {
      el.bgCdDays.textContent = "000";
      el.bgCdHours.textContent = "00";
      el.bgCdMinutes.textContent = "00";
      el.bgCdSeconds.textContent = "00";
      el.clockDigitsArea.hidden = true;
      el.clockFinishedMsg.hidden = false;
      el.pillSayac.textContent = "Sınav Günü";
      el.heroCountdownText.textContent = `${session.shortLabel} • Sınav Günü`;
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

      const dStr = pad(days, days >= 100 ? 3 : 2);
      const hStr = pad(hours);
      const mStr = pad(minutes);
      const sStr = pad(seconds);

      el.bgCdDays.textContent = dStr;
      el.bgCdHours.textContent = hStr;
      el.bgCdMinutes.textContent = mStr;
      el.bgCdSeconds.textContent = sStr;

      el.cdDays.textContent = dStr;
      el.cdHours.textContent = hStr;
      el.cdMinutes.textContent = mStr;
      el.cdSeconds.textContent = sStr;

      el.pillSayac.textContent = `${days}g ${hStr}s ${mStr}d`;
      el.heroCountdownText.textContent = `${days} Gün • ${session.endLabel}`;

      const weeksLeft = (diffMs / (DAY_MS * 7)).toFixed(1).replace(".", ",");
      el.statWeeks.textContent = weeksLeft;
      el.statTotalHours.textContent = Math.floor(diffMs / 3_600_000).toLocaleString("tr-TR");

      const totalSpan = Math.max(1, targetMs - PREP_START_MS);
      const elapsed = Math.min(totalSpan, Math.max(0, nowMs - PREP_START_MS));
      const pct = Math.round((elapsed / totalSpan) * 100);
      el.statProgressPct.textContent = `%${pct}`;
      el.progressFill.style.width = `${pct}%`;
      el.progressBarRole.setAttribute("aria-valuenow", String(pct));
      el.progressCaption.textContent = `%${pct} tamamlandı`;
    }

    const currentDayKey = getLocalDayKey(now);
    if (state.lastRenderedDayKey && state.lastRenderedDayKey !== currentDayKey) {
      state.duaOffset = 0;
      state.motivationOffset = 0;
      state.cityOffset = 0;
      renderMotivation();
      renderDua();
      if (state.erasmusTab === "kentler") renderErasmus();
      renderLeaderboards();
    }
    state.lastRenderedDayKey = currentDayKey;
  }

  /* 2. Öğrenci Üyeliği & Kayıtlı Deneme Netleri (localStorage) */
  function loadUsers() {
    try {
      const raw = localStorage.getItem(USERS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch {
      // Depolama doluysa yoksay
    }
  }

  function ensureAdminAccounts() {
    if (typeof ADMIN_TEACHER_ACCOUNTS === "undefined") return;
    const users = loadUsers();
    let changed = false;
    ADMIN_TEACHER_ACCOUNTS.forEach((acc) => {
      const existing = users[acc.username];
      if (!existing || existing.role !== "admin" || existing.passwordHash !== acc.passwordHash) {
        users[acc.username] = {
          username: acc.username,
          displayLabel: acc.displayLabel,
          role: "admin",
          field: acc.field,
          passwordHash: acc.passwordHash,
          createdAt: existing?.createdAt || new Date().toISOString(),
          exams: Array.isArray(existing?.exams) ? existing.exams : []
        };
        changed = true;
      }
    });
    if (changed) saveUsers(users);
  }

  let adminOpenStudent = null;
  let adminConfirmDeleteUser = null;

  function showAdminModNotice(msg) {
    if (!el.adminModNotice) return;
    if (!msg) {
      el.adminModNotice.hidden = true;
      el.adminModNotice.textContent = "";
      return;
    }
    el.adminModNotice.hidden = false;
    el.adminModNotice.textContent = msg;
  }

  function formatIsoTurkishDate(isoStr) {
    if (!isoStr) return "Belirtilmemiş";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return "Belirtilmemiş";
    return d.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function formatAdminExamBranchSummary(ex) {
    if (!ex || !ex.fields) return "";
    const tytParts = TYT_DETAIL_TESTS.map((t) => {
      const p = parseTestPair(ex.fields, t.key);
      return p.attempted ? `${t.short}: ${formatTrNumber(p.net, 2)} (${formatTrNumber(p.d, p.d % 1 ? 2 : 0)}D/${formatTrNumber(p.y, 0)}Y)` : "";
    }).filter(Boolean);
    const aytParts = AYT_DETAIL_TESTS.map((t) => {
      const p = parseTestPair(ex.fields, t.key);
      return p.attempted && (p.d > 0 || p.y > 0) ? `${t.short}: ${formatTrNumber(p.net, 2)}` : "";
    }).filter(Boolean);
    const lines = [];
    if (tytParts.length) lines.push(`TYT → ${tytParts.join(" • ")}`);
    if (aytParts.length) lines.push(`AYT → ${aytParts.join(" • ")}`);
    return lines.join(" | ");
  }

  function syncAdminModuleVisibility(isAdmin) {
    if (!el.adminModuleCard) return;
    if (!isAdmin) {
      setModuleOpen("admin-uyeler-kart", false, false);
      el.adminModuleCard.hidden = true;
      if (el.adminStudentsList) el.adminStudentsList.innerHTML = "";
      adminOpenStudent = null;
      adminConfirmDeleteUser = null;
      showAdminModNotice("");
      return;
    }
    el.adminModuleCard.hidden = false;
    renderAdminDashboard();
  }

  function renderAdminDashboard() {
    const active = getActiveUser();
    if (!active || active.role !== "admin") {
      syncAdminModuleVisibility(false);
      return;
    }

    el.adminModuleCard.hidden = false;
    if (el.adminActiveTeacher) {
      el.adminActiveTeacher.textContent =
        `Aktif Yönetici: ${active.displayLabel || `@${active.username}`} (@${active.username}) • Yalnızca admin hesaplarına açık özel modül`;
    }

    const users = loadUsers();
    const allStudents = Object.values(users).filter((u) => u && u.role !== "admin");
    const allExams = allStudents.flatMap((s) => (Array.isArray(s.exams) ? s.exams : []));
    const allQlogs = allStudents.flatMap((s) => (Array.isArray(s.questionLogs) ? s.questionLogs : []));
    const totalQuestionsAll = allQlogs.reduce((acc, q) => acc + (Number(q.count) || 0), 0);
    const avgTyt = allExams.length ? allExams.reduce((acc, e) => acc + (Number(e.tytNet) || 0), 0) / allExams.length : 0;
    const avgAyt = allExams.length ? allExams.reduce((acc, e) => acc + (Number(e.aytNet) || 0), 0) / allExams.length : 0;

    el.adminStatUsers.textContent = String(allStudents.length);
    el.adminStatExams.textContent = String(allExams.length);
    if (el.adminStatQuestions) el.adminStatQuestions.textContent = totalQuestionsAll.toLocaleString("tr-TR");
    if (el.adminStatNets) el.adminStatNets.textContent = `${formatTrNumber(avgTyt, 1)} / ${formatTrNumber(avgAyt, 1)}`;

    if (el.previewAdminUyeler) {
      el.previewAdminUyeler.textContent =
        `${allStudents.length} Kayıtlı Üye • ${allExams.length} Deneme • ${totalQuestionsAll.toLocaleString("tr-TR")} Soru • İncele & Üye Sil`;
    }
    if (el.pillAdminUyeler) {
      el.pillAdminUyeler.textContent = `🛡️ ${allStudents.length} Üye`;
    }

    const todayKey = getLocalDayKey();
    const yesterdayKey = getYesterdayDayKey();
    const searchNorm = normalizeTrSearch(el.adminMemberSearch ? el.adminMemberSearch.value : "");
    const fieldFilter = state.adminFieldFilter || "ALL";
    const sortMode = el.adminMemberSort ? el.adminMemberSort.value : "newest";

    const enriched = allStudents.map((student) => {
      const exams = Array.isArray(student.exams) ? student.exams : [];
      const qlogs = Array.isArray(student.questionLogs) ? student.questionLogs : [];
      const totalSolved = qlogs.reduce((acc, q) => acc + (Number(q.count) || 0), 0);
      const yesterdaySolved = qlogs
        .filter((q) => q && q.dateKey === yesterdayKey)
        .reduce((acc, q) => acc + (Number(q.count) || 0), 0);
      const todaySolved = qlogs
        .filter((q) => q && q.dateKey === todayKey)
        .reduce((acc, q) => acc + (Number(q.count) || 0), 0);
      const bestTyt = exams.length ? Math.max(...exams.map((e) => Number(e.tytNet) || 0)) : 0;
      const bestAyt = exams.length ? Math.max(...exams.map((e) => Number(e.aytNet) || 0)) : 0;
      const createdMs = student.createdAt ? (new Date(student.createdAt).getTime() || 0) : 0;
      return {
        student,
        exams,
        qlogs,
        totalSolved,
        yesterdaySolved,
        todaySolved,
        bestTyt,
        bestAyt,
        createdMs,
        searchKey: normalizeTrSearch(`${student.username} ${student.field || "SAY"}`)
      };
    });

    const filtered = enriched.filter((item) => {
      if (fieldFilter !== "ALL" && (item.student.field || "SAY") !== fieldFilter) return false;
      if (searchNorm && !item.searchKey.includes(searchNorm)) return false;
      return true;
    });

    filtered.sort((a, b) => {
      if (sortMode === "az") return a.student.username.localeCompare(b.student.username, "tr");
      if (sortMode === "questions") return b.totalSolved - a.totalSolved || a.student.username.localeCompare(b.student.username, "tr");
      if (sortMode === "tyt") return b.bestTyt - a.bestTyt || a.student.username.localeCompare(b.student.username, "tr");
      if (sortMode === "ayt") return b.bestAyt - a.bestAyt || a.student.username.localeCompare(b.student.username, "tr");
      if (sortMode === "exams") return b.exams.length - a.exams.length || a.student.username.localeCompare(b.student.username, "tr");
      return b.createdMs - a.createdMs || a.student.username.localeCompare(b.student.username, "tr");
    });

    if (el.adminFilteredCount) {
      el.adminFilteredCount.textContent =
        filtered.length === allStudents.length
          ? `${allStudents.length} üye listeleniyor`
          : `${filtered.length} / ${allStudents.length} üye listeleniyor`;
    }

    if (!allStudents.length) {
      el.adminStudentsList.innerHTML = `<div class="saved-empty">Bu cihazda henüz kayıtlı öğrenci üyesi bulunmuyor. Öğrenciler üye olduğunda veya <strong>Öğrenci Verisi Yükle (.json)</strong> ile kayıt aktardığınızda tüm üyeler burada listelenir.</div>`;
      return;
    }

    if (!filtered.length) {
      el.adminStudentsList.innerHTML = `<div class="saved-empty">Arama veya alan filtresine uyan üye bulunamadı.</div>`;
      return;
    }

    el.adminStudentsList.innerHTML = filtered
      .map((item) => {
        const { student, exams, qlogs, totalSolved, yesterdaySolved, todaySolved, bestTyt, bestAyt } = item;
        const uname = student.username;
        const uField = student.field || "SAY";
        const isOpen = adminOpenStudent === uname;
        const isConfirmingDelete = adminConfirmDeleteUser === uname;
        const avatarChar = (uname || "Ü").charAt(0).toUpperCase();

        const confirmBarHtml = isConfirmingDelete
          ? `<div class="admin-confirm-bar" role="alert">
              <span>⚠️ <strong>@${escapeHtml(uname)}</strong> üyesi (${exams.length} deneme, ${totalSolved.toLocaleString("tr-TR")} soru kaydı) kalıcı olarak silinsin mi?</span>
              <div class="admin-confirm-btns">
                <button type="button" class="admin-confirm-yes" data-admin-confirm-delete="${escapeHtml(uname)}">✓ Evet, Üyeyi Sil</button>
                <button type="button" class="admin-confirm-no" data-admin-cancel-delete="${escapeHtml(uname)}">Vazgeç</button>
              </div>
            </div>`
          : "";

        const inspectDrawerHtml = isOpen
          ? `<div class="admin-inspect-drawer">
              <div class="admin-inspect-section">
                <span class="admin-inspect-heading">📊 Kayıtlı Deneme Sınavları (${exams.length})</span>
                <div class="admin-student-exams">
                  ${
                    exams.length
                      ? exams
                          .map((ex) => {
                            const branchLine = formatAdminExamBranchSummary(ex);
                            const sc = ex.scores || {};
                            const scoreText = ["tyt", "say", "ea", "soz", "dil"]
                              .filter((k) => sc[k])
                              .map((k) => `${k.toUpperCase()}: ${formatTrNumber(sc[k], 2)}`)
                              .join(" • ");
                            return `
                            <div class="admin-exam-row">
                              <div class="admin-exam-main">
                                <span><strong>${escapeHtml(ex.name || "Deneme")}</strong> • ${escapeHtml(ex.dateLabel || "")}</span>
                                <span>TYT: <strong>${formatTrNumber(ex.tytNet || 0, 2)}</strong> | AYT: <strong>${formatTrNumber(ex.aytNet || 0, 2)}</strong>${ex.ydtNet > 0 ? ` | YDT: <strong>${formatTrNumber(ex.ydtNet, 2)}</strong>` : ""}${scoreText ? ` • (${escapeHtml(scoreText)})` : ""}</span>
                                ${branchLine ? `<span class="admin-exam-detail-line">${escapeHtml(branchLine)}</span>` : ""}
                              </div>
                              <div class="admin-row-right">
                                <button type="button" class="saved-delete-btn" data-admin-del-exam="${escapeHtml(uname)}::${escapeHtml(ex.id)}">Denemeyi Sil</button>
                              </div>
                            </div>`;
                          })
                          .join("")
                      : `<span class="muted-note">Bu üyenin henüz kayıtlı deneme sınavı yok.</span>`
                  }
                </div>
              </div>

              <div class="admin-inspect-section">
                <span class="admin-inspect-heading">📝 Soru Çözüm Kayıtları (${qlogs.length} kayıt • Bugün: ${todaySolved.toLocaleString("tr-TR")} • Dün: ${yesterdaySolved.toLocaleString("tr-TR")})</span>
                <div class="admin-student-exams">
                  ${
                    qlogs.length
                      ? qlogs
                          .map(
                            (ql) => `
                            <div class="admin-exam-row">
                              <div class="admin-exam-main">
                                <span><strong>${escapeHtml(formatDayKeyTurkish(ql.dateKey))}</strong> • <span class="${getScoreTypeClass(ql.area || uField)}">${escapeHtml(ql.area || uField)}</span>${ql.subject ? ` • ${escapeHtml(ql.subject)}` : ""}</span>
                              </div>
                              <div class="admin-row-right">
                                <strong>${(Number(ql.count) || 0).toLocaleString("tr-TR")} Soru</strong>
                                <button type="button" class="saved-delete-btn" data-admin-del-qlog="${escapeHtml(uname)}::${escapeHtml(ql.id)}">Kaydı Sil</button>
                              </div>
                            </div>`
                          )
                          .join("")
                      : `<span class="muted-note">Bu üyenin henüz soru çözüm kaydı yok.</span>`
                  }
                </div>
              </div>
            </div>`
          : "";

        return `
        <div class="admin-student-card ${isOpen ? "is-expanded" : ""}">
          <div class="admin-student-top">
            <div class="admin-user-id">
              <span class="admin-mini-avatar" aria-hidden="true">${escapeHtml(avatarChar)}</span>
              <div class="admin-user-meta">
                <div class="admin-user-title-row">
                  <strong class="admin-student-name">@${escapeHtml(uname)}</strong>
                  <span class="${getScoreTypeClass(uField)}">${escapeHtml(uField)}</span>
                </div>
                <span class="admin-reg-date">Kayıt: ${escapeHtml(formatIsoTurkishDate(student.createdAt))}</span>
              </div>
            </div>
            <div class="admin-student-actions">
              <button type="button" class="mini-action-btn" data-admin-toggle="${escapeHtml(uname)}">
                ${isOpen ? "▲ İncelemeyi Kapat" : `🔍 Üyeyi İncele (${exams.length + qlogs.length})`}
              </button>
              <button type="button" class="saved-delete-btn" data-admin-ask-delete="${escapeHtml(uname)}">
                🗑️ Üyeyi Sil
              </button>
            </div>
          </div>
          <div class="saved-exam-metrics">
            <span class="saved-chip saved-chip-amber">Deneme: ${exams.length}</span>
            <span class="saved-chip saved-chip-amber">Toplam Soru: ${totalSolved.toLocaleString("tr-TR")}</span>
            ${yesterdaySolved > 0 ? `<span class="saved-chip">Dün: ${yesterdaySolved.toLocaleString("tr-TR")} Soru</span>` : ""}
            <span class="saved-chip">En İyi TYT: ${formatTrNumber(bestTyt, 2)}</span>
            <span class="saved-chip">En İyi AYT: ${formatTrNumber(bestAyt, 2)}</span>
          </div>
          ${confirmBarHtml}
          ${inspectDrawerHtml}
        </div>`;
      })
      .join("");
  }

  function exportAllStudentsBackup() {
    const users = loadUsers();
    const students = Object.values(users).filter((u) => u && u.role !== "admin");
    const safeExport = students.map((s) => ({
      username: s.username,
      field: s.field,
      createdAt: s.createdAt,
      exams: Array.isArray(s.exams) ? s.exams : [],
      questionLogs: Array.isArray(s.questionLogs) ? s.questionLogs : []
    }));
    const blob = new Blob([JSON.stringify(safeExport, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cml-yks-tum-ogrenciler.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importAdminStudentsBackup(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "null"));
        const list = Array.isArray(parsed) ? parsed : parsed && parsed.username ? [parsed] : null;
        if (!list || !list.length) {
          showAuthNotice("Geçersiz öğrenci/sınıf yedek dosyası.");
          return;
        }
        const users = loadUsers();
        let importedStudents = 0;
        list.forEach((item) => {
          if (!item || !item.username) return;
          const uname = String(item.username).trim().toLowerCase().replace(/\s+/g, "");
          if (!uname || (users[uname] && users[uname].role === "admin")) return;
          const existing = users[uname] || {
            username: uname,
            role: "student",
            field: item.field || "SAY",
            passwordHash: item.passwordHash || simpleHash("1234"),
            createdAt: item.createdAt || new Date().toISOString(),
            exams: [],
            questionLogs: []
          };
          const examMap = new Map((existing.exams || []).map((e) => [e.id, e]));
          (Array.isArray(item.exams) ? item.exams : []).forEach((e) => {
            if (e && e.id) examMap.set(e.id, e);
          });
          const qlogMap = new Map((existing.questionLogs || []).map((q) => [q.id, q]));
          (Array.isArray(item.questionLogs) ? item.questionLogs : []).forEach((q) => {
            if (q && q.id) qlogMap.set(q.id, q);
          });
          existing.exams = Array.from(examMap.values());
          existing.questionLogs = Array.from(qlogMap.values());
          users[uname] = existing;
          importedStudents += 1;
        });
        saveUsers(users);
        const msg = `${importedStudents} öğrenci kaydı içe aktarıldı ve liderlik tablosu güncellendi.`;
        showAuthNotice(msg);
        showAdminModNotice(msg);
        renderAuthUI();
      } catch {
        showAuthNotice("Yedek dosyası okunamadı.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  function getActiveUsername() {
    try {
      return localStorage.getItem(SESSION_STORAGE_KEY) || "";
    } catch {
      return "";
    }
  }

  function setActiveUsername(username) {
    if (el.qlogArea) delete el.qlogArea.dataset.userTouched;
    try {
      if (username) localStorage.setItem(SESSION_STORAGE_KEY, username);
      else localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Yoksay
    }
  }

  function getActiveUser() {
    const uname = getActiveUsername();
    if (!uname) return null;
    const users = loadUsers();
    return users[uname] || null;
  }

  function showAuthNotice(msg) {
    if (!msg) {
      el.authNotice.hidden = true;
      el.authNotice.textContent = "";
    } else {
      el.authNotice.hidden = false;
      el.authNotice.textContent = msg;
    }
  }

  function setAuthTab(tab) {
    state.authTab = tab;
    el.authTabs.forEach((btn) => {
      const active = btn.dataset.authTab === tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    el.registerForm.hidden = tab !== "register";
    el.loginForm.hidden = tab !== "login";
  }

  function renderAuthUI() {
    const user = getActiveUser();

    if (!user) {
      el.authLoggedOut.hidden = false;
      el.authLoggedIn.hidden = true;
      if (el.adminShortcutBar) el.adminShortcutBar.hidden = true;
      el.studentPanel.hidden = false;
      el.profileRoleBadge.hidden = true;
      el.heroAuthLabel.textContent = "Öğrenci Girişi / Üye Ol";
      el.pillUyelik.textContent = "Giriş Yap";
      el.pillUyelik.className = "module-pill";
      el.previewUyelik.textContent = "Kullanıcı adıyla üye ol, deneme netlerini ve puanlarını kaydet";
      syncAdminModuleVisibility(false);
      renderLeaderboards();
      return;
    }

    el.authLoggedOut.hidden = true;
    el.authLoggedIn.hidden = false;

    const isAdmin = user.role === "admin";
    const displayHandle = isAdmin ? (user.displayLabel || `@${user.username}`) : `@${user.username}`;

    if (isAdmin) {
      if (el.adminShortcutBar) el.adminShortcutBar.hidden = false;
      el.studentPanel.hidden = true;
      el.profileRoleBadge.hidden = false;
      el.profileAvatar.textContent = "🛡️";
      el.profileName.textContent = displayHandle;
      el.profileMeta.textContent = `@${user.username} • Yönetici Öğretmen Hesabı`;
      el.heroAuthLabel.textContent = `🛡️ @${user.username} • Yönetici`;
      el.pillUyelik.textContent = "Yönetici Aktif";
      el.pillUyelik.className = "module-pill pill-amber";
      el.previewUyelik.textContent = `${displayHandle} (@${user.username}) • Admin Oturumu Açık`;
      syncAdminModuleVisibility(true);
      renderLeaderboards();
      return;
    }

    const exams = Array.isArray(user.exams) ? user.exams : [];
    if (el.adminShortcutBar) el.adminShortcutBar.hidden = true;
    syncAdminModuleVisibility(false);
    el.studentPanel.hidden = false;
    el.profileRoleBadge.hidden = true;
    el.heroAuthLabel.textContent = `@${user.username} • Profilim`;
    el.pillUyelik.textContent = `${exams.length} Kayıtlı Deneme`;
    el.pillUyelik.className = "module-pill pill-amber";
    el.previewUyelik.textContent = `@${user.username} (${user.field}) • ${exams.length} kayıtlı deneme`;

    el.profileAvatar.textContent = (user.username || "C").trim().charAt(0).toUpperCase();
    el.profileName.textContent = `@${user.username}`;
    el.profileMeta.textContent = `Hedef Alan: ${user.field}`;

    el.pStatCount.textContent = String(exams.length);
    const bestTyt = exams.length ? Math.max(...exams.map((e) => Number(e.tytNet) || 0)) : 0;
    const bestAyt = exams.length ? Math.max(...exams.map((e) => Number(e.aytNet) || 0)) : 0;
    el.pStatTyt.textContent = formatTrNumber(bestTyt, 2);
    el.pStatAyt.textContent = formatTrNumber(bestAyt, 2);

    if (exams.length) {
      const latest = exams[0];
      const fieldKey = (user.field || "SAY").toLowerCase()
        .replace("ö", "o")
        .replace("i̇", "i")
        .replace("ı", "i");
      const scoreVal = latest.scores ? (latest.scores[fieldKey === "soz" ? "soz" : fieldKey === "dil" ? "dil" : fieldKey === "ea" ? "ea" : "say"] || latest.scores.tyt) : null;
      el.pStatLastScore.textContent = scoreVal ? formatTrNumber(scoreVal, 1) : "—";
    } else {
      el.pStatLastScore.textContent = "—";
    }

    if (!exams.length) {
      el.savedExamsList.innerHTML = `<div class="saved-empty">Henüz kayıtlı deneme yok. Puan Hesaplama kutusundan netlerini girip <strong>Netleri Hesabıma Kaydet</strong> düğmesine bas.</div>`;
      renderLeaderboards();
      return;
    }

    el.savedExamsList.innerHTML = exams
      .map((ex) => {
        const s = ex.scores || {};
        const scoreChips = [
          s.tyt ? `<span class="saved-chip">TYT Puan: ${formatTrNumber(s.tyt, 2)}</span>` : "",
          s.say ? `<span class="saved-chip saved-chip-amber">SAY: ${formatTrNumber(s.say, 2)}</span>` : "",
          s.ea ? `<span class="saved-chip">EA: ${formatTrNumber(s.ea, 2)}</span>` : "",
          s.soz ? `<span class="saved-chip">SÖZ: ${formatTrNumber(s.soz, 2)}</span>` : "",
          s.dil ? `<span class="saved-chip">DİL: ${formatTrNumber(s.dil, 2)}</span>` : ""
        ].filter(Boolean).join("");

        return `
        <div class="saved-exam-card">
          <div class="saved-exam-top">
            <div>
              <strong class="saved-exam-title">${escapeHtml(ex.name)}</strong>
              <div class="saved-exam-date">${escapeHtml(ex.dateLabel)}</div>
            </div>
          </div>
          <div class="saved-exam-metrics">
            <span class="saved-chip saved-chip-amber">TYT: ${formatTrNumber(ex.tytNet || 0, 2)}</span>
            <span class="saved-chip">AYT: ${formatTrNumber(ex.aytNet || 0, 2)}</span>
            ${ex.ydtNet > 0 ? `<span class="saved-chip">YDT: ${formatTrNumber(ex.ydtNet, 2)}</span>` : ""}
            ${scoreChips}
          </div>
          <div class="saved-exam-actions">
            <button type="button" class="mini-action-btn" data-load-exam="${escapeHtml(ex.id)}">Hesaplayıcıya Yükle</button>
            <button type="button" class="saved-delete-btn" data-delete-exam="${escapeHtml(ex.id)}">Sil</button>
          </div>
        </div>`;
      })
      .join("");
    renderLeaderboards();
  }

  function handleRegister(event) {
    event.preventDefault();
    const username = el.regUsername.value.trim().toLowerCase().replace(/\s+/g, "");
    const field = el.regField.value;
    const password = el.regPassword.value;

    if (!username || password.length < 4) {
      showAuthNotice("Lütfen kullanıcı adı ve en az 4 karakterli bir şifre girin.");
      return;
    }

    const users = loadUsers();
    if (users[username]) {
      showAuthNotice(`"${username}" kullanıcı adı zaten kayıtlı. Giriş Yap sekmesini kullanabilirsiniz.`);
      setAuthTab("login");
      el.loginUsername.value = username;
      return;
    }

    users[username] = {
      username,
      role: "student",
      field,
      passwordHash: simpleHash(password),
      createdAt: new Date().toISOString(),
      exams: [],
      questionLogs: []
    };
    saveUsers(users);
    setActiveUsername(username);
    el.registerForm.reset();
    showAuthNotice(`Hoş geldin @${username}! Hesabın oluşturuldu; artık netlerini kaydedebilirsin.`);
    renderAuthUI();
  }

  function handleLogin(event) {
    event.preventDefault();
    const username = el.loginUsername.value.trim().toLowerCase().replace(/\s+/g, "");
    const password = el.loginPassword.value;
    const users = loadUsers();
    const user = users[username];

    if (!user || user.passwordHash !== simpleHash(password)) {
      showAuthNotice("Kullanıcı adı veya şifre hatalı.");
      return;
    }

    setActiveUsername(username);
    el.loginForm.reset();
    if (user.role === "admin") {
      showAuthNotice(`Yönetici girişi başarılı: ${user.displayLabel || `@${user.username}`}`);
      renderAuthUI();
      setModuleOpen("admin-uyeler-kart", true, true);
      return;
    }
    showAuthNotice(`Tekrar hoş geldin, @${user.username}!`);
    renderAuthUI();
  }

  function handleLogout() {
    setActiveUsername("");
    showAuthNotice("Çıkış yapıldı.");
    renderAuthUI();
  }

  function exportUserBackup() {
    const user = getActiveUser();
    if (!user) return;
    const blob = new Blob([JSON.stringify(user, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cml-yks-${user.username}-yedek.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importUserBackup(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (!parsed.username || (!Array.isArray(parsed.exams) && !Array.isArray(parsed.questionLogs))) {
          showAuthNotice("Geçersiz yedek dosyası.");
          return;
        }
        const users = loadUsers();
        const activeUser = getActiveUser();
        if (activeUser) {
          if (Array.isArray(parsed.exams)) users[activeUser.username].exams = parsed.exams;
          if (Array.isArray(parsed.questionLogs)) users[activeUser.username].questionLogs = parsed.questionLogs;
          saveUsers(users);
          const exLen = Array.isArray(parsed.exams) ? parsed.exams.length : 0;
          const qlLen = Array.isArray(parsed.questionLogs) ? parsed.questionLogs.length : 0;
          showAuthNotice(`${exLen} deneme ve ${qlLen} soru çözüm kaydı hesabına aktarıldı.`);
          renderAuthUI();
        }
      } catch {
        showAuthNotice("Yedek dosyası okunamadı.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  /* 2B. Soru Çözüm & Detaylı TYT-AYT Net Liderlik Tablosu */
  const AYT_DETAIL_TESTS = [
    { key: "aytMat", short: "Mat", max: 40 },
    { key: "fiz", short: "Fiz", max: 14 },
    { key: "kim", short: "Kim", max: 13 },
    { key: "bio", short: "Biy", max: 13 },
    { key: "edb", short: "Edb", max: 24 },
    { key: "tar1", short: "Tar-1", max: 10 },
    { key: "cog1", short: "Coğ-1", max: 6 },
    { key: "tar2", short: "Tar-2", max: 11 },
    { key: "cog2", short: "Coğ-2", max: 11 },
    { key: "fel", short: "Fel", max: 12 },
    { key: "din", short: "Din", max: 6 }
  ];

  const TYT_DETAIL_TESTS = [
    { key: "tr", short: "Türkçe", max: 40 },
    { key: "sos", short: "Sosyal", max: 20 },
    { key: "mat", short: "Matematik", max: 40 },
    { key: "fen", short: "Fen", max: 20 }
  ];

  function showQlogFeedback(msg) {
    if (!el.qlogFeedback) return;
    el.qlogFeedback.hidden = false;
    el.qlogFeedback.textContent = msg;
    window.setTimeout(() => {
      el.qlogFeedback.hidden = true;
    }, 3400);
  }

  function syncQlogQuickDateChips() {
    if (!el.qlogDate) return;
    const todayKey = getLocalDayKey();
    const yesterdayKey = getYesterdayDayKey();
    const val = el.qlogDate.value;
    document.querySelectorAll("[data-qlog-day]").forEach((btn) => {
      const targetKey = btn.dataset.qlogDay === "yesterday" ? yesterdayKey : todayKey;
      btn.classList.toggle("active", val === targetKey);
    });
  }

  function handleAddQuestionLog(event) {
    event.preventDefault();
    const user = getActiveUser();
    if (!user || user.role === "admin") {
      showAuthNotice("Soru çözümü kaydetmek için öğrenci hesabıyla giriş yapın.");
      setModuleOpen("uyelik-kart", true, true);
      return;
    }

    const dateKey = (el.qlogDate.value || "").trim() || getLocalDayKey();
    const area = el.qlogArea.value || user.field || "SAY";
    const subject = (el.qlogSubject.value || "").trim();
    const count = Math.round(Number(el.qlogCount.value));

    if (!Number.isFinite(count) || count < 1 || count > 5000) {
      showQlogFeedback("Lütfen 1 ile 5.000 arasında geçerli bir soru sayısı girin.");
      return;
    }

    const users = loadUsers();
    const record = users[user.username];
    if (!record) return;
    if (!Array.isArray(record.questionLogs)) record.questionLogs = [];

    record.questionLogs.unshift({
      id: `ql_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      dateKey,
      area,
      subject,
      count,
      createdAt: new Date().toISOString()
    });

    saveUsers(users);
    el.qlogCount.value = "";
    el.qlogSubject.value = "";
    renderLeaderboards();
    const isYesterday = dateKey === getYesterdayDayKey();
    showQlogFeedback(
      `${count.toLocaleString("tr-TR")} soru (${area}${subject ? ` • ${subject}` : ""}) kaydedildi ✓ ${
        isYesterday ? "Dün ve Tüm Zamanlar tabloları güncellendi." : "Tüm Zamanlar tablosuna eklendi."
      }`
    );
  }

  function deleteQuestionLog(logId) {
    const user = getActiveUser();
    if (!user || user.role === "admin") return;
    const users = loadUsers();
    const record = users[user.username];
    if (!record || !Array.isArray(record.questionLogs)) return;
    record.questionLogs = record.questionLogs.filter((q) => q.id !== logId);
    saveUsers(users);
    renderLeaderboards();
  }

  function renderRankBadge(rankNum) {
    if (rankNum === 1) return `<span class="lb-rank-badge lb-rank-1">🥇 1</span>`;
    if (rankNum === 2) return `<span class="lb-rank-badge lb-rank-2">🥈 2</span>`;
    if (rankNum === 3) return `<span class="lb-rank-badge lb-rank-3">🥉 3</span>`;
    return `<span class="lb-rank-badge">#${rankNum}</span>`;
  }

  function parseTestPair(fields, key) {
    if (!fields || !Array.isArray(fields[key])) {
      return { d: 0, y: 0, net: 0, attempted: false };
    }
    const rawD = String(fields[key][0] ?? "").trim();
    const rawY = String(fields[key][1] ?? "").trim();
    const attempted = rawD !== "" || rawY !== "";
    const d = rawD === "" ? 0 : (parseFloat(rawD.replace(",", ".")) || 0);
    const y = rawY === "" ? 0 : (parseFloat(rawY.replace(",", ".")) || 0);
    return { d, y, net: d - y / 4, attempted };
  }

  function buildQuestionRankingRows(students, filterFn, areaFilter, activeUsername) {
    const entries = [];
    students.forEach((student) => {
      const logs = (Array.isArray(student.questionLogs) ? student.questionLogs : []).filter((q) => {
        if (!q || !(Number(q.count) > 0)) return false;
        if (!filterFn(q)) return false;
        if (areaFilter !== "ALL" && q.area !== areaFilter) return false;
        return true;
      });
      if (!logs.length) return;

      const totalQuestions = logs.reduce((sum, q) => sum + (Number(q.count) || 0), 0);
      const areaTotals = new Map();
      const subjects = [];
      const uniqueDays = new Set();

      logs.forEach((q) => {
        const a = q.area || student.field || "SAY";
        areaTotals.set(a, (areaTotals.get(a) || 0) + (Number(q.count) || 0));
        if (q.dateKey) uniqueDays.add(q.dateKey);
        if (q.subject) {
          const sClean = q.subject.trim();
          if (sClean && !subjects.includes(sClean)) subjects.push(sClean);
        }
      });

      const sortedAreas = Array.from(areaTotals.entries()).sort((a, b) => b[1] - a[1]);
      entries.push({
        username: student.username,
        studentField: student.field || "SAY",
        totalQuestions,
        sortedAreas,
        subjects: subjects.slice(0, 4),
        logCount: logs.length,
        dayCount: uniqueDays.size,
        isMe: activeUsername === student.username
      });
    });

    entries.sort((a, b) => b.totalQuestions - a.totalQuestions || b.dayCount - a.dayCount || a.username.localeCompare(b.username, "tr"));
    return entries;
  }

  function renderQuestionTableHtml(entries, emptyHtml, mode) {
    if (!entries.length) {
      return `<div class="lb-empty">${emptyHtml}</div>`;
    }
    const rowsHtml = entries
      .map((item, idx) => {
        const rank = idx + 1;
        const areaPills = item.sortedAreas
          .map(
            ([areaName, cnt]) =>
              `<span class="${getScoreTypeClass(areaName)}">${escapeHtml(areaName)}: ${cnt.toLocaleString("tr-TR")}</span>`
          )
          .join("");
        const subjLine = item.subjects.length
          ? `<span class="lb-subject-note">${escapeHtml(item.subjects.join(" • "))}</span>`
          : "";
        const subCountLabel =
          mode === "yesterday"
            ? `${item.logCount} kayıt`
            : `${item.dayCount} aktif gün • ${item.logCount} kayıt`;

        return `
        <tr class="${item.isMe ? "is-me" : ""}">
          <td class="is-center">${renderRankBadge(rank)}</td>
          <td>
            <div class="lb-nick-cell">
              <span class="lb-nick-row">
                <span class="lb-nick">@${escapeHtml(item.username)}</span>
                ${item.isMe ? `<span class="lb-me-tag">Sen</span>` : ""}
              </span>
              <span class="lb-submeta">Hedef Alan: ${escapeHtml(item.studentField)}</span>
            </div>
          </td>
          <td>
            <div class="lb-area-chips">${areaPills}</div>
            ${subjLine}
          </td>
          <td class="is-num">
            <span class="lb-total-val">${item.totalQuestions.toLocaleString("tr-TR")} Soru</span>
            <span class="lb-total-sub">${subCountLabel}</span>
          </td>
        </tr>`;
      })
      .join("");

    return `
      <table class="lb-table">
        <thead>
          <tr>
            <th class="is-center">Sıra</th>
            <th>Öğrenci (Nick)</th>
            <th>Çözülen Alan &amp; Ders</th>
            <th class="is-num">Toplam Soru</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>`;
  }

  function renderTytNetLeaderboard(students, activeUsername) {
    const entries = [];
    students.forEach((student) => {
      const exams = Array.isArray(student.exams) ? student.exams : [];
      let best = null;
      exams.forEach((ex) => {
        if (!ex) return;
        const tytNet = Number(ex.tytNet) || 0;
        const details = {};
        let anyAttempted = false;
        TYT_DETAIL_TESTS.forEach((t) => {
          const parsed = parseTestPair(ex.fields, t.key);
          details[t.key] = parsed;
          if (parsed.attempted) anyAttempted = true;
        });
        if (tytNet <= 0 && !anyAttempted) return;
        const tytScore = ex.scores && Number.isFinite(Number(ex.scores.tyt)) ? Number(ex.scores.tyt) : 0;
        if (!best || tytNet > best.tytNet || (tytNet === best.tytNet && tytScore > best.tytScore)) {
          best = {
            username: student.username,
            field: student.field || "SAY",
            examName: ex.name || "Deneme",
            dateLabel: ex.dateLabel || "",
            hasFields: Boolean(ex.fields),
            details,
            tytNet,
            tytScore,
            isMe: activeUsername === student.username
          };
        }
      });
      if (best) entries.push(best);
    });

    entries.sort((a, b) => b.tytNet - a.tytNet || b.tytScore - a.tytScore || a.username.localeCompare(b.username, "tr"));
    if (el.lbTytCountBadge) {
      el.lbTytCountBadge.textContent = entries.length ? `${entries.length} Öğrenci • 120 Soru` : "120 Soru";
    }

    if (!entries.length) {
      return `<div class="lb-empty">Henüz kaydedilmiş TYT deneme neti bulunmuyor. <strong>TYT &amp; AYT Puan Hesaplama</strong> bölümünden doğru/yanlışlarını girip <strong>Netleri Hesabıma Kaydet</strong> düğmesine basarak sıralamaya katılabilirsin.</div>`;
    }

    const renderBranchCell = (hasFields, info) => {
      if (!hasFields || !info.attempted) {
        return `<td class="is-center"><span class="lb-branch-dy">—</span></td>`;
      }
      return `
        <td class="is-center">
          <span class="lb-branch-val">${formatTrNumber(info.net, 2)}</span>
          <span class="lb-branch-dy">${formatTrNumber(info.d, info.d % 1 ? 2 : 0)}D • ${formatTrNumber(info.y, 0)}Y</span>
        </td>`;
    };

    const rowsHtml = entries
      .map((item, idx) => `
        <tr class="${item.isMe ? "is-me" : ""}">
          <td class="is-center">${renderRankBadge(idx + 1)}</td>
          <td>
            <div class="lb-nick-cell">
              <span class="lb-nick-row">
                <span class="lb-nick">@${escapeHtml(item.username)}</span>
                <span class="${getScoreTypeClass(item.field)}">${escapeHtml(item.field)}</span>
                ${item.isMe ? `<span class="lb-me-tag">Sen</span>` : ""}
              </span>
              <span class="lb-submeta">${escapeHtml(item.examName)}${item.dateLabel ? ` • ${escapeHtml(item.dateLabel)}` : ""}</span>
            </div>
          </td>
          ${renderBranchCell(item.hasFields, item.details.tr)}
          ${renderBranchCell(item.hasFields, item.details.sos)}
          ${renderBranchCell(item.hasFields, item.details.mat)}
          ${renderBranchCell(item.hasFields, item.details.fen)}
          <td class="is-num">
            <span class="lb-total-val">${formatTrNumber(item.tytNet, 2)} Net</span>
            <span class="lb-total-sub">${item.tytScore > 0 ? `TYT Puan: ${formatTrNumber(item.tytScore, 2)}` : "120 soru"}</span>
          </td>
        </tr>`)
      .join("");

    return `
      <table class="lb-table lb-tyt-table">
        <thead>
          <tr>
            <th class="is-center">Sıra</th>
            <th>Öğrenci &amp; Deneme</th>
            <th class="is-center">Türkçe (40)</th>
            <th class="is-center">Sosyal (20)</th>
            <th class="is-center">Matematik (40)</th>
            <th class="is-center">Fen (20)</th>
            <th class="is-num">Toplam TYT</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>`;
  }

  function renderAytNetLeaderboard(students, aytFieldFilter, activeUsername) {
    const entries = [];
    students.forEach((student) => {
      const studentField = student.field || "SAY";
      if (aytFieldFilter !== "ALL" && studentField !== aytFieldFilter) return;

      const exams = Array.isArray(student.exams) ? student.exams : [];
      let best = null;
      exams.forEach((ex) => {
        if (!ex) return;
        const aytNet = Number(ex.aytNet) || 0;
        const branchChips = [];
        AYT_DETAIL_TESTS.forEach((t) => {
          const parsed = parseTestPair(ex.fields, t.key);
          if (parsed.attempted && (parsed.d > 0 || parsed.y > 0)) {
            branchChips.push({
              short: t.short,
              net: parsed.net,
              d: parsed.d,
              y: parsed.y
            });
          }
        });
        if (aytNet <= 0 && !branchChips.length) return;

        const fieldScoreKey = studentField === "EA" ? "ea" : studentField === "SÖZ" ? "soz" : "say";
        const bestScore =
          ex.scores && Number.isFinite(Number(ex.scores[fieldScoreKey]))
            ? Number(ex.scores[fieldScoreKey])
            : ex.scores && Number.isFinite(Number(ex.scores.say || ex.scores.ea || ex.scores.soz))
              ? Number(ex.scores.say || ex.scores.ea || ex.scores.soz)
              : 0;

        if (!best || aytNet > best.aytNet || (aytNet === best.aytNet && bestScore > best.bestScore)) {
          best = {
            username: student.username,
            field: studentField,
            examName: ex.name || "Deneme",
            dateLabel: ex.dateLabel || "",
            branchChips,
            aytNet,
            bestScore,
            scoreLabel: studentField === "DİL" ? "AYT" : studentField,
            isMe: activeUsername === student.username
          };
        }
      });
      if (best) entries.push(best);
    });

    entries.sort((a, b) => b.aytNet - a.aytNet || b.bestScore - a.bestScore || a.username.localeCompare(b.username, "tr"));

    if (!entries.length) {
      const filterHint = aytFieldFilter !== "ALL" ? ` (${aytFieldFilter} alanında)` : "";
      return `<div class="lb-empty">Henüz${filterHint} kaydedilmiş AYT deneme neti bulunmuyor. <strong>TYT &amp; AYT Puan Hesaplama</strong> bölümünden AYT testlerini doldurup hesabına kaydettiğinde detaylı branş netlerin burada listelenir.</div>`;
    }

    const rowsHtml = entries
      .map((item, idx) => {
        const chipsHtml = item.branchChips.length
          ? `<div class="lb-ayt-chips">${item.branchChips
              .map(
                (c) =>
                  `<span class="lb-ayt-chip">${escapeHtml(c.short)}: <strong>${formatTrNumber(c.net, 2)}</strong> <small>(${formatTrNumber(c.d, c.d % 1 ? 2 : 0)}D ${formatTrNumber(c.y, 0)}Y)</small></span>`
              )
              .join("")}</div>`
          : `<span class="lb-submeta">Branş detayı girilmedi</span>`;

        return `
        <tr class="${item.isMe ? "is-me" : ""}">
          <td class="is-center">${renderRankBadge(idx + 1)}</td>
          <td>
            <div class="lb-nick-cell">
              <span class="lb-nick-row">
                <span class="lb-nick">@${escapeHtml(item.username)}</span>
                <span class="${getScoreTypeClass(item.field)}">${escapeHtml(item.field)}</span>
                ${item.isMe ? `<span class="lb-me-tag">Sen</span>` : ""}
              </span>
              <span class="lb-submeta">${escapeHtml(item.examName)}${item.dateLabel ? ` • ${escapeHtml(item.dateLabel)}` : ""}</span>
            </div>
          </td>
          <td>${chipsHtml}</td>
          <td class="is-num">
            <span class="lb-total-val">${formatTrNumber(item.aytNet, 2)} Net</span>
            <span class="lb-total-sub">${item.bestScore > 0 ? `${escapeHtml(item.scoreLabel)} Puan: ${formatTrNumber(item.bestScore, 2)}` : "AYT Toplam"}</span>
          </td>
        </tr>`;
      })
      .join("");

    return `
      <table class="lb-table lb-ayt-table">
        <thead>
          <tr>
            <th class="is-center">Sıra</th>
            <th>Öğrenci &amp; Alan</th>
            <th>Detaylı AYT Branş Netleri (D / Y)</th>
            <th class="is-num">Toplam AYT</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>`;
  }

  function renderLeaderboards() {
    if (!el.lbYesterdayTable || !el.lbAlltimeTable || !el.lbTytNetTable || !el.lbAytNetTable) return;

    const users = loadUsers();
    const students = Object.values(users).filter((u) => u && u.role !== "admin");
    const activeUser = getActiveUser();
    const activeUsername = activeUser && activeUser.role !== "admin" ? activeUser.username : "";

    const todayKey = getLocalDayKey();
    const yesterdayKey = getYesterdayDayKey();
    el.lbYesterdayDate.textContent = formatDayKeyTurkish(yesterdayKey);

    if (el.qlogDate && !el.qlogDate.value) {
      el.qlogDate.value = todayKey;
    }
    if (el.qlogDate) {
      el.qlogDate.max = todayKey;
    }
    syncQlogQuickDateChips();

    if (!activeUser) {
      el.qlogUserPill.textContent = "Giriş Gerekli";
      el.qlogUserPill.className = "module-pill pill-sm";
      el.qlogGuestCta.hidden = false;
      el.qlogAdminNote.hidden = true;
      el.qlogStudentArea.hidden = true;
    } else if (activeUser.role === "admin") {
      el.qlogUserPill.textContent = `🛡️ @${activeUser.username}`;
      el.qlogUserPill.className = "module-pill pill-sm pill-amber";
      el.qlogGuestCta.hidden = true;
      el.qlogAdminNote.hidden = false;
      el.qlogStudentArea.hidden = true;
    } else {
      el.qlogUserPill.textContent = `@${activeUser.username} • ${activeUser.field || "SAY"}`;
      el.qlogUserPill.className = "module-pill pill-sm pill-amber";
      el.qlogGuestCta.hidden = true;
      el.qlogAdminNote.hidden = true;
      el.qlogStudentArea.hidden = false;

      if (el.qlogArea && !el.qlogArea.dataset.userTouched) {
        el.qlogArea.value = activeUser.field || "SAY";
      }

      const myLogs = Array.isArray(activeUser.questionLogs) ? activeUser.questionLogs : [];
      const myToday = myLogs
        .filter((q) => q && q.dateKey === todayKey)
        .reduce((s, q) => s + (Number(q.count) || 0), 0);
      const myYesterday = myLogs
        .filter((q) => q && q.dateKey === yesterdayKey)
        .reduce((s, q) => s + (Number(q.count) || 0), 0);
      const myAll = myLogs.reduce((s, q) => s + (Number(q.count) || 0), 0);

      el.qlogTodaySummary.textContent =
        `Bugün: ${myToday.toLocaleString("tr-TR")} • Dün: ${myYesterday.toLocaleString("tr-TR")} • Toplam: ${myAll.toLocaleString("tr-TR")} soru`;

      if (myLogs.length > 0) {
        el.qlogMyRecent.hidden = false;
        el.qlogMyRecent.innerHTML = `
          <span class="qlog-recent-title">Son Soru Kayıtlarım:</span>
          <div class="qlog-recent-list">
            ${myLogs
              .slice(0, 6)
              .map(
                (q) => `
                <span class="qlog-recent-item">
                  <span>${escapeHtml(q.dateKey === todayKey ? "Bugün" : q.dateKey === yesterdayKey ? "Dün" : formatDayKeyTurkish(q.dateKey))}</span>
                  <span>• ${escapeHtml(q.area)}${q.subject ? ` (${escapeHtml(q.subject)})` : ""}:</span>
                  <strong>${(Number(q.count) || 0).toLocaleString("tr-TR")}</strong>
                  <button type="button" class="qlog-del-btn" data-del-qlog="${escapeHtml(q.id)}" title="Kaydı sil">✕</button>
                </span>`
              )
              .join("")}
          </div>`;
      } else {
        el.qlogMyRecent.hidden = true;
        el.qlogMyRecent.innerHTML = "";
      }
    }

    const qArea = state.lbQuestionArea || "ALL";
    const yesterdayEntries = buildQuestionRankingRows(
      students,
      (q) => q.dateKey === yesterdayKey,
      qArea,
      activeUsername
    );
    const allTimeEntries = buildQuestionRankingRows(
      students,
      () => true,
      qArea,
      activeUsername
    );
    const todayEntries = buildQuestionRankingRows(
      students,
      (q) => q.dateKey === todayKey,
      qArea,
      activeUsername
    );
    const todayTotalAll = todayEntries.reduce((s, e) => s + e.totalQuestions, 0);

    const yesterdayEmptyMsg =
      todayTotalAll > 0
        ? `Dün (${escapeHtml(formatDayKeyTurkish(yesterdayKey))}) için soru kaydı girilmedi. Bugün çözülen <strong>${todayTotalAll.toLocaleString("tr-TR")} soru</strong> <em>Tüm Zamanlar</em> tablosuna eklendi; dünkü soru sayını girmek istersen yukarıdaki formdan <strong>Dün</strong> düğmesini seçip kaydedebilirsin.`
        : `Dün (${escapeHtml(formatDayKeyTurkish(yesterdayKey))}) için henüz soru çözüm kaydı bulunmuyor. Yukarıdan tarih olarak <strong>Dün</strong> seçip soru sayını kaydederek ilk sıraya yerleşebilirsin!`;

    const allTimeEmptyMsg =
      qArea !== "ALL"
        ? `<strong>${escapeHtml(qArea)}</strong> alanında henüz soru çözüm kaydı girilmedi.`
        : `Henüz soru çözüm kaydı girilmedi. Üye girişi yapıp çözdüğün soru sayısını alanıyla birlikte kaydettiğinde liderlik tablosu burada oluşur.`;

    el.lbYesterdayTable.innerHTML = renderQuestionTableHtml(yesterdayEntries, yesterdayEmptyMsg, "yesterday");
    el.lbAlltimeTable.innerHTML = renderQuestionTableHtml(allTimeEntries, allTimeEmptyMsg, "alltime");

    const grandSolved = allTimeEntries.reduce((s, e) => s + e.totalQuestions, 0);
    el.lbAlltimeBadge.textContent = allTimeEntries.length
      ? `${allTimeEntries.length} Öğrenci • ${grandSolved.toLocaleString("tr-TR")} Soru`
      : "Genel Klasman";

    el.lbTytNetTable.innerHTML = renderTytNetLeaderboard(students, activeUsername);
    el.lbAytNetTable.innerHTML = renderAytNetLeaderboard(students, state.lbAytField || "ALL", activeUsername);

    const previewParts = [];
    if (yesterdayEntries.length) {
      previewParts.push(`Dün #1: @${yesterdayEntries[0].username} (${yesterdayEntries[0].totalQuestions.toLocaleString("tr-TR")} soru)`);
    }
    if (allTimeEntries.length) {
      previewParts.push(`Tüm Zamanlar #1: @${allTimeEntries[0].username} (${allTimeEntries[0].totalQuestions.toLocaleString("tr-TR")} soru)`);
    }
    if (el.previewLiderlik) {
      el.previewLiderlik.textContent = previewParts.length
        ? `${previewParts.join(" • ")} • TYT & AYT Detaylı Netler`
        : "Dün & Tüm Zamanlar Soru Liderleri • TYT & AYT Detaylı Net Sıralaması";
    }
    if (el.pillLiderlik) {
      const activeCount = new Set([
        ...allTimeEntries.map((e) => e.username),
        ...students.filter((s) => Array.isArray(s.exams) && s.exams.length > 0).map((s) => s.username)
      ]).size;
      el.pillLiderlik.textContent = activeCount > 0 ? `${activeCount} Lider Adayı 🏆` : "Liderlik 🏆";
    }
  }

  /* 3. TYT & AYT & YDT Puan Hesaplama */
  let lastCalcSummaryText = "";
  let lastCalcSnapshot = null;

  function allCalcTests() {
    return [
      ...YKS_CALC_TESTS.tyt,
      ...YKS_CALC_TESTS.aytSay,
      ...YKS_CALC_TESTS.aytEa,
      ...YKS_CALC_TESTS.aytSoz,
      ...YKS_CALC_TESTS.ydt
    ];
  }

  function buildTestGroupRows(container, list) {
    if (!container) return;
    container.innerHTML = list
      .map(
        (t) => `
        <div class="test-row" data-test-row="${t.key}">
          <span class="test-name">${t.label}<small>En fazla ${t.max} soru</small></span>
          <input type="number" class="calc-num-input" id="d-${t.key}" min="0" max="${t.max}" step="0.25" placeholder="0" aria-label="${t.label} Doğru" />
          <input type="number" class="calc-num-input" id="y-${t.key}" min="0" max="${t.max}" step="1" placeholder="0" aria-label="${t.label} Yanlış" />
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
    const fieldsRaw = {};
    const warnings = [];

    allCalcTests().forEach((t) => {
      const dEl = document.getElementById(`d-${t.key}`);
      const yEl = document.getElementById(`y-${t.key}`);
      const rowEl = document.querySelector(`[data-test-row="${t.key}"]`);
      const netEl = document.getElementById(`net-${t.key}`);

      const dVal = dEl ? dEl.value : "";
      const yVal = yEl ? yEl.value : "";
      fieldsRaw[t.key] = [dVal, yVal];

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

    const savedScores = {};
    const summaryLines = [
      "CML YKS SAYACI — 2026 YKS Puan Hesaplama Sonuçları",
      `TYT Net: ${formatTrNumber(tytNetTotal, 2)} | AYT Net: ${formatTrNumber(aytNetTotal, 2)} | YDT Net: ${formatTrNumber(nets.ydt, 2)}`,
      obp !== null ? `OBP: ${formatTrNumber(obp, 2)} | AOBP: +${formatTrNumber(aobp, 2)}${broken ? " (Kırık OBP)" : ""}` : "OBP: Girilmedi"
    ];

    el.calcScoreCards.innerHTML = ["tyt", "say", "ea", "soz", "dil"]
      .map((typeKey) => {
        const cfg = YKS_CALC_2026[typeKey];
        if (!eligibility[typeKey]) {
          return `
          <div class="score-result-card">
            <div class="score-card-top">
              <span class="${pillClasses[typeKey]}">${cfg.label}</span>
              <span class="score-rank-badge">En az 0,5 net</span>
            </div>
            <div class="score-values-grid">
              <div class="score-val-cell"><span>Ham Puan</span><strong class="score-ham">—</strong></div>
              <div class="score-val-cell"><span>Yerleştirme (Y-${cfg.label})</span><strong class="score-yerl">—</strong></div>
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
        savedScores[typeKey] = rankBasis;

        summaryLines.push(
          `${cfg.label}: Ham ${formatTrNumber(rawScore, 3)}${placedScore !== null ? ` | Y-${cfg.label} ${formatTrNumber(placedScore, 3)}` : ""}${extraScore !== null ? ` | Ek ${formatTrNumber(extraScore, 3)}` : ""}${estRank ? ` (~${estRank.toLocaleString("tr-TR")}.)` : ""}`
        );

        return `
        <div class="score-result-card is-active">
          <div class="score-card-top">
            <span class="${pillClasses[typeKey]}">${cfg.label}</span>
            <span class="score-rank-badge">${estRank ? `~${estRank.toLocaleString("tr-TR")}.` : "Hesaplandı"}</span>
          </div>
          <div class="score-values-grid">
            <div class="score-val-cell"><span>Ham Puan</span><strong class="score-ham">${formatTrNumber(rawScore, 3)}</strong></div>
            <div class="score-val-cell"><span>Yerleştirme (Y-${cfg.label})</span><strong class="score-yerl">${placedScore !== null ? formatTrNumber(placedScore, 3) : "—"}</strong></div>
          </div>
          ${extraScore !== null ? `<div class="score-extra-row"><span>Ek Puanlı (Y-${cfg.label})</span><strong>${formatTrNumber(extraScore, 3)}</strong></div>` : ""}
        </div>`;
      })
      .join("");

    lastCalcSummaryText = summaryLines.join("\n");
    lastCalcSnapshot = {
      obpInput: obpRawStr,
      broken,
      extra,
      fields: fieldsRaw,
      tytNet: tytNetTotal,
      aytNet: aytNetTotal,
      ydtNet: nets.ydt,
      scores: savedScores
    };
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
    el.calcExamName.value = "";
    allCalcTests().forEach((t) => {
      const dEl = document.getElementById(`d-${t.key}`);
      const yEl = document.getElementById(`y-${t.key}`);
      if (dEl) dEl.value = "";
      if (yEl) yEl.value = "";
    });
    calculateYksScores();
  }

  function showSaveFeedback(msg) {
    el.calcSaveMsg.hidden = false;
    el.calcSaveMsg.textContent = msg;
    window.setTimeout(() => {
      el.calcSaveMsg.hidden = true;
    }, 3200);
  }

  function handleSaveCurrentExam() {
    const user = getActiveUser();
    if (!user) {
      showAuthNotice("Netlerini kaydetmek için önce hızlıca üye ol veya giriş yap.");
      setModuleOpen("uyelik-kart", true, true);
      return;
    }

    if (!lastCalcSnapshot || (lastCalcSnapshot.tytNet === 0 && lastCalcSnapshot.aytNet === 0 && lastCalcSnapshot.ydtNet === 0)) {
      showSaveFeedback("Önce en az bir testten doğru/yanlış sayısı girin.");
      return;
    }

    const users = loadUsers();
    const record = users[user.username];
    if (!record) return;
    if (!Array.isArray(record.exams)) record.exams = [];

    const customName = el.calcExamName.value.trim();
    const defaultName = `Deneme ${record.exams.length + 1}`;
    const entry = {
      id: `ex_${Date.now()}`,
      name: customName || defaultName,
      dateLabel: new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      ...lastCalcSnapshot
    };

    record.exams.unshift(entry);
    saveUsers(users);
    el.calcExamName.value = "";
    renderAuthUI();
    showSaveFeedback(`"${entry.name}" hesabına kaydedildi ✓`);
  }

  function loadExamIntoCalculator(examId) {
    const user = getActiveUser();
    if (!user || !Array.isArray(user.exams)) return;
    const exam = user.exams.find((e) => e.id === examId);
    if (!exam) return;

    el.calcObp.value = exam.obpInput || "";
    el.calcBrokenObp.checked = Boolean(exam.broken);
    el.calcExtraObp.checked = Boolean(exam.extra);
    el.calcExamName.value = exam.name || "";
    if (exam.fields) {
      Object.entries(exam.fields).forEach(([key, pair]) => {
        const dEl = document.getElementById(`d-${key}`);
        const yEl = document.getElementById(`y-${key}`);
        if (dEl) dEl.value = pair[0] === undefined ? "" : String(pair[0]);
        if (yEl) yEl.value = pair[1] === undefined ? "" : String(pair[1]);
      });
    }
    calculateYksScores();
    setModuleOpen("puan-hesaplama-kart", true, true);
    showSaveFeedback(`"${exam.name}" hesaplayıcıya yüklendi.`);
  }

  function deleteSavedExam(examId) {
    const user = getActiveUser();
    if (!user) return;
    const users = loadUsers();
    const record = users[user.username];
    if (!record || !Array.isArray(record.exams)) return;
    record.exams = record.exams.filter((e) => e.id !== examId);
    saveUsers(users);
    renderAuthUI();
  }

  function copyCalculatorResults() {
    if (!lastCalcSummaryText) return;
    const done = () => {
      const orig = el.calcCopyBtn.textContent;
      el.calcCopyBtn.textContent = "Kopyalandı ✓";
      window.setTimeout(() => { el.calcCopyBtn.textContent = orig; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastCalcSummaryText).then(done).catch(() => {});
    }
  }

  /* 4. Üniversite → Bölüm → 2026 ÖSYM / YÖK Atlas Taban Sıralaması Seçicisi */
  const UNI_TYPE_ORDER = ["Devlet", "Vakıf", "Vakıf MYO", "KKTC", "Yurt Dışı"];
  const UNI_ALIASES = {
    odtu: "orta dogu teknik",
    itu: "istanbul teknik",
    ytu: "yildiz teknik",
    ktu: "karadeniz teknik",
    deu: "dokuz eylul",
    gtu: "gebze teknik",
    iyte: "izmir yuksek teknoloji",
    msgsu: "mimar sinan",
    sbu: "saglik bilimleri",
    omu: "ondokuz mayis",
    sdu: "suleyman demirel",
    beu: "zonguldak bulent ecevit",
    zbeu: "zonguldak bulent ecevit",
    sau: "sakarya universitesi",
    subu: "sakarya uygulamali",
    pau: "pamukkale",
    eru: "erciyes",
    aibu: "bolu abant izzet baysal",
    baibu: "bolu abant izzet baysal",
    cbu: "manisa celal bayar",
    mcbu: "manisa celal bayar",
    kmu: "karamanoglu",
    ksu: "kahramanmaras sutcu imam",
    hacu: "hacettepe",
    hu: "hacettepe",
    bau: "bahcesehir",
    agu: "abdullah gul",
    asbu: "ankara sosyal bilimler",
    aybu: "ankara yildirim beyazit",
    ahbvu: "ankara haci bayram veli",
    iuc: "istanbul universitesi-cerrahpasa",
    boun: "bogazici"
  };

  let yokUniversities = [];
  let yokUniMap = new Map();
  let currentFilteredPrograms = [];
  let yokMeta = { year: 2026, totalUniversities: 0, totalPrograms: 0 };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeTrSearch(str) {
    if (!str) return "";
    return String(str)
      .replace(/İ/g, "i")
      .replace(/I/g, "ı")
      .toLowerCase()
      .replace(/ç/g, "c")
      .replace(/ğ/g, "g")
      .replace(/ı/g, "i")
      .replace(/ö/g, "o")
      .replace(/ş/g, "s")
      .replace(/ü/g, "u")
      .replace(/â/g, "a")
      .replace(/î/g, "i")
      .replace(/û/g, "u")
      .replace(/\s+/g, " ")
      .trim();
  }

  function loadYokAtlasData() {
    const raw = window.YOKATLAS_2026;
    if (!raw || !Array.isArray(raw.u)) {
      yokUniversities = [];
      yokUniMap = new Map();
      return;
    }
    yokMeta = raw.meta || { year: 2026, totalUniversities: raw.u.length, totalPrograms: 0 };
    yokUniversities = raw.u.map((u) => {
      const id = String(u[0]);
      const name = u[1];
      const city = raw.c[u[2]] || "Belirtilmemiş";
      const type = raw.t[u[3]] || "Diğer";
      const programs = u[4].map((p) => {
        const progName = raw.n[p[0]] || "";
        const faculty = raw.f[p[1]] || "";
        const scoreType = raw.s[p[2]] || "—";
        const level = raw.l[p[3]] || "Lisans";
        const burs = raw.b[p[4]] || "Ücretsiz";
        const lang = raw.d[p[5]] || "Türkçe";
        const ogretim = raw.o[p[6]] || "Örgün Öğretim";
        const rank = p[7];
        const minPuan = p[8];
        const kontenjan = p[9];
        const code = p[10] || "";
        return {
          name: progName,
          faculty,
          scoreType,
          level,
          burs,
          lang,
          ogretim,
          rank,
          minPuan,
          kontenjan,
          code,
          searchKey: normalizeTrSearch(`${progName} ${faculty} ${scoreType} ${burs} ${lang} ${ogretim} ${code}`)
        };
      });
      return {
        id,
        name,
        city,
        type,
        programs,
        searchKey: normalizeTrSearch(`${name} ${city} ${type}`)
      };
    });
    yokUniMap = new Map(yokUniversities.map((u) => [u.id, u]));
  }

  function getScoreTypeClass(scoreType) {
    if (scoreType === "SAY") return "score-type-pill score-say";
    if (scoreType === "EA") return "score-type-pill score-ea";
    if (scoreType === "SÖZ") return "score-type-pill score-soz";
    if (scoreType === "DİL") return "score-type-pill score-dil";
    if (scoreType === "TYT") return "score-type-pill score-tyt";
    return "score-type-pill score-none";
  }

  function renderEmptyRankingResult(uni, message) {
    el.resScoreType.textContent = "—";
    el.resScoreType.className = "score-type-pill score-none";
    el.resUniName.textContent = uni ? uni.name : "Üniversite seçilmedi";
    el.resFacultyName.textContent = "";
    el.resDeptName.textContent = message;
    el.resRankValue.textContent = "—";
    el.resRankValue.classList.add("is-unfilled");
    el.resRankSuffix.hidden = true;
    el.resCity.textContent = uni ? uni.city : "—";
    el.resUniType.textContent = uni ? uni.type : "—";
    el.resLevelType.textContent = "—";
    el.resBursPill.textContent = "—";
    el.resMinPuan.textContent = "Taban Puan: —";
    el.resKontenjan.textContent = "Kontenjan: —";
    el.resProgramCode.textContent = "Kod: —";
  }

  function renderRankingResult() {
    const uni = yokUniMap.get(el.uniSelect.value);
    const deptIdx = Number(el.deptSelect.value);
    const dept = Number.isFinite(deptIdx) ? currentFilteredPrograms[deptIdx] : null;

    if (!uni || !dept) {
      renderEmptyRankingResult(uni, uni ? "Bu filtrede bölüm bulunamadı" : "Eşleşen üniversite bulunamadı");
      return;
    }

    el.resScoreType.textContent = dept.scoreType;
    el.resScoreType.className = getScoreTypeClass(dept.scoreType);
    el.resUniName.textContent = uni.name;
    el.resFacultyName.textContent = dept.faculty || "";
    el.resDeptName.textContent = dept.name;

    if (dept.rank != null && dept.rank > 0) {
      el.resRankValue.textContent = dept.rank.toLocaleString("tr-TR");
      el.resRankValue.classList.remove("is-unfilled");
      el.resRankSuffix.hidden = false;
    } else {
      el.resRankValue.textContent = "Dolmadı / Yeni";
      el.resRankValue.classList.add("is-unfilled");
      el.resRankSuffix.hidden = true;
    }

    el.resCity.textContent = uni.city;
    el.resUniType.textContent = uni.type;
    el.resLevelType.textContent = `${dept.level} • ${dept.ogretim}`;
    el.resBursPill.textContent = dept.lang && dept.lang !== "Türkçe" ? `${dept.burs} • ${dept.lang}` : dept.burs;
    el.resMinPuan.textContent = `Taban Puan: ${dept.minPuan != null ? formatTrNumber(dept.minPuan, 2) : "—"}`;
    el.resKontenjan.textContent = `Kontenjan: ${dept.kontenjan != null ? dept.kontenjan.toLocaleString("tr-TR") : "—"}`;
    el.resProgramCode.textContent = `Kod: ${dept.code || "—"}`;
  }

  function populateDepartments(uniId) {
    const uni = yokUniMap.get(uniId);
    if (!uni) {
      currentFilteredPrograms = [];
      el.deptCountBadge.textContent = "0 Bölüm";
      el.deptSelect.innerHTML = `<option value="" disabled selected>Önce üniversite seçin</option>`;
      renderEmptyRankingResult(null, "Eşleşen üniversite bulunamadı");
      return;
    }

    const totalCount = uni.programs.length;
    const scoreFilter = state.deptScoreFilter || "ALL";
    const queryNorm = normalizeTrSearch(el.deptSearch ? el.deptSearch.value : "");
    const tokens = queryNorm ? queryNorm.split(" ").filter(Boolean) : [];

    const filtered = uni.programs.filter((prog) => {
      if (scoreFilter !== "ALL" && prog.scoreType !== scoreFilter) return false;
      if (tokens.length > 0 && !tokens.every((tok) => prog.searchKey.includes(tok))) return false;
      return true;
    });

    currentFilteredPrograms = filtered;
    const isFiltered = scoreFilter !== "ALL" || tokens.length > 0;
    el.deptCountBadge.textContent = isFiltered ? `${filtered.length} / ${totalCount} Bölüm` : `${totalCount} Bölüm`;

    if (filtered.length === 0) {
      el.deptSelect.innerHTML = `<option value="" disabled selected>Bu filtrede bölüm bulunamadı (Tümü'ne geçin)</option>`;
      renderEmptyRankingResult(uni, "Bu filtrede bölüm bulunamadı");
      return;
    }

    const nameCounts = new Map();
    filtered.forEach((p) => nameCounts.set(p.name, (nameCounts.get(p.name) || 0) + 1));

    el.deptSelect.innerHTML = filtered
      .map((dept, index) => {
        const dup = (nameCounts.get(dept.name) || 0) > 1;
        const suffix = dup
          ? ` — ${dept.faculty || dept.ogretim}${dept.ogretim !== "Örgün Öğretim" ? ` (${dept.ogretim})` : ""}`
          : "";
        return `<option value="${index}">${escapeHtml(dept.name + suffix)} [${escapeHtml(dept.scoreType)}]</option>`;
      })
      .join("");
    el.deptSelect.value = "0";
    renderRankingResult();
  }

  function populateUniversities(preserveId = "") {
    const queryNorm = normalizeTrSearch(el.uniSearch ? el.uniSearch.value : "");
    const expandedQuery = UNI_ALIASES[queryNorm] || queryNorm;
    const tokens = expandedQuery ? expandedQuery.split(" ").filter(Boolean) : [];

    const matched = tokens.length === 0
      ? yokUniversities
      : yokUniversities.filter((u) => {
          if (tokens.every((tok) => u.searchKey.includes(tok))) return true;
          if (queryNorm !== expandedQuery && u.searchKey.includes(queryNorm)) return true;
          return false;
        });

    el.uniCountBadge.textContent =
      tokens.length > 0
        ? `${matched.length} / ${yokUniversities.length} Üniversite`
        : `${yokUniversities.length} Üniversite`;

    if (matched.length === 0) {
      el.uniSelect.innerHTML = `<option value="" disabled selected>Eşleşen üniversite bulunamadı</option>`;
      populateDepartments("");
      return;
    }

    const groups = new Map();
    UNI_TYPE_ORDER.forEach((t) => groups.set(t, []));
    matched.forEach((u) => {
      if (!groups.has(u.type)) groups.set(u.type, []);
      groups.get(u.type).push(u);
    });

    const groupLabels = {
      "Devlet": "Devlet Üniversiteleri",
      "Vakıf": "Vakıf Üniversiteleri",
      "Vakıf MYO": "Vakıf Meslek Yüksekokulları",
      "KKTC": "KKTC Üniversiteleri",
      "Yurt Dışı": "Yurt Dışı Üniversiteler"
    };

    const optgroupsHtml = [];
    groups.forEach((items, typeKey) => {
      if (!items.length) return;
      const options = items
        .map((u) => `<option value="${escapeHtml(u.id)}">${escapeHtml(u.name)}</option>`)
        .join("");
      optgroupsHtml.push(`<optgroup label="${escapeHtml(groupLabels[typeKey] || typeKey)} (${items.length})">${options}</optgroup>`);
    });

    el.uniSelect.innerHTML = optgroupsHtml.join("");

    const canPreserve = preserveId && matched.some((u) => u.id === preserveId);
    const defaultUni = matched.find((u) => u.name.startsWith("BOĞAZİÇİ ÜNİVERSİTESİ")) || matched[0];
    const nextId = canPreserve ? preserveId : defaultUni.id;
    el.uniSelect.value = nextId;
    populateDepartments(nextId);
  }

  function initUniversitySelector() {
    loadYokAtlasData();
    if (el.previewUniversiteler && yokMeta.totalUniversities > 0) {
      el.previewUniversiteler.textContent =
        `${yokMeta.totalUniversities} Üniversite • ${yokMeta.totalPrograms.toLocaleString("tr-TR")} Program • ÖSYM / YÖK Atlas ${yokMeta.year}`;
    }
    populateUniversities("");
  }

  /* 5. Motivasyon & 6. Dua */
  function renderMotivation() {
    const idx = positiveMod(getLocalDayIndex(state.motivationOffset), MOTIVASYONLAR.length);
    const entry = MOTIVASYONLAR[idx];
    el.motDatePill.textContent = formatRelativeDateLabel(state.motivationOffset);
    el.motTitle.textContent = entry.title;
    el.motText.textContent = entry.text;
    el.motFocus.textContent = entry.focus;
    el.previewMotivasyon.textContent = entry.title;
  }

  function renderDua() {
    const idx = positiveMod(getLocalDayIndex(state.duaOffset), DUALAR.length);
    const entry = DUALAR[idx];
    el.duaDatePill.textContent = formatRelativeDateLabel(state.duaOffset);
    el.duaTitle.textContent = entry.title;
    el.duaText.textContent = entry.text;
    el.duaTheme.textContent = entry.theme;
    el.duaSource.textContent = entry.source;
    el.previewDua.textContent = entry.title;
  }

  /* 7. Avrupa'da Erasmus+ */
  function renderErasmus() {
    const dailyCity = EUROPEAN_CITIES[positiveMod(getLocalDayIndex(state.cityOffset), EUROPEAN_CITIES.length)];
    el.previewErasmus.textContent = `Günün Kenti: ${dailyCity.name} (${dailyCity.country}) • Şartlar & Hibeler`;

    if (state.erasmusTab === "kentler") {
      const highlightTags = dailyCity.highlights.map((tag) => `<span class="city-highlight-tag">${tag}</span>`).join("");
      el.erasmusContent.innerHTML = `
        <div class="city-feature-card">
          <div class="city-top-row">
            <div>
              <span class="city-rank-pill">Avrupa #${dailyCity.rank} / ${EUROPEAN_CITIES.length}</span>
              <h3 class="city-name">${dailyCity.name}</h3>
              <span class="city-country">${dailyCity.country}</span>
            </div>
            <div class="day-controls" role="group" aria-label="Avrupa kenti değiştir">
              <button type="button" class="day-btn" id="city-prev" aria-label="Önceki kent">‹</button>
              <button type="button" class="day-btn day-btn-today" id="city-today">Bugün</button>
              <button type="button" class="day-btn" id="city-next" aria-label="Sonraki kent">›</button>
            </div>
          </div>
          <div class="city-meta-pills">
            <span class="city-meta-badge">Nüfus: ${dailyCity.population}</span>
            <span class="city-meta-badge city-meta-badge-amber">Erasmus: ${dailyCity.grant}</span>
          </div>
          <p class="city-description">${dailyCity.description}</p>
          <div class="city-highlights">${highlightTags}</div>
        </div>`;

      document.getElementById("city-prev")?.addEventListener("click", () => { state.cityOffset -= 1; renderErasmus(); });
      document.getElementById("city-today")?.addEventListener("click", () => { state.cityOffset = 0; renderErasmus(); });
      document.getElementById("city-next")?.addEventListener("click", () => { state.cityOffset += 1; renderErasmus(); });
      return;
    }

    const tabData = ERASMUS_TABS[state.erasmusTab];
    const badgeClass = tabData.amberBadge ? "erasmus-badge erasmus-badge-amber" : "erasmus-badge";
    el.erasmusContent.innerHTML = `
      <p class="erasmus-intro">${tabData.intro}</p>
      <ul class="erasmus-list">
        ${tabData.items.map((item) => `<li class="erasmus-item"><span class="${badgeClass}">${item.badge}</span><span>${item.text}</span></li>`).join("")}
      </ul>`;
  }

  /* 8. Sürekli Çalan Yerel MP3 Arka Plan Müziği */
  let audioUserPaused = false;
  let audioInteractionBound = false;

  function formatAudioTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${pad(secs)}`;
  }

  function updateAudioUI() {
    const audio = el.bgAudio;
    if (!audio) return;
    const isPlaying = !audio.paused && !audio.ended;
    const isMuted = audio.muted || audio.volume === 0;
    const volPct = Math.round((audio.muted ? 0 : audio.volume) * 100);

    el.musicStatusBadge.classList.toggle("is-playing", isPlaying);
    el.floatingMusicBtn.classList.toggle("is-playing", isPlaying);
    el.musicStatusText.textContent = isPlaying ? "Çalıyor • Sürekli Döngü" : "Başlatmaya Hazır";
    el.musicPlayBtn.textContent = isPlaying ? "⏸ Durdur" : "▶ Müziği Başlat";
    el.floatingMusicLabel.textContent = isPlaying ? "⏸ Durdur" : "▶ Müzik";
    el.musicMuteBtn.textContent = isMuted ? "🔇 Sessiz" : "🔊 Ses Açık";
    el.pillMuzik.textContent = isPlaying ? "Çalıyor" : "Hazır";
    el.pillMuzik.className = isPlaying ? "module-pill pill-amber" : "module-pill";
    el.musicVolumePct.textContent = `%${volPct}`;
    if (el.musicVolume && !audio.muted) {
      el.musicVolume.value = String(audio.volume);
    }
  }

  function tryStartAudio() {
    const audio = el.bgAudio;
    if (!audio || audioUserPaused) return;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(updateAudioUI).catch(() => {
        // Tarayıcı otomatik oynatmayı engellerse ilk tıklamayla başlar
        updateAudioUI();
      });
    }
  }

  function bindFirstInteractionAudio() {
    if (audioInteractionBound) return;
    audioInteractionBound = true;
    const onFirstInteract = (event) => {
      if (event.target.closest("#music-play-btn, #floating-music-btn, #music-mute-btn, #music-volume, #music-seek")) {
        return;
      }
      if (!audioUserPaused && el.bgAudio && el.bgAudio.paused) {
        tryStartAudio();
      }
    };
    document.addEventListener("pointerdown", onFirstInteract, { once: true });
    document.addEventListener("keydown", onFirstInteract, { once: true });
  }

  function toggleBackgroundAudio() {
    const audio = el.bgAudio;
    if (!audio) return;
    if (audio.paused) {
      audioUserPaused = false;
      if (audio.muted) audio.muted = false;
      tryStartAudio();
    } else {
      audioUserPaused = true;
      audio.pause();
    }
    updateAudioUI();
  }

  function toggleAudioMute() {
    const audio = el.bgAudio;
    if (!audio) return;
    audio.muted = !audio.muted;
    updateAudioUI();
  }

  function initBackgroundAudio() {
    const audio = el.bgAudio;
    if (!audio) return;
    audio.src = BG_AUDIO_CONFIG.src;
    audio.loop = true;
    audio.volume = BG_AUDIO_CONFIG.defaultVolume;
    el.musicVolume.value = String(BG_AUDIO_CONFIG.defaultVolume);

    audio.addEventListener("loadedmetadata", () => {
      el.musicDuration.textContent = formatAudioTime(audio.duration);
      el.musicSeek.max = String(Math.floor(audio.duration) || 100);
    });
    audio.addEventListener("timeupdate", () => {
      el.musicCurrentTime.textContent = formatAudioTime(audio.currentTime);
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        el.musicSeek.value = String(audio.currentTime);
      }
    });
    audio.addEventListener("play", updateAudioUI);
    audio.addEventListener("pause", updateAudioUI);
    audio.addEventListener("volumechange", updateAudioUI);

    updateAudioUI();
    tryStartAudio();
    bindFirstInteractionAudio();
  }

  /* Olay Bağlantıları */
  function bindEvents() {
    el.sessionButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.session;
        if (!YKS_SESSIONS[key]) return;
        state.sessionKey = key;
        el.sessionButtons.forEach((t) => {
          const active = t.dataset.session === key;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        updateCountdown();
      });
    });

    el.heroAuthBtn.addEventListener("click", () => {
      setModuleOpen("uyelik-kart", true, true);
    });

    el.authTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        showAuthNotice("");
        setAuthTab(btn.dataset.authTab);
      });
    });
    el.registerForm.addEventListener("submit", handleRegister);
    el.loginForm.addEventListener("submit", handleLogin);
    el.logoutBtn.addEventListener("click", handleLogout);
    el.jumpToQlogBtn?.addEventListener("click", () => setModuleOpen("liderlik-kart", true, true));
    el.jumpToCalcBtn.addEventListener("click", () => setModuleOpen("puan-hesaplama-kart", true, true));
    el.exportBackupBtn.addEventListener("click", exportUserBackup);
    el.importBackupInput.addEventListener("change", importUserBackup);
    el.adminExportAllBtn.addEventListener("click", exportAllStudentsBackup);
    el.adminImportInput?.addEventListener("change", importAdminStudentsBackup);

    // Liderlik Tablosu & Soru Çözümü Kayıt Olayları
    el.qlogLoginJumpBtn?.addEventListener("click", () => setModuleOpen("uyelik-kart", true, true));
    el.lbJumpCalcBtn?.addEventListener("click", () => setModuleOpen("puan-hesaplama-kart", true, true));
    el.qlogForm?.addEventListener("submit", handleAddQuestionLog);
    el.qlogDate?.addEventListener("change", syncQlogQuickDateChips);
    el.qlogArea?.addEventListener("change", () => {
      el.qlogArea.dataset.userTouched = "1";
    });
    document.querySelectorAll("[data-qlog-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!el.qlogDate) return;
        el.qlogDate.value = btn.dataset.qlogDay === "yesterday" ? getYesterdayDayKey() : getLocalDayKey();
        syncQlogQuickDateChips();
      });
    });
    el.qlogMyRecent?.addEventListener("click", (event) => {
      const delBtn = event.target.closest("[data-del-qlog]");
      if (delBtn) deleteQuestionLog(delBtn.dataset.delQlog);
    });
    el.lbQAreaFilter?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-lb-q-area]");
      if (!btn) return;
      state.lbQuestionArea = btn.dataset.lbQArea;
      el.lbQAreaFilter.querySelectorAll(".score-filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderLeaderboards();
    });
    el.lbAytFieldFilter?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-lb-ayt-field]");
      if (!btn) return;
      state.lbAytField = btn.dataset.lbAytField;
      el.lbAytFieldFilter.querySelectorAll(".score-filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderLeaderboards();
    });

    el.openAdminModuleBtn?.addEventListener("click", () => {
      const active = getActiveUser();
      if (active && active.role === "admin") {
        setModuleOpen("admin-uyeler-kart", true, true);
      }
    });
    el.adminMemberSearch?.addEventListener("input", renderAdminDashboard);
    el.adminMemberSort?.addEventListener("change", renderAdminDashboard);
    el.adminFieldFilter?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-admin-field]");
      if (!btn) return;
      state.adminFieldFilter = btn.dataset.adminField;
      el.adminFieldFilter.querySelectorAll(".score-filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderAdminDashboard();
    });

    el.adminStudentsList.addEventListener("click", (event) => {
      const active = getActiveUser();
      if (!active || active.role !== "admin") return;

      const toggleBtn = event.target.closest("[data-admin-toggle]");
      if (toggleBtn) {
        const uname = toggleBtn.dataset.adminToggle;
        adminOpenStudent = adminOpenStudent === uname ? null : uname;
        renderAdminDashboard();
        return;
      }

      const askDelBtn = event.target.closest("[data-admin-ask-delete]");
      if (askDelBtn) {
        const uname = askDelBtn.dataset.adminAskDelete;
        adminConfirmDeleteUser = adminConfirmDeleteUser === uname ? null : uname;
        renderAdminDashboard();
        return;
      }

      const cancelDelBtn = event.target.closest("[data-admin-cancel-delete]");
      if (cancelDelBtn) {
        adminConfirmDeleteUser = null;
        renderAdminDashboard();
        return;
      }

      const confirmDelBtn = event.target.closest("[data-admin-confirm-delete]");
      if (confirmDelBtn) {
        const uname = confirmDelBtn.dataset.adminConfirmDelete;
        const users = loadUsers();
        if (users[uname] && users[uname].role !== "admin") {
          delete users[uname];
          saveUsers(users);
          if (adminOpenStudent === uname) adminOpenStudent = null;
          if (adminConfirmDeleteUser === uname) adminConfirmDeleteUser = null;
          showAdminModNotice(`@${uname} üyesi, deneme netleri ve soru kayıtları silindi.`);
          renderAdminDashboard();
          renderLeaderboards();
        }
        return;
      }

      const delExamBtn = event.target.closest("[data-admin-del-exam]");
      if (delExamBtn) {
        const [uname, examId] = delExamBtn.dataset.adminDelExam.split("::");
        const users = loadUsers();
        if (users[uname] && users[uname].role !== "admin" && Array.isArray(users[uname].exams)) {
          users[uname].exams = users[uname].exams.filter((e) => e.id !== examId);
          saveUsers(users);
          showAdminModNotice(`@${uname} üyesinin seçilen deneme kaydı silindi.`);
          renderAdminDashboard();
          renderLeaderboards();
        }
        return;
      }

      const delQlogBtn = event.target.closest("[data-admin-del-qlog]");
      if (delQlogBtn) {
        const [uname, qlogId] = delQlogBtn.dataset.adminDelQlog.split("::");
        const users = loadUsers();
        if (users[uname] && users[uname].role !== "admin" && Array.isArray(users[uname].questionLogs)) {
          users[uname].questionLogs = users[uname].questionLogs.filter((q) => q.id !== qlogId);
          saveUsers(users);
          showAdminModNotice(`@${uname} üyesinin seçilen soru çözüm kaydı silindi.`);
          renderAdminDashboard();
          renderLeaderboards();
        }
      }
    });

    el.savedExamsList.addEventListener("click", (event) => {
      const loadBtn = event.target.closest("[data-load-exam]");
      if (loadBtn) {
        loadExamIntoCalculator(loadBtn.dataset.loadExam);
        return;
      }
      const delBtn = event.target.closest("[data-delete-exam]");
      if (delBtn) deleteSavedExam(delBtn.dataset.deleteExam);
    });

    el.calcForm.addEventListener("input", calculateYksScores);
    el.calcForm.addEventListener("change", calculateYksScores);
    el.calcForm.addEventListener("submit", (event) => {
      event.preventDefault();
      calculateYksScores();
      el.calcScoreCards.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    el.calcSampleBtn.addEventListener("click", fillCalculatorSample);
    el.calcResetBtn.addEventListener("click", resetCalculator);
    el.calcSaveBtn.addEventListener("click", handleSaveCurrentExam);
    el.calcCopyBtn.addEventListener("click", copyCalculatorResults);

    el.uniSearch?.addEventListener("input", () => populateUniversities(el.uniSelect.value));
    el.uniSelect.addEventListener("change", () => {
      if (el.deptSearch) el.deptSearch.value = "";
      populateDepartments(el.uniSelect.value);
    });
    el.deptScoreFilter?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-score-filter]");
      if (!btn) return;
      state.deptScoreFilter = btn.dataset.scoreFilter;
      el.deptScoreFilter.querySelectorAll(".score-filter-btn").forEach((item) => {
        item.classList.toggle("active", item === btn);
      });
      populateDepartments(el.uniSelect.value);
    });
    el.deptSearch?.addEventListener("input", () => populateDepartments(el.uniSelect.value));
    el.deptSelect.addEventListener("change", renderRankingResult);

    el.motPrev.addEventListener("click", () => { state.motivationOffset -= 1; renderMotivation(); });
    el.motToday.addEventListener("click", () => { state.motivationOffset = 0; renderMotivation(); });
    el.motNext.addEventListener("click", () => { state.motivationOffset += 1; renderMotivation(); });

    el.duaPrev.addEventListener("click", () => { state.duaOffset -= 1; renderDua(); });
    el.duaToday.addEventListener("click", () => { state.duaOffset = 0; renderDua(); });
    el.duaNext.addEventListener("click", () => { state.duaOffset += 1; renderDua(); });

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

    el.musicPlayBtn.addEventListener("click", toggleBackgroundAudio);
    el.floatingMusicBtn.addEventListener("click", toggleBackgroundAudio);
    el.musicMuteBtn.addEventListener("click", toggleAudioMute);
    el.musicSeek.addEventListener("input", () => {
      if (el.bgAudio && Number.isFinite(el.bgAudio.duration)) {
        el.bgAudio.currentTime = Number(el.musicSeek.value);
      }
    });
    el.musicVolume.addEventListener("input", () => {
      if (el.bgAudio) {
        const val = Number(el.musicVolume.value);
        el.bgAudio.volume = val;
        el.bgAudio.muted = val === 0;
        updateAudioUI();
      }
    });
  }

  function init() {
    state.lastRenderedDayKey = getLocalDayKey();
    ensureAdminAccounts();
    initModuleAccordions();
    renderAuthUI();
    renderMotivation();
    renderDua();
    renderErasmus();
    initUniversitySelector();
    initCalculator();
    initBackgroundAudio();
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
