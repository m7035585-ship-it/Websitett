document.addEventListener('DOMContentLoaded', function () {
  const THEME_STORAGE_KEY = 'lovinghomes_theme';
  const A11Y_STORAGE_KEY = 'lovinghomes_a11y_prefs';
  const a11yPrefs = {
    largeText: false,
    highContrast: false,
    reduceMotion: false
  };
  const themeState = {
    mode: 'dark'
  };

  function readTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      themeState.mode = saved;
    }
  }

  function saveTheme() {
    localStorage.setItem(THEME_STORAGE_KEY, themeState.mode);
  }

  function applyTheme() {
    document.body.classList.toggle('light-mode', themeState.mode === 'light');
  }

  function readA11yPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(A11Y_STORAGE_KEY));
      if (saved && typeof saved === 'object') {
        a11yPrefs.largeText = Boolean(saved.largeText);
        a11yPrefs.highContrast = Boolean(saved.highContrast);
        a11yPrefs.reduceMotion = Boolean(saved.reduceMotion);
      }
    } catch (error) {
      localStorage.removeItem(A11Y_STORAGE_KEY);
    }
  }

  function saveA11yPrefs() {
    localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(a11yPrefs));
  }

  function applyA11yPrefs() {
    document.documentElement.classList.toggle('a11y-large-text', a11yPrefs.largeText);
    document.documentElement.classList.toggle('a11y-reduce-motion', a11yPrefs.reduceMotion);
    document.body.classList.toggle('a11y-high-contrast', a11yPrefs.highContrast);
    document.body.classList.toggle('a11y-reduce-motion', a11yPrefs.reduceMotion);
  }

  function createA11yControls() {
    const container = document.createElement('div');
    container.className = 'a11y-toolbar';

    const themeToggle = document.createElement('button');
    themeToggle.type = 'button';
    themeToggle.className = 'theme-toggle';
    themeToggle.setAttribute('aria-pressed', themeState.mode === 'light' ? 'true' : 'false');
    themeToggle.setAttribute('aria-label', themeState.mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    themeToggle.innerHTML = '<span class="sr-only">Toggle theme</span>';
    themeToggle.addEventListener('click', () => {
      themeState.mode = themeState.mode === 'light' ? 'dark' : 'light';
      themeToggle.setAttribute('aria-pressed', themeState.mode === 'light' ? 'true' : 'false');
      themeToggle.setAttribute('aria-label', themeState.mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
      applyTheme();
      saveTheme();
    });

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'a11y-trigger';
    trigger.setAttribute('aria-label', 'Open accessibility options');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'a11y-panel');
    trigger.textContent = 'Accessibility';

    const panel = document.createElement('div');
    panel.className = 'a11y-panel';
    panel.id = 'a11y-panel';
    panel.hidden = true;

    const panelTitle = document.createElement('p');
    panelTitle.className = 'a11y-title';
    panelTitle.textContent = 'Accessibility Options';
    panel.appendChild(panelTitle);

    const options = [
      { key: 'largeText', label: 'Larger Text' },
      { key: 'highContrast', label: 'High Contrast' },
      { key: 'reduceMotion', label: 'Reduce Motion' }
    ];

    options.forEach(option => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'a11y-option';
      button.dataset.pref = option.key;
      button.textContent = option.label;
      button.setAttribute('aria-pressed', a11yPrefs[option.key] ? 'true' : 'false');
      if (a11yPrefs[option.key]) button.classList.add('active');

      button.addEventListener('click', () => {
        a11yPrefs[option.key] = !a11yPrefs[option.key];
        button.classList.toggle('active', a11yPrefs[option.key]);
        button.setAttribute('aria-pressed', a11yPrefs[option.key] ? 'true' : 'false');
        applyA11yPrefs();
        if (option.key === 'reduceMotion' && a11yPrefs.reduceMotion) {
          showScrollRevealImmediately();
        }
        saveA11yPrefs();
      });

      panel.appendChild(button);
    });

    trigger.addEventListener('click', () => {
      const isOpen = !panel.hidden;
      panel.hidden = isOpen;
      trigger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      trigger.setAttribute('aria-label', isOpen ? 'Open accessibility options' : 'Close accessibility options');
    });

    container.appendChild(themeToggle);
    container.appendChild(trigger);
    container.appendChild(panel);
    document.body.appendChild(container);
    return container;
  }

  function isReduceMotionEnabled() {
    return a11yPrefs.reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function showScrollRevealImmediately() {
    document.querySelectorAll('.scroll-reveal').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.transition = 'none';
    });
  }

  function createBackToTop(container) {
    const isHome = window.location.pathname.split('/').pop() === '' || window.location.pathname.split('/').pop() === 'index.html';
    if (!isHome || !container) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<span class="sr-only">Back to top</span>';

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: isReduceMotionEnabled() ? 'auto' : 'smooth' });
    });

    container.prepend(btn);

    const toggleVisibility = () => {
      btn.classList.toggle('show', window.scrollY > 400);
    };
    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();
  }

  readTheme();
  readA11yPrefs();
  applyTheme();
  applyA11yPrefs();
  const a11yContainer = createA11yControls();
  createBackToTop(a11yContainer);


  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    });
  }


  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
      const isOpen = navLinks.classList.contains('open');
      hamburger.setAttribute('aria-expanded', isOpen);
      hamburger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }


  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });


  if (isReduceMotionEnabled()) {
    showScrollRevealImmediately();
  } else {
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    document.querySelectorAll('.scroll-reveal').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });
  }


  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    const packageSelect = document.getElementById('packageType');
    const daysInput = document.getElementById('numDays');
    const costDisplay = document.getElementById('totalCost');
    const breakdownDisplay = document.getElementById('costBreakdown');

    const packagePrices = {
      premium: 700,
      classic: 500,
      daycare: 200,
      custom: 0
    };
    const packageNames = {
      premium: 'Premium',
      classic: 'Classic',
      daycare: 'Day Care',
      custom: 'Custom (Contact Us)'
    };

    function updateCost() {
      const pkg = packageSelect ? packageSelect.value : '';
      const days = parseInt(daysInput ? daysInput.value : 0) || 0;

      if (!pkg || pkg === '' || days <= 0) {
        if (costDisplay) costDisplay.textContent = '$0';
        if (breakdownDisplay) breakdownDisplay.textContent = 'Select a package and enter number of days';
        return;
      }

      if (pkg === 'custom') {
        if (costDisplay) costDisplay.textContent = 'Contact Us';
        if (breakdownDisplay) breakdownDisplay.textContent = 'Custom packages are priced based on your dog\'s needs';
        return;
      }

      const pricePerDay = packagePrices[pkg] || 0;
      const total = pricePerDay * days;
      if (costDisplay) costDisplay.textContent = '$' + total.toLocaleString();
      if (breakdownDisplay) {
        breakdownDisplay.textContent = packageNames[pkg] + ' · $' + pricePerDay + '/day × ' + days + ' day' + (days > 1 ? 's' : '');
      }
    }

    if (packageSelect) packageSelect.addEventListener('change', updateCost);
    if (daysInput) daysInput.addEventListener('input', updateCost);


    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const successMsg = document.getElementById('formSuccess');
      const errorMsg = document.getElementById('formError');


      const name = document.getElementById('ownerName');
      const date = document.getElementById('bookingDate');
      const pkg = document.getElementById('packageType');

      let valid = true;
      [name, date, pkg].forEach(field => {
        if (field && !field.value.trim()) {
          field.style.borderColor = '#ef4444';
          valid = false;
        } else if (field) {
          field.style.borderColor = '';
        }
      });

      if (!valid) {
        if (errorMsg) { errorMsg.classList.add('show'); }
        if (successMsg) { successMsg.classList.remove('show'); }
        return;
      }

      if (successMsg) {
        successMsg.classList.add('show');
        successMsg.scrollIntoView({ behavior: isReduceMotionEnabled() ? 'auto' : 'smooth', block: 'nearest' });
      }
      if (errorMsg) errorMsg.classList.remove('show');
      bookingForm.reset();
      if (costDisplay) costDisplay.textContent = '$0';
      if (breakdownDisplay) breakdownDisplay.textContent = 'Select a package and enter number of days';
    });
  }


  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const successMsg = document.getElementById('contactSuccess');
      if (successMsg) {
        successMsg.classList.add('show');
        successMsg.scrollIntoView({ behavior: isReduceMotionEnabled() ? 'auto' : 'smooth', block: 'nearest' });
      }
      contactForm.reset();
    });
  }


  const counters = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target);
        const suffix = entry.target.dataset.suffix || '';
        let current = 0;
        const increment = target / 60;
        const timer = setInterval(() => {
          current += increment;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          entry.target.textContent = Math.floor(current) + suffix;
        }, 16);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => counterObserver.observe(counter));


  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: isReduceMotionEnabled() ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

});
