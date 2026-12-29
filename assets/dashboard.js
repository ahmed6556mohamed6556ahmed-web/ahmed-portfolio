/* ===========================================================
   لوحة التحكم — dashboard.js
   =========================================================== */
(function () {
  'use strict';

  var OWNER = 'ahmed6556mohamed6556ahmed-web';
  var REPO = 'ahmed-portfolio';
  var BRANCH = 'main';
  var SITE = 'https://' + OWNER + '.github.io/' + REPO + '/';
  var TOKEN_KEY = 'ahmed-gh-token';
  var DRAFT_KEY = 'ahmed-site-draft';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };

  var token = localStorage.getItem(TOKEN_KEY) || '';
  var content = null;
  var pending = {};      // filename -> dataURL (not yet pushed)
  var dirty = false;

  /* ---------------- helpers ---------------- */
  var toastTimer;
  function toast(msg, ms) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, ms || 2800);
  }
  function markDirty() {
    dirty = true;
    var l = $('#dirtyLabel');
    l.textContent = 'فيه تغييرات مش منشورة';
    l.classList.add('is-dirty');
  }
  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ content: content, pending: pending }));
    } catch (e) { /* quota */ }
  }
  function uid() { return Math.random().toString(36).slice(2, 8); }

  function b64EncodeUnicode(str) {
    return btoa(unescape(encodeURIComponent(str)));
  }
  function ghHeaders() {
    return {
      'Authorization': 'Bearer ' + token,
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };
  }
  async function ghGetSha(path) {
    var r = await fetch('https://api.github.com/repos/' + OWNER + '/' + REPO + '/contents/' + path + '?ref=' + BRANCH + '&t=' + Date.now(), { headers: ghHeaders() });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('GitHub: ' + r.status);
    var j = await r.json();
    return j.sha || null;
  }
  async function ghGetFile(path) {
    var r = await fetch('https://api.github.com/repos/' + OWNER + '/' + REPO + '/contents/' + path + '?ref=' + BRANCH + '&t=' + Date.now(), { headers: ghHeaders() });
    if (!r.ok) throw new Error('GitHub: ' + r.status);
    var j = await r.json();
    return (j.content || '').replace(/\s/g, '');
  }
  async function ghPut(path, base64, message) {
    var sha = await ghGetSha(path);
    var body = { message: message, content: base64, branch: BRANCH };
    if (sha) body.sha = sha;
    var r = await fetch('https://api.github.com/repos/' + OWNER + '/' + REPO + '/contents/' + path, {
      method: 'PUT', headers: ghHeaders(), body: JSON.stringify(body)
    });
    if (!r.ok) {
      var err = await r.json().catch(function () { return {}; });
      throw new Error(err.message || ('فشل النشر (' + r.status + ')'));
    }
    return r.json();
  }

  /* ---------------- boot ---------------- */
  async function boot() {
    $('#repoName').textContent = OWNER + '/' + REPO;
    $('#siteLink').href = SITE;
    $('#siteLink').textContent = OWNER + '.github.io/' + REPO + '/';

    if (!token) { showSetup(); return; }

    var draft = null;
    try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (e) {}
    try {
      if (draft && draft.content) {
        content = draft.content; pending = draft.pending || {};
      } else {
        content = await loadRemote();
      }
    } catch (e) {
      if (draft && draft.content) { content = draft.content; }
      else { toast('مش قادر أجيب بيانات الموقع — اتأكد من النت'); return; }
    }
    start();
  }

  async function loadRemote() {
    var r = await fetch('https://raw.githubusercontent.com/' + OWNER + '/' + REPO + '/' + BRANCH + '/content.json?t=' + Date.now());
    if (!r.ok) throw new Error('fetch failed');
    return await r.json();
  }

  function showSetup() {
    $('#setup').hidden = false;
    $('#dash').hidden = true;
    $('#saveToken').onclick = function () {
      var v = $('#tokenInput').value.trim();
      if (!v) { toast('الصق المفتاح الأول'); return; }
      token = v;
      localStorage.setItem(TOKEN_KEY, v);
      boot();
    };
    $('#tokenInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#saveToken').click(); });
  }

  function start() {
    $('#setup').hidden = true;
    $('#dash').hidden = false;
    if (!content.images) content.images = [];
    if (!content.testimonials) content.testimonials = [];
    if (!content.stats) content.stats = [];
    bindProfile();
    renderImages();
    renderList('projects');
    renderList('services');
    renderList('packages');
    renderList('stats');
    renderList('testimonials');
    renderOverview();
    bindChrome();
  }

  /* ---------------- tabs / chrome ---------------- */
  function bindChrome() {
    var tabs = $('#dashTabs');
    tabs.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      goTab(b.dataset.tab);
    };
    $$('[data-goto]').forEach(function (b) { b.onclick = function () { goTab(b.dataset.goto); }; });

    $('#publishBtn').onclick = publish;
    $('#publishBtn2').onclick = publish;

    $('#logoutBtn').onclick = function () {
      if (!confirm('هتمسح المفتاح من الجهاز. متأكد؟')) return;
      localStorage.removeItem(TOKEN_KEY); token = '';
      location.reload();
    };

    /* settings */
    $('#accentRow').onclick = function (e) {
      var b = e.target.closest('.swatch'); if (!b) return;
      content.settings = content.settings || {};
      content.settings.accent = b.dataset.accentVal;
      document.documentElement.setAttribute('data-accent', b.dataset.accentVal);
      $$('#accentRow .swatch').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      markDirty(); saveDraft();
    };
    $('#themeSeg').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      content.settings = content.settings || {};
      content.settings.theme = b.dataset.themeVal;
      document.documentElement.setAttribute('data-theme', b.dataset.themeVal);
      $$('#themeSeg button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      markDirty(); saveDraft();
    };
    if (content.settings && content.settings.accent) {
      document.documentElement.setAttribute('data-accent', content.settings.accent);
      $$('#accentRow .swatch').forEach(function (x) { x.classList.toggle('is-on', x.dataset.accentVal === content.settings.accent); });
    }
    if (content.settings && content.settings.theme) {
      document.documentElement.setAttribute('data-theme', content.settings.theme);
      $$('#themeSeg button').forEach(function (x) { x.classList.toggle('is-on', x.dataset.themeVal === content.settings.theme); });
    }

    $('#exportBtn').onclick = function () {
      var blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'content-backup.json';
      a.click();
    };
    $('#importInput').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          content = JSON.parse(fr.result);
          start(); markDirty(); saveDraft(); toast('تم استرجاع البيانات ✅');
        } catch (err) { toast('الملف مش صالح'); }
      };
      fr.readAsText(f);
    };
    $('#resetToken').onclick = function () {
      localStorage.removeItem(TOKEN_KEY);
      location.reload();
    };

    /* upload */
    $('#pickBtn').onclick = function () { $('#fileInput').click(); };
    $('#fileInput').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      openCropper(f);
      e.target.value = '';
    };

    /* add buttons */
    $$('.add-row').forEach(function (b) {
      b.onclick = function () {
        var key = b.dataset.add;
        content[key] = content[key] || [];
        content[key].push(templateFor(key));
        renderList(key); markDirty(); saveDraft();
      };
    });
  }

  function goTab(name) {
    $$('#dashTabs button').forEach(function (b) { b.classList.toggle('is-on', b.dataset.tab === name); });
    $$('.panel').forEach(function (p) { p.classList.toggle('is-on', p.dataset.panel === name); });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- overview ---------------- */
  function renderOverview() {
    var cards = [
      { n: (content.projects || []).length, l: 'مشروع منشور' },
      { n: (content.images || []).length + Object.keys(pending).length, l: 'صورة في المكتبة' },
      { n: (content.services || []).length, l: 'خدمة' },
      { n: (content.testimonials || []).length, l: 'رأي عميل' }
    ];
    $('#statCards').innerHTML = cards.map(function (c) {
      return '<div class="stat-card"><strong>' + c.n + '</strong><span>' + c.l + '</span></div>';
    }).join('');
    var last = localStorage.getItem('ahmed-last-publish');
    $('#lastPublish').textContent = last ? new Date(last).toLocaleString('ar-EG') : 'لسه متنشرش من هنا';
  }

  /* ---------------- profile ---------------- */
  var PROFILE_MAP = [
    ['pf-name', 'name'], ['pf-fullName', 'fullName'], ['pf-role', 'role'], ['pf-location', 'location'],
    ['pf-tagline', 'tagline'], ['pf-aboutTitle', 'aboutTitle'], ['pf-phone', 'phone'],
    ['pf-whatsapp', 'whatsapp'], ['pf-email', 'email'], ['pf-tiktok', 'tiktok'], ['pf-waMsg', 'whatsappMessage']
  ];
  function bindProfile() {
    var p = content.profile = content.profile || {};
    PROFILE_MAP.forEach(function (m) {
      var el = $('#' + m[0]); if (!el) return;
      el.value = p[m[1]] || '';
      el.oninput = function () { p[m[1]] = el.value; markDirty(); saveDraft(); };
    });
    var roles = $('#pf-roles');
    roles.value = (p.roles || []).join('\n');
    roles.oninput = function () { p.roles = roles.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); markDirty(); saveDraft(); };
    var about = $('#pf-about');
    about.value = (Array.isArray(p.about) ? p.about : []).join('\n\n');
    about.oninput = function () { p.about = about.value.split(/\n{2,}/).map(function (s) { return s.trim(); }).filter(Boolean); markDirty(); saveDraft(); };
    var av = $('#pf-available');
    av.checked = p.available !== false;
    av.onchange = function () { p.available = av.checked; markDirty(); saveDraft(); };
  }

  function allImagePaths() {
    var set = [];
    (content.images || []).forEach(function (i) { if (set.indexOf(i.path) === -1) set.push(i.path); });
    (content.projects || []).forEach(function (p) { if (p.image && set.indexOf(p.image) === -1) set.push(p.image); });
    return set;
  }

  /* ---------------- image library ---------------- */
  function renderImages() {
    var list = (content.images || []).slice();
    var html = Object.keys(pending).map(function (name) {
      return '<div class="img-card"><span class="new-badge">جديد</span>' +
        '<img src="' + pending[name] + '" alt=""><div class="img-meta"><small>' + esc(name) + '</small></div></div>';
    }).join('');
    html += list.map(function (im, i) {
      return '<div class="img-card"><img src="' + esc(im.path) + '" alt="">' +
        '<button class="del" data-del="' + i + '" title="حذف">✕</button>' +
        '<div class="img-meta"><small>' + esc(im.path.split('/').pop()) + '</small></div></div>';
    }).join('');
    var shown = {};
    list.forEach(function (im) { shown[im.path] = 1; });
    var slotKey = {};
    (content.projects || []).forEach(function (pr, i) { if (pr.image) slotKey[pr.image] = 'project:' + i; });
    var current = allImagePaths().filter(function (p) { return !shown[p]; });
    html += current.map(function (p, i) {
      return '<div class="img-card"><img src="' + esc(p) + '" alt="">' +
        '<button class="crop-btn" data-crop="' + i + '" title="قص الصورة">✂</button>' +
        '<div class="img-meta"><small>' + esc(p.split('/').pop()) + '</small></div></div>';
    }).join('');
    $('#imgGrid').innerHTML = html || '<p class="panel-hint">لسه مفيش صور مرفوعة من هنا.</p>';
    $$('#imgGrid .crop-btn').forEach(function (b) {
      b.onclick = function () {
        var p = current[+b.dataset.crop];
        openCropperSrc(p, slotKey[p] || null);
      };
    });
    $$('#imgGrid .del').forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.del;
        if (!confirm('تحذف الصورة من المكتبة؟ (المشاريع اللي بتستخدمها هتفضل زي ما هي)')) return;
        content.images.splice(i, 1);
        markDirty(); saveDraft(); renderImages(); renderOverview();
      };
    });
  }

  /* ---------------- cropper ---------------- */
  var crop = { img: null, zoom: 1, dx: 0, dy: 0, ratio: 0.8, file: null, stage: null, s: 1 };
  function openCropper(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        crop.img = img; crop.file = file; crop.replaceKey = null; crop.zoom = 1; crop.dx = 0; crop.dy = 0;
        $('#cropImg').src = img.src;
        crop.ratio = parseFloat($('#cropRatio').value);
        $('#cropZoom').value = 1;
        $('#cropModal').classList.add('is-open');
        $('#cropModal').setAttribute('aria-hidden', 'false');
        layoutCrop();
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function openCropperSrc(url, replaceKey) {
    var path = url.split('?')[0];
    function load(src) {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        crop.img = img; crop.file = null; crop.replaceKey = replaceKey || null;
        $('#cropImg').src = img.src;
        crop.zoom = 1; crop.dx = 0; crop.dy = 0;
        crop.ratio = parseFloat($('#cropRatio').value);
        $('#cropZoom').value = 1;
        $('#cropModal').classList.add('is-open');
        $('#cropModal').setAttribute('aria-hidden', 'false');
        layoutCrop();
      };
      img.onerror = function () { toast('مش قادر أفتح الصورة دي للقص — نزّلها وارفعها من جهازك'); };
      img.src = src;
    }
    if (!token) { load(path); return; }
    ghGetFile(path).then(function (b64) {
      load('data:image/jpeg;base64,' + b64);
    }).catch(function () { load(path); });
  }
  function layoutCrop() {
    if (!crop.img) return;
    var stage = $('#cropStage');
    stage.style.aspectRatio = '1 / ' + (1 / crop.ratio).toFixed(3);
    var avail = Math.max(200, stage.parentElement.getBoundingClientRect().width - 44);
    var maxH = Math.max(220, window.innerHeight * 0.46);
    var w = Math.min(avail, maxH * crop.ratio);
    stage.style.width = w + 'px';
    crop.stage = { w: w, h: w / crop.ratio };
    crop.s = Math.max(crop.stage.w / crop.img.width, crop.stage.h / crop.img.height);
    drawCrop();
  }
  function drawCrop() {
    var img = $('#cropImg'), st = crop.stage;
    if (!img || !st) return;
    var dw = crop.img.width * crop.s * crop.zoom;
    var dh = crop.img.height * crop.s * crop.zoom;
    var maxX = Math.max(0, (dw - st.w) / 2), maxY = Math.max(0, (dh - st.h) / 2);
    crop.dx = Math.max(-maxX, Math.min(maxX, crop.dx));
    crop.dy = Math.max(-maxY, Math.min(maxY, crop.dy));
    img.style.width = dw + 'px';
    img.style.height = dh + 'px';
    img.style.left = '50%';
    img.style.top = '50%';
    img.style.marginLeft = (-dw / 2 + crop.dx) + 'px';
    img.style.marginTop = (-dh / 2 + crop.dy) + 'px';
    img.style.transform = 'none';
  }
  function bindCropper() {
    var stage = $('#cropStage'), dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    function down(e) {
      dragging = true; sx = (e.touches ? e.touches[0].clientX : e.clientX); sy = (e.touches ? e.touches[0].clientY : e.clientY);
      ox = crop.dx; oy = crop.dy;
      stage.style.cursor = 'grabbing';
    }
    function move(e) {
      if (!dragging) return;
      var cx = (e.touches ? e.touches[0].clientX : e.clientX), cy = (e.touches ? e.touches[0].clientY : e.clientY);
      crop.dx = ox + (cx - sx); crop.dy = oy + (cy - sy);
      drawCrop();
      e.preventDefault();
    }
    function up() { dragging = false; stage.style.cursor = 'grab'; }
    stage.addEventListener('mousedown', down);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    stage.addEventListener('touchstart', down, { passive: true });
    stage.addEventListener('touchmove', move, { passive: false });
    stage.addEventListener('touchend', up);

    $('#cropZoom').oninput = function (e) { crop.zoom = parseFloat(e.target.value); drawCrop(); };
    $('#cropRatio').onchange = function (e) { crop.ratio = parseFloat(e.target.value); layoutCrop(); };
    $('#cropCancel').onclick = function () { $('#cropModal').classList.remove('is-open'); };
    $('#cropSave').onclick = function () {
      var outW = 1200, outH = Math.round(outW / crop.ratio);
      var canvas = document.createElement('canvas');
      canvas.width = outW; canvas.height = outH;
      var ctx = canvas.getContext('2d');
      var cropW = crop.stage.w / (crop.s * crop.zoom);
      var cropH = crop.stage.h / (crop.s * crop.zoom);
      var srcX = (crop.img.width - cropW) / 2 - crop.dx / (crop.s * crop.zoom);
      var srcY = (crop.img.height - cropH) / 2 - crop.dy / (crop.s * crop.zoom);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(crop.img, srcX, srcY, cropW, cropH, 0, 0, outW, outH);
      var dataUrl = canvas.toDataURL('image/jpeg', 0.86);
      var name = 'img-' + Date.now().toString(36) + '-' + uid() + '.jpg';
      pending[name] = dataUrl;
      content.images = content.images || [];
      content.images.push({ path: 'images/uploads/' + name, caption: '' });
      var newPath = 'images/uploads/' + name;
      if (crop.replaceKey) {
        var rk = String(crop.replaceKey);
        if (rk.indexOf('project:') === 0) {
          var pi = +rk.split(':')[1];
          if (content.projects && content.projects[pi]) content.projects[pi].image = newPath;
        } else if (content.profile) {
          content.profile[rk] = newPath;
        }
      }
      $('#cropModal').classList.remove('is-open');
      markDirty(); saveDraft(); renderImages(); renderList('projects'); renderOverview();
      toast('الصورة اتضافت ✅ — تقدر تختارها لأي مشروع من تاب «المشاريع»');
    };
  }

  /* ---------------- list editors ---------------- */
  function templateFor(key) {
    if (key === 'projects') return { title: 'مشروع جديد', type: '', desc: '', tags: [], image: '', link: '' };
    if (key === 'services') return { icon: 'code', title: 'خدمة جديدة', desc: '' };
    if (key === 'packages') return { name: 'باقة جديدة', desc: '', price: '', priceNote: 'اطلب عرض سعر', features: [], featured: false };
    if (key === 'stats') return { value: 10, suffix: '', label: 'رقم جديد' };
    if (key === 'testimonials') return { name: '', role: '', stars: 5, text: '' };
    return {};
  }

  var LIST_CONFIG = {
    projects: {
      title: function (it) { return it.title || 'مشروع'; },
      fields: [
        { k: 'title', label: 'اسم المشروع', type: 'text' },
        { k: 'type', label: 'النوع (عيادة / مطعم / جيم...)', type: 'text' },
        { k: 'link', label: 'لينك الموقع', type: 'text', ltr: true },
        { k: 'desc', label: 'وصف قصير', type: 'textarea', full: true },
        { k: 'tags', label: 'كلمات (بفاصلة)', type: 'tags', full: true },
        { k: 'image', label: 'الصورة', type: 'image', full: true }
      ]
    },
    services: {
      title: function (it) { return it.title || 'خدمة'; },
      fields: [
        { k: 'title', label: 'اسم الخدمة', type: 'text' },
        { k: 'icon', label: 'الأيقونة', type: 'icon' },
        { k: 'desc', label: 'الوصف', type: 'textarea', full: true }
      ]
    },
    packages: {
      title: function (it) { return it.name || 'باقة'; },
      fields: [
        { k: 'name', label: 'اسم الباقة', type: 'text' },
        { k: 'price', label: 'السعر (سيبه فاضي = اطلب عرض سعر)', type: 'text' },
        { k: 'desc', label: 'وصف الباقة', type: 'textarea', full: true },
        { k: 'features', label: 'المميزات (كل واحدة في سطر)', type: 'lines', full: true },
        { k: 'featured', label: 'الأكثر طلبًا', type: 'bool' }
      ]
    },
    stats: {
      title: function (it) { return (it.value || 0) + (it.suffix || '') + ' — ' + (it.label || ''); },
      fields: [
        { k: 'value', label: 'الرقم', type: 'number' },
        { k: 'suffix', label: 'اللاحقة (٪ / + / ساعة)', type: 'text' },
        { k: 'label', label: 'الوصف', type: 'text', full: true }
      ]
    },
    testimonials: {
      title: function (it) { return it.name || 'رأي جديد'; },
      fields: [
        { k: 'name', label: 'اسم العميل', type: 'text' },
        { k: 'role', label: 'نوع المشروع / الشركة', type: 'text' },
        { k: 'stars', label: 'النجوم (1-5)', type: 'number' },
        { k: 'text', label: 'نص الرأي', type: 'textarea', full: true }
      ]
    }
  };

  var ICON_OPTS = [['layout', 'واجهة'], ['code', 'كود'], ['dashboard', 'لوحة تحكم'], ['database', 'قاعدة بيانات'], ['video', 'فيديو'], ['support', 'دعم']];

  function renderList(key) {
    var host = $('#' + key + 'Editor');
    if (!host) return;
    var cfg = LIST_CONFIG[key];
    var arr = content[key] = content[key] || [];
    host.innerHTML = arr.map(function (item, i) {
      var fields = cfg.fields.map(function (f) {
        var v = item[f.k];
        var id = key + '-' + i + '-' + f.k;
        var control;
        if (f.type === 'textarea') {
          control = '<textarea id="' + id + '" rows="2">' + esc(v || '') + '</textarea>';
        } else if (f.type === 'lines') {
          control = '<textarea id="' + id + '" rows="4">' + esc((v || []).join('\n')) + '</textarea>';
        } else if (f.type === 'tags') {
          control = '<input id="' + id + '" type="text" value="' + esc((v || []).join(', ')) + '">';
        } else if (f.type === 'bool') {
          control = '<input id="' + id + '" type="checkbox"' + (v ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:var(--accent)">';
        } else if (f.type === 'icon') {
          control = '<select id="' + id + '">' + ICON_OPTS.map(function (o) {
            return '<option value="' + o[0] + '"' + (v === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
          }).join('') + '</select>';
        } else if (f.type === 'image') {
          var paths = allImagePaths();
          control = '<select id="' + id + '">' + paths.map(function (p) {
            return '<option value="' + esc(p) + '"' + (p === v ? ' selected' : '') + '>' + esc(p.split('/').pop()) + '</option>';
          }).join('') + '</select>';
        } else {
          control = '<input id="' + id + '" type="' + (f.type === 'number' ? 'number' : 'text') + '" value="' + esc(v == null ? '' : v) + '"' + (f.ltr ? ' dir="ltr"' : '') + '>';
        }
        return '<label class="fld' + (f.full ? ' fld-full' : '') + '"><span>' + esc(f.label) + '</span>' + control + '</label>';
      }).join('');

      return '<div class="edit-row" data-i="' + i + '">' +
        '<div class="er-head"><strong>' + esc(cfg.title(item)) + '</strong><div class="er-tools">' +
        '<button data-move="up" title="فوق">↑</button><button data-move="down" title="تحت">↓</button>' +
        '<button class="rm" data-remove="1" title="حذف">✕</button></div></div>' +
        '<div class="er-grid">' + fields + '</div></div>';
    }).join('') || '<p class="panel-hint">مفيش عناصر لسه — اضغط «ضيف» تحت.</p>';

    $$('.edit-row', host).forEach(function (row) {
      var i = +row.dataset.i;
      var item = arr[i];
      $$('input,textarea,select', row).forEach(function (el) {
        var key2 = el.id.split('-').slice(2).join('-');
        var field = cfg.fields.filter(function (f) { return f.k === key2; })[0];
        if (!field) return;
        function commit() {
          if (field.type === 'bool') item[key2] = el.checked;
          else if (field.type === 'lines') item[key2] = el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
          else if (field.type === 'tags') item[key2] = el.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
          else if (field.type === 'number') item[key2] = parseFloat(el.value) || 0;
          else item[key2] = el.value;
          markDirty(); saveDraft();
          if (field.type !== 'textarea' && field.type !== 'lines') {
            var strong = $('.er-head strong', row);
            if (strong) strong.textContent = cfg.title(item);
          }
        }
        el.addEventListener('input', commit);
        el.addEventListener('change', commit);
      });
      $$('[data-move]', row).forEach(function (b) {
        b.onclick = function () {
          var to = b.dataset.move === 'up' ? i - 1 : i + 1;
          if (to < 0 || to >= arr.length) return;
          var tmp = arr[i]; arr[i] = arr[to]; arr[to] = tmp;
          renderList(key); markDirty(); saveDraft();
        };
      });
      var rm = $('[data-remove]', row);
      if (rm) rm.onclick = function () {
        if (!confirm('تحذف العنصر ده؟')) return;
        arr.splice(i, 1); renderList(key); markDirty(); saveDraft(); renderOverview();
      };
    });
  }

  /* ---------------- publish ---------------- */
  var publishing = false;
  async function publish() {
    if (publishing) return;
    publishing = true;
    var btn = $('#publishBtn'), btn2 = $('#publishBtn2');
    btn.textContent = 'جاري النشر…'; btn2.textContent = 'جاري النشر…';
    try {
      var names = Object.keys(pending);
      for (var i = 0; i < names.length; i++) {
        var name = names[i];
        var b64 = pending[name].split(',')[1];
        btn.textContent = 'برفع الصور ' + (i + 1) + '/' + names.length + '…';
        await ghPut('images/uploads/' + name, b64, 'صورة جديدة من لوحة التحكم');
      }
      btn.textContent = 'بحفظ البيانات…';
      await ghPut('content.json', b64EncodeUnicode(JSON.stringify(content, null, 2)), 'تحديث بيانات الموقع من لوحة التحكم');
      pending = {};
      dirty = false;
      localStorage.setItem('ahmed-last-publish', new Date().toISOString());
      localStorage.removeItem(DRAFT_KEY);
      $('#dirtyLabel').textContent = 'كل حاجة منشورة ✅';
      $('#dirtyLabel').classList.remove('is-dirty');
      renderImages(); renderOverview(); saveDraft();
      toast('تم النشر ✅ الموقع هيتحدّث خلال دقيقة', 5000);
    } catch (e) {
      toast('حصلت مشكلة: ' + e.message, 6000);
    } finally {
      publishing = false;
      btn.textContent = 'انشر التغييرات'; btn2.textContent = 'انشر التغييرات';
    }
  }

  bindCropper();
  window.addEventListener('resize', function () {
    if ($('#cropModal').classList.contains('is-open')) layoutCrop();
  });
  boot();
})();
