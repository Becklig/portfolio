/* =========================================================
   Becklig — Portfolio
   Interactions : navigation, filtres, fiche projet, révélation
   ========================================================= */

(function () {
  'use strict';

  var reduceMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  /* ---------- Données des projets ---------- */

  var projects = {
    aircast: {
      repoName: 'aircast-pc',
      title: 'AirCast PC',
      meta: "Partage d'écran · 2026",
      lede: "Un PC diffuse son écran, une fenêtre ou son audio. L'autre le regarde en direct sur le réseau local, sans compte et sans serveur.",
      text: "Écrit en Rust avec egui/eframe, AirCast PC fonctionne sous Windows et Linux. Découverte automatique sur le LAN, code de sécurité à six chiffres et protocole v3 à faible latence.",
      points: [
        "Écran complet ou fenêtre unique, de 5 à 60 images/s, curseur optionnel.",
        "Son du PC diffusé et protocole v3 à faible latence avec accusé de réception.",
        "Découverte automatique sur le LAN et code de sécurité à 6 chiffres.",
        "Dix thèmes d'interface, plein écran et mises à jour intégrées."
      ],
      specs: [
        ['Stack', 'Rust · egui / eframe'],
        ['Transport', 'TCP · protocole v3'],
        ['Sécurité', 'Code à 6 chiffres'],
        ['Plateformes', 'Windows · Linux'],
        ['Version', 'v1.4.3'],
        ['Licence', 'MIT']
      ],
      license: 'MIT',
      stars: 2,
      repo: 'https://github.com/Becklig/aircast-pc',
      download: 'https://github.com/Becklig/aircast-pc/releases/latest',
      ticket: false,
      shots: [
        {
          src: 'assets/aircast-partage.webp?v=2',
          alt: "Capture de l'onglet Partager d'AirCast PC",
          label: 'Partager'
        },
        {
          src: 'assets/aircast-regarder.webp?v=2',
          alt: "Capture de l'onglet Regarder d'AirCast PC",
          label: 'Regarder'
        },
        {
          src: 'assets/aircast-reglages.webp?v=2',
          alt: "Capture de l'onglet Réglages d'AirCast PC",
          label: 'Réglages'
        },
        {
          src: 'assets/aircast-clair.webp?v=2',
          alt: "Capture d'AirCast PC avec le thème clair",
          label: 'Thème clair'
        }
      ]
    },
    lan: {
      repoName: 'lan-explorer',
      title: 'LAN Explorer',
      meta: 'Fichiers collaboratifs · 2026',
      lede: "Un explorateur de fichiers pour le réseau local. Un PC partage un dossier ; les autres le parcourent comme un disque local, avec verrous, corbeille et sauvegardes chiffrées.",
      text: "Construit avec Rust, Tauri v2 et une interface React/TypeScript, LAN Explorer chiffre de bout en bout et se passe de cloud comme de compte.",
      points: [
        "Invitation par PIN à 6 chiffres, QR code ou lien, valable 5 minutes.",
        "Droits lecture/écriture, verrous de fichiers et corbeille côté hôte.",
        "Chiffrement de bout en bout avec échange de clés SPAKE2.",
        "Sauvegardes Parachute incrémentales, chiffrées et versionnées sur votre PC."
      ],
      specs: [
        ['Stack', 'Rust · Tauri v2 · React · TS'],
        ['Chiffrement', 'Bout en bout · SPAKE2'],
        ['Invitation', 'PIN, QR code ou lien'],
        ['Plateformes', 'Windows · Linux'],
        ['Version', 'v0.2.2'],
        ['Statut', 'Open source']
      ],
      license: 'Open source',
      stars: 2,
      repo: 'https://github.com/Becklig/lan-explorer',
      download: 'https://github.com/Becklig/lan-explorer/releases/latest',
      ticket: true,
      shots: []
    }
  };

  var projectOrder = ['aircast', 'lan'];

  /* ---------- Menu mobile ---------- */

  var menuToggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  var menuLabel = menuToggle ? menuToggle.querySelector('.menu-label') : null;

  function setMenu(open, returnFocus) {
    if (!menuToggle || !mobileMenu) return;

    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    if (menuLabel) menuLabel.textContent = open ? 'Fermer' : 'Menu';
    document.body.classList.toggle('menu-open', open);

    if (open) {
      mobileMenu.hidden = false;
      var firstLink = mobileMenu.querySelector('a');
      if (firstLink) {
        window.requestAnimationFrame(function () {
          firstLink.focus();
        });
      }
    } else {
      mobileMenu.hidden = true;
      if (returnFocus) menuToggle.focus();
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      setMenu(mobileMenu.hidden, false);
    });

    mobileMenu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false, false);
    });

    var brandLink = document.querySelector('.brand');
    if (brandLink) {
      brandLink.addEventListener('click', function () {
        if (document.body.classList.contains('menu-open')) setMenu(false, false);
      });
    }

    document.addEventListener('keydown', function (event) {
      if (!document.body.classList.contains('menu-open')) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        setMenu(false, true);
        return;
      }

      if (event.key === 'Tab') {
        var focusables = [menuToggle].concat(
          Array.prototype.slice.call(mobileMenu.querySelectorAll('a'))
        );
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

    window.addEventListener('resize', function () {
      if (window.innerWidth > 880 && !mobileMenu.hidden) setMenu(false, false);
    });
  }

  /* ---------- Sections actives, compteur et progression ---------- */

  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
  var railLinks = Array.prototype.slice.call(document.querySelectorAll('[data-rail]'));
  var counter = document.getElementById('counter');
  var progressBar = document.getElementById('progressBar');
  var ticking = false;

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function updateScrollUI() {
    ticking = false;
    var doc = document.documentElement;
    var scrollY = window.scrollY || window.pageYOffset || 0;
    var max = doc.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;

    if (progressBar) {
      progressBar.style.transform = 'scaleY(' + progress.toFixed(4) + ')';
    }

    var activeIndex = 0;
    var marker = scrollY + window.innerHeight * 0.38;
    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].getBoundingClientRect().top + scrollY;
      if (top <= marker) activeIndex = i;
    }
    if (scrollY + window.innerHeight >= doc.scrollHeight - 4) {
      activeIndex = sections.length - 1;
    }

    var activeSection = sections[activeIndex];
    if (!activeSection) return;

    if (counter) {
      counter.textContent = pad2(activeIndex + 1) + ' / ' + pad2(sections.length);
    }

    navLinks.forEach(function (link) {
      var on = link.getAttribute('data-nav') === activeSection.id;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });

    railLinks.forEach(function (link) {
      var on = link.getAttribute('data-rail') === activeSection.id;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function requestScrollUI() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }

  window.addEventListener('scroll', requestScrollUI, { passive: true });
  window.addEventListener('resize', requestScrollUI);
  updateScrollUI();

  /* ---------- Révélation à l'apparition ---------- */

  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (reveals.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      reveals.forEach(function (el) {
        revealObserver.observe(el);
      });
    }
  }

  /* ---------- Filtres des projets ---------- */

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var projectItems = Array.prototype.slice.call(document.querySelectorAll('.project-item'));
  var projectsCount = document.getElementById('projectsCount');
  var projectAnnounce = document.getElementById('projectAnnounce');

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.getAttribute('data-filter');
      var visible = 0;

      filterButtons.forEach(function (btn) {
        var on = btn === button;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });

      projectItems.forEach(function (item) {
        var match = filter === 'all' || item.getAttribute('data-genre') === filter;
        item.hidden = !match;
        if (match) visible += 1;
      });

      var noun = visible > 1 ? 'projets' : 'projet';
      if (projectsCount) {
        projectsCount.textContent = visible + ' ' + noun + ' · open source';
      }
      if (projectAnnounce) {
        var label = filter === 'all' ? 'Tous les projets' : button.textContent.replace(/\d+\s*$/, '').trim();
        projectAnnounce.textContent = visible + ' ' + noun + ' affiché' + (visible > 1 ? 's' : '') + ' — ' + label + '.';
      }
    });
  });

  /* ---------- Fiche projet (dialog) ---------- */

  var dialog = document.getElementById('projectDialog');
  var detailGallery = document.getElementById('detailGallery');
  var detailTicket = document.getElementById('detailTicket');
  var detailImg = document.getElementById('detailImg');
  var detailMeta = document.getElementById('detailMeta');
  var detailTitle = document.getElementById('detailTitle');
  var detailLede = document.getElementById('detailLede');
  var detailText = document.getElementById('detailText');
  var detailPoints = document.getElementById('detailPoints');
  var detailSpecs = document.getElementById('detailSpecs');
  var detailRepo = document.getElementById('detailRepo');
  var detailDownload = document.getElementById('detailDownload');
  var detailStars = document.getElementById('detailStars');
  var detailLicense = document.getElementById('detailLicense');
  var detailThumbs = document.getElementById('detailThumbs');
  var detailClose = document.getElementById('detailClose');
  var detailPrev = document.getElementById('detailPrev');
  var detailNext = document.getElementById('detailNext');
  var detailBody = dialog ? dialog.querySelector('.detail-body') : null;
  var detailScroll = dialog ? dialog.querySelector('.detail-scroll') : null;

  var currentProjectId = null;
  var currentShot = 0;
  var lastFocused = null;
  var starCounts = {};

  function renderThumbs(project) {
    if (!detailThumbs) return;
    detailThumbs.innerHTML = '';
    detailThumbs.setAttribute('aria-label', "Captures d'écran de " + project.title);

    project.shots.forEach(function (shot, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'thumb' + (index === 0 ? ' is-active' : '');
      button.setAttribute('aria-label', 'Voir la capture : ' + shot.label);
      button.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');

      var img = document.createElement('img');
      img.src = shot.src;
      img.alt = '';
      img.width = 1000;
      img.height = 700;
      img.decoding = 'async';
      button.appendChild(img);

      button.addEventListener('click', function () {
        setShot(index);
      });

      detailThumbs.appendChild(button);
    });
  }

  function setShot(index) {
    var project = projects[currentProjectId];
    if (!project || !project.shots.length || !detailImg) return;

    var count = project.shots.length;
    var next = ((index % count) + count) % count;
    currentShot = next;

    var shot = project.shots[next];
    detailImg.src = shot.src;
    detailImg.alt = shot.alt;

    if (detailThumbs) {
      var thumbs = detailThumbs.querySelectorAll('.thumb');
      Array.prototype.forEach.call(thumbs, function (thumb, i) {
        var active = i === next;
        thumb.classList.toggle('is-active', active);
        thumb.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }
  }

  function renderProject(id, shotIndex) {
    var project = projects[id];
    if (!project) return;

    currentProjectId = id;
    currentShot = 0;

    if (detailMeta) detailMeta.textContent = project.meta;
    if (detailTitle) detailTitle.textContent = project.title;
    if (detailLede) detailLede.textContent = project.lede;
    if (detailText) detailText.textContent = project.text;

    if (detailPoints) {
      detailPoints.innerHTML = '';
      project.points.forEach(function (point) {
        var li = document.createElement('li');
        li.textContent = point;
        detailPoints.appendChild(li);
      });
    }

    if (detailSpecs) {
      detailSpecs.innerHTML = '';
      project.specs.forEach(function (spec) {
        var row = document.createElement('div');
        var dt = document.createElement('dt');
        var dd = document.createElement('dd');
        dt.textContent = spec[0];
        dd.textContent = spec[1];
        row.appendChild(dt);
        row.appendChild(dd);
        detailSpecs.appendChild(row);
      });
    }

    if (detailRepo) detailRepo.href = project.repo;
    if (detailDownload) detailDownload.href = project.download;
    if (detailLicense) detailLicense.textContent = project.license;

    if (detailStars) {
      detailStars.setAttribute('data-repo', project.repoName);
      detailStars.textContent =
        typeof starCounts[project.repoName] === 'number'
          ? String(starCounts[project.repoName])
          : String(project.stars);
    }

    if (project.ticket) {
      if (detailGallery) detailGallery.hidden = true;
      if (detailTicket) detailTicket.hidden = false;
      if (detailThumbs) {
        detailThumbs.hidden = true;
        detailThumbs.innerHTML = '';
      }
    } else {
      if (detailGallery) detailGallery.hidden = false;
      if (detailTicket) detailTicket.hidden = true;
      if (detailThumbs) detailThumbs.hidden = false;
      renderThumbs(project);
      setShot(typeof shotIndex === 'number' ? shotIndex : 0);
    }
  }

  function openProject(id, trigger) {
    if (!dialog || !projects[id]) return;

    lastFocused = trigger || document.activeElement;
    renderProject(id, 0);
    document.documentElement.classList.add('dialog-open');

    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }

    if (detailBody) detailBody.scrollTop = 0;
    if (detailScroll) detailScroll.scrollTop = 0;

    window.requestAnimationFrame(function () {
      if (detailTitle) detailTitle.focus({ preventScroll: true });
    });
  }

  function closeDialog() {
    if (!dialog || !dialog.open) return;
    if (typeof dialog.close === 'function') dialog.close();
    else {
      dialog.removeAttribute('open');
      onDialogClosed();
    }
  }

  function onDialogClosed() {
    document.documentElement.classList.remove('dialog-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus({ preventScroll: true });
    }
  }

  function moveProject(direction) {
    if (!currentProjectId) return;
    var index = projectOrder.indexOf(currentProjectId);
    if (index < 0) return;
    var next = projectOrder[(index + direction + projectOrder.length) % projectOrder.length];
    renderProject(next, 0);
    if (detailBody) detailBody.scrollTop = 0;
    if (detailScroll) detailScroll.scrollTop = 0;
  }

  if (dialog) {
    Array.prototype.forEach.call(document.querySelectorAll('.project-open'), function (button) {
      button.addEventListener('click', function () {
        openProject(button.getAttribute('data-project'), button);
      });
    });

    if (detailClose) detailClose.addEventListener('click', closeDialog);
    if (detailPrev) {
      detailPrev.addEventListener('click', function () {
        moveProject(-1);
        if (detailTitle) detailTitle.focus({ preventScroll: true });
      });
    }
    if (detailNext) {
      detailNext.addEventListener('click', function () {
        moveProject(1);
        if (detailTitle) detailTitle.focus({ preventScroll: true });
      });
    }

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog();
    });

    dialog.addEventListener('close', onDialogClosed);

    dialog.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

      var inThumbs = detailThumbs && detailThumbs.contains(document.activeElement);
      var project = projects[currentProjectId];

      if (inThumbs && project && project.shots.length) {
        event.preventDefault();
        var dir = event.key === 'ArrowRight' ? 1 : -1;
        setShot(currentShot + dir);
        var thumbs = detailThumbs.querySelectorAll('.thumb');
        if (thumbs[currentShot]) thumbs[currentShot].focus();
        return;
      }

      event.preventDefault();
      moveProject(event.key === 'ArrowRight' ? 1 : -1);
      if (detailTitle) detailTitle.focus({ preventScroll: true });
    });
  }

  /* ---------- Étoiles GitHub (mise à jour progressive) ---------- */

  var starNodes = Array.prototype.slice.call(document.querySelectorAll('.js-stars[data-repo]'));

  function applyStars() {
    Array.prototype.forEach.call(
      document.querySelectorAll('.js-stars[data-repo]'),
      function (node) {
        var repo = node.getAttribute('data-repo');
        if (typeof starCounts[repo] === 'number') {
          node.textContent = String(starCounts[repo]);
        }
      }
    );
  }

  if ('fetch' in window) {
    fetch('https://api.github.com/users/Becklig/repos?per_page=100', {
      headers: { Accept: 'application/vnd.github+json' }
    })
      .then(function (response) {
        if (!response.ok) throw new Error('GitHub API');
        return response.json();
      })
      .then(function (repos) {
        if (!Array.isArray(repos)) return;
        repos.forEach(function (repo) {
          if (typeof repo.stargazers_count === 'number') {
            starCounts[repo.name] = repo.stargazers_count;
          }
        });
        applyStars();
      })
      .catch(function () {
        // Les valeurs statiques restent affichées si l'API est indisponible.
      });
  }
})();
