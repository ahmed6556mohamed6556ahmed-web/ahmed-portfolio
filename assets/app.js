/* ===========================================================
   أحمد — الموقع الشخصي | app.js
   =========================================================== */
(function () {
  'use strict';

  var FALLBACK = {
    profile: {
      name: 'أحمد',
      role: 'مطوّر ومصمم مواقع',
      roles: ['مطوّر مواقع', 'مصمم واجهات', 'باني لوحات تحكم'],
      tagline: 'بصمّم وأبني مواقع سريعة وشكلها شيك — من أول فكرة لحد موقع شغّال على النت.',
      aboutTitle: 'بحوّل الفكرة لموقع بيشتغل',
      about: ['أنا أحمد، مطوّر مواقع من الزقازيق.'],
      location: 'الزقازيق، الشرقية',
      phone: '01129086484',
      whatsapp: '201129086484',
      email: 'ahmed6556mohamed6556ahmed@gmail.com',
      tiktok: '',
      whatsappMessage: 'أهلاً أحمد، شفت موقعك وحبيت أتكلم معاك.',
      available: true
    },
    stats: [],
    skills: [],
    services: [],
    packages: [],
    projects: [],
    testimonials: []
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- settings (theme / accent / motion) ---------------- */
  var SETTINGS_KEY = 'ahmed-site-settings';
  function getSettings() {
    try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch (e) { return {}; }
  }
  function setSettings(patch) {
    var s = Object.assign(getSettings(), patch);
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) {}
    applySettings(s);
  }
  function applySettings(s) {
    var root = document.documentElement;
    if (s.theme) root.setAttribute('data-theme', s.theme);
    if (s.accent) root.setAttribute('data-accent', s.accent);
    var noAnim = s.animations === false || reduceMotion;
    root.classList.toggle('no-anim', !!noAnim);
    $$('#themeSeg button').forEach(function (b) {
      b.classList.toggle('is-on', b.dataset.themeVal === (s.theme || 'dark'));
    });
    $$('#accentRow .swatch').forEach(function (b) {
      b.classList.toggle('is-on', b.dataset.accentVal === (s.accent || 'gold'));
    });
    var at = $('#animToggle');
    if (at) at.checked = s.animations !== false;
  }

  /* ---------------- content ---------------- */
  var CONTENT = FALLBACK;

  function waLink(text) {
    var num = (CONTENT.profile.whatsapp || '').replace(/\D/g, '');
    var t = text || CONTENT.profile.whatsappMessage || '';
    return 'https://wa.me/' + num + (t ? '?text=' + encodeURIComponent(t) : '');
  }

  var ICONS = {
    layout: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/></svg>',
    code: '<svg viewBox="0 0 24 24"><path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 15v-3M12 15V8M17 15v-5"/></svg>',
    database: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
    video: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 11l5-3v8l-5-3z"/></svg>',
    support: '<svg viewBox="0 0 24 24"><path d="M12 3a7 7 0 0 0-7 7v4a3 3 0 0 0 3 3h1v-7H6"/><path d="M19 14v-4a7 7 0 0 0-7-7"/><path d="M19 11h-3v7h1a3 3 0 0 0 3-3z"/></svg>'
  };

  function render() {
    var p = CONTENT.profile || FALLBACK.profile;

    /* hero */
    if ($('#tagline')) $('#tagline').textContent = p.tagline || '';
    if ($('#aboutTitle')) $('#aboutTitle').textContent = p.aboutTitle || FALLBACK.profile.aboutTitle;

    var avail = $('#availPill');
    if (avail) {
      avail.style.display = p.available === false ? 'none' : '';
    }

    /* hero meta */
    var meta = $('#heroMeta');
    if (meta) {
      var pin = '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>';
      var check = '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>';
      meta.innerHTML =
        '<li>' + pin + esc(p.location || '') + '</li>' +
        '<li>' + check + 'مواقع كاملة بلوحة تحكم</li>' +
        '<li>' + check + 'تسليم في ٤٨ ساعة</li>';
    }

    /* marquee */
    var track = $('#marqueeTrack');
    if (track) {
      var names = (CONTENT.skills || []).map(function (s) { return s.name; });
      if (!names.length) names = ['HTML', 'CSS', 'JavaScript', 'تصميم واجهات', 'لوحات تحكم'];
      var html = '';
      for (var r = 0; r < 2; r++) {
        html += '<span>' + names.map(function (n) { return esc(n); }).join('</span><span>') + '</span>';
      }
      track.innerHTML = html;
    }

    /* stats */
    var statsList = $('#statsList');
    if (statsList && CONTENT.stats && CONTENT.stats.length) {
      statsList.innerHTML = CONTENT.stats.map(function (s) {
        return '<li><strong class="counter" data-to="' + esc(s.value) + '" data-suffix="' + esc(s.suffix || '') + '">0</strong><span>' + esc(s.label) + '</span></li>';
      }).join('');
    } else if (statsList) {
      statsList.parentElement.style.display = 'none';
    }

    /* about */
    var aboutText = $('#aboutText');
    if (aboutText) {
      var paras = Array.isArray(p.about) ? p.about : (p.bio ? [p.bio] : []);
      aboutText.innerHTML = paras.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    }
    var facts = $('#factsList');
    if (facts) {
      facts.innerHTML =
        '<li><span>الاسم:</span> <b>' + esc(p.fullName || p.name || '') + '</b></li>' +
        '<li><span>المكان:</span> <b>' + esc(p.location || '') + '</b></li>' +
        '<li><span>التخصص:</span> <b>' + esc(p.role || '') + '</b></li>' +
        '<li><span>الحالة:</span> <b>' + (p.available === false ? 'مشغول حاليًا' : 'متاح لمشروع جديد') + '</b></li>';
    }

    /* skills */
    var skillsGrid = $('#skillsGrid');
    if (skillsGrid) {
      skillsGrid.innerHTML = (CONTENT.skills || []).map(function (s) {
        return '<article class="skill-card reveal">' +
          '<div class="skill-top"><span class="skill-name">' + esc(s.name) + '</span><span class="skill-pct">' + (s.level != null ? esc(s.level) + '٪' : '') + '</span></div>' +
          '<p class="skill-desc">' + esc(s.desc || '') + '</p>' +
          '<div class="skill-bar"><i data-level="' + (s.level || 0) + '"></i></div>' +
          '</article>';
      }).join('');
    }
    var chips = $('#chipsRow');
    if (chips) {
      chips.innerHTML = ['موبايل أولًا', 'سرعة تحميل', 'كود نظيف', 'تصميم متجاوب', 'SEO أساسي', 'لوحات تحكم', 'ربط واتساب', 'نشر على GitHub Pages']
        .map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
    }

    /* projects */
    var grid = $('#projectsGrid');
    var filterBar = $('#projectFilters');
    if (grid) {
      var projects = CONTENT.projects || [];
      var tags = ['الكل'];
      projects.forEach(function (pr) {
        (pr.tags || []).forEach(function (t) { if (tags.indexOf(t) === -1) tags.push(t); });
      });
      if (filterBar) {
        filterBar.innerHTML = tags.map(function (t, i) {
          return '<button role="tab" data-tag="' + esc(t) + '" class="' + (i === 0 ? 'is-on' : '') + '">' + esc(t) + '</button>';
        }).join('');
        filterBar.onclick = function (e) {
          var b = e.target.closest('button'); if (!b) return;
          $$('button', filterBar).forEach(function (x) { x.classList.remove('is-on'); });
          b.classList.add('is-on');
          var tag = b.dataset.tag;
          $$('.project-card', grid).forEach(function (card) {
            var match = tag === 'الكل' || (card.dataset.tags || '').split('|').indexOf(tag) > -1;
            card.style.display = match ? '' : 'none';
          });
        };
      }
      grid.innerHTML = projects.map(function (pr, i) {
        var img = pr.image || '';
        var idx = i;
        return '<article class="project-card reveal" data-tags="' + esc((pr.tags || []).join('|')) + '" style="transition-delay:' + (i % 3) * 70 + 'ms">' +
          '<button class="project-media" data-img="' + esc(img) + '" data-title="' + esc(pr.title) + '" aria-label="تكبير صورة ' + esc(pr.title) + '">' +
          (img ? '<img src="' + esc(img) + '" alt="موقع ' + esc(pr.title) + '" loading="lazy">' : '') +
          (pr.type ? '<span class="project-type">' + esc(pr.type) + '</span>' : '') +
          '<span class="project-open">شوف الموقع ↗</span></button>' +
          '<div class="project-body">' +
          '<h3><a href="' + esc(pr.link || '#') + '" target="_blank" rel="noopener">' + esc(pr.title) + '</a></h3>' +
          '<p>' + esc(pr.desc || '') + '</p>' +
          '<div class="project-tags">' + (pr.tags || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' +
          '<div class="project-actions">' +
          '<a class="btn btn-primary btn-sm" href="' + esc(pr.link || '#') + '" target="_blank" rel="noopener">افتح الموقع ↗</a>' +
          '<button class="btn btn-ghost btn-sm" data-details="' + idx + '">التفاصيل</button>' +
          '</div></div></article>';
      }).join('') || '<p style="color:var(--txt-dim)">الأعمال بتظهر هنا أول ما تتضاف من لوحة التحكم.</p>';
    }

    /* services */
    var servicesGrid = $('#servicesGrid');
    if (servicesGrid) {
      servicesGrid.innerHTML = (CONTENT.services || []).map(function (s) {
        return '<article class="service-card reveal">' +
          '<div class="service-ico">' + (ICONS[s.icon] || ICONS.code) + '</div>' +
          '<h3>' + esc(s.title) + '</h3><p>' + esc(s.desc || '') + '</p></article>';
      }).join('');
    }

    /* pricing */
    var pricingGrid = $('#pricingGrid');
    if (pricingGrid) {
      var pk = CONTENT.packages || [];
      pricingGrid.innerHTML = pk.map(function (k) {
        return '<article class="price-card' + (k.featured ? ' is-featured' : '') + ' reveal">' +
          (k.featured ? '<span class="price-tag">الأكثر طلبًا</span>' : '') +
          '<h4>' + esc(k.name) + '</h4>' +
          '<p class="pdesc">' + esc(k.desc || '') + '</p>' +
          '<div class="price-value">' + esc(k.price || k.priceNote || 'اطلب عرض سعر') + '</div>' +
          '<ul class="price-features">' + (k.features || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
          '<a class="btn ' + (k.featured ? 'btn-primary' : 'btn-ghost') + ' btn-block" href="' + waLink('أهلاً أحمد، مهتم بباقة ' + k.name + ' — ممكن أعرف التفاصيل؟') + '" target="_blank" rel="noopener">اطلب الباقة</a>' +
          '</article>';
      }).join('');
    }

    /* testimonials */
    var tw = $('#testimonialsWrap');
    if (tw) {
      var ts = CONTENT.testimonials || [];
      tw.classList.toggle('is-single', ts.length === 1);
      if (ts.length) {
        tw.innerHTML = ts.map(function (t) {
          return '<article class="t-card reveal">' +
            (t.stars ? '<div class="t-stars">' + '★'.repeat(Math.max(1, Math.min(5, t.stars))) + '</div>' : '<span class="t-quote" aria-hidden="true">”</span>') +
            '<p class="t-text">' + esc(t.text) + '</p>' +
            '<div class="t-who"><span class="t-avatar">' + esc((t.name || '؟').trim().charAt(0)) + '</span>' +
            '<div><strong>' + esc(t.name) + '</strong><small>' + esc(t.role || '') + '</small></div></div>' +
            '</article>';
        }).join('');
      } else {
        tw.innerHTML = '<div class="t-empty reveal"><h3>لسه بجمع أول آراء</h3>' +
          '<p>أول ما أخلّص مشروع مع عميل، رأيه بيتكتب هنا بصورته الحقيقية — مش كلام من عندي.</p>' +
          '<a class="btn btn-primary" href="' + waLink('أهلاً أحمد، حابب أشاركك رأيي في الشغل') + '" target="_blank" rel="noopener">ابعتلي رأيك</a></div>';
      }
    }

    /* results strip */
    var rs = $('#resultsStrip');
    if (rs) {
      var ritems = CONTENT.results || [];
      if (!ritems.length) { rs.style.display = 'none'; }
      else {
        rs.innerHTML = ritems.map(function (r) {
          return '<li><strong>' + esc(r.value) + '</strong><span>' + esc(r.label) + '</span>' +
            (r.note ? '<small>' + esc(r.note) + '</small>' : '') + '</li>';
        }).join('');
      }
    }

    /* contact */
    var cl = $('#contactList');
    if (cl) {
      var icoWa = '<svg viewBox="0 0 24 24"><path d="M20.5 3.5A11 11 0 0 0 3.2 17L2 22l5.1-1.2A11 11 0 1 0 20.5 3.5z"/></svg>';
      var icoPhone = '<svg viewBox="0 0 24 24"><path d="M5 3h3l2 5-2.5 1.5a12 12 0 0 0 6 6L15 13l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>';
      var icoMail = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>';
      var icoTik = '<svg viewBox="0 0 24 24"><path d="M15 4v9.5a4 4 0 1 1-3-3.9"/><path d="M15 4c.5 2.4 2 3.8 4.5 4"/></svg>';
      var items = [
        { href: waLink(), icon: icoWa, title: 'واتساب', val: '+' + (p.whatsapp || '') },
        { href: 'tel:' + (p.phone || ''), icon: icoPhone, title: 'اتصال', val: p.phone || '' },
        { href: 'mailto:' + (p.email || ''), icon: icoMail, title: 'إيميل', val: p.email || '' }
      ];
      if (p.tiktok) items.push({ href: p.tiktok, icon: icoTik, title: 'تيك توك', val: '@' + (p.tiktok.split('@').pop() || '') });
      cl.innerHTML = items.map(function (it) {
        return '<a class="contact-item" href="' + esc(it.href) + '" target="_blank" rel="noopener">' +
          '<span class="ci-ico">' + it.icon + '</span><div><strong>' + esc(it.title) + '</strong><span>' + esc(it.val) + '</span></div></a>';
      }).join('');
    }

    var waBtn = $('#waBtn'); if (waBtn) waBtn.href = waLink();
    var waBtn2 = $('#waBtn2'); if (waBtn2) waBtn2.href = waLink();

    /* typed roles */
    startTyping(p.roles && p.roles.length ? p.roles : [p.role || 'مطوّر مواقع']);
  }

  /* ---------------- typing ---------------- */
  function startTyping(words) {
    var el = $('#typed');
    if (!el) return;
    if (reduceMotion) { el.textContent = words[0]; return; }
    var w = 0, i = 0, del = false;
    function tick() {
      var word = words[w % words.length];
      i += del ? -1 : 1;
      el.textContent = word.slice(0, i);
      var delay = del ? 45 : 95;
      if (!del && i === word.length) { del = true; delay = 1600; }
      else if (del && i === 0) { del = false; w++; delay = 320; }
      setTimeout(tick, delay);
    }
    tick();
  }

  /* ---------------- counters ---------------- */
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function runCounter(el) {
    var to = parseFloat(el.dataset.to) || 0;
    var suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = arNum(to) + suffix; return; }
    var start = performance.now(), dur = 1500;
    function step(t) {
      var k = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = arNum(Math.round(to * eased)) + suffix;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- reveal / bars / counters ---------------- */
  function observe() {
    if (!('IntersectionObserver' in window)) {
      $$('.reveal').forEach(function (e) { e.classList.add('is-in'); });
      $$('.skill-bar i').forEach(function (b) { b.style.width = b.dataset.level + '%'; });
      $$('.counter').forEach(runCounter);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        $$('.skill-bar i', en.target).forEach(function (b) { b.style.width = b.dataset.level + '%'; });
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (e) { io.observe(e); });

    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    $$('.counter').forEach(function (c) { co.observe(c); });
  }

  /* ---------------- header / nav / progress ---------------- */
  function initChrome() {
    var header = $('#siteHeader');
    var bar = $('#progressBar');
    var toTop = $('#toTop');
    var links = $$('.nav-link');
    var sections = links.map(function (l) { return document.querySelector(l.getAttribute('href')); }).filter(Boolean);

    function onScroll() {
      var y = window.scrollY;
      header.classList.toggle('is-stuck', y > 20);
      toTop.classList.toggle('is-on', y > 500);
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';

      var cur = sections[0];
      sections.forEach(function (s) { if (s.offsetTop - 140 <= y) cur = s; });
      links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + cur.id); });

      var bandMedia = $('#bandMedia');
      if (bandMedia && !reduceMotion) {
        var rect = bandMedia.parentElement.getBoundingClientRect();
        var prog = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        bandMedia.style.transform = 'translateY(' + ((prog - 0.5) * 60).toFixed(1) + 'px)';
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var nav = $('#nav'), navToggle = $('#navToggle');
    if (navToggle) {
      navToggle.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        navToggle.classList.toggle('is-open', open);
        navToggle.setAttribute('aria-expanded', String(open));
      });
      nav.addEventListener('click', function (e) {
        if (e.target.closest('a')) {
          nav.classList.remove('is-open');
          navToggle.classList.remove('is-open');
        }
      });
    }

    /* settings drawer */
    var drawer = $('#settingsDrawer'), backdrop = $('#drawerBackdrop');
    function openDrawer(v) {
      drawer.classList.toggle('is-open', v);
      backdrop.classList.toggle('is-on', v);
      drawer.setAttribute('aria-hidden', String(!v));
    }
    $('#settingsToggle').addEventListener('click', function () { openDrawer(true); });
    $('#settingsClose').addEventListener('click', function () { openDrawer(false); });
    backdrop.addEventListener('click', function () { openDrawer(false); });

    $('#themeToggle').addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      setSettings({ theme: next });
      toast(next === 'light' ? 'الوضع النهاري ☀️' : 'الوضع الليلي 🌙');
    });
    $('#themeSeg').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      setSettings({ theme: b.dataset.themeVal });
    });
    $('#accentRow').addEventListener('click', function (e) {
      var b = e.target.closest('.swatch'); if (!b) return;
      setSettings({ accent: b.dataset.accentVal });
    });
    $('#animToggle').addEventListener('change', function (e) {
      setSettings({ animations: e.target.checked });
    });

    /* share */
    function share() {
      var data = { title: document.title, text: 'شوف موقع أحمد', url: location.href };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href).then(function () { toast('تم نسخ اللينك ✅'); });
      }
    }
    $('#shareBtn').addEventListener('click', share);
    $('#shareBtn2').addEventListener('click', share);

    /* lightbox */
    var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
    var lbItems = [], lbIndex = 0;
    function openLb(i) {
      lbIndex = (i + lbItems.length) % lbItems.length;
      var it = lbItems[lbIndex];
      lbImg.src = it.src; lbImg.alt = it.title || ''; lbCap.textContent = it.title || '';
      lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
    }
    function closeLb() { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); }
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-img]');
      if (btn) {
        lbItems = $$('[data-img]').map(function (b) { return { src: b.dataset.img, title: b.dataset.title }; });
        openLb(lbItems.findIndex(function (x) { return x.src === btn.dataset.img && x.title === btn.dataset.title; }));
      }
    });
    $('#lbClose').addEventListener('click', closeLb);
    $('#lbPrev').addEventListener('click', function () { openLb(lbIndex - 1); });
    $('#lbNext').addEventListener('click', function () { openLb(lbIndex + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') openLb(lbIndex - 1);
      if (e.key === 'ArrowLeft') openLb(lbIndex + 1);
    });

    /* project details modal */
    var pm = $('#projModal');
    function openProj(i) {
      var pr = (CONTENT.projects || [])[i];
      if (!pr || !pm) return;
      $('#pmImg').src = pr.image || '';
      $('#pmImg').alt = 'موقع ' + (pr.title || '');
      $('#pmType').textContent = pr.type || '';
      $('#pmTitle').textContent = pr.title || '';
      $('#pmDesc').textContent = pr.desc || '';
      $('#pmTags').innerHTML = (pr.tags || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
      $('#pmLink').href = pr.link || '#';
      pm.classList.add('is-open');
      pm.setAttribute('aria-hidden', 'false');
    }
    function closeProj() {
      if (!pm) return;
      pm.classList.remove('is-open');
      pm.setAttribute('aria-hidden', 'true');
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-details]');
      if (b) { openProj(+b.dataset.details); return; }
      if (!pm) return;
      if (e.target === pm || e.target.closest('#pmClose') || e.target.closest('#pmClose2')) closeProj();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeProj(); });

    /* contact form -> whatsapp */
    var form = $('#contactForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = form.name.value.trim(), phone = form.phone.value.trim(), msg = form.message.value.trim();
        if (!name || !phone || !msg) { toast('كمّل البيانات الأول 🙏'); return; }
        var text = 'أهلاً أحمد 👋\nالاسم: ' + name + '\nرقمي: ' + phone + '\nفكرتي: ' + msg;
        window.open(waLink(text), '_blank', 'noopener');
      });
    }

    /* year */
    var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }

  /* ---------------- boot ---------------- */
  function boot() {
    applySettings(getSettings());
    initChrome();
    fetch('content.json?t=' + Date.now())
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data) {
          CONTENT = {
            profile: Object.assign({}, FALLBACK.profile, data.profile || {}),
            stats: data.stats || FALLBACK.stats,
            skills: data.skills || [],
            services: data.services || [],
            packages: data.packages || [],
            projects: data.projects || [],
            testimonials: data.testimonials || [],
            results: data.results || []
          };
        }
      })
      .catch(function () {})
      .then(function () {
        render();
        observe();
        setTimeout(function () { $('#preloader').classList.add('is-done'); }, 320);
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
