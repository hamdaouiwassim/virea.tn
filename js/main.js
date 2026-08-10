/* ==========================================================================
   VIREA — Interactive Features & LocalStorage Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initLanguageSwitcher();
  initNavbarEnhancements();
  initThemeToggle();
  initProgressTracker();
  init20MinTimer();
  initWaterTracker();
  initTimelineFilters();
  initMealTabs();
  initWorkoutSelector();
  initFaqAccordion();
  initSmoothScroll();
});

/* --------------------------------------------------------------------------
   -1. Multilingual i18n Engine (AR, FR, EN)
   -------------------------------------------------------------------------- */
function initLanguageSwitcher() {
  const langSelect = document.getElementById('langSelectBtn');
  if (!langSelect) return;

  const currentLang = localStorage.getItem('virea_lang') || 'fr';
  langSelect.value = currentLang;
  setLanguage(currentLang);

  langSelect.addEventListener('change', (e) => {
    const selectedLang = e.target.value;
    setLanguage(selectedLang);
  });
}

function setLanguage(lang) {
  if (typeof translations === 'undefined' || !translations[lang]) return;

  localStorage.setItem('virea_lang', lang);
  document.documentElement.lang = lang;

  // Toggle Direction (RTL for Arabic, LTR for French & English)
  if (lang === 'ar') {
    document.documentElement.setAttribute('dir', 'rtl');
    document.body.style.textAlign = 'right';
  } else {
    document.documentElement.setAttribute('dir', 'ltr');
    document.body.style.textAlign = 'left';
  }

  // Translate all data-i18n elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang][key]) {
      el.innerHTML = translations[lang][key];
    }
  });

  // Re-render Progress Tracker table rows for active language
  const tableBody = document.getElementById('trackerTableBody');
  if (tableBody) {
    let storedData = localStorage.getItem('virea_progress_tracker_v1');
    let trackerData = storedData ? JSON.parse(storedData) : defaultTrackerData;
    renderTrackerRows(tableBody, trackerData);
  }
}

/* --------------------------------------------------------------------------
   0. Enhanced Navbar Logic (Scroll Progress, Shrink, Active Spy, Mobile Menu)
   -------------------------------------------------------------------------- */
function initNavbarEnhancements() {
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('scrollProgressBar');
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  const navLinkItems = document.querySelectorAll('.nav-link');

  // Scroll Progress Bar & Navbar Elevation
  window.addEventListener('scroll', () => {
    const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;

    if (progressBar) {
      progressBar.style.width = scrolled + '%';
    }

    if (navbar) {
      if (winScroll > 30) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }
  });

  // Mobile Menu Toggle
  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      mobileBtn.classList.toggle('active');
      navLinks.classList.toggle('open');
    });

    // Close menu when clicking a link
    navLinkItems.forEach(item => {
      item.addEventListener('click', () => {
        mobileBtn.classList.remove('active');
        navLinks.classList.remove('open');
      });
    });
  }

  // Active Section Scroll Spy
  const sections = document.querySelectorAll('section[id], header[id]');
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinkItems.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));
}

/* --------------------------------------------------------------------------
   1. Theme Switcher (Dark / Light Mode)
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const themeBtn = document.getElementById('themeToggleBtn');
  if (!themeBtn) return;

  const savedTheme = localStorage.getItem('virea_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(themeBtn, savedTheme);

  themeBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('virea_theme', newTheme);
    updateThemeIcon(themeBtn, newTheme);
  });
}

function updateThemeIcon(btn, theme) {
  btn.innerHTML = theme === 'dark' 
    ? '<span title="Changer en mode clair">☀️</span>' 
    : '<span title="Changer en mode sombre">🌙</span>';
}

/* --------------------------------------------------------------------------
   2. Interactive Weight & Waist Progress Tracker (LocalStorage Persisted)
   -------------------------------------------------------------------------- */
const STORAGE_KEY_TRACKER = 'virea_progress_tracker_v1';

const defaultTrackerData = [
  { id: 'jour1', label: 'Jour 1 (بداية البرنامج)', weight: '', waist: '', energy: '8', notes: 'بداية البرنامج' },
  { id: 'semaine1', label: 'Semaine 1', weight: '', waist: '', energy: '8', notes: '' },
  { id: 'semaine2', label: 'Semaine 2 (نهاية القارورة الأولى)', weight: '', waist: '', energy: '9', notes: 'نهاية القارورة الأولى' },
  { id: 'semaine3', label: 'Semaine 3', weight: '', waist: '', energy: '9', notes: '' },
  { id: 'semaine4', label: 'Semaine 4 (النتيجة النهائية 🎯)', weight: '', waist: '', energy: '10', notes: 'النتيجة النهائية 🎯' }
];

function initProgressTracker() {
  const tableBody = document.getElementById('trackerTableBody');
  if (!tableBody) return;

  let storedData = localStorage.getItem(STORAGE_KEY_TRACKER);
  let trackerData = storedData ? JSON.parse(storedData) : defaultTrackerData;

  renderTrackerRows(tableBody, trackerData);
  calculateStats(trackerData);

  // Clear / Reset Button
  const resetBtn = document.getElementById('resetTrackerBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('هل أنت متاكد من إعادة ضبط جدول المتابعة؟')) {
        trackerData = JSON.parse(JSON.stringify(defaultTrackerData));
        localStorage.setItem(STORAGE_KEY_TRACKER, JSON.stringify(trackerData));
        renderTrackerRows(tableBody, trackerData);
        calculateStats(trackerData);
      }
    });
  }
}

function renderTrackerRows(container, data) {
  container.innerHTML = '';

  const currentLang = localStorage.getItem('virea_lang') || 'fr';
  const rowKeys = ['row_j1_label', 'row_s1_label', 'row_s2_label', 'row_s3_label', 'row_s4_label'];
  const noteKeys = ['row_j1_note', null, 'row_s2_note', null, 'row_s4_note'];
  const defaultNoteValues = [
    ['بداية البرنامج', 'Début du programme', 'Program Start'],
    [],
    ['نهاية القارورة الأولى', 'Fin du 1er flacon', 'End of Bottle 1'],
    [],
    ['النتيجة النهائية 🎯', 'Résultat Final 🎯', 'Final Result 🎯']
  ];

  const weightPh = (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang].weight_placeholder)
    ? translations[currentLang].weight_placeholder : '0.0';
  const waistPh = (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang].waist_placeholder)
    ? translations[currentLang].waist_placeholder : '0';
  const notesPh = (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang].notes_placeholder)
    ? translations[currentLang].notes_placeholder : 'أكتب ملاحظاتك...';

  data.forEach((row, index) => {
    const tr = document.createElement('tr');
    const labelKey = rowKeys[index];
    const displayLabel = (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang][labelKey])
      ? translations[currentLang][labelKey]
      : row.label;

    // Check if current row note is one of default initial notes
    let displayNote = row.notes;
    if (noteKeys[index] && defaultNoteValues[index].includes(row.notes.trim())) {
      const noteKey = noteKeys[index];
      if (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang][noteKey]) {
        displayNote = translations[currentLang][noteKey];
      }
    }

    tr.innerHTML = `
      <td>${displayLabel}</td>
      <td>
        <input type="number" step="0.1" class="tracker-input" placeholder="${weightPh}" value="${row.weight}" data-index="${index}" data-field="weight">
      </td>
      <td>
        <input type="number" step="0.5" class="tracker-input" placeholder="${waistPh}" value="${row.waist}" data-index="${index}" data-field="waist">
      </td>
      <td>
        <select class="energy-rating-select" data-index="${index}" data-field="energy">
          ${[...Array(10)].map((_, i) => `<option value="${i+1}" ${row.energy == (i+1) ? 'selected' : ''}>${i+1}/10 ⭐</option>`).join('')}
        </select>
      </td>
      <td>
        <input type="text" class="tracker-input" placeholder="${notesPh}" value="${displayNote}" data-index="${index}" data-field="notes">
      </td>
    `;

    container.appendChild(tr);
  });

  // Attach Input Listeners
  container.querySelectorAll('input, select').forEach(element => {
    element.addEventListener('change', (e) => {
      const idx = e.target.getAttribute('data-index');
      const field = e.target.getAttribute('data-field');
      data[idx][field] = e.target.value;

      localStorage.setItem(STORAGE_KEY_TRACKER, JSON.stringify(data));
      calculateStats(data);
    });
  });
}

function calculateStats(data) {
  const startWeight = parseFloat(data[0].weight);
  const latestWeightRow = [...data].reverse().find(r => r.weight !== '');
  const latestWeight = latestWeightRow ? parseFloat(latestWeightRow.weight) : null;

  const startWaist = parseFloat(data[0].waist);
  const latestWaistRow = [...data].reverse().find(r => r.waist !== '');
  const latestWaist = latestWaistRow ? parseFloat(latestWaistRow.waist) : null;

  const weightDiffEl = document.getElementById('statWeightDiff');
  const waistDiffEl = document.getElementById('statWaistDiff');

  if (weightDiffEl) {
    if (startWeight && latestWeight && latestWeightRow !== data[0]) {
      const diff = (latestWeight - startWeight).toFixed(1);
      weightDiffEl.textContent = diff < 0 ? `${diff} kg 📉` : `+${diff} kg`;
      weightDiffEl.style.color = diff <= 0 ? 'var(--emerald-400)' : 'var(--gold-400)';
    } else {
      weightDiffEl.textContent = '-- kg';
    }
  }

  if (waistDiffEl) {
    if (startWaist && latestWaist && latestWaistRow !== data[0]) {
      const diff = (latestWaist - startWaist).toFixed(1);
      waistDiffEl.textContent = diff < 0 ? `${diff} cm 🎯` : `+${diff} cm`;
      waistDiffEl.style.color = diff <= 0 ? 'var(--emerald-400)' : 'var(--gold-400)';
    } else {
      waistDiffEl.textContent = '-- cm';
    }
  }
}

/* --------------------------------------------------------------------------
   3. 20-Minute Countdown Timer Widget
   -------------------------------------------------------------------------- */
let timerInterval = null;
let totalSeconds = 20 * 60; // 20 minutes

function init20MinTimer() {
  const startBtn = document.getElementById('startTimerBtn');
  const resetBtn = document.getElementById('resetTimerBtn');
  const display = document.getElementById('timerDisplay');

  if (!startBtn || !display) return;

  startBtn.addEventListener('click', () => {
    if (timerInterval) {
      // Pause
      clearInterval(timerInterval);
      timerInterval = null;
      startBtn.textContent = 'مواصلة الموقّت ⏱️';
      startBtn.classList.remove('btn-gold');
      startBtn.classList.add('btn-primary');
    } else {
      // Start
      startBtn.textContent = 'إيقاف مؤقت ⏸️';
      startBtn.classList.remove('btn-primary');
      startBtn.classList.add('btn-gold');

      timerInterval = setInterval(() => {
        if (totalSeconds <= 0) {
          clearInterval(timerInterval);
          timerInterval = null;
          display.textContent = '00:00';
          startBtn.textContent = 'حان وقت الفطور! 🥣';
          alert('🎉 انتهت 20 دقيقة! يمكنك الآن تناول وجبة الفطور المتوازنة.');
        } else {
          totalSeconds--;
          updateTimerDisplay(display, totalSeconds);
        }
      }, 1000);
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      clearInterval(timerInterval);
      timerInterval = null;
      totalSeconds = 20 * 60;
      updateTimerDisplay(display, totalSeconds);
      startBtn.textContent = 'بدء الموقّت (20 دقيقة) ⏱️';
      startBtn.classList.remove('btn-gold');
      startBtn.classList.add('btn-primary');
    });
  }
}

function updateTimerDisplay(displayEl, seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  displayEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/* --------------------------------------------------------------------------
   4. Water Intake Counter (2 Liters = 8 Glasses)
   -------------------------------------------------------------------------- */
const STORAGE_KEY_WATER = 'virea_water_count_v1';

function initWaterTracker() {
  const glassesContainer = document.getElementById('waterGlassesContainer');
  const countText = document.getElementById('waterCountText');
  const resetBtn = document.getElementById('resetWaterBtn');

  if (!glassesContainer) return;

  let count = parseInt(localStorage.getItem(STORAGE_KEY_WATER) || '0', 10);
  renderGlasses(glassesContainer, count, countText);

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      count = 0;
      localStorage.setItem(STORAGE_KEY_WATER, count);
      renderGlasses(glassesContainer, count, countText);
    });
  }
}

function renderGlasses(container, currentCount, textEl) {
  container.innerHTML = '';
  const totalGlasses = 8;

  for (let i = 1; i <= totalGlasses; i++) {
    const span = document.createElement('span');
    span.className = `glass-icon ${i <= currentCount ? 'filled' : ''}`;
    span.innerHTML = '🥛';
    span.title = `كوب ${i} (250 مل)`;

    span.addEventListener('click', () => {
      const newCount = i === currentCount ? i - 1 : i;
      localStorage.setItem(STORAGE_KEY_WATER, newCount);
      renderGlasses(container, newCount, textEl);
    });

    container.appendChild(span);
  }

  if (textEl) {
    const liters = (currentCount * 0.25).toFixed(2);
    textEl.textContent = `${currentCount}/8 أكواب (${liters} ليتر) 💧`;
  }
}

/* --------------------------------------------------------------------------
   5. Daily Routine Timeline Filters
   -------------------------------------------------------------------------- */
function initTimelineFilters() {
  const filterBtns = document.querySelectorAll('.timeline-filter-btn');
  const timelineItems = document.querySelectorAll('.timeline-item');

  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      timelineItems.forEach(item => {
        if (filter === 'all' || item.getAttribute('data-period') === filter) {
          item.style.display = 'flex';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   6. Tunisian Meal Tabs Navigation
   -------------------------------------------------------------------------- */
function initMealTabs() {
  const mealTabBtns = document.querySelectorAll('.meal-tab-btn');
  const mealPanes = document.querySelectorAll('.meal-pane');

  if (!mealTabBtns.length) return;

  mealTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');

      mealTabBtns.forEach(b => b.classList.remove('active'));
      mealPanes.forEach(p => p.style.display = 'none');

      btn.classList.add('active');
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.style.display = 'grid';
    });
  });
}

/* --------------------------------------------------------------------------
   7. Workout Level Selector
   -------------------------------------------------------------------------- */
function initWorkoutSelector() {
  const levelCards = document.querySelectorAll('.workout-level-card');
  if (!levelCards.length) return;

  levelCards.forEach(card => {
    card.addEventListener('click', () => {
      levelCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
    });
  });
}

/* --------------------------------------------------------------------------
   8. FAQ Accordion Logic
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    questionBtn.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');

      // Close all other items
      faqItems.forEach(i => i.classList.remove('active'));

      if (!isOpen) {
        item.classList.add('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   9. Smooth Scrolling
   -------------------------------------------------------------------------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}
