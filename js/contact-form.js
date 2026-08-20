    // ══ COUNTRY CODE DROPDOWN ══
    (function() {
      const countries = [
        { flag: '🇪🇬', name: 'Egypt', code: '+20' },
        { flag: '🇸🇦', name: 'Saudi Arabia', code: '+966' },
        { flag: '🇦🇪', name: 'UAE', code: '+971' },
        { flag: '🇰🇼', name: 'Kuwait', code: '+965' },
        { flag: '🇶🇦', name: 'Qatar', code: '+974' },
        { flag: '🇧🇭', name: 'Bahrain', code: '+973' },
        { flag: '🇴🇲', name: 'Oman', code: '+968' },
        { flag: '🇯🇴', name: 'Jordan', code: '+962' },
        { flag: '🇱🇧', name: 'Lebanon', code: '+961' },
        { flag: '🇮🇶', name: 'Iraq', code: '+964' },
        { flag: '🇸🇾', name: 'Syria', code: '+963' },
        { flag: '🇵🇸', name: 'Palestine', code: '+970' },
        { flag: '🇱🇾', name: 'Libya', code: '+218' },
        { flag: '🇹🇳', name: 'Tunisia', code: '+216' },
        { flag: '🇩🇿', name: 'Algeria', code: '+213' },
        { flag: '🇲🇦', name: 'Morocco', code: '+212' },
        { flag: '🇸🇩', name: 'Sudan', code: '+249' },
        { flag: '🇾🇪', name: 'Yemen', code: '+967' },
        { flag: '🇺🇸', name: 'United States', code: '+1' },
        { flag: '🇬🇧', name: 'United Kingdom', code: '+44' },
        { flag: '🇩🇪', name: 'Germany', code: '+49' },
        { flag: '🇫🇷', name: 'France', code: '+33' },
        { flag: '🇮🇹', name: 'Italy', code: '+39' },
        { flag: '🇪🇸', name: 'Spain', code: '+34' },
        { flag: '🇹🇷', name: 'Turkey', code: '+90' },
        { flag: '🇮🇳', name: 'India', code: '+91' },
        { flag: '🇵🇰', name: 'Pakistan', code: '+92' },
        { flag: '🇨🇦', name: 'Canada', code: '+1' },
        { flag: '🇦🇺', name: 'Australia', code: '+61' },
        { flag: '🇧🇷', name: 'Brazil', code: '+55' },
        { flag: '🇳🇬', name: 'Nigeria', code: '+234' },
        { flag: '🇿🇦', name: 'South Africa', code: '+27' },
        { flag: '🇲🇾', name: 'Malaysia', code: '+60' },
        { flag: '🇮🇩', name: 'Indonesia', code: '+62' },
        { flag: '🇯🇵', name: 'Japan', code: '+81' },
        { flag: '🇰🇷', name: 'South Korea', code: '+82' },
        { flag: '🇨🇳', name: 'China', code: '+86' },
        { flag: '🇷🇺', name: 'Russia', code: '+7' },
        { flag: '🇳🇱', name: 'Netherlands', code: '+31' },
        { flag: '🇸🇪', name: 'Sweden', code: '+46' },
      ];

      const wrapper = document.getElementById('ccWrapper');
      const selected = document.getElementById('ccSelected');
      const dropdown = document.getElementById('ccDropdown');
      const list = document.getElementById('ccList');
      const search = document.getElementById('ccSearch');
      const flagEl = document.getElementById('ccFlag');
      const codeEl = document.getElementById('ccCode');
      let currentCode = '+20';
      let highlightIndex = -1;

      function renderList(filter) {
        const q = (filter || '').toLowerCase();
        const filtered = countries.filter(c =>
          c.name.toLowerCase().includes(q) || c.code.includes(q)
        );
        if (filtered.length === 0) {
          list.innerHTML = '<div class="cc-no-result">No results</div>';
          return;
        }
        list.innerHTML = filtered.map((c, i) => `
          <div class="cc-option ${c.code === currentCode ? 'active' : ''}" id="cc-opt-${i}" role="option" aria-selected="${c.code === currentCode}" tabindex="-1" data-code="${c.code}" data-flag="${c.flag}" data-name="${c.name}">
            <span class="cc-o-flag">${c.flag}</span>
            <span class="cc-o-name">${c.name}</span>
            <span class="cc-o-code">${c.code}</span>
          </div>
        `).join('');
        highlightIndex = -1;
      }

      renderList();

      // ── Roving keyboard highlight for arrow-key navigation ──
      function getOptions() {
        return Array.from(list.querySelectorAll('.cc-option'));
      }

      function setHighlight(idx) {
        const opts = getOptions();
        if (opts.length === 0) return;
        highlightIndex = ((idx % opts.length) + opts.length) % opts.length;
        opts.forEach((opt, i) => {
          const isHi = i === highlightIndex;
          opt.classList.toggle('active', isHi);
          if (isHi) {
            search.setAttribute('aria-activedescendant', opt.id);
            opt.scrollIntoView({ block: 'nearest' });
          }
        });
      }

      function selectOption(opt) {
        if (!opt) return;
        currentCode = opt.dataset.code;
        flagEl.textContent = opt.dataset.flag;
        codeEl.textContent = currentCode;
        closeDropdown();
        renderList();
        selected.focus();
      }

      function openDropdown() {
        wrapper.classList.add('open');
        selected.setAttribute('aria-expanded', 'true');
        search.value = '';
        renderList();
        setTimeout(() => search.focus(), 50);
      }

      function closeDropdown() {
        wrapper.classList.remove('open');
        selected.setAttribute('aria-expanded', 'false');
        search.removeAttribute('aria-activedescendant');
        highlightIndex = -1;
      }

      selected.addEventListener('click', (e) => {
        e.stopPropagation();
        wrapper.classList.contains('open') ? closeDropdown() : openDropdown();
      });

      selected.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!wrapper.classList.contains('open')) openDropdown();
        } else if (e.key === 'Escape' && wrapper.classList.contains('open')) {
          closeDropdown();
        }
      });

      search.addEventListener('input', () => renderList(search.value));
      search.addEventListener('click', (e) => e.stopPropagation());

      // ArrowUp/ArrowDown/Home/End/Enter/Escape navigation while the search field has focus
      search.addEventListener('keydown', (e) => {
        const opts = getOptions();
        switch (e.key) {
          case 'ArrowDown':
            e.preventDefault();
            if (opts.length) setHighlight(highlightIndex + 1);
            break;
          case 'ArrowUp':
            e.preventDefault();
            if (opts.length) setHighlight(highlightIndex - 1);
            break;
          case 'Home':
            if (opts.length) { e.preventDefault(); setHighlight(0); }
            break;
          case 'End':
            if (opts.length) { e.preventDefault(); setHighlight(opts.length - 1); }
            break;
          case 'Enter':
            e.preventDefault();
            if (highlightIndex >= 0 && opts[highlightIndex]) {
              selectOption(opts[highlightIndex]);
            } else if (opts.length === 1) {
              selectOption(opts[0]);
            }
            break;
          case 'Escape':
            e.preventDefault();
            closeDropdown();
            selected.focus();
            break;
          case 'Tab':
            closeDropdown();
            break;
        }
      });

      list.addEventListener('click', (e) => {
        const opt = e.target.closest('.cc-option');
        if (!opt) return;
        selectOption(opt);
      });

      list.addEventListener('mousemove', (e) => {
        const opt = e.target.closest('.cc-option');
        if (!opt) return;
        const opts = getOptions();
        const idx = opts.indexOf(opt);
        if (idx !== -1 && idx !== highlightIndex) setHighlight(idx);
      });

      document.addEventListener('click', (e) => {
        if (!wrapper.contains(e.target)) closeDropdown();
      });

      // Expose for form
      window.getCountryCode = () => currentCode;
    })();

    // ══ CONTACT FORM ══
    var _lastSubmitTime = 0;
    var _submitCooldown = 60000; // 60 seconds between submissions

    function sanitizeInput(str) {
      var div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    }

    async function handleForm(e) {
      e.preventDefault();
      var form = e.target;
      var btn = document.getElementById('cf-btn');
      var isAr = document.documentElement.lang === 'ar';

      // Honeypot check — if filled, silently pretend success
      var honeypot = document.getElementById('cf-website');
      if (honeypot && honeypot.value) {
        btn.textContent = isAr ? 'جارٍ الإرسال...' : 'Sending...';
        btn.disabled = true;
        setTimeout(function () {
          form.style.opacity = '0';
          form.style.transform = 'scale(0.9) translateY(-10px)';
          setTimeout(function () {
            var container = form.parentElement;
            container.innerHTML = '<div class="contact-success-card"><div class="success-icon-wrap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="28" height="28"><polyline points="20 6 9 17 4 12"></polyline></svg></div><h3 class="success-title">' + (isAr ? 'تم الإرسال بنجاح!' : 'Message Sent!') + '</h3><p class="success-msg">' + (isAr ? 'شكراً لتواصلك معي. سأرد عليك في أقرب وقت.' : 'Thank you! Your message has been received.') + '</p></div>';
          }, 400);
        }, 1500);
        return;
      }

      // Rate limiting
      var now = Date.now();
      if (now - _lastSubmitTime < _submitCooldown) {
        var remaining = Math.ceil((_submitCooldown - (now - _lastSubmitTime)) / 1000);
        var submitErr = document.getElementById('cf-submit-err');
        if (submitErr) {
          submitErr.querySelector('span:last-child').textContent = isAr
            ? 'الرجاء الانتظار ' + remaining + ' ثانية قبل إعادة الإرسال'
            : 'Please wait ' + remaining + ' seconds before sending again';
          submitErr.classList.add('show');
        }
        return;
      }

      var nameInput = document.getElementById('cf-name');
      var nameVal = nameInput.value.trim();
      var emailInput = document.getElementById('cf-email');
      var emailVal = emailInput.value.trim();
      var phoneInput = document.getElementById('cf-phone');
      var phoneNum = phoneInput.value.trim();
      var msgInput = document.getElementById('cf-msg');
      var msg = msgInput.value.trim();
      var countryCode = window.getCountryCode();

      var emailErr = document.getElementById('cf-email-err');
      var phoneErr = document.getElementById('cf-phone-err');
      var submitErr = document.getElementById('cf-submit-err');
      var hasError = false;

      // Reset errors
      emailErr.classList.remove('show');
      emailInput.classList.remove('input-error');
      emailInput.removeAttribute('aria-invalid');
      phoneErr.classList.remove('show');
      phoneInput.classList.remove('input-error');
      phoneInput.removeAttribute('aria-invalid');
      if (submitErr) submitErr.classList.remove('show');

      // Name validation (2-100 chars)
      if (nameVal.length < 2 || nameVal.length > 100) {
        if (submitErr) {
          submitErr.querySelector('span:last-child').textContent = isAr
            ? 'الاسم يجب أن يكون بين 2 و 100 حرف'
            : 'Name must be between 2 and 100 characters';
          submitErr.classList.add('show');
        }
        nameInput.focus();
        return;
      }

      // Email validation
      var emailRegex = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
      if (!emailRegex.test(emailVal)) {
        emailErr.classList.add('show');
        emailInput.classList.add('input-error');
        emailInput.setAttribute('aria-invalid', 'true');
        emailInput.focus();
        hasError = true;
      }

      // WhatsApp number validation
      var phoneClean = phoneNum.replace(/[\s\-]/g, '');
      if (!/^\d{10}$/.test(phoneClean)) {
        if (!hasError) {
          phoneErr.querySelector('span:last-child').textContent = isAr ? 'ادخل رقم هاتف صحيح' : 'Enter a valid phone number';
          phoneErr.classList.add('show');
          phoneInput.classList.add('input-error');
          phoneInput.setAttribute('aria-invalid', 'true');
          phoneInput.focus();
        }
        hasError = true;
      } else if (phoneClean.startsWith('0')) {
        if (!hasError) {
          phoneErr.querySelector('span:last-child').textContent = isAr ? 'لا تبدأ بصفر — ادخل الرقم بدون صفر البداية' : 'Don\'t start with 0 — enter number without leading zero';
          phoneErr.classList.add('show');
          phoneInput.classList.add('input-error');
          phoneInput.setAttribute('aria-invalid', 'true');
          phoneInput.focus();
        }
        hasError = true;
      }

      // Message validation (10-2000 chars)
      if (msg.length < 10) {
        if (!hasError) {
          if (submitErr) {
            submitErr.querySelector('span:last-child').textContent = isAr
              ? 'الرسالة يجب أن تكون 10 أحرف على الأقل'
              : 'Message must be at least 10 characters';
            submitErr.classList.add('show');
          }
          msgInput.focus();
        }
        hasError = true;
      }

      if (hasError) return;

      // Sanitize all inputs
      var safeName = sanitizeInput(nameVal);
      var safeEmail = sanitizeInput(emailVal);
      var safeMsg = sanitizeInput(msg);

      btn.textContent = isAr ? 'جارٍ الإرسال...' : 'Sending...';
      btn.disabled = true;

      var sendErr = document.getElementById('cf-send-error');
      if (sendErr) sendErr.style.display = 'none';

      function failSend(msgText) {
        btn.textContent = isAr ? 'إرسال الرسالة ←' : 'Send Message →';
        btn.disabled = false;
        var errText = document.getElementById('cf-send-error-text');
        if (errText) errText.textContent = msgText;
        if (sendErr) {
          sendErr.style.display = 'block';
          sendErr.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }

      function showSuccess() {
        _lastSubmitTime = Date.now();
        form.style.opacity = '0';
        form.style.transform = 'scale(0.9) translateY(-10px)';
        setTimeout(function () {
          var container = form.parentElement;
          container.innerHTML = `
            <div class="contact-success-card">
              <div class="success-icon-wrap">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="28" height="28">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <h3 class="success-title">
                ${isAr ? 'تم الإرسال بنجاح!' : 'Message Sent!'}
              </h3>
              <p class="success-msg">
                ${isAr ? 'شكراً لتواصلك معي يا ' + safeName + '. لقد استلمت رسالتك وسأرد عليك في أقرب وقت ممكن عبر البريد الإلكتروني أو الواتساب.' : 'Thank you for reaching out, ' + safeName + '! Your message has been received. I will get back to you shortly via email or WhatsApp.'}
              </p>
            </div>
          `;
        }, 400);
      }

      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timeoutId = setTimeout(function () {
        if (controller) controller.abort();
      }, 12000);

      try {
        var resp = await fetch('/api/send-message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: safeName,
            email: safeEmail,
            phone: countryCode + ' ' + phoneClean,
            message: safeMsg
          }),
          signal: controller ? controller.signal : undefined
        });
        var data = {};
        try { data = await resp.json(); } catch (parseErr) { }
        clearTimeout(timeoutId);

        if (!resp.ok || !data.ok) {
          failSend(isAr ? 'عذراً، تعذر إرسال الرسالة. جرّب مرة أخرى أو استخدم وسائل التواصل البديلة بالأسفل.' : 'Sorry, the message could not be sent. Try again or use the alternative contact methods below.');
          return;
        }
        showSuccess();
      } catch (err) {
        clearTimeout(timeoutId);
        failSend(isAr ? 'تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت أو جرّب مرة أخرى.' : 'Could not connect to the server. Check your internet connection or try again.');
      }
    }

    // Retry re-submits the contact form
    var retryBtn = document.getElementById('cf-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        var f = document.querySelector('form.cf');
        if (f) {
          if (typeof f.requestSubmit === 'function') {
            f.requestSubmit();
          } else {
            f.dispatchEvent(new Event('submit', { cancelable: true }));
          }
        }
      });
    }

    // Live input validation clear
    document.getElementById('cf-email').addEventListener('input', function() {
      this.classList.remove('input-error');
      document.getElementById('cf-email-err').classList.remove('show');
      var sErr = document.getElementById('cf-submit-err');
      if (sErr) sErr.classList.remove('show');
    });
    document.getElementById('cf-phone').addEventListener('input', function() {
      this.classList.remove('input-error');
      document.getElementById('cf-phone-err').classList.remove('show');
      var sErr = document.getElementById('cf-submit-err');
      if (sErr) sErr.classList.remove('show');
    });
