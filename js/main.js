/* ============================================================
   MedVista – JavaScript: Interactions, Animations, Form Logic
   ============================================================ */

'use strict';

// ============================================================
// 1. NAVBAR – Scroll behavior & hamburger
// ============================================================
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileClose = document.getElementById('mobileClose');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  function onScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function openMenu() {
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', openMenu);
  mobileClose.addEventListener('click', closeMenu);
  mobileLinks.forEach(link => link.addEventListener('click', closeMenu));
  mobileMenu.addEventListener('click', function(e) {
    if (e.target === mobileMenu) closeMenu();
  });
})();

// ============================================================
// 2. SCROLL REVEAL – IntersectionObserver
// ============================================================
(function initScrollReveal() {
  const revealTargets = document.querySelectorAll(
    '.dest-card, .service-card, .process-step, .testi-card, .faq-item, .about-feature, .stat-item'
  );

  // Add reveal class
  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 6) * 0.08}s`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  revealTargets.forEach(el => observer.observe(el));
})();

// ============================================================
// 3. COUNTER ANIMATION – Hero stats
// ============================================================
(function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;

    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current).toLocaleString();
    }, 16);
  }

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => statsObserver.observe(counter));
})();

// ============================================================
// 4. PARTICLE SYSTEM – Hero background
// ============================================================
(function initParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  container.appendChild(canvas);

  let W, H, particles = [];
  const PARTICLE_COUNT = 50;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.5 ? '37,99,235' : '22,163,74'
    };
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(createParticle());

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(37,99,235,${0.07 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(animate);
  }
  animate();
})();

// ============================================================
// 5. FAQ ACCORDION
// ============================================================
(function initFaq() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      faqItems.forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });
      // Toggle current
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();

// ============================================================
// 6. CONTACT FORM – Validation & Submission
// ============================================================
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('form-submit-btn');

  if (!form) return;

  function validateField(input) {
    const val = input.value.trim();
    let valid = true;
    let msg   = '';

    if (input.required && !val) {
      valid = false;
      msg = 'This field is required.';
    } else if (input.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      valid = false;
      msg = 'Please enter a valid email address.';
    } else if (input.type === 'tel' && val && !/^[+]?[\d\s\-()]{8,15}$/.test(val)) {
      valid = false;
      msg = 'Please enter a valid phone number.';
    }

    showFieldError(input, valid ? '' : msg);
    return valid;
  }

  function showFieldError(input, msg) {
    let errEl = input.nextElementSibling;
    if (!errEl || !errEl.classList.contains('field-error')) {
      errEl = document.createElement('span');
      errEl.className = 'field-error';
      errEl.style.cssText = 'font-size:0.75rem;color:#f87171;margin-top:0.25rem;display:block;';
      input.after(errEl);
    }
    errEl.textContent = msg;
    if (msg) {
      input.style.borderColor = 'rgba(248,113,113,0.6)';
    } else {
      input.style.borderColor = '';
    }
  }

  // Live validation
  form.querySelectorAll('input, textarea, select').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.style.borderColor) validateField(field);
    });
  });

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    const inputs = form.querySelectorAll('input[required], textarea[required]');
    let allValid = true;

    inputs.forEach(input => {
      if (!validateField(input)) allValid = false;
    });

    const consent = document.getElementById('formConsent');
    if (!consent.checked) {
      showFieldError(consent, 'Please accept to continue.');
      allValid = false;
    } else {
      showFieldError(consent, '');
    }

    if (!allValid) return;

    // Simulate submission
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="spin-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
      </svg>
      Sending...
    `;

    const spinIcon = submitBtn.querySelector('.spin-icon');
    if (spinIcon) {
      spinIcon.style.animation = 'spin-slow 1s linear infinite';
    }

    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      submitBtn.innerHTML = `Submit — Get Free Guidance <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
      success.classList.add('show');

      // Auto-hide success message after 6s
      setTimeout(() => success.classList.remove('show'), 6000);

      // Remove all field borders
      form.querySelectorAll('input, textarea, select').forEach(f => {
        f.style.borderColor = '';
      });
    }, 1800);
  });
})();

// ============================================================
// 7. BACK TO TOP BUTTON
// ============================================================
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

// ============================================================
// 8. ACTIVE NAV LINK HIGHLIGHTING
// ============================================================
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function highlightNav() {
    const scrollY = window.scrollY + 100;
    let current = '';

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.clientHeight;
      if (scrollY >= top && scrollY < top + height) {
        current = section.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${current}`) {
        link.classList.add('active');
        link.style.color = 'var(--teal-400)';
      } else {
        link.style.color = '';
      }
    });
  }
  window.addEventListener('scroll', highlightNav, { passive: true });
})();

// ============================================================
// 9. SMOOTH ANCHOR SCROLLING with offset
// ============================================================
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href').slice(1);
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      const offset = 80; // navbar height offset
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

// ============================================================
// 10. DESTINATION CARD — Hover sound effect (visual only pulse)
// ============================================================
(function initDestinationCards() {
  const cards = document.querySelectorAll('.dest-card');
  cards.forEach(card => {
    card.addEventListener('mouseenter', function() {
      const flag = this.querySelector('.dest-flag');
      if (flag) {
        flag.style.transform = 'scale(1.15) rotate(-5deg)';
        flag.style.transition = 'transform 0.3s ease';
      }
    });
    card.addEventListener('mouseleave', function() {
      const flag = this.querySelector('.dest-flag');
      if (flag) {
        flag.style.transform = '';
      }
    });
  });
})();
