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
        const isMatch = cat === 'all' || (c.dataset.cat || '').split(' ').includes(cat);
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
          en: "Python analysis of sales data with Pandas, Matplotlib and Seaborn: data cleaning, exploratory analysis, and finding the top products and customer segments.",
          ar: "تحليل بيانات مبيعات بلغة Python باستخدام Pandas و Matplotlib و Seaborn: تنظيف البيانات، والتحليل الاستكشافي، وتحديد أفضل المنتجات وشرائح العملاء."
        },
        features: {
          en: [
            "Data cleaning and missing-value handling with Pandas",
            "Exploratory data analysis",
            "Charts with Matplotlib and Seaborn",
            "Top products and customer segments"
          ],
          ar: [
            "تنظيف البيانات ومعالجة القيم المفقودة باستخدام Pandas",
            "تحليل استكشافي للبيانات",
            "رسوم بيانية بـ Matplotlib و Seaborn",
            "أفضل المنتجات وشرائح العملاء"
          ]
        },
        tags: ["Python", "Pandas", "Matplotlib", "Seaborn", "Jupyter"],
        github: "https://github.com/Eng-MinaAshraf/sales-data-analysis",
        demo: null,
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
          en: "An interactive Power BI report over about 9,800 sales records, in four pages: overview, geography, customer segments and product performance.",
          ar: "تقرير Power BI تفاعلي على نحو 9,800 سجل مبيعات، في أربع صفحات: نظرة عامة، والمناطق الجغرافية، وشرائح العملاء، وأداء المنتجات."
        },
        features: {
          en: [
            "Sales map by US state",
            "Slicers by date, year and region",
            "Star-schema data model",
            "DAX measures, including Pareto share of sales"
          ],
          ar: [
            "خريطة للمبيعات حسب الولاية الأمريكية",
            "فلترة حسب التاريخ والسنة والمنطقة",
            "نموذج بيانات بتصميم Star Schema",
            "مقاييس DAX، منها تحليل Pareto للمبيعات"
          ]
        },
        tags: ["Power BI", "DAX", "Data Modeling", "Excel", "ETL"],
        github: "https://github.com/Eng-MinaAshraf/Superstore-data-analysis",
        demo: null,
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
          en: "A sales system built inside Excel with VBA: entry forms for invoices, customers and sales reps, cash and credit sales, collections, returns and discounts, and pivot-table dashboards with slicers.",
          ar: "نظام مبيعات داخل Excel باستخدام VBA: نماذج إدخال للفواتير والعملاء والمندوبين، وبيع نقدي وآجل، وتحصيل ومرتجعات وخصومات، ولوحات محورية بأدوات تصفية (Slicers)."
        },
        features: {
          en: [
            "Add, edit, search and delete invoices, customers and sales reps",
            "Cash and credit sales, collections, discounts and returns",
            "Dashboards by region, sales rep, customer and product",
            "Invoice printing"
          ],
          ar: [
            "إضافة وتعديل وبحث وحذف للفواتير والعملاء والمندوبين",
            "بيع نقدي وآجل، وتحصيل وخصومات ومرتجعات",
            "لوحات حسب المنطقة والمندوب والعميل والمنتج",
            "طباعة الفواتير"
          ]
        },
        tags: ["VBA", "Macros", "Excel", "Automation", "Dashboard"],
        github: "https://github.com/Eng-MinaAshraf/Sales-Performance-Analysis-System",
        demo: null,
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
          en: "Flutter screens based on the open-source Best-Flutter-UI-Templates by Mitesh Chodvadiya (MIT): hotel booking, fitness app, design course and onboarding animation.",
          ar: "شاشات Flutter مبنية على مشروع Best-Flutter-UI-Templates مفتوح المصدر لـ Mitesh Chodvadiya (رخصة MIT): حجز فنادق، وتطبيق لياقة، ودورات تصميم، وحركة تعريفية."
        },
        features: {
          en: [
            "Hotel booking screens",
            "Fitness app screens",
            "Design course screens",
            "Onboarding animation and custom drawer"
          ],
          ar: [
            "شاشات حجز فنادق",
            "شاشات تطبيق لياقة بدنية",
            "شاشات دورات تصميم",
            "حركة تعريفية (Onboarding) وقائمة جانبية مخصصة"
          ]
        },
        tags: ["Flutter", "Dart", "UI/UX", "Mobile Dev"],
        github: "https://github.com/Eng-MinaAshraf/Flutter-UI",
        demo: null,
        imgs: [
          "https://i.ibb.co/rGGtdSBS/Flutter1-1.png",
          "https://i.ibb.co/dwGGygNN/Flutter1-2.png"
        ]
      },
      5: {
        cat: { en: "Enterprise Systems", ar: "أنظمة المؤسسات" },
        title: { en: "Dental-ERP", ar: "نظام Dental-ERP" },
        desc: {
          en: "A web ERP for dental clinics built with Next.js, TypeScript, Prisma and MySQL: appointments, patient records and dental charting, inventory, billing, and AI-assisted tools.",
          ar: "نظام ERP على الويب لعيادات الأسنان مبني بـ Next.js و TypeScript و Prisma و MySQL: المواعيد، وسجلات المرضى ومخططات الأسنان، والمخزون، والفواتير، وأدوات مدعومة بالذكاء الاصطناعي."
        },
        features: {
          en: [
            "Appointment scheduling with AI no-show risk scoring",
            "Patient records, medical history and dental charting",
            "Inventory, purchase orders and low-stock alerts",
            "Invoices, payments and insurance claims"
          ],
          ar: [
            "جدولة المواعيد مع تقدير احتمال الغياب بالذكاء الاصطناعي",
            "سجلات المرضى والتاريخ المرضي ومخطط الأسنان",
            "المخزون وأوامر الشراء وتنبيهات النقص",
            "الفواتير والمدفوعات ومطالبات التأمين"
          ]
        },
        tags: ["Next.js", "Prisma", "MySQL", "Tailwind CSS", "AI Integration"],
        github: "https://github.com/Eng-MinaAshraf/Dental-ERP.git",
        demo: null,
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
          en: "A fashion-store app flow in Flutter: home and category tabs, product details, cart, delivery addresses, checkout and order screens, using sample product data.",
          ar: "تطبيق متجر أزياء بـ Flutter: الصفحة الرئيسية والأقسام، وتفاصيل المنتج، والسلة، وعناوين التوصيل، وشاشات الدفع والطلبات، ببيانات منتجات تجريبية."
        },
        features: {
          en: [
            "Category browsing, product details and recently viewed items",
            "Shopping cart limited by the quantity in stock",
            "Delivery address, checkout and order screens",
            "State management with Provider"
          ],
          ar: [
            "تصفح الأقسام وتفاصيل المنتج والمنتجات التي شوهدت مؤخراً",
            "سلة مشتريات تراعي الكمية المتاحة بالمخزون",
            "شاشات العنوان وإتمام الطلب ومتابعة الطلبات",
            "إدارة الحالة باستخدام Provider"
          ]
        },
        tags: ["Flutter", "Dart", "E-commerce", "Provider"],
        github: "https://github.com/Eng-MinaAshraf/Flutter-E-commerce-Fashion",
        demo: null,
        imgs: [
          "https://i.ibb.co/XxPv0ZqD/Flutter2.png",
          "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80"
        ]
      },
      7: {
        cat: { en: "Front-End Development", ar: "تطوير الواجهات الأمامية" },
        title: { en: "Tabibak System", ar: "نظام طبيبك" },
        desc: {
          en: "An Arabic, right-to-left medical booking front end in a single HTML file. Patients search doctors by specialty, book a time slot and track it by booking number, and a dashboard manages appointments and doctors. Data is stored in the browser (localStorage).",
          ar: "واجهة عربية لحجز المواعيد الطبية في ملف HTML واحد. يبحث المريض عن الأطباء حسب التخصص ويحجز موعداً ويتابعه برقم الحجز، وتدير لوحة التحكم المواعيد والأطباء. تُحفظ البيانات داخل المتصفح (localStorage)."
        },
        features: {
          en: [
            "Doctor search and filtering by specialty",
            "Time-slot booking with patient details and payment method",
            "Booking tracking by number",
            "Dashboard for appointments and for adding or removing doctors"
          ],
          ar: [
            "البحث عن الأطباء والفلترة حسب التخصص",
            "حجز موعد ببيانات المريض وطريقة الدفع",
            "متابعة حالة الحجز برقم الحجز",
            "لوحة لإدارة المواعيد وإضافة الأطباء وحذفهم"
          ]
        },
        tags: ["HTML", "CSS", "JavaScript", "localStorage"],
        github: "https://github.com/Eng-MinaAshraf/Tabibak",
        demo: null,
        imgs: [
          "https://i.ibb.co/sfypL6d/full1.png",
          "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=600&q=80"
        ]
      },
      8: {
        cat: { en: "Full-Stack Development", ar: "تطوير الفول ستاك" },
        title: { en: "AqarX — Real Estate", ar: "AqarX — منصة إدارة العقارات" },
        desc: {
          en: "A role-based real estate web app built with ASP.NET Core MVC, EF Core and SQL Server. Owners list properties with photos, admins approve them before they are published, and tenants search them or save a search to be notified of new matches.",
          ar: "تطبيق ويب عقاري بصلاحيات متعددة مبني بـ ASP.NET Core MVC و EF Core و SQL Server. يعرض الملاك عقاراتهم بالصور، ويعتمدها المسؤول قبل النشر، ويبحث المستأجرون فيها أو يحفظون بحثهم ليصلهم تنبيه بالمطابق الجديد."
        },
        features: {
          en: [
            "ASP.NET Core Identity with Admin, Owner and Tenant roles",
            "Search by property type, purpose, location and price range",
            "Admin approval before a listing is published",
            "Saved-search alerts that notify tenants of new matches"
          ],
          ar: [
            "صلاحيات المسؤول والمالك والمستأجر عبر ASP.NET Core Identity",
            "بحث بنوع العقار والغرض والموقع ونطاق السعر",
            "اعتماد المسؤول للإعلان قبل نشره",
            "تنبيهات للبحث المحفوظ تبلّغ المستأجر بالعقارات الجديدة المطابقة"
          ]
        },
        tags: ["ASP.NET Core MVC", "SQL Server", "EF Core", "C#", "Bootstrap"],
        github: "https://github.com/Eng-MinaAshraf/Real-Estate-Project",
        demo: null,
        video: "https://player.vimeo.com/video/1214271400?badge=0&autopause=0&autoplay=1&muted=1&loop=1",
        imgs: [
          "assets/projects/aqarx-landing.webp",
          "https://i.ibb.co/WN0w7RL2/Logo.png"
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
