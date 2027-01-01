// Main JavaScript - AM Psicología Madrid

document.addEventListener('DOMContentLoaded', function() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = reduceMotion ? 'auto' : 'smooth';

  // Contactos: solo si el usuario aceptó cookies y gtag ya está cargado.
  document.addEventListener('click', function(e) {
    const link = e.target.closest && e.target.closest('a[href]');
    if (!link || typeof window.ampGaEvent !== 'function') return;
    const href = link.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) window.ampGaEvent('click_phone');
    else if (href.indexOf('mailto:') === 0) window.ampGaEvent('click_email');
  });

  // ============================================
  // MOBILE MENU
  // ============================================
  const mobileMenuButton = document.getElementById('mobile-menu-button');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuClose = document.getElementById('mobile-menu-close');

  function openMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('translate-x-full');
    mobileMenu.classList.remove('hidden');
    mobileMenu.setAttribute('aria-hidden', 'false');
    if (mobileMenuButton) mobileMenuButton.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (mobileMenuClose) mobileMenuClose.focus();
  }

  if (mobileMenuButton && mobileMenu) {
    mobileMenuButton.addEventListener('click', openMobileMenu);
  }

  function closeMobileMenu() {
    if (!mobileMenu || mobileMenu.classList.contains('hidden')) return;
    mobileMenu.classList.add('translate-x-full');
    mobileMenu.setAttribute('aria-hidden', 'true');
    if (mobileMenuButton) mobileMenuButton.setAttribute('aria-expanded', 'false');
    setTimeout(() => {
      mobileMenu.classList.add('hidden');
    }, 300);
    document.body.style.overflow = 'auto';
    if (mobileMenuButton) mobileMenuButton.focus();
  }

  if (mobileMenuClose && mobileMenu) {
    mobileMenuClose.addEventListener('click', closeMobileMenu);
  }

  if (mobileMenu) {
    // Close on outside click
    mobileMenu.addEventListener('click', function(e) {
      if (e.target === mobileMenu) closeMobileMenu();
    });

    // Close with Escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') closeMobileMenu();
    });

    // Restore body scroll if viewport grows to desktop with the menu open
    window.matchMedia('(min-width: 768px)').addEventListener('change', function(e) {
      if (e.matches) closeMobileMenu();
    });
  }

  // ============================================
  // DROPDOWN MENUS
  // ============================================
  const dropdowns = document.querySelectorAll('[data-dropdown]');

  dropdowns.forEach(dropdown => {
    const button = dropdown.querySelector('[data-dropdown-button]');
    const menu = dropdown.querySelector('[data-dropdown-menu]');
    let closeTimeout;

    if (button && menu) {
      const isDesktop = () => window.matchMedia('(min-width: 768px)').matches;

      const openMenu = () => {
        if (closeTimeout) clearTimeout(closeTimeout);
        menu.classList.remove('hidden');
        menu.classList.add('animate-fade-in-up');
        button.setAttribute('aria-expanded', 'true');
      };

      const closeMenu = () => {
        menu.classList.add('hidden');
        button.setAttribute('aria-expanded', 'false');
      };

      button.setAttribute('aria-haspopup', 'true');
      button.setAttribute('aria-expanded', 'false');

      // Desktop: hover with delay (evaluated per-event so resize/rotation works)
      dropdown.addEventListener('mouseenter', () => { if (isDesktop()) openMenu(); });
      dropdown.addEventListener('mouseleave', () => {
        if (isDesktop()) closeTimeout = setTimeout(closeMenu, 150);
      });

      // Mobile: click toggle
      button.addEventListener('click', (e) => {
        if (!isDesktop()) {
          e.preventDefault();
          if (menu.classList.contains('hidden')) openMenu(); else closeMenu();
        }
      });

      // Keyboard accessibility
      dropdown.addEventListener('focusin', () => { if (isDesktop()) openMenu(); });
      dropdown.addEventListener('focusout', (e) => {
        if (isDesktop() && !dropdown.contains(e.relatedTarget)) closeMenu();
      });
      dropdown.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !menu.classList.contains('hidden')) {
          closeMenu();
          button.focus();
        }
      });
    }
  });

  // ============================================
  // STICKY HEADER
  // ============================================
  const header = document.getElementById('header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.pageYOffset > 100) {
        header.classList.add('shadow-md');
      } else {
        header.classList.remove('shadow-md');
      }
    }, { passive: true });
  }

  // ============================================
  // SMOOTH SCROLL
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href !== '#') {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({
            behavior: scrollBehavior,
            block: 'start'
          });
          if (typeof target.focus === 'function') {
            if (!target.hasAttribute('tabindex') && target.id) {
              target.setAttribute('tabindex', '-1');
            }
            target.focus({ preventScroll: true });
          }
        }
      }
    });
  });

  // ============================================
  // INTERSECTION OBSERVER FOR ANIMATIONS
  // ============================================
  // Observe elements with data-animate attribute
  const animated = document.querySelectorAll('[data-animate]');
  if (reduceMotion || typeof IntersectionObserver === 'undefined') {
    animated.forEach(el => el.classList.add('animate-fade-in-up'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Add animation class with slight delay to ensure smooth rendering
          requestAnimationFrame(() => {
            entry.target.classList.add('animate-fade-in-up');
          });
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -100px 0px'
    });
    animated.forEach(el => observer.observe(el));
  }

  // ============================================
  // HERO CAROUSEL (if exists)
  // ============================================
  const heroCarousel = document.querySelector('[data-hero-carousel]');

  if (heroCarousel) {
    const slides = Array.from(heroCarousel.querySelectorAll('.hero-carousel-slide'));
    const bullets = Array.from(heroCarousel.querySelectorAll('.hero-carousel-bullet'));
    let index = 0;
    let timer = null;

    const show = (next) => {
      slides[index].classList.remove('is-active');
      if (bullets[index]) bullets[index].classList.remove('is-active');
      index = (next + slides.length) % slides.length;
      slides[index].classList.add('is-active');
      if (bullets[index]) bullets[index].classList.add('is-active');
    };

    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const start = () => {
      if (reduceMotion || slides.length < 2) return;
      stop();
      timer = setInterval(() => show(index + 1), 6000);
    };

    bullets.forEach((bullet, i) => {
      bullet.addEventListener('click', () => {
        show(i);
        start();
      });
    });

    heroCarousel.addEventListener('mouseenter', stop);
    heroCarousel.addEventListener('mouseleave', start);
    start();
  }

  // ============================================
  // FORM VALIDATION
  // ============================================
  const forms = document.querySelectorAll('form[data-validate]');

  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      let isValid = true;
      let firstInvalid = null;
      const inputs = form.querySelectorAll('input[required], textarea[required]');
      const markInvalid = (input) => {
        isValid = false;
        if (!firstInvalid) firstInvalid = input;
      };

      const setFieldState = (input, invalid, errorMsg, message) => {
        input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
        if (invalid) {
          markInvalid(input);
          if (input.type !== 'checkbox') input.classList.add('border-error');
          if (errorMsg) {
            if (message) errorMsg.textContent = message;
            errorMsg.classList.remove('hidden');
          }
        } else {
          if (input.type !== 'checkbox') input.classList.remove('border-error');
          if (errorMsg) errorMsg.classList.add('hidden');
        }
      };

      inputs.forEach(input => {
        const errorMsg = input.parentElement.querySelector('.error-message');

        // Checkboxes (consentimiento RGPD): validar marcado, no el value
        if (input.type === 'checkbox') {
          setFieldState(input, !input.checked, errorMsg);
          return;
        }

        if (!input.value.trim()) {
          setFieldState(input, true, errorMsg, 'Este campo es obligatorio');
          return;
        }

        // Email validation
        if (input.type === 'email') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(input.value)) {
            setFieldState(input, true, errorMsg, 'Por favor, introduce un email válido');
            return;
          }
        }

        // Phone validation (Spanish format, with or without +34/0034 prefix)
        if (input.type === 'tel') {
          const phoneRegex = /^(?:\+34|0034)?[6-9]\d{8}$/;
          if (!phoneRegex.test(input.value.replace(/[\s\-\.]/g, ''))) {
            setFieldState(input, true, errorMsg, 'Por favor, introduce un teléfono válido');
            return;
          }
        }

        setFieldState(input, false, errorMsg);
      });

      // Si no es válido, prevenir envío y enfocar el primer campo con error
      if (!isValid) {
        e.preventDefault();
        if (firstInvalid) firstInvalid.focus();
      }
      // Si es válido, dejar que el formulario se envíe normalmente a Formspree
    });

    // Real-time validation: mismas reglas que el submit (formato email/teléfono, no solo "no vacío")
    const inputs = form.querySelectorAll('input, textarea');
    inputs.forEach(input => {
      input.addEventListener('blur', function() {
        const errorMsg = this.parentElement.querySelector('.error-message');

        const setBlurState = (invalid, message) => {
          this.setAttribute('aria-invalid', invalid ? 'true' : 'false');
          if (this.type !== 'checkbox') {
            this.classList.toggle('border-error', invalid);
          }
          if (errorMsg) {
            if (invalid && message) errorMsg.textContent = message;
            errorMsg.classList.toggle('hidden', !invalid);
          }
        };

        if (this.type === 'checkbox') {
          setBlurState(!this.checked);
          return;
        }

        if (!this.value.trim()) {
          setBlurState(true, 'Este campo es obligatorio');
          return;
        }

        if (this.type === 'email') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(this.value)) {
            setBlurState(true, 'Por favor, introduce un email válido');
            return;
          }
        }

        if (this.type === 'tel') {
          const phoneRegex = /^(?:\+34|0034)?[6-9]\d{8}$/;
          if (!phoneRegex.test(this.value.replace(/[\s\-\.]/g, ''))) {
            setBlurState(true, 'Por favor, introduce un teléfono válido');
            return;
          }
        }

        setBlurState(false);
      });
    });
  });

  // ============================================
  // BACK TO TOP BUTTON
  // ============================================
  const backToTop = document.getElementById('back-to-top');

  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.pageYOffset > 300) {
        backToTop.classList.remove('hidden');
      } else {
        backToTop.classList.add('hidden');
      }
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: scrollBehavior
      });
    });
  }

});
