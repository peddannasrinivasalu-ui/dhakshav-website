/* Dhakshav Realty – Main JavaScript */

(function () {
  'use strict';

  /* ============================================================
     Mobile Navigation Toggle
     ============================================================ */
  var navToggle = document.getElementById('navToggle');
  var navLinks  = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    /* Close nav when a link is clicked */
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    /* Close nav when clicking outside */
    document.addEventListener('click', function (e) {
      if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ============================================================
     Smooth Scroll for anchor links (fallback for older browsers)
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href').slice(1);
      if (!targetId) return;
      var target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        var navHeight = document.querySelector('.site-header')
          ? document.querySelector('.site-header').offsetHeight
          : 0;
        var top = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 8;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ============================================================
     Contact Form Validation & Submission
     ============================================================ */
  var form = document.getElementById('contactForm');
  if (form) {
    var rules = {
      fullName:     { required: true,  minLength: 2, label: 'Full name' },
      /* Accepts formats: +91 98765 43210, 09876543210, +1-800-555-0100, etc.
         Strips all spaces/dashes/dots/parens then checks 7-15 digits (E.164 range). */
      phone:        { required: true,  pattern: /^[+]?[()\s\-.\d]{7,20}$/, digitsMin: 7, digitsMax: 15, label: 'Phone number' },
      email:        { required: false, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, label: 'Email address' },
      propertyType: { required: true,  label: 'Property interest' }
    };

    function showError(fieldId, message) {
      var field = document.getElementById(fieldId);
      var error = document.getElementById(fieldId + 'Error');
      if (field)  field.classList.add('is-invalid');
      if (error) {
        error.textContent = message;
        error.classList.add('visible');
      }
    }

    function clearError(fieldId) {
      var field = document.getElementById(fieldId);
      var error = document.getElementById(fieldId + 'Error');
      if (field)  field.classList.remove('is-invalid');
      if (error) {
        error.textContent = '';
        error.classList.remove('visible');
      }
    }

    function validateField(fieldId) {
      var rule  = rules[fieldId];
      if (!rule) return true;
      var field = document.getElementById(fieldId);
      if (!field) return true;
      var value = field.value.trim();

      if (rule.required && !value) {
        showError(fieldId, rule.label + ' is required.');
        return false;
      }
      if (value && rule.minLength && value.length < rule.minLength) {
        showError(fieldId, rule.label + ' must be at least ' + rule.minLength + ' characters.');
        return false;
      }
      if (value && rule.pattern && !rule.pattern.test(value)) {
        showError(fieldId, 'Please enter a valid ' + rule.label.toLowerCase() + '.');
        return false;
      }
      /* Additional check: count only digit characters for phone number validation */
      if (value && (rule.digitsMin || rule.digitsMax)) {
        var digits = value.replace(/\D/g, '').length;
        if (rule.digitsMin && digits < rule.digitsMin) {
          showError(fieldId, 'Please enter a valid ' + rule.label.toLowerCase() + '.');
          return false;
        }
        if (rule.digitsMax && digits > rule.digitsMax) {
          showError(fieldId, 'Please enter a valid ' + rule.label.toLowerCase() + '.');
          return false;
        }
      }
      clearError(fieldId);
      return true;
    }

    /* Live validation on blur */
    Object.keys(rules).forEach(function (fieldId) {
      var field = document.getElementById(fieldId);
      if (field) {
        field.addEventListener('blur', function () { validateField(fieldId); });
        field.addEventListener('input', function () { clearError(fieldId); });
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var valid = true;
      Object.keys(rules).forEach(function (fieldId) {
        if (!validateField(fieldId)) valid = false;
      });

      if (!valid) return;

      /* Simulate async submission (replace with actual API call) */
      var submitBtn = form.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';

      setTimeout(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Enquiry';
        form.reset();

        var successEl = document.getElementById('formSuccess');
        if (successEl) {
          successEl.hidden = false;
          successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          setTimeout(function () { successEl.hidden = true; }, 6000);
        }
      }, 1200);
    });
  }

  /* ============================================================
     Intersection Observer – Fade-in animation on scroll
     ============================================================ */
  if ('IntersectionObserver' in window) {
    var style = document.createElement('style');
    style.textContent =
      '.fade-in-up { opacity: 0; transform: translateY(24px); transition: opacity 0.55s ease, transform 0.55s ease; }' +
      '.fade-in-up.visible { opacity: 1; transform: translateY(0); }';
    document.head.appendChild(style);

    var targets = document.querySelectorAll(
      '.property-card, .highlight-card, .why-card, .testimonial-card, .stat-item'
    );

    targets.forEach(function (el) { el.classList.add('fade-in-up'); });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    targets.forEach(function (el) { observer.observe(el); });
  }

  /* ============================================================
     Active nav link highlight on scroll
     ============================================================ */
  var sections = document.querySelectorAll('section[id]');
  var navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  function onScroll() {
    var scrollY = window.pageYOffset;
    var navHeight = document.querySelector('.site-header')
      ? document.querySelector('.site-header').offsetHeight
      : 0;

    sections.forEach(function (section) {
      var top    = section.offsetTop - navHeight - 40;
      var bottom = top + section.offsetHeight;
      if (scrollY >= top && scrollY < bottom) {
        navAnchors.forEach(function (a) { a.removeAttribute('aria-current'); });
        var activeLink = document.querySelector('.nav-links a[href="#' + section.id + '"]');
        if (activeLink) activeLink.setAttribute('aria-current', 'page');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });

})();
