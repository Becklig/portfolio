/* =========================================================
   Becklig — Portfolio
   Interactions : menu mobile, navigation, galerie, lightbox
   ========================================================= */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menu mobile ---------- */

  var nav = document.getElementById('primaryNav');
  var menuToggle = document.getElementById('menuToggle');

  function setMenu(open) {
    if (!nav || !menuToggle) return;
    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    document.body.classList.toggle('menu-open', open);
    var label = menuToggle.querySelector('.menu-label');
    if (label) label.textContent = open ? 'Fermer' : 'Menu';
  }

  if (nav && menuToggle) {
    menuToggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && nav.classList.contains('is-open')) {
        setMenu(false);
      }
    });
  }

  /* ---------- Lien de navigation actif ---------- */

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav > a[href^="#"]'));
  var navSections = navLinks
    .map(function (link) {
      var target = document.querySelector(link.getAttribute('href'));
      return target ? { link: link, section: target } : null;
    })
    .filter(Boolean);

  var ticking = false;

  function onScrollFrame() {
    var y = window.scrollY || window.pageYOffset;
    var active = null;
    for (var i = 0; i < navSections.length; i++) {
      if (navSections[i].section.offsetTop - 150 <= y) {
        active = navSections[i].link;
      }
    }
    navLinks.forEach(function (link) {
      var isActive = link === active;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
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

  /* ---------- Galerie AirCast PC ---------- */

  var shots = [
    {
      src: 'assets/aircast-partage.webp?v=2',
      alt: "Capture de l'onglet Partager d'AirCast PC",
      label: 'Onglet Partager — diffusion, code de sécurité et adresse'
    },
    {
      src: 'assets/aircast-regarder.webp?v=2',
      alt: "Capture de l'onglet Regarder d'AirCast PC",
      label: 'Onglet Regarder — PC détectés sur le réseau local'
    },
    {
      src: 'assets/aircast-reglages.webp?v=2',
      alt: "Capture de l'onglet Réglages d'AirCast PC",
      label: 'Onglet Réglages — thèmes, options et mises à jour'
    },
    {
      src: 'assets/aircast-clair.webp?v=2',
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
      reduceMotion ? 0 : 220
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
