/* Renders the content managed in the admin panel (projects, experience, skills).
   Visitors load this file and it fetches the rows once the page is idle. admin.js calls
   CMS.render() after each save, so both paths produce the same markup.
   Database text only reaches the page through textContent and data attributes, never innerHTML. */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://lhzqvrdopycmzlzilfrr.supabase.co';
  var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxoenF2cmRvcHljbXpsemlsZnJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcxODQ3NjAsImV4cCI6MjEwMjc2MDc2MH0.Y3Nqhf9cfzrcH9Oec3BcrHsSOEgIa5VGFPsxK6zHcBg';
  var renderedByAdmin = {};

  function isAr() { return document.documentElement.lang === 'ar'; }
  function localNum(text) { return window.translateNum ? window.translateNum(text, isAr()) : text; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function list(value) { return Array.isArray(value) ? value.filter(Boolean) : []; }

  /* theme-lang.js switches to innerHTML when a data-en/data-ar value looks like HTML, so database
     text must not contain angle brackets. Markdown markers typed in the admin form are dropped. */
  function plain(value) {
    return String(value == null ? '' : value)
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\*\*|`/g, '')
      .replace(/</g, '‹')
      .replace(/>/g, '›');
  }

  function httpUrl(value) {
    var url = String(value || '').trim();
    return /^https?:\/\//i.test(url) ? url : '';
  }

  function imageUrl(value) {
    var url = String(value || '').trim();
    return /^data:image\//i.test(url) ? url : httpUrl(url);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  /* Text that follows the EN/AR toggle. */
  function bilingual(node, en, ar) {
    node.dataset.en = plain(en || ar);
    node.dataset.ar = plain(ar || en);
    node.textContent = localNum(isAr() ? node.dataset.ar : node.dataset.en);
    return node;
  }

  function icon(name, className) {
    var node = el('i', className);
    node.setAttribute('data-lucide', /^[a-z0-9-]+$/.test(name || '') ? name : 'code');
    node.setAttribute('aria-hidden', 'true');
    return node;
  }

  function image(src, alt, size, className) {
    var img = el('img', className);
    img.alt = alt;
    img.width = size;
    img.height = size;
    img.loading = 'lazy';
    img.src = src;
    return img;
  }

  function removeRendered(table) {
    document.querySelectorAll('[data-cms="' + table + '"]').forEach(function (node) { node.remove(); });
  }

  function revealAll(nodes) {
    nodes.forEach(function (node) {
      if (typeof obs !== 'undefined') obs.observe(node);
      else node.classList.add('visible');
    });
  }

  function drawIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

  /* ── Projects ─────────────────────────────────────────────── */

  function categories(row) {
    var cats = [row.cat || 'web'];
    var isDotNet = /^(backend|csharp)$/.test(row.cat) ||
      list(row.tags).some(function (t) { return /\.net\b|c#/i.test(t); });
    if (isDotNet) cats.push('dotnet');
    return cats.join(' ');
  }

  function openProject(row) {
    if (typeof projectData === 'undefined' || !window.openProjModal) return;
    var key = 'cms-' + row.id;
    var demo = httpUrl(row.demo);
    var featuresEn = list(row.featuresEn);
    var featuresAr = list(row.featuresAr);
    var images = list(row.imgs);
    projectData[key] = {
      cat: { en: row.badge || '', ar: row.badge || '' },
      title: { en: row.nameEn || '', ar: row.nameAr || row.nameEn || '' },
      desc: { en: plain(row.descEn), ar: plain(row.descAr || row.descEn) },
      features: {
        en: featuresEn.length ? featuresEn : list([plain(row.descEn)]),
        ar: featuresAr.length ? featuresAr : list([plain(row.descAr || row.descEn)])
      },
      tags: list(row.tags),
      github: httpUrl(row.gh),
      demo: /^https?:\/\/(www\.)?github\.com\//i.test(demo) ? '' : demo,
      imgs: images.length ? images : list([row.img])
    };
    window.openProjModal(key);
  }

  function renderProjects(rows) {
    var grid = document.getElementById('extra-projects');
    var template = document.getElementById('extra-project-template');
    if (!grid || !template) return;
    grid.replaceChildren();
    var staticCount = document.querySelectorAll('.proj-grid > .proj-card').length;

    var cards = rows.map(function (row, index) {
      var card = template.content.firstElementChild.cloneNode(true);
      card.dataset.cms = 'projects';
      card.dataset.cat = categories(row);

      var src = httpUrl(row.img);
      var noImage = card.querySelector('.proj-noimg-element');
      if (src) {
        var img = card.querySelector('.proj-img-element');
        img.alt = plain(row.nameEn);
        img.src = src;
        img.style.display = 'block';
        noImage.style.display = 'none';
      } else {
        noImage.textContent = plain(row.nameEn);
      }

      var gh = httpUrl(row.gh);
      card.querySelector('.browser-address').textContent = (gh || httpUrl(row.demo)).replace(/^https?:\/\//i, '');
      card.querySelector('.badge-text').textContent = row.badge || '';
      if (row.wip) card.querySelector('.wip-badge').style.display = 'inline-flex';

      /* theme-lang.js translates .proj-num from data-orig-val, which holds the English label */
      var num = card.querySelector('.num-text');
      var label = pad2(staticCount + index + 1) + ' / PROJECT';
      num.dataset.origVal = label;
      num.textContent = isAr() ? localNum(label.replace('PROJECT', 'مشروع')) : label;

      bilingual(card.querySelector('.name-text'),
        String(row.nameEn || '').toUpperCase(), String(row.nameAr || row.nameEn || '').toUpperCase());
      bilingual(card.querySelector('.desc-text'), row.descEn, row.descAr);

      var tags = card.querySelector('.tags-container');
      list(row.tags).forEach(function (t) {
        var text = String(t).trim();
        if (text) tags.appendChild(el('span', 'ptag', text));
      });

      if (gh) {
        var ghLink = card.querySelector('.gh-link');
        ghLink.href = gh;
        ghLink.rel = 'noopener noreferrer';
        ghLink.style.display = 'inline-flex';
      }

      var view = card.querySelector('.view-btn');
      view.style.display = 'inline-flex';
      view.addEventListener('click', function () { openProject(row); });

      grid.appendChild(card);
      return card;
    });

    revealAll(cards);
    drawIcons();
  }

  /* ── Experience ───────────────────────────────────────────── */

  function experienceItem(row) {
    var item = el('div', 'exp-item reveal reveal-right');
    item.dataset.cms = 'experiences';
    item.appendChild(el('div', 'exp-dot'));

    var card = item.appendChild(el('div', 'exp-card'));
    var headRow = card.appendChild(el('div', 'exp-head')).appendChild(el('div', 'exp-head-row'));
    var logo = headRow.appendChild(el('div', 'exp-logo-wrap'));
    var logoSrc = imageUrl(row.logo);
    if (logoSrc) logo.appendChild(image(logoSrc, plain(row.company), 64));

    var head = headRow.appendChild(el('div'));
    head.style.flex = '1';
    head.style.minWidth = '0';
    var period = head.appendChild(el('div', 'exp-period'));
    period.appendChild(icon('calendar', 'exp-period-icon'));
    period.appendChild(el('span', '', plain(row.period)));
    head.appendChild(el('div', 'exp-role')).appendChild(bilingual(el('span'), row.roleEn, row.roleAr));
    head.appendChild(el('div', 'exp-company', plain(row.company)));

    if (row.descEn || row.descAr) {
      card.appendChild(el('p', 'exp-desc')).appendChild(bilingual(el('span'), row.descEn, row.descAr));
    }

    var en = list(row.bulletsEn);
    var ar = list(row.bulletsAr);
    var count = Math.max(en.length, ar.length);
    if (count) {
      var bullets = card.appendChild(el('div', 'exp-bullets'));
      for (var i = 0; i < count; i++) {
        var bullet = bullets.appendChild(el('div', 'exp-bullet'));
        bullet.appendChild(icon('check', 'exp-bullet-icon'));
        bullet.appendChild(bilingual(el('span'), en[i], ar[i]));
      }
    }
    return item;
  }

  function renderExperiences(rows) {
    var timeline = document.querySelector('.exp-timeline');
    if (!timeline) return;
    removeRendered('experiences');
    var items = rows.map(function (row) { return timeline.appendChild(experienceItem(row)); });
    revealAll(items);
    drawIcons();
  }

  /* ── Skills ───────────────────────────────────────────────── */

  function renderSkills(rows) {
    removeRendered('skills');
    document.querySelectorAll('.skill-cat.has-extra').forEach(function (card) { card.classList.remove('has-extra'); });

    rows.forEach(function (row) {
      var card = document.querySelector('.skill-cat[data-skill-cat="' + String(row.cat || '').replace(/[^a-z]/g, '') + '"]') ||
        document.querySelector('.skill-cat[data-skill-cat="tools"]');
      if (!card) return;
      var item = el('div', 'subskill-item');
      item.dataset.cms = 'skills';
      var src = imageUrl(row.icon);
      item.appendChild(src ? image(src, '', 20, 'tech-icon') : icon(row.icon));
      item.appendChild(el('span', '', plain(row.name)));
      card.querySelector('.card-subskills').appendChild(item);
      card.classList.add('has-extra');
    });
    drawIcons();
  }

  /* ── Loading ──────────────────────────────────────────────── */

  var renderers = {
    projects: renderProjects,
    experiences: renderExperiences,
    skills: renderSkills
  };

  window.CMS = {
    render: function (table, rows) {
      if (!renderers[table] || !Array.isArray(rows)) return;
      renderedByAdmin[table] = true;
      renderers[table](rows);
    }
  };

  function load(table) {
    fetch(SUPABASE_URL + '/rest/v1/' + table + '?select=*&order=num.asc', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY },
      priority: 'low' /* never compete with the fonts and styles of the first screen */
    })
      .then(function (res) { return res.ok ? res.json() : []; })
      .then(function (rows) {
        if (!renderedByAdmin[table] && Array.isArray(rows) && rows.length) renderers[table](rows);
      })
      .catch(function (err) { console.warn('[cms] could not load ' + table, err); });
  }

  var started = false;
  function loadAll() {
    if (started) return;
    started = true;
    Object.keys(renderers).forEach(load);
  }

  function whenIdle() {
    if (window.requestIdleCallback) window.requestIdleCallback(loadAll, { timeout: 2000 });
    else window.setTimeout(loadAll, 800);
  }

  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
  window.setTimeout(loadAll, 6000); /* a slow third-party image can delay "load" for a long time */
})();
