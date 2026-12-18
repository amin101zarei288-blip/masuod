/* ==========================================
   Masoud Burger - Interactions
   ========================================== */
(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const backToTop = document.getElementById('back-to-top');
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const orderForm = document.getElementById('order-form');
  const formFeedback = document.getElementById('form-feedback');
  const yearEl = document.getElementById('year');

  /* ---------- Current year ---------- */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Mobile menu ---------- */
  function closeMenu() {
    if (!mainNav || !menuToggle) return;
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'باز کردن منو');
    document.body.classList.remove('nav-open');
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function () {
      const isOpen = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'بستن منو' : 'باز کردن منو');
      document.body.classList.toggle('nav-open', isOpen);
    });

    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ---------- Header scroll state + back to top ---------- */
  let ticking = false;
  function onScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('scrolled', scrollY > 20);
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 600);
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Scroll reveal ---------- */
  if ('IntersectionObserver' in window && revealElements.length) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.08
    });

    revealElements.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealElements.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Active nav link on scroll ---------- */
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      });
    }, {
      rootMargin: '-35% 0px -55% 0px',
      threshold: 0
    });

    sections.forEach(function (section) { sectionObserver.observe(section); });
  }

  /* ---------- FAQ accordion (single open at a time) ---------- */
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Order form -> WhatsApp ---------- */
  if (orderForm) {
    orderForm.addEventListener('submit', function (event) {
      event.preventDefault();
      formFeedback.textContent = '';
      formFeedback.classList.remove('success');

      const nameInput = document.getElementById('name');
      const phoneInput = document.getElementById('phone');
      const orderType = document.getElementById('orderType');
      const messageInput = document.getElementById('message');

      let valid = true;

      [nameInput, phoneInput].forEach(function (input) {
        if (!input) return;
        const value = input.value.trim();
        const invalid = value.length === 0 || (input === phoneInput && value.replace(/\D/g, '').length < 10);
        input.setAttribute('aria-invalid', String(invalid));
        if (invalid) valid = false;
      });

      if (!valid) {
        formFeedback.textContent = 'لطفاً نام و شماره تماس معتبر خود را وارد کنید.';
        const firstInvalid = orderForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) {
          firstInvalid.focus();
          firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();
      const type = orderType ? orderType.value : 'سفارش';
      const message = messageInput && messageInput.value.trim()
        ? messageInput.value.trim()
        : 'جزئیات سفارش را اعلام میکنم.';

      const text = [
        'سلام، من ' + name + ' هستم.',
        'شماره تماس: ' + phone,
        'نوع سفارش: ' + type,
        'جزئیات: ' + message
      ].join('\n');

      const url = 'https://wa.me/982146018386?text=' + encodeURIComponent(text);
      formFeedback.textContent = 'پیام سفارش شما کپی شد. در واتساپ بچسبانید و ارسال کنید.';
      formFeedback.classList.add('success');

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function () { /* Clipboard unavailable */ });
      }

      window.open(url, '_blank', 'noopener,noreferrer');
    });

    orderForm.querySelectorAll('.form-input').forEach(function (input) {
      input.addEventListener('input', function () {
        input.removeAttribute('aria-invalid');
        if (formFeedback) {
          formFeedback.textContent = '';
          formFeedback.classList.remove('success');
        }
      });
    });
  }
})();
