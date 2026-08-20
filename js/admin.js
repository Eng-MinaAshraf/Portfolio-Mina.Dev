// ══ ADMIN ══
const AKEY = 'mina_projects';
const APASS = '1392005';
let adminOpen = false;
let editingId = null;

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
  document.body.style.overflow = 'hidden';

  // Refresh lucide icons inside login modal
  if (typeof lucide !== 'undefined') lucide.createIcons();

  ModalA11y.open(modal, closeAdminLogin, '#admin-password-input');
  setTimeout(() => passInput.focus(), 150);
};

window.closeAdminLogin = function () {
  const modal = document.getElementById('admin-login-modal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
  location.hash = '';
  ModalA11y.close(modal);
};

window.handleAdminLogin = function (e) {
  e.preventDefault();
  const passInput = document.getElementById('admin-password-input');
  const errEl = document.getElementById('admin-login-error');
  const modalContainer = document.querySelector('#admin-login-modal .modal-container');

  if (passInput.value === APASS) {
    sessionStorage.setItem('admin_ok', '1');
    closeAdminLogin();
    setTimeout(showAdminPanel, 400);
  } else {
    errEl.style.display = 'block';
    passInput.value = '';
    passInput.focus();

    // Add a premium shake animation to the modal container on error
    modalContainer.style.animation = 'shake 0.4s ease';
    setTimeout(() => {
      modalContainer.style.animation = '';
    }, 400);
  }
};

async function showAdminPanel() {
  const adm = document.getElementById('adm-ov');
  adm.style.opacity = '1';
  adm.style.visibility = 'visible';
  adm.style.pointerEvents = 'all';
  adm.querySelector('.adm-scroll').style.transform = 'scale(1) translateY(0)';
  document.body.style.overflow = 'hidden';
  adminOpen = true;
  editingId = null;
  resetAdminForm();
  await renderAdminList();
  fetchAnalytics();
  ModalA11y.open(adm, closeAdmin, '#a-en');
}

async function fetchAnalytics() {
  try {
    const res = await fetch('/api/analytics');
    if (!res.ok) throw new Error('API failed');
    const data = await res.json();
    const el = (id) => document.getElementById(id);
    if (el('stat-pageviews')) el('stat-pageviews').textContent = (data.pageviews || '--').toLocaleString();
    if (el('stat-visitors')) el('stat-visitors').textContent = (data.visitors || '--').toLocaleString();
    if (el('stat-cv')) el('stat-cv').textContent = (data.cvDownloads || '--').toLocaleString();
    if (el('stat-demo')) el('stat-demo').textContent = (data.demoClicks || '--').toLocaleString();
  } catch (e) {
    console.error('Failed to load analytics:', e);
  }

}

function closeAdmin() {
  const adm = document.getElementById('adm-ov');
  adm.style.opacity = '0';
  adm.style.visibility = 'hidden';
  adm.style.pointerEvents = 'none';
  adm.querySelector('.adm-scroll').style.transform = 'scale(0.95) translateY(20px)';
  document.body.style.overflow = '';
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
          'x-admin-pass': APASS // Custom header for Supabase RLS Security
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
          'x-admin-pass': APASS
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
    if (p.img) {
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
      ghLink.href = p.gh;
      ghLink.style.display = 'inline-flex';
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

