    // ══ PROJECT FILTER ══
    function filterProj(cat, btn) {
      document.querySelectorAll('.pf-btn').forEach(b => {
        b.classList.remove('act');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('act');
      btn.setAttribute('aria-pressed', 'true');
      let visibleIdx = 0;
      document.querySelectorAll('.proj-card').forEach(c => {
        const isMatch = (cat === 'all' || c.dataset.cat === cat);
        if (!isMatch) {
          c.style.opacity = '0';
          c.style.transform = 'scale(0.85) translateY(15px)';
          setTimeout(() => {
            if (c.style.opacity === '0') {
              c.style.display = 'none';
            }
          }, 400);
        } else {
          c.style.display = 'flex';
          c.style.opacity = '0';
          c.style.transform = 'scale(0.85) translateY(15px)';
          c.offsetHeight; // Force reflow
          const delay = window.prefersReducedMotion() ? 0 : 50 + (visibleIdx * 150);
          setTimeout(() => {
            c.style.opacity = '1';
            c.style.transform = 'scale(1) translateY(0)';
          }, delay);
          visibleIdx++;
        }
      });
    }

    /* ── Project image slider ── */
    document.querySelectorAll('.proj-img-slider').forEach(function (wrap) {
      var raw = wrap.getAttribute('data-imgs');
      if (!raw) return;
      try { var imgs = JSON.parse(raw); } catch (e) { return; }
      if (imgs.length < 2) return;
      var img = wrap.querySelector('.proj-img');
      var dots = wrap.querySelectorAll('.dot');
      var idx = 0;
      var timer = null;

      function goTo(n) {
        idx = (n + imgs.length) % imgs.length;
        img.style.opacity = '0';
        setTimeout(function () {
          img.src = imgs[idx];
          img.style.opacity = '1';
        }, 220);
        dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
      }

      img.style.transition = 'opacity .22s, transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)';

      dots.forEach(function (d, i) {
        d.addEventListener('click', function () { clearInterval(timer); goTo(i); startAuto(); });
      });

      function startAuto() {
        clearInterval(timer);
        if (window.prefersReducedMotion && window.prefersReducedMotion()) return;
        timer = setInterval(function () { goTo(idx + 1); }, 5000);
      }

      wrap.addEventListener('mouseenter', function () { clearInterval(timer); });
      wrap.addEventListener('mouseleave', startAuto);

      if ('IntersectionObserver' in window) {
        const sliderObs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) startAuto();
            else clearInterval(timer);
          });
        }, { threshold: 0.2 });
        sliderObs.observe(wrap);
      } else {
        startAuto();
      }
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) clearInterval(timer);
        else startAuto();
      });
    });

    // ═══ PROJECT DATA & MODAL LOGIC ═══
    const projectData = {
      1: {
        cat: { en: "Data Analysis", ar: "تحليل البيانات" },
        title: { en: "Sales Data Analysis", ar: "تحليل بيانات المبيعات" },
        desc: {
          en: "An end-to-end Python data analysis pipeline focused on sales transaction databases. Processes dirty raw data, runs advanced exploratory data analysis (EDA), aggregates performance indicators, and generates polished reports to identify high-margin regions and seasonal purchasing patterns.",
          ar: "نظام متكامل لتحليل بيانات المبيعات باستخدام لغة بايثون. يقوم بمعالجة البيانات الخام، وإجراء استكشافات متقدمة للبيانات، وتجميع مؤشرات الأداء، وإنشاء تقارير تفصيلية لتحديد المناطق الجغرافية الأكثر ربحية والأنماط الموسمية للشراء."
        },
        features: {
          en: [
            "Data cleaning and missing value handling with Pandas",
            "Statistical correlation and exploratory analysis",
            "Visual distribution of product sales using Seaborn",
            "Automated PDF reporting for business stakeholders"
          ],
          ar: [
            "تنظيف ومعالجة البيانات والقيم المفقودة باستخدام Pandas",
            "إجراء التحليل الإحصائي وارتباط المتغيرات",
            "تصور بياني لتوزيع مبيعات المنتجات باستخدام Seaborn",
            "توليد تقارير تلقائية بصيغة PDF لأصحاب الأعمال"
          ]
        },
        tags: ["Python", "Pandas", "Matplotlib", "Seaborn", "Jupyter"],
        github: "https://github.com/Eng-MinaAshraf/sales-data-analysis",
        demo: "https://github.com/Eng-MinaAshraf/sales-data-analysis",
        imgs: [
          "https://i.ibb.co/d0XbhHjy/Data-Analysis-with-Python.webp",
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80"
        ]
      },
      2: {
        cat: { en: "BI & Analytics", ar: "ذكاء الأعمال والتحليلات" },
        title: { en: "Superstore Dashboard", ar: "لوحة بيانات المتجر" },
        desc: {
          en: "A professional, interactive Power BI business intelligence dashboard tracking sales, profit margins, and order fulfillment. Implements dynamic cohort filtering, geospatial sales distribution, and customer acquisition metrics utilizing custom DAX formulas.",
          ar: "لوحة معلومات تفاعلية احترافية بـ Power BI لتتبع المبيعات وهامش الأرباح وتلبية الطلبات. يوفر تصفية ديناميكية للمجموعات، وتوزيع مبيعات جغرافي، ومؤشرات اكتساب العملاء باستخدام معادلات DAX متقدمة."
        },
        features: {
          en: [
            "Interactive geospatial sales distribution maps",
            "Dynamic cohort and customer category filtering",
            "Optimized star-schema relational data model",
            "Advanced DAX measures for profit margin tracking"
          ],
          ar: [
            "خرائط تفاعلية للتوزيع الجغرافي للمبيعات",
            "تصفية ديناميكية لمجموعات وفئات العملاء",
            "نموذج بيانات علائقي محسن (Star-Schema)",
            "معايير DAX متقدمة لحساب وتتبع هوامش الأرباح"
          ]
        },
        tags: ["Power BI", "DAX", "Data Modeling", "Excel", "ETL"],
        github: "https://github.com/Eng-MinaAshraf/Superstore-data-analysis",
        demo: "https://github.com/Eng-MinaAshraf/Superstore-data-analysis",
        imgs: [
          "https://i.ibb.co/kgpWT6f2/Data-2.png",
          "https://i.ibb.co/ZpR3K2FZ/Data-2-1.png",
          "https://i.ibb.co/7NzKSdPV/Data-2-2.png"
        ]
      },
      3: {
        cat: { en: "Excel Automation", ar: "أتمتة إكسل" },
        title: { en: "Sales Performance System", ar: "نظام أداء المبيعات" },
        desc: {
          en: "An automated sales tracking and analytics system designed directly inside Microsoft Excel using VBA macros. Automates repetitive data importing tasks, generates clean interactive chart sheets, and compiles representative KPIs to optimize management decision speeds.",
          ar: "نظام مؤتمت بالكامل لتتبع وتحليل المبيعات مبني داخل Microsoft Excel باستخدام ماكرو VBA. يسهل استيراد البيانات، ويقوم بتوليد مخططات ورسوم بيانية تفاعلية، ويجمع مؤشرات الأداء الرئيسية لتسريع القرارات الإدارية."
        },
        features: {
          en: [
            "Fully automated data extraction and cleaning via VBA",
            "Dynamic interactive KPI dashboard tabs",
            "One-click PDF invoice generation and export",
            "Optimized Excel speed utilizing custom macros"
          ],
          ar: [
            "استخراج وتنظيف تلقائي للبيانات بضغطة زر عبر VBA",
            "لوحات تفاعلية ديناميكية لمؤشرات الأداء",
            "توليد وتصدير الفواتير بصيغة PDF بنقرة واحدة",
            "تحسين سرعة معالجة الملفات الكبيرة بماكرو خاص"
          ]
        },
        tags: ["VBA", "Macros", "Excel", "Automation", "Dashboard"],
        github: "https://github.com/Eng-MinaAshraf/Sales-Performance-Analysis-System",
        demo: "https://github.com/Eng-MinaAshraf/Sales-Performance-Analysis-System",
        imgs: [
          "https://i.ibb.co/DHmB18Cj/Data2.png",
          "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80"
        ]
      },
      4: {
        cat: { en: "Mobile App Development", ar: "تطوير تطبيقات الهاتف" },
        title: { en: "Flutter UI Templates", ar: "قوالب واجهات فلاتر" },
        desc: {
          en: "A robust and reusable collection of high-fidelity Flutter mobile UI components and templates. Engineered with responsive widgets, customizable animations, clean theme variables (dark/light), and clean layout structures to bootstrap development speeds.",
          ar: "مجموعة شاملة وقابلة لإعادة الاستخدام من قوالب وواجهات مستخدم Flutter عالية الدقة. مصممة بـ widgets مرنة، وتأثيرات حركية مخصصة، ومتغيرات ثيمات واضحة (داكن/فاتح)، لرفع سرعة تطوير التطبيقات."
        },
        features: {
          en: [
            "Modular, clean and reusable design systems",
            "Responsive widget layouts for both phone and tablet",
            "Dynamic theme switching support built-in",
            "Fluid animations and smooth page transitions"
          ],
          ar: [
            "نظام تصميم مجزأ ونظيف وقابل لإعادة الاستخدام",
            "واجهات متجاوبة بالكامل للهواتف والأجهزة اللوحية",
            "دعم مدمج للتبديل الديناميكي بين المظهر الداكن والفاتح",
            "تأثيرات حركية انسيابية وانتقالات صفحات فائقة النعومة"
          ]
        },
        tags: ["Flutter", "Dart", "UI/UX", "Mobile Dev", "Responsive"],
        github: "https://github.com/Eng-MinaAshraf/Flutter-UI",
        demo: "https://github.com/Eng-MinaAshraf/Flutter-UI",
        imgs: [
          "https://i.ibb.co/rGGtdSBS/Flutter1-1.png",
          "https://i.ibb.co/dwGGygNN/Flutter1-2.png"
        ]
      },
      5: {
        cat: { en: "Enterprise Systems", ar: "أنظمة المؤسسات" },
        title: { en: "Dental-ERP", ar: "نظام Dental-ERP" },
        desc: {
          en: "An advanced, web-based Dental Hospital Enterprise Resource Planning (ERP) platform. Designed for appointment scheduling, patient records maintenance, inventory management, billing, and integrated AI tools for smart appointment recommendations.",
          ar: "منصة ويب متقدمة لإدارة موارد مستشفيات وعيادات الأسنان (ERP). تتيح حجز وجدولة المواعيد، وإدارة السجلات الطبية للمرضى، وتتبع المستلزمات الطبية، والفوترة، مع دمج أدوات ذكاء اصطناعي ذكية للتوصيات."
        },
        features: {
          en: [
            "AI-driven appointment availability matching",
            "Comprehensive patient medical history profiles",
            "Inventory tracking with real-time low-stock alerts",
            "Secure billing systems with invoice generation"
          ],
          ar: [
            "تنسيق ذكي للمواعيد المتاحة باستخدام الذكاء الاصطناعي",
            "سجلات طبية وتاريخ مرضي شامل لكل مريض",
            "تتبع المستودعات والمستلزمات مع تنبيهات نقص المخزون",
            "نظام فوترة آمن ومتطور مع إصدار فوري للفواتير"
          ]
        },
        tags: ["Next.js", "Prisma", "MySQL", "Tailwind CSS", "AI Integration"],
        github: "https://github.com/Eng-MinaAshraf/Dental-ERP.git",
        demo: "https://github.com/Eng-MinaAshraf/Dental-ERP.git",
        imgs: [
          "https://i.ibb.co/XxFMm2ZX/dental_erp_cover.png",
          "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=600&q=80"
        ]
      },
      6: {
        cat: { en: "Mobile App Development", ar: "تطوير تطبيقات الهاتف" },
        title: { en: "Fashion E-commerce App", ar: "تطبيق متجر أزياء" },
        desc: {
          en: "A modern, responsive e-commerce mobile application built on Flutter. Implements elegant product listing grids, visual shopping carts, profile management, and smooth payment gateway checkouts optimized for mobile touch inputs.",
          ar: "تطبيق تجارة إلكترونية عصري ومتجاوب للهواتف مبني بـ Flutter. يوفر قوائم منتجات مميزة، وسلة تسوق ذكية، وإدارة الملف الشخصي، مع تدفق سلس لإتمام عمليات الدفع الإلكتروني."
        },
        features: {
          en: [
            "Sleek visual product search and grid layout",
            "Stateful dynamic shopping cart and wishlist management",
            "Secure, responsive user authentication",
            "Smooth animations on product category switching"
          ],
          ar: [
            "عرض وتصفح أنيق للمنتجات مع بحث سريع",
            "إدارة ديناميكية لسلة المشتريات وقائمة الرغبات",
            "تسجيل دخول ومصادقة مستخدمين آمنة ومتجاوبة",
            "حركات انتقالية انسيابية عند التبديل بين فئات الأزياء"
          ]
        },
        tags: ["Flutter", "Dart", "E-commerce", "State Management", "REST API"],
        github: "https://github.com/Eng-MinaAshraf/Flutter-E-commerce-Fashion",
        demo: "https://github.com/Eng-MinaAshraf/Flutter-E-commerce-Fashion",
        imgs: [
          "https://i.ibb.co/XxPv0ZqD/Flutter2.png",
          "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80"
        ]
      },
      7: {
        cat: { en: "Full-Stack Development", ar: "تطوير الفول ستاك" },
        title: { en: "Tabibak System", ar: "نظام طبيبك" },
        desc: {
          en: "A comprehensive medical appointment booking system linking patients with specialized clinics and doctors. Enables medical appointment bookings, physician panel management, custom clinical scheduling, and detailed patient record tracking.",
          ar: "نظام متكامل لحجز المواعيد الطبية يربط المرضى بالعيادات والأطباء المتخصصين. يتيح جدولة المواعيد، وإدارة جداول عمل الأطباء، وتتبع زيارات المرضى وسجلاتهم الطبية."
        },
        features: {
          en: [
            "Patient registration and dashboard management",
            "Interactive calendars showing real-time doctor availability",
            "Secure medical prescription distribution",
            "Clean, responsive front-end dashboard UI"
          ],
          ar: [
            "تسجيل حسابات المرضى وإدارة لوحة التحكم الخاصة بهم",
            "جداول تقويم تفاعلية تعرض المواعيد المتاحة للأطباء لحظياً",
            "توزيع وإصدار الوصفات الطبية بشكل آمن",
            "واجهة مستخدم متجاوبة ونظيفة تماماً للوحة التحكم"
          ]
        },
        tags: ["HTML", "CSS", "JavaScript", "SQL", "Full-Stack"],
        github: "https://github.com/Eng-MinaAshraf/Tabibak",
        demo: "https://github.com/Eng-MinaAshraf/Tabibak",
        imgs: [
          "https://i.ibb.co/sfypL6d/full1.png",
          "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=600&q=80"
        ]
      },
      8: {
        cat: { en: "Full-Stack Development", ar: "تطوير الفول ستاك" },
        title: { en: "AqarX — Real Estate", ar: "AqarX — منصة إدارة العقارات" },
        desc: {
          en: "A full-featured, role-based real estate web platform built with ASP.NET Core MVC. Connecting Owners, Tenants, and Admins in one integrated ecosystem for listing, discovering, booking, and managing properties.",
          ar: "تطبيق ويب متكامل لإدارة العقارات مبني بـ ASP.NET Core MVC، يربط بين الملاك والمستأجرين والمسؤولين في نظام واحد متكامل لعرض واستكشاف وحجز وإدارة العقارات."
        },
        features: {
          en: [
            "Advanced multi-criteria property search and filtering",
            "Secure owner and agent profile portals",
            "Interactive property image upload and management",
            "Highly optimized SQL queries for rapid search times"
          ],
          ar: [
            "بحث وفلترة عقارات متطورة بعدة معايير تصفية",
            "بوابات حسابات آمنة للملاك والوكلاء العقاريين",
            "رفع وإدارة صور العقارات بشكل متكامل وتفاعلي",
            "استعلامات SQL محسنة لضمان استجابة وعرض فوري"
          ]
        },
        tags: ["ASP.NET Core MVC", "SQL Server", "EF Core", "C#", "Bootstrap"],
        github: "https://github.com/Eng-MinaAshraf/Real-Estate-Project",
        demo: null,
        video: "https://player.vimeo.com/video/1214271400?badge=0&autopause=0&autoplay=1&muted=1&loop=1",
        imgs: [
          "https://i.ibb.co/WN0w7RL2/Logo.png",
          "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=600&q=80"
        ]
      }
    };
    window.projectData = projectData;
    window.filterProj = filterProj;

    function extractVideoSrc(video) {
      if (!video) return '';
      if (/^https:\/\/(player\.vimeo\.com|www\.youtube\.com|youtube\.com|www\.youtube-nocookie\.com)\//i.test(video)) {
        return video;
      }
      const match = String(video).match(/src=["'](https:\/\/(?:player\.vimeo\.com|www\.youtube\.com|www\.youtube-nocookie\.com)[^"']+)["']/i);
      return match ? match[1].replace(/&amp;/g, '&') : '';
    }

    function openVideoModal(videoHtml) {
      const modal = document.getElementById('video-modal');
      const content = document.getElementById('video-modal-content');
      const src = extractVideoSrc(videoHtml);
      content.replaceChildren();
      if (!src) return;
      const wrap = document.createElement('div');
      wrap.style.cssText = 'padding:56.25% 0 0 0;position:relative;';
      const iframe = document.createElement('iframe');
      iframe.src = src;
      iframe.title = 'Project video';
      iframe.allow = 'autoplay; fullscreen; picture-in-picture';
      iframe.setAttribute('allowfullscreen', '');
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;border:0;';
      wrap.appendChild(iframe);
      content.appendChild(wrap);
      modal.classList.add('active');
      ModalA11y.open(modal, closeVideoModal, '[aria-label="Close Video"]');
    }
    function closeVideoModal() {
      const modal = document.getElementById('video-modal');
      const content = document.getElementById('video-modal-content');
      modal.classList.remove('active');
      setTimeout(() => { content.replaceChildren(); }, 300);
      ModalA11y.close(modal);
    }
    window.openVideoModal = openVideoModal;
    window.closeVideoModal = closeVideoModal;

    (function loadPublicExtraProjects() {
      const grid = document.getElementById('extra-projects');
      if (!grid) return;
      const template = document.getElementById('extra-project-template');
      if (!template) return;
      const SUPABASE_URL = 'https://lhzqvrdopycmzlzilfrr.supabase.co';
      const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxoenF2cmRvcHljbXpsemlsZnJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcxODQ3NjAsImV4cCI6MjEwMjc2MDc2MH0.Y3Nqhf9cfzrcH9Oec3BcrHsSOEgIa5VGFPsxK6zHcBg';

      fetch(SUPABASE_URL + '/rest/v1/projects?select=*&order=num.asc', {
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY
        }
      }).then(function (res) {
        if (!res.ok) return [];
        return res.json();
      }).then(function (rows) {
        if (!Array.isArray(rows) || !rows.length) return;
        const isArActive = document.documentElement.lang === 'ar';
        grid.replaceChildren();
        rows.forEach(function (p) {
          const clone = template.content.cloneNode(true);
          const card = clone.querySelector('.proj-card');
          if (card && p.cat) card.dataset.cat = p.cat;
          const img = clone.querySelector('.proj-img-element');
          const noimg = clone.querySelector('.proj-noimg-element');
          if (img && p.img && /^https?:\/\//i.test(p.img)) {
            img.src = p.img;
            img.alt = (isArActive ? (p.nameAr || p.nameEn) : p.nameEn) || 'Project';
            img.style.display = 'block';
            if (noimg) noimg.style.display = 'none';
          }
          const badge = clone.querySelector('.badge-text');
          if (badge) badge.textContent = p.badge || '';
          const num = clone.querySelector('.num-text');
          if (num) {
            const rawNum = p.num || '';
            num.textContent = isArActive
              ? (window.translateNum ? window.translateNum(rawNum, true) : rawNum) + ' / مشروع'
              : rawNum + ' / PROJECT';
          }
          const nameText = clone.querySelector('.name-text');
          if (nameText) {
            const upperEn = (p.nameEn || '').toUpperCase();
            const upperAr = (p.nameAr || p.nameEn || '').toUpperCase();
            nameText.dataset.en = upperEn;
            nameText.dataset.ar = upperAr;
            nameText.textContent = isArActive ? upperAr : upperEn;
          }
          const descText = clone.querySelector('.desc-text');
          if (descText) {
            const descEn = p.descEn || '';
            const descAr = p.descAr || p.descEn || '';
            descText.dataset.en = descEn;
            descText.dataset.ar = descAr;
            descText.textContent = isArActive ? descAr : descEn;
          }
          grid.appendChild(clone);
        });
      }).catch(function (err) { console.warn('[projects] Supabase fetch failed:', err); });
    })();