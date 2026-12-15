/**
 * World Tech Associates — Motion, Navigation & Form Validation
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initMobileOverlay();
    initActiveNavOnScroll();
    initScrollReveals();
    initHeroParallax();
    initLightbox();
    initQuoteForm();
    setCopyrightYear();
  });

  /**
   * Transition sticky header from transparent over hero to solid dark backdrop.
   */
  function initHeaderScroll() {
    const header = document.getElementById('siteHeader');
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /**
   * Full-screen mobile overlay menu with accessible aria-expanded,
   * scroll lock, Escape key handling, and link auto-close.
   */
  function initMobileOverlay() {
    const trigger = document.getElementById('menuTrigger');
    const overlay = document.getElementById('mobileMenuOverlay');
    if (!trigger || !overlay) return;

    const closeLinks = overlay.querySelectorAll('.mobile-nav-link, .mobile-cta-link');

    const setMenuState = (open) => {
      trigger.setAttribute('aria-expanded', String(open));
      trigger.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      overlay.setAttribute('aria-hidden', String(!open));
      overlay.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
    };

    trigger.addEventListener('click', () => {
      const isOpen = overlay.classList.contains('is-open');
      setMenuState(!isOpen);
    });

    closeLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && overlay.classList.contains('is-open')) {
        setMenuState(false);
        trigger.focus();
      }
    });
  }

  /**
   * Update active desktop navigation link based on scroll position.
   */
  function initActiveNavOnScroll() {
    const navLinks = document.querySelectorAll('.nav-link-item');
    const sections = document.querySelectorAll('main section[id]');
    if (!navLinks.length || !sections.length) return;

    const updateActive = () => {
      const scrollPos = window.scrollY + 140;
      let currentId = sections[0].id;

      sections.forEach((section) => {
        if (scrollPos >= section.offsetTop) {
          currentId = section.id;
        }
      });

      navLinks.forEach((link) => {
        const targetId = link.getAttribute('href').replace('#', '');
        link.classList.toggle('active', targetId === currentId);
      });
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
  }

  /**
   * Scroll-triggered reveal animations for editorial copy and image masks.
   */
  function initScrollReveals() {
    const targets = document.querySelectorAll('.reveal-item, .reveal-mask');
    if (!targets.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    document.body.classList.add('has-reveal');

    const revealInView = () => {
      const triggerBottom = window.innerHeight + 160;
      targets.forEach((el) => {
        if (!el.classList.contains('is-visible')) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= triggerBottom) {
            el.classList.add('is-visible');
          }
        }
      });
    };

    // Immediately reveal hero and anything already in view
    revealInView();

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0,
        rootMargin: '160px 0px 160px 0px',
      }
    );

    targets.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });

    window.addEventListener('scroll', revealInView, { passive: true });
  }

  /**
   * Subtle parallax movement on hero photograph for desktop viewports.
   */
  function initHeroParallax() {
    if (prefersReducedMotion) return;

    const heroImg = document.querySelector('.parallax-media');
    if (!heroImg) return;

    let ticking = false;
    const updateParallax = () => {
      ticking = false;
      if (window.innerWidth < 992) {
        heroImg.style.transform = '';
        return;
      }
      const offset = Math.min(window.scrollY, window.innerHeight) * 0.15;
      heroImg.style.transform = `translate3d(0, ${offset}px, 0) scale(1.04)`;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /**
   * Accessible photo lightbox for Project Gallery, Team, and Facilities cards.
   */
  function initLightbox() {
    const modal = document.getElementById('wtaLightbox');
    const modalImg = document.getElementById('lightboxImg');
    const modalCaption = document.getElementById('lightboxCaption');
    const closeBtn = document.getElementById('lightboxClose');
    if (!modal || !modalImg || !modalCaption || !closeBtn) return;

    const cards = document.querySelectorAll('.gallery-card, .team-photo-card, .facility-card');
    if (!cards.length) return;

    const closeModal = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');
    };

    cards.forEach((card) => {
      card.setAttribute('tabindex', '0');
      const openCard = () => {
        const img = card.querySelector('img');
        const cap = card.querySelector('figcaption');
        if (!img) return;
        modalImg.src = img.getAttribute('src');
        modalImg.alt = img.getAttribute('alt') || '';
        modalCaption.textContent = cap ? cap.textContent : '';
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('menu-open');
        closeBtn.focus();
      };

      card.addEventListener('click', openCard);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCard();
        }
      });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  /**
   * Client-side form validation and direct WhatsApp inquiry redirect.
   */
  function initQuoteForm() {
    const form = document.getElementById('quoteForm');
    const statusBox = document.getElementById('formStatus');
    if (!form || !statusBox) return;

    const WHATSAPP_NUMBER = '923014912324';

    const fields = {
      fullName: document.getElementById('fullName'),
      companyName: document.getElementById('companyName'),
      emailAddress: document.getElementById('emailAddress'),
      phoneNumber: document.getElementById('phoneNumber'),
      serviceRequired: document.getElementById('serviceRequired'),
      projectDetails: document.getElementById('projectDetails'),
    };

    const validators = {
      fullName: (val) => val.trim().length >= 2,
      companyName: (val) => val.trim() === '' || val.trim().length >= 2,
      emailAddress: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),
      phoneNumber: (val) => /^[+\d\s()-]{7,20}$/.test(val.trim()),
      serviceRequired: (val) => val.trim() !== '',
      projectDetails: (val) => val.trim().length >= 15,
    };

    const validateField = (key) => {
      const input = fields[key];
      const valid = validators[key](input.value);
      input.classList.toggle('is-invalid', !valid);
      input.classList.toggle('is-valid', valid && input.value.trim() !== '');
      return valid;
    };

    Object.keys(fields).forEach((key) => {
      const input = fields[key];
      if (!input) return;
      input.addEventListener('blur', () => validateField(key));
      input.addEventListener('input', () => {
        if (input.classList.contains('is-invalid')) {
          validateField(key);
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      let allValid = true;
      Object.keys(fields).forEach((key) => {
        if (!validateField(key)) {
          allValid = false;
        }
      });

      if (!allValid) {
        showStatus(
          statusBox,
          'danger',
          '<strong>Please review the highlighted fields.</strong> All required fields must be completed accurately.'
        );
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const data = {
        name: fields.fullName.value.trim(),
        company: fields.companyName.value.trim(),
        email: fields.emailAddress.value.trim(),
        phone: fields.phoneNumber.value.trim(),
        projectType: fields.serviceRequired.value.trim(),
        details: fields.projectDetails.value.trim(),
      };

      const companyLine = data.company
        ? `*Company Name:* ${data.company}\n`
        : '';

      const message =
        `Hello World Tech Associates Team,\n\n` +
        `I would like to submit a project inquiry with the following details:\n\n` +
        `*Customer Name:* ${data.name}\n` +
        companyLine +
        `*Email Address:* ${data.email}\n` +
        `*Phone Number:* ${data.phone}\n` +
        `*Project Type:* ${data.projectType}\n\n` +
        `*Message / Project Requirements:*\n${data.details}\n\n` +
        `Thank you, and I look forward to your response.`;

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      showStatus(
        statusBox,
        'success',
        `<strong>Inquiry ready for WhatsApp.</strong> If WhatsApp did not open automatically, ` +
          `<a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="alert-link">click here to send your inquiry on WhatsApp</a>.`
      );
    });
  }

  function showStatus(container, type, htmlMessage) {
    container.className = `alert alert-${type} mb-4`;
    container.innerHTML = htmlMessage;
  }

  function setCopyrightYear() {
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }
})();
