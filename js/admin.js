// ══ ADMIN ══
const AKEY = 'mina_projects';
let adminOpen = false;
let editingId = null;

/* 
  -- TEMPORARILY DISABLED (Moved to index.html loader) --
// Open via hash #admin OR Ctrl+Shift+A
function checkAdminHash() {
  if (location.hash === '#admin') openAdmin();
}
window.addEventListener('hashchange', checkAdminHash);
checkAdminHash();

document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.shiftKey && e.key === 'A') { e.preventDefault(); openAdmin(); }
});

let logoClickCount = 0;
let logoClickTimeout;
window.handleLogoClick = function () {
  logoClickCount++;
  clearTimeout(logoClickTimeout);
  if (logoClickCount >= 5) {
    logoClickCount = 0;
    openAdmin();
  } else {
    logoClickTimeout = setTimeout(() => { logoClickCount = 0; }, 1500);
  }
};
*/

window.openAdmin = function () {
  if (sessionStorage.getItem('admin_ok')) {
    showAdminPanel();
  } else {
    openAdminLogin();
  }
};

window.openAdminLogin = function () {
  const modal = document.getElementById('admin-login-modal');
  const passInput = document.getElementById('admin-password-input');
  const errEl = document.getElementById('admin-login-error');

  errEl.style.display = 'none';
  passInput.value = '';
  modal.classList.add('active');

  // Refresh lucide icons inside login modal
  if (typeof lucide !== 'undefined') lucide.createIcons();

  ModalA11y.open(modal, closeAdminLogin, '#admin-password-input');
  setTimeout(() => passInput.focus(), 150);
};

window.closeAdminLogin = function () {
  const modal = document.getElementById('admin-login-modal');
  modal.classList.remove('active');
  location.hash = '';
  ModalA11y.close(modal);
};

let adminPassMemory = '';

window.handleAdminLogin = async function (e) {
  e.preventDefault();
  const passInput = document.getElementById('admin-password-input');
  const errEl = document.getElementById('admin-login-error');
  const submitBtn = e.target && e.target.querySelector ? e.target.querySelector('[type="submit"]') : null;
  const password = passInput ? passInput.value : '';

  if (errEl) errEl.style.display = 'none';
  if (!password.trim()) {
    if (errEl) errEl.style.display = 'block';
    return;
  }

  if (submitBtn) submitBtn.disabled = true;
  try {
    const res = await fetch('/api/admin-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      if (errEl) errEl.style.display = 'block';
      return;
    }
    sessionStorage.setItem('admin_ok', '1');
    adminPassMemory = password;
    closeAdminLogin();
    setTimeout(showAdminPanel, 400);
  } catch (err) {
    if (errEl) errEl.style.display = 'block';
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
};

async function showAdminPanel() {
  const adm = document.getElementById('adm-ov');
  adm.style.opacity = '1';
  adm.style.visibility = 'visible';
  adm.style.pointerEvents = 'all';
  adm.querySelector('.adm-scroll').style.transform = 'scale(1) translateY(0)';
  adminOpen = true;
  editingId = null;
  resetAdminForm();
  await renderAdminList();
  fetchAnalytics();
  ModalA11y.open(adm, closeAdmin, '#a-en');
}

async function fetchAnalytics() {
  try {
    if (useSupabase && SUPABASE_URL !== 'YOUR_SUPABASE_URL') {
      const res = await fetch(SUPABASE_URL + '/rest/v1/portfolio_stats?id=eq.1&select=*', {
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY
        }
      });
      if (!res.ok) throw new Error('Supabase API failed');
      const dataArray = await res.json();
      const data = dataArray[0] || {};
      
      const el = (id) => document.getElementById(id);
      if (el('stat-pageviews')) el('stat-pageviews').textContent = (data.pageviews || '--').toLocaleString();
      if (el('stat-visitors')) el('stat-visitors').textContent = (data.visitors || '--').toLocaleString();
      if (el('stat-cv')) el('stat-cv').textContent = (data.cv_downloads || '--').toLocaleString();
      if (el('stat-demo')) el('stat-demo').textContent = (data.demo_clicks || '--').toLocaleString();
    }
  } catch (e) {
    console.error('Failed to load analytics from Supabase:', e);
  }
}

function closeAdmin() {
  const adm = document.getElementById('adm-ov');
  adm.style.opacity = '0';
  adm.style.visibility = 'hidden';
  adm.style.pointerEvents = 'none';
  adm.querySelector('.adm-scroll').style.transform = 'scale(0.95) translateY(20px)';
  adminOpen = false;
  editingId = null;
  location.hash = '';
  ModalA11y.close(adm);
}

// --- SUPABASE CONFIG ---
const SUPABASE_URL = 'https://lhzqvrdopycmzlzilfrr.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxoenF2cmRvcHljbXpsemlsZnJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcxODQ3NjAsImV4cCI6MjEwMjc2MDc2MH0.Y3Nqhf9cfzrcH9Oec3BcrHsSOEgIa5VGFPsxK6zHcBg';
let useSupabase = true; // Toggle to switch between modes

async function getAP() {
  if (useSupabase && SUPABASE_URL !== 'YOUR_SUPABASE_URL') {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/projects?select=*&order=num.asc`, {
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`
        }
      });
      if (res.ok) {
        return await res.json();
      } else {
        console.warn('Supabase fetch failed with status:', res.status, '- Falling back to localStorage');
      }
    } catch (e) {
      console.error('Supabase fetch failed, falling back to localStorage', e);
    }
  }
  return JSON.parse(localStorage.getItem(AKEY) || '[]');
}

async function saveAP(ps) {
  if (useSupabase && SUPABASE_URL !== 'YOUR_SUPABASE_URL') {
    try {
      // Supabase UPSERT (requires matching schema and primary key)
      const res = await fetch(`${SUPABASE_URL}/rest/v1/projects`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates',
          'x-admin-pass': adminPassMemory
        },
        body: JSON.stringify(ps)
      });
      if (!res.ok) {
        console.error('Supabase save failed, status:', res.status);
        if (res.status === 401) {
          aToast('⚠️ مفتاح Supabase غير صحيح (401 Unauthorized)');
        }
      }
    } catch (e) {
      console.error('Supabase save failed', e);
    }
  }
  // Always save to localStorage as fallback
  localStorage.setItem(AKEY, JSON.stringify(ps));
}
function badgeLbl(c) { return ({ data: 'Data Analysis', frontend: 'Frontend', web: 'Web App', fullstack: 'Full Stack', mobile: 'Mobile', backend: 'Backend', csharp: 'C# Console', ai: 'AI / ML' })[c] || c; }

function fillAdminForm(p) {
  document.getElementById('a-en').value = p.nameEn || '';
  document.getElementById('a-ar').value = p.nameAr || '';
  document.getElementById('a-den').value = p.descEn || '';
  document.getElementById('a-dar').value = p.descAr || '';
  document.getElementById('a-cat').value = p.cat || 'web';
  document.getElementById('a-tags').value = (p.tags || []).join(', ');
  document.getElementById('a-gh').value = p.gh || '';
  document.getElementById('a-demo').value = p.demo || '';
  document.getElementById('a-img').value = (p.imgs && p.imgs.length) ? p.imgs.join(', ') : (p.img || '');
  if (document.getElementById('a-feats-en')) document.getElementById('a-feats-en').value = (p.featuresEn || []).join('\n');
  if (document.getElementById('a-feats-ar')) document.getElementById('a-feats-ar').value = (p.featuresAr || []).join('\n');
  if (document.getElementById('a-techs')) document.getElementById('a-techs').value = (p.tech || []).join(', ');
  document.getElementById('a-wip').checked = p.wip || false;
  document.getElementById('a-submit-btn').textContent = 'حفظ التعديلات ✓';
  document.getElementById('a-cancel-btn').style.display = 'block';
  document.getElementById('adm-form-title').textContent = 'تعديل البروجكت ✦';
  document.getElementById('adm-ov').querySelector('.adm-scroll').scrollTo({ top: 0, behavior: 'smooth' });
}

function resetAdminForm() {
  ['a-en', 'a-ar', 'a-den', 'a-dar', 'a-tags', 'a-gh', 'a-demo', 'a-img', 'a-feats-en', 'a-feats-ar', 'a-techs'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('a-wip').checked = false;
  document.getElementById('a-cat').value = 'web';
  document.getElementById('a-submit-btn').textContent = 'إضافة البروجكت ✓';
  document.getElementById('a-cancel-btn').style.display = 'none';
  document.getElementById('adm-form-title').textContent = 'إضافة بروجكت جديد ✦';
  editingId = null;
}

async function adminSubmit() {
  var en = document.getElementById('a-en').value.trim();
  var ar = document.getElementById('a-ar').value.trim();
  var den = document.getElementById('a-den').value.trim();
  var dar = document.getElementById('a-dar').value.trim();
  var cat = document.getElementById('a-cat').value;
  var tagsRaw = document.getElementById('a-tags').value.trim();
  var gh = document.getElementById('a-gh').value.trim();
  var demo = document.getElementById('a-demo').value.trim();
  var rawImg = document.getElementById('a-img').value.trim();
  var rawFeatsEn = document.getElementById('a-feats-en') ? document.getElementById('a-feats-en').value.trim() : '';
  var rawFeatsAr = document.getElementById('a-feats-ar') ? document.getElementById('a-feats-ar').value.trim() : '';
  var rawTechs = document.getElementById('a-techs') ? document.getElementById('a-techs').value.trim() : '';
  var wip = document.getElementById('a-wip').checked;

  if (!en) { aToast('اكتب اسم البروجكت!'); return; }
  if (!den) { aToast('اكتب وصف البروجكت!'); return; }

  var tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];
  var imgsArray = rawImg ? rawImg.split(/[\n,]+/).map(s => s.trim()).filter(Boolean) : [];
  var mainImg = imgsArray.length > 0 ? imgsArray[0] : '';
  var featsEn = rawFeatsEn ? rawFeatsEn.split('\n').map(s => s.trim().replace(/^[-*•]\s*/, '')).filter(Boolean) : [];
  var featsAr = rawFeatsAr ? rawFeatsAr.split('\n').map(s => s.trim().replace(/^[-*•]\s*/, '')).filter(Boolean) : [];
  var tech = rawTechs ? rawTechs.split(',').map(s => s.trim()).filter(Boolean) : [];

  var ps = await getAP();

  if (editingId) {
    var idx = ps.findIndex(p => p.id === editingId);
    if (idx !== -1) {
      ps[idx] = {
        ...ps[idx],
        nameEn: en,
        nameAr: ar,
        descEn: den,
        descAr: dar,
        cat,
        badge: badgeLbl(cat),
        tags,
        gh,
        demo,
        img: mainImg,
        imgs: imgsArray,
        featuresEn: featsEn,
        featuresAr: featsAr,
        tech,
        wip
      };
    }
    aToast('تم حفظ التعديلات ✓');
  } else {
    ps.push({
      id: Date.now(),
      num: String(7 + ps.length).padStart(2, '0'),
      nameEn: en,
      nameAr: ar,
      descEn: den,
      descAr: dar,
      cat,
      badge: badgeLbl(cat),
      tags,
      gh,
      demo,
      img: mainImg,
      imgs: imgsArray,
      featuresEn: featsEn,
      featuresAr: featsAr,
      tech,
      wip
    });
    aToast('تم إضافة البروجكت ✓');
  }
  await saveAP(ps);
  await renderAdminList();
  await renderExtraProjects();
  resetAdminForm();
}

async function adminEdit(id) {
  var p = (await getAP()).find(p => p.id === id);
  if (!p) return;
  editingId = id;
  fillAdminForm(p);
}

async function adminDelete(id) {
  if (!confirm('هل أنت متأكد من الحذف؟')) return;
  
  if (useSupabase && SUPABASE_URL !== 'YOUR_SUPABASE_URL') {
    try {
      await fetch(SUPABASE_URL + '/rest/v1/projects?id=eq.' + id, {
        method: 'DELETE',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY,
          'x-admin-pass': adminPassMemory
        }
      });
    } catch (e) {
      console.error('Supabase delete failed', e);
    }
  }

  var ps = (await getAP()).filter(p => String(p.id) !== String(id));
  ps.forEach((p, i) => p.num = String(7 + i).padStart(2, '0'));
  await saveAP(ps);
  if (editingId === id) resetAdminForm();
  await renderAdminList();
  await renderExtraProjects();
  aToast('تم المسح');
}

async function renderAdminList() {
  var list = document.getElementById('adm-list');
  var ps = await getAP();
  if (!ps.length) {
    list.innerHTML = '<div style="text-align:center;padding:30px;color:var(--text3);font-family:Cairo,sans-serif;font-size:14px">لسه مفيش بروجكتات مضافة</div>';
    return;
  }

  list.innerHTML = '';
  const template = document.getElementById('admin-list-item-template');
  if (!template) return;

  ps.forEach(p => {
    const clone = template.content.cloneNode(true);
    const img = clone.querySelector('.admin-item-img');
    const noimg = clone.querySelector('.admin-item-noimg');
    if (p.img) {
      img.src = p.img;
      img.style.display = 'block';
      noimg.style.display = 'none';
    } else {
      img.style.display = 'none';
      noimg.style.display = 'flex';
    }

    clone.querySelector('.admin-item-name').textContent = p.nameEn;
    clone.querySelector('.admin-item-badge').textContent = p.badge;
    if (p.wip) {
      clone.querySelector('.admin-item-wip').style.display = 'inline';
    }

    clone.querySelector('.admin-item-edit-btn').addEventListener('click', () => adminEdit(p.id));
    clone.querySelector('.admin-item-del-btn').addEventListener('click', () => adminDelete(p.id));

    list.appendChild(clone);
  });

  if (!window.adminSortableInstance && typeof Sortable !== 'undefined') {
    window.adminSortableInstance = Sortable.create(list, {
      handle: '.drag-handle',
      animation: 150,
      onEnd: async function (evt) {
        if (evt.oldIndex === evt.newIndex) return;
        var psArr = await getAP();
        var movedItem = psArr.splice(evt.oldIndex, 1)[0];
        psArr.splice(evt.newIndex, 0, movedItem);

        // Recalculate num
        psArr.forEach((p, i) => p.num = String(7 + i).padStart(2, '0'));

        await saveAP(psArr);
        await renderExtraProjects();
      }
    });
  }
}

async function renderExtraProjects() {
  var grid = document.getElementById('extra-projects');
  if (!grid) return;
  grid.innerHTML = '';

  const template = document.getElementById('extra-project-template');
  if (!template) return;

  (await getAP()).forEach(p => {
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector('.proj-card');
    card.dataset.cat = p.cat;

    const img = clone.querySelector('.proj-img-element');
    const noimg = clone.querySelector('.proj-noimg-element');
    if (p.img && /^https?:\/\//i.test(p.img)) {
      img.src = p.img;
      img.alt = p.nameEn;
      img.style.display = 'block';
      noimg.style.display = 'none';
    } else {
      img.style.display = 'none';
      noimg.style.display = 'flex';
      noimg.textContent = p.nameEn;
    }

    clone.querySelector('.badge-text').textContent = p.badge;
    if (p.wip) {
      clone.querySelector('.wip-badge').style.display = 'inline-flex';
    }

    clone.querySelector('.num-text').textContent = p.num + ' / PROJECT';

    const nameText = clone.querySelector('.name-text');
    const upperEn = p.nameEn.toUpperCase();
    const upperAr = (p.nameAr || p.nameEn).toUpperCase();
    nameText.dataset.en = upperEn;
    nameText.dataset.ar = upperAr;
    nameText.textContent = upperEn;

    const descText = clone.querySelector('.desc-text');
    let descEnSafe = p.descEn || '';
    let descArSafe = p.descAr || p.descEn || '';
    if (typeof marked !== 'undefined' && typeof DOMPurify !== 'undefined') {
      descEnSafe = DOMPurify.sanitize(marked.parseInline(descEnSafe));
      descArSafe = DOMPurify.sanitize(marked.parseInline(descArSafe));
    }
    descText.dataset.en = descEnSafe;
    descText.dataset.ar = descArSafe;
    descText.innerHTML = (document.documentElement.dir === 'rtl') ? descArSafe : descEnSafe;

    const tagsContainer = clone.querySelector('.tags-container');
    (p.tags || []).forEach(t => {
      if (t.trim()) {
        const span = document.createElement('span');
        span.className = 'ptag';
        span.textContent = t.trim();
        tagsContainer.appendChild(span);
      }
    });

    const ghLink = clone.querySelector('.gh-link');
    if (p.gh) {
      try {
        var ghUrl = new URL(p.gh, window.location.href);
        if (ghUrl.protocol === 'http:' || ghUrl.protocol === 'https:') {
          ghLink.href = ghUrl.href;
          ghLink.rel = 'noopener noreferrer';
          ghLink.style.display = 'inline-flex';
        }
      } catch (error) { }
    }

    const viewBtn = clone.querySelector('.view-btn');
    if (viewBtn) {
      viewBtn.style.display = 'inline-flex';
      viewBtn.addEventListener('click', () => {
        if (typeof projectData !== 'undefined') {
          projectData[p.id] = {
            cat: { en: p.badge || badgeLbl(p.cat), ar: p.badge || badgeLbl(p.cat) },
            title: { en: p.nameEn, ar: p.nameAr || p.nameEn },
            desc: { en: p.descEn, ar: p.descAr || p.descEn },
            features: {
              en: (p.featuresEn && p.featuresEn.length) ? p.featuresEn : [p.descEn],
              ar: (p.featuresAr && p.featuresAr.length) ? p.featuresAr : [p.descAr || p.descEn]
            },
            tags: p.tags || [],
            github: p.gh || '',
            demo: p.demo || '',
            imgs: (p.imgs && p.imgs.length) ? p.imgs : (p.img ? [p.img] : [])
          };
        }
        if (typeof openProjModal === 'function') {
          openProjModal(p.id);
        }
      });
    }

    grid.appendChild(clone);
  });

  const obs2 = new IntersectionObserver(entries => { entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }); }, { threshold: .1 });
  grid.querySelectorAll('.reveal').forEach(el => obs2.observe(el));
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function aToast(msg) {
  var t = document.getElementById('a-toast');
  t.textContent = msg;
  t.style.opacity = '1';
  setTimeout(() => t.style.opacity = '0', 2500);
}

renderExtraProjects().catch(console.error);

function openCloudinaryWidget() {
  if (typeof cloudinary === 'undefined') {
    aToast('جارِ تحميل خدمة رفع الصور...');
    return;
  }
  var widget = cloudinary.createUploadWidget({
    // PLACEHOLDERS: Replace these in Vercel or your env/config when you create a Cloudinary account
    cloudName: 'rc6iguph',
    uploadPreset: 'img_Portfolio',
    sources: ['local', 'url'],
    multiple: true,
    maxFiles: 5,
    clientAllowedFormats: ['png', 'jpeg', 'jpg', 'webp'],
    maxImageFileSize: 2000000 // 2MB
  }, (error, result) => {
    if (!error && result && result.event === "success") {
      const imgInput = document.getElementById('a-img');
      const currentVal = imgInput.value.trim();
      imgInput.value = currentVal ? currentVal + ', ' + result.info.secure_url : result.info.secure_url;
      aToast('تم رفع الصورة بنجاح ☁');
    } else if (error) {
      console.error(error);
      aToast('فشل رفع الصورة');
    }
  });
  widget.open();
}

// --- FULL CMS LOGIC ---

// 1. TABS LOGIC
function switchAdminTab(tabId, btn) {
  document.querySelectorAll('.adm-tab-content').forEach(c => c.style.display = 'none');
  document.querySelectorAll('.adm-tab-btn').forEach(b => {
    b.style.background = 'var(--card)';
    b.style.color = 'var(--text)';
    b.style.border = '1px solid var(--brd2)';
    b.classList.remove('active');
  });

  const activeTab = document.getElementById('tab-' + tabId);
  if (activeTab) activeTab.style.display = 'block';

  btn.style.background = 'var(--accent)';
  btn.style.color = 'var(--bg)';
  btn.style.border = 'none';
  btn.classList.add('active');

  if (tabId === 'certs') renderAdminListGeneric('certs');
  if (tabId === 'exp') renderAdminListGeneric('exp');
  if (tabId === 'skills') renderAdminListGeneric('skills');
}

// 2. GENERIC GET/SAVE HELPERS
async function getTableData(table, fallbackKey) {
  if (useSupabase && SUPABASE_URL !== 'YOUR_SUPABASE_URL') {
    try {
      const res = await fetch(SUPABASE_URL + '/rest/v1/' + table + '?select=*&order=num.asc', {
        headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY }
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem(fallbackKey, JSON.stringify(data));
        return data;
      }
    } catch (e) {
      console.warn('Supabase fetch failed for ' + table, e);
    }
  }
  const local = localStorage.getItem(fallbackKey);
  return local ? JSON.parse(local) : [];
}

async function saveTableData(table, fallbackKey, items) {
  if (useSupabase && SUPABASE_URL !== 'YOUR_SUPABASE_URL') {
    try {
      await fetch(SUPABASE_URL + '/rest/v1/' + table, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates',
          'x-admin-pass': adminPassMemory
        },
        body: JSON.stringify(items)
      });
    } catch (e) {
      console.error('Supabase save failed for ' + table, e);
    }
  }
  localStorage.setItem(fallbackKey, JSON.stringify(items));
}

async function deleteTableItem(table, id) {
  if (useSupabase && SUPABASE_URL !== 'YOUR_SUPABASE_URL') {
    try {
      await fetch(SUPABASE_URL + '/rest/v1/' + table + '?id=eq.' + id, {
        method: 'DELETE',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY,
          'x-admin-pass': adminPassMemory
        }
      });
    } catch (e) {
      console.error('Supabase delete failed for ' + table, e);
    }
  }
}

// 3. CERTIFICATES CRUD
let editingCertId = null;

async function submitCert() {
  const title = document.getElementById('a-cert-title').value.trim();
  const issuer = document.getElementById('a-cert-issuer').value.trim();
  const date = document.getElementById('a-cert-date').value.trim();
  const link = document.getElementById('a-cert-link').value.trim();
  const img = document.getElementById('a-cert-img').value.trim();

  if (!title || !issuer) { aToast('Please fill Title and Issuer!'); return; }

  let items = await getTableData('certificates', 'C_DATA');
  let id = editingCertId || Date.now().toString();

  if (editingCertId) {
    const idx = items.findIndex(x => x.id === id);
    if (idx !== -1) {
      items[idx] = { ...items[idx], title, issuer, date, link, img };
    }
  } else {
    items.push({ id, num: String(items.length).padStart(2, '0'), title, issuer, date, link, img });
  }

  await saveTableData('certificates', 'C_DATA', items);
  resetCertForm();
  await renderAdminListGeneric('certs');
  if (typeof renderExtraCertificates === 'function') renderExtraCertificates();
  aToast('تم حفظ الشهادة!');
}

function editCert(id, items) {
  const c = items.find(x => x.id === id);
  if (!c) return;
  editingCertId = c.id;
  document.getElementById('a-cert-title').value = c.title || '';
  document.getElementById('a-cert-issuer').value = c.issuer || '';
  document.getElementById('a-cert-date').value = c.date || '';
  document.getElementById('a-cert-link').value = c.link || '';
  document.getElementById('a-cert-img').value = c.img || '';

  document.getElementById('a-cert-submit-btn').textContent = 'تحديث الشهادة 🔄';
  document.getElementById('a-cert-cancel-btn').style.display = 'block';
  document.getElementById('a-cert-title-txt').textContent = 'تعديل الشهادة 📝';
}

function resetCertForm() {
  ['a-cert-title', 'a-cert-issuer', 'a-cert-date', 'a-cert-link', 'a-cert-img'].forEach(id => {
    document.getElementById(id).value = '';
  });
  editingCertId = null;
  document.getElementById('a-cert-submit-btn').textContent = 'حفظ الشهادة 💾';
  document.getElementById('a-cert-cancel-btn').style.display = 'none';
  document.getElementById('a-cert-title-txt').textContent = 'إضافة شهادة جديدة 🏆';
}

// 4. EXPERIENCE CRUD
let editingExpId = null;

async function submitExp() {
  const roleEn = document.getElementById('a-exp-role-en').value.trim();
  const roleAr = document.getElementById('a-exp-role-ar').value.trim();
  const company = document.getElementById('a-exp-company').value.trim();
  const period = document.getElementById('a-exp-period').value.trim();
  const descEn = document.getElementById('a-exp-desc-en').value.trim();
  const descAr = document.getElementById('a-exp-desc-ar').value.trim();
  const rawBulletsEn = document.getElementById('a-exp-bullets-en').value.trim();
  const rawBulletsAr = document.getElementById('a-exp-bullets-ar').value.trim();
  const logo = document.getElementById('a-exp-logo').value.trim();

  if (!roleEn || !company) { aToast('Please fill Role and Company!'); return; }

  const bulletsEn = rawBulletsEn ? rawBulletsEn.split('\n').map(s => s.trim().replace(/^[-*•]\s*/, '')).filter(Boolean) : [];
  const bulletsAr = rawBulletsAr ? rawBulletsAr.split('\n').map(s => s.trim().replace(/^[-*•]\s*/, '')).filter(Boolean) : [];

  let items = await getTableData('experiences', 'E_DATA');
  let id = editingExpId || Date.now().toString();

  if (editingExpId) {
    const idx = items.findIndex(x => x.id === id);
    if (idx !== -1) {
      items[idx] = { ...items[idx], roleEn, roleAr, company, period, descEn, descAr, bulletsEn, bulletsAr, logo };
    }
  } else {
    items.push({ id, num: String(items.length).padStart(2, '0'), roleEn, roleAr, company, period, descEn, descAr, bulletsEn, bulletsAr, logo });
  }

  await saveTableData('experiences', 'E_DATA', items);
  resetExpForm();
  await renderAdminListGeneric('exp');
  if (typeof renderExtraExperiences === 'function') renderExtraExperiences();
  aToast('تم حفظ الخبرة!');
}

function editExp(id, items) {
  const e = items.find(x => x.id === id);
  if (!e) return;
  editingExpId = e.id;
  document.getElementById('a-exp-role-en').value = e.roleEn || '';
  document.getElementById('a-exp-role-ar').value = e.roleAr || '';
  document.getElementById('a-exp-company').value = e.company || '';
  document.getElementById('a-exp-period').value = e.period || '';
  document.getElementById('a-exp-desc-en').value = e.descEn || '';
  document.getElementById('a-exp-desc-ar').value = e.descAr || '';
  document.getElementById('a-exp-bullets-en').value = (e.bulletsEn || []).join('\n');
  document.getElementById('a-exp-bullets-ar').value = (e.bulletsAr || []).join('\n');
  document.getElementById('a-exp-logo').value = e.logo || '';

  document.getElementById('a-exp-submit-btn').textContent = 'تحديث الخبرة 🔄';
  document.getElementById('a-exp-cancel-btn').style.display = 'block';
  document.getElementById('a-exp-title-txt').textContent = 'تعديل الخبرة 📝';
}

function resetExpForm() {
  ['a-exp-role-en', 'a-exp-role-ar', 'a-exp-company', 'a-exp-period', 'a-exp-desc-en', 'a-exp-desc-ar', 'a-exp-bullets-en', 'a-exp-bullets-ar', 'a-exp-logo'].forEach(id => {
    document.getElementById(id).value = '';
  });
  editingExpId = null;
  document.getElementById('a-exp-submit-btn').textContent = 'حفظ الخبرة 💾';
  document.getElementById('a-exp-cancel-btn').style.display = 'none';
  document.getElementById('a-exp-title-txt').textContent = 'إضافة خبرة جديدة 💼';
}

// 5. SKILLS CRUD
let editingSkillId = null;

async function submitSkill() {
  const name = document.getElementById('a-skill-name').value.trim();
  const cat = document.getElementById('a-skill-cat').value;
  const icon = document.getElementById('a-skill-icon').value.trim();

  if (!name || !icon) { aToast('Please fill Name and Icon!'); return; }

  let items = await getTableData('skills', 'S_DATA');
  let id = editingSkillId || Date.now().toString();

  if (editingSkillId) {
    const idx = items.findIndex(x => x.id === id);
    if (idx !== -1) {
      items[idx] = { ...items[idx], name, cat, icon };
    }
  } else {
    items.push({ id, num: String(items.length).padStart(2, '0'), name, cat, icon });
  }

  await saveTableData('skills', 'S_DATA', items);
  resetSkillForm();
  await renderAdminListGeneric('skills');
  if (typeof renderExtraSkills === 'function') renderExtraSkills();
  aToast('تم حفظ المهارة!');
}

function editSkill(id, items) {
  const s = items.find(x => x.id === id);
  if (!s) return;
  editingSkillId = s.id;
  document.getElementById('a-skill-name').value = s.name || '';
  document.getElementById('a-skill-cat').value = s.cat || 'frontend';
  document.getElementById('a-skill-icon').value = s.icon || '';

  document.getElementById('a-skill-submit-btn').textContent = 'تحديث المهارة 🔄';
  document.getElementById('a-skill-cancel-btn').style.display = 'block';
  document.getElementById('a-skill-title-txt').textContent = 'تعديل المهارة 📝';
}

function resetSkillForm() {
  document.getElementById('a-skill-name').value = '';
  document.getElementById('a-skill-cat').value = 'frontend';
  document.getElementById('a-skill-icon').value = '';
  editingSkillId = null;
  document.getElementById('a-skill-submit-btn').textContent = 'حفظ المهارة 💾';
  document.getElementById('a-skill-cancel-btn').style.display = 'none';
  document.getElementById('a-skill-title-txt').textContent = 'إضافة مهارة جديدة ⚡';
}

// 6. GENERIC LIST RENDERER
async function renderAdminListGeneric(type) {
  let listId, table, fbKey, editFn, resetFn, sortInstanceVar;
  if (type === 'certs') { listId = 'adm-cert-list'; table = 'certificates'; fbKey = 'C_DATA'; editFn = editCert; resetFn = resetCertForm; sortInstanceVar = 'adminCertSortable'; }
  if (type === 'exp') { listId = 'adm-exp-list'; table = 'experiences'; fbKey = 'E_DATA'; editFn = editExp; resetFn = resetExpForm; sortInstanceVar = 'adminExpSortable'; }
  if (type === 'skills') { listId = 'adm-skill-list'; table = 'skills'; fbKey = 'S_DATA'; editFn = editSkill; resetFn = resetSkillForm; sortInstanceVar = 'adminSkillSortable'; }

  const list = document.getElementById(listId);
  if (!list) return;

  const items = await getTableData(table, fbKey);
  if (!items.length) {
    list.innerHTML = '<div style="text-align:center;padding:30px;color:var(--text3);font-size:14px">لا يوجد عناصر مسجلة حتى الآن.</div>';
    return;
  }

  list.innerHTML = '';
  const template = document.getElementById('admin-generic-item-template');
  
  items.forEach(item => {
    const clone = template.content.cloneNode(true);
    const imgEl = clone.querySelector('.admin-item-img');
    const titleEl = clone.querySelector('.admin-item-title');
    const subEl = clone.querySelector('.admin-item-sub');

    if (type === 'certs') {
      titleEl.textContent = item.title;
      subEl.textContent = item.issuer;
      if (item.img) { imgEl.src = item.img; imgEl.style.display = 'block'; }
    } else if (type === 'exp') {
      titleEl.textContent = item.roleEn + ' @ ' + item.company;
      subEl.textContent = item.period;
      if (item.logo) { imgEl.src = item.logo; imgEl.style.display = 'block'; }
    } else if (type === 'skills') {
      titleEl.textContent = item.name;
      subEl.textContent = item.cat;
      if (item.icon && (item.icon.startsWith('http') || item.icon.startsWith('data:'))) {
        imgEl.src = item.icon;
        imgEl.style.display = 'block';
      } else {
        imgEl.style.display = 'none';
      }
    }

    clone.querySelector('.admin-item-edit-btn').addEventListener('click', () => editFn(item.id, items));
    clone.querySelector('.admin-item-del-btn').addEventListener('click', async () => {
      if (!confirm('هل أنت متأكد من الحذف؟')) return;
      await deleteTableItem(table, item.id);
      const filtered = items.filter(x => x.id !== item.id);
      filtered.forEach((x, i) => x.num = String(i).padStart(2, '0'));
      await saveTableData(table, fbKey, filtered);
      
      if ((type === 'certs' && editingCertId === item.id) || 
          (type === 'exp' && editingExpId === item.id) || 
          (type === 'skills' && editingSkillId === item.id)) {
        resetFn();
      }
      
      await renderAdminListGeneric(type);
      if (type === 'certs' && typeof renderExtraCertificates === 'function') renderExtraCertificates();
      if (type === 'exp' && typeof renderExtraExperiences === 'function') renderExtraExperiences();
      if (type === 'skills' && typeof renderExtraSkills === 'function') renderExtraSkills();
      aToast('تم المسح بنجاح!');
    });

    list.appendChild(clone);
  });

  if (typeof Sortable !== 'undefined') {
    if (window[sortInstanceVar]) window[sortInstanceVar].destroy();
    window[sortInstanceVar] = Sortable.create(list, {
      handle: '.drag-handle',
      animation: 150,
      onEnd: async function (evt) {
        if (evt.oldIndex === evt.newIndex) return;
        let freshItems = await getTableData(table, fbKey);
        const movedItem = freshItems.splice(evt.oldIndex, 1)[0];
        freshItems.splice(evt.newIndex, 0, movedItem);
        freshItems.forEach((x, i) => x.num = String(i).padStart(2, '0'));
        await saveTableData(table, fbKey, freshItems);
        
        if (type === 'certs' && typeof renderExtraCertificates === 'function') renderExtraCertificates();
        if (type === 'exp' && typeof renderExtraExperiences === 'function') renderExtraExperiences();
        if (type === 'skills' && typeof renderExtraSkills === 'function') renderExtraSkills();
      }
    });
  }
}
async function renderExtraExperiences() {
  const exps = await getTableData('experiences', 'E_DATA');
  if (!exps || !exps.length) return;
  const tl = document.querySelector('.exp-timeline');
  if (!tl) return;
  
  // Remove previously added extra nodes to prevent duplicates
  document.querySelectorAll('.extra-exp-item').forEach(e => e.remove());

  const isAr = document.documentElement.lang === 'ar';
  const esc = (str) => {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, t => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'}[t]));
  };
  
  exps.forEach((p, idx) => {
    const item = document.createElement('div');
    item.className = 'exp-item extra-exp-item reveal reveal-right active'; // Make them visible initially
    const role = esc(isAr ? (p.roleAr || p.roleEn) : p.roleEn);
    const desc = esc(isAr ? (p.descAr || p.descEn) : p.descEn);
    const bullets = isAr ? (p.bulletsAr && p.bulletsAr.length ? p.bulletsAr : p.bulletsEn) : p.bulletsEn;
    const comp = esc(p.company);
    const period = esc(p.period);
    
    let bulletsHtml = '';
    if (bullets && bullets.length) {
      bulletsHtml = '<div class="exp-bullets">' + bullets.map(b => 
        '<div class="exp-bullet"><i data-lucide="check" class="exp-bullet-icon"></i><span>' + esc(b) + '</span></div>'
      ).join('') + '</div>';
    }

    item.innerHTML = `
      <div class="exp-dot"></div>
      <div class="exp-card">
        <div class="exp-head">
          <div style="display: flex; gap: 16px; align-items: center; flex: 1; min-width: 0; flex-wrap: wrap;">
            <div class="exp-logo-wrap">
              ${p.logo ? `<img src="${esc(p.logo)}" alt="Logo" loading="lazy" width="64" height="64">` : ''}
            </div>
            <div style="flex: 1; min-width: 0;">
              <div class="exp-period">
                <i data-lucide="calendar" class="exp-period-icon"></i>
                <span>${period}</span>
              </div>
              <div class="exp-role"><span>${role}</span></div>
              <div class="exp-company">${comp}</div>
            </div>
          </div>
        </div>
        ${desc ? `<p class="exp-desc"><span>${desc}</span></p>` : ''}
        ${bulletsHtml}
      </div>
    `;
    tl.appendChild(item);
  });
  if (window.lucide) lucide.createIcons();
}

async function renderExtraSkills() {
  const skills = await getTableData('skills', 'S_DATA');
  if (!skills || !skills.length) return;
  
  document.querySelectorAll('.extra-skill-item').forEach(e => e.remove());

  const esc = (str) => {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, t => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'}[t]));
  };

  skills.forEach(p => {
    let gridSelector = '';
    if (p.cat === 'frontend') gridSelector = '#skills .skills-grid .skill-category:nth-child(1) .skill-list';
    else if (p.cat === 'backend') gridSelector = '#skills .skills-grid .skill-category:nth-child(2) .skill-list';
    else if (p.cat === 'tools') gridSelector = '#skills .skills-grid .skill-category:nth-child(3) .skill-list';
    else gridSelector = '#skills .skills-grid .skill-category:nth-child(4) .skill-list';

    const list = document.querySelector(gridSelector);
    if (!list) return;

    const li = document.createElement('li');
    li.className = 'extra-skill-item';
    let iconHtml = '';
    if (p.icon && (p.icon.startsWith('http') || p.icon.startsWith('data:'))) {
      iconHtml = `<img src="${esc(p.icon)}" style="width:20px;height:20px;object-fit:contain" />`;
    } else {
      iconHtml = `<i data-lucide="${esc(p.icon || 'code')}"></i>`;
    }
    
    li.innerHTML = `<div class="skill-name">${iconHtml}<span>${esc(p.name)}</span></div>`;
    list.appendChild(li);
  });
  if (window.lucide) lucide.createIcons();
}

// Ensure these render on page load
document.addEventListener('DOMContentLoaded', () => {
  if (typeof renderExtraExperiences === 'function') renderExtraExperiences();
  if (typeof renderExtraSkills === 'function') renderExtraSkills();
});
async function renderExtraCertificates() {
  const certs = await getTableData('certificates', 'C_DATA');
  if (!certs || !certs.length) return;

  const track = document.querySelector('.cert-track');
  const dotsContainer = document.querySelector('.cert-nav');
  if (!track || !dotsContainer) return;

  // Remove existing extra certs to prevent duplicates
  document.querySelectorAll('.extra-cert-card').forEach(e => e.remove());
  document.querySelectorAll('.extra-cert-dot').forEach(e => e.remove());

  const esc = (str) => {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, t => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'}[t]));
  };

  certs.forEach((p, index) => {
    // 1. Create Card
    const card = document.createElement('div');
    card.className = 'cert-card extra-cert-card';
    card.setAttribute('role', 'group');
    card.setAttribute('aria-roledescription', 'slide');
    card.setAttribute('aria-label', p.title);
    
    card.innerHTML = `
      <div class="cert-img-wrap">
        <img src="${esc(p.img || 'https://via.placeholder.com/600x400')}" alt="${esc(p.title)}" class="cert-img" loading="lazy">
        <div class="cert-glow"></div>
      </div>
      <div class="cert-info">
        <h3 class="cert-title">${esc(p.title)}</h3>
        <p class="cert-issuer">${esc(p.issuer)}</p>
        <div class="cert-meta">
          <span class="cert-date"><i data-lucide="calendar"></i> ${esc(p.date)}</span>
          ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener" class="cert-link">Credential <i data-lucide="external-link"></i></a>` : ''}
        </div>
      </div>
    `;
    track.appendChild(card);

    // 2. Create Dot
    const dot = document.createElement('button');
    dot.className = 'cert-dot extra-cert-dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-selected', 'false');
    dot.setAttribute('aria-label', 'Go to slide');
    dot.setAttribute('data-cert-dot', '');
    dotsContainer.insertBefore(dot, document.querySelector('[data-cert-next]'));
  });

  if (window.lucide) lucide.createIcons();
  
  // Re-init carousel so it picks up the new DOM elements
  if (typeof window.initCertificateCarousel === 'function') {
    window.initCertificateCarousel();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof renderExtraCertificates === 'function') renderExtraCertificates();
});


