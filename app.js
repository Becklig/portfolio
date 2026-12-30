/* =========================================================
   Becklig — Portfolio
   Interactions : thème, navigation, galerie, lightbox, reveal
   ========================================================= */

(function () {
  'use strict';

  var html = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Thème clair / sombre ---------- */

  var themeToggle = document.getElementById('themeToggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    html.dataset.theme = theme;
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'light' ? '#f3f6fb' : '#070b12');
    }
    if (themeToggle) {
      var next = theme === 'dark' ? 'clair' : 'sombre';
      themeToggle.setAttribute('aria-label', 'Passer au thème ' + next);
      themeToggle.setAttribute('title', 'Passer au thème ' + next);
    }
  }

  applyTheme(html.dataset.theme || 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = html.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem('becklig-theme', next);
      } catch (e) {}
    });
  }

  /* ---------- Header, progression, lien actif ---------- */

  var header = document.getElementById('siteHeader');
  var progress = document.querySelector('.scroll-progress');
  var nav = document.getElementById('primaryNav');
  var menuToggle = document.getElementById('menuToggle');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var navSections = navLinks
    .map(function (link) {
      var target = document.querySelector(link.getAttribute('href'));
      return target ? { link: link, section: target } : null;
    })
    .filter(Boolean);

  var ticking = false;

  function onScrollFrame() {
    var y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', y > 12);
    }
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      progress.style.transform = 'scaleX(' + ratio + ')';
    }
    var active = null;
    for (var i = 0; i < navSections.length; i++) {
      if (navSections[i].section.offsetTop - 160 <= y) {
        active = navSections[i].link;
      }
    }
    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link === active);
    });
    ticking = false;
  }

  function requestScrollFrame() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener('scroll', requestScrollFrame, { passive: true });
  window.addEventListener('resize', requestScrollFrame);
  onScrollFrame();

  /* ---------- Menu mobile ---------- */

  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Ouvrir le menu');
  }

  if (nav && menuToggle) {
    menuToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  /* ---------- Apparition au défilement ---------- */

  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  /* ---------- Galerie AirCast PC ---------- */

  var shots = [
    {
      src: 'assets/aircast-partage.webp',
      alt: "Capture de l'onglet Partager d'AirCast PC",
      label: 'Onglet Partager — diffusion, code de sécurité et adresse'
    },
    {
      src: 'assets/aircast-regarder.webp',
      alt: "Capture de l'onglet Regarder d'AirCast PC",
      label: 'Onglet Regarder — PC détectés sur le réseau local'
    },
    {
      src: 'assets/aircast-reglages.webp',
      alt: "Capture de l'onglet Réglages d'AirCast PC",
      label: 'Onglet Réglages — thèmes, options et mises à jour'
    },
    {
      src: 'assets/aircast-clair.webp',
      alt: "Capture d'AirCast PC avec le thème clair",
      label: 'Thème clair — interface Crisp Light'
    }
  ];

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.shot-tab'));
  var mainShot = document.getElementById('aircastShot');
  var shotButton = document.getElementById('aircastShotButton');
  var currentShot = 0;
  var switchTimer = null;

  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var lastFocused = null;
  var lightboxOpen = false;

  // Précharge les captures pour un changement instantané
  shots.forEach(function (shot) {
    var img = new Image();
    img.src = shot.src;
  });

  function normalizeShot(index) {
    return ((index % shots.length) + shots.length) % shots.length;
  }

  function setActiveTab(index) {
    tabs.forEach(function (tab, i) {
      var active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function renderLightbox() {
    if (!lightboxImg || !lightboxCaption) return;
    var shot = shots[currentShot];
    lightboxImg.src = shot.src;
    lightboxImg.alt = shot.alt;
    lightboxCaption.textContent = currentShot + 1 + ' / ' + shots.length + ' · ' + shot.label;
  }

  function showShot(index, fade) {
    currentShot = normalizeShot(index);
    var shot = shots[currentShot];
    setActiveTab(currentShot);
    renderLightbox();

    if (!mainShot) return;
    if (!fade || reduceMotion) {
      window.clearTimeout(switchTimer);
      mainShot.src = shot.src;
      mainShot.alt = shot.alt;
      mainShot.classList.remove('is-switching');
      return;
    }

    window.clearTimeout(switchTimer);
    mainShot.classList.add('is-switching');
    switchTimer = window.setTimeout(function () {
      mainShot.src = shot.src;
      mainShot.alt = shot.alt;
      var reveal = function () {
        mainShot.classList.remove('is-switching');
      };
      if (mainShot.decode) {
        mainShot.decode().then(reveal).catch(reveal);
      } else {
        reveal();
      }
    }, 150);
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      if (index === currentShot) return;
      showShot(index, true);
    });
  });

  if (mainShot) {
    var initial = tabs.findIndex(function (tab) {
      return tab.classList.contains('is-active');
    });
    currentShot = initial >= 0 ? initial : 0;
    setActiveTab(currentShot);
    renderLightbox();
  }

  /* ---------- Lightbox ---------- */

  function openLightbox() {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    lightboxOpen = true;
    renderLightbox();
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    window.requestAnimationFrame(function () {
      lightbox.classList.add('is-open');
      if (lightboxClose) lightboxClose.focus();
    });
  }

  function closeLightbox() {
    if (!lightbox || !lightboxOpen) return;
    lightboxOpen = false;
    lightbox.classList.remove('is-open');
    document.body.classList.remove('lightbox-open');
    window.setTimeout(
      function () {
        if (!lightboxOpen) lightbox.hidden = true;
      },
      reduceMotion ? 0 : 230
    );
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  if (lightbox) {
    if (shotButton) {
      shotButton.addEventListener('click', openLightbox);
    }
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', function () {
        showShot(currentShot - 1, false);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', function () {
        showShot(currentShot + 1, false);
      });
    }
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (event) {
      if (!lightboxOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showShot(currentShot - 1, false);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showShot(currentShot + 1, false);
      } else if (event.key === 'Tab') {
        var focusables = [lightboxClose, lightboxPrev, lightboxNext].filter(Boolean);
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- Étoiles GitHub (mise à jour progressive) ---------- */

  var starNodes = Array.prototype.slice.call(document.querySelectorAll('.js-stars[data-repo]'));
  if (starNodes.length && 'fetch' in window) {
    fetch('https://api.github.com/users/Becklig/repos?per_page=100', {
      headers: { Accept: 'application/vnd.github+json' }
    })
      .then(function (response) {
        if (!response.ok) throw new Error('GitHub API');
        return response.json();
      })
      .then(function (repos) {
        if (!Array.isArray(repos)) return;
        var counts = {};
        repos.forEach(function (repo) {
          counts[repo.name] = repo.stargazers_count;
        });
        starNodes.forEach(function (node) {
          var repo = node.getAttribute('data-repo');
          if (typeof counts[repo] === 'number') {
            node.textContent = String(counts[repo]);
          }
        });
      })
      .catch(function () {
        // Les valeurs statiques restent affichées si l'API est indisponible.
      });
  }
})();
