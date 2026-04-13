// Modern interactions and animations for Bridgewares website
import Lenis from 'lenis';

let lenisInstance = null;
let lenisRafId = null;
let parallaxTicking = false;
let parallaxOnScroll = null;
let revealObserver = null;
let legacyFadeObserver = null;
let counterObserver = null;
let interactionAbort = null;

function destroyLenis() {
  if (lenisRafId != null) {
    cancelAnimationFrame(lenisRafId);
    lenisRafId = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
    delete window.lenis;
  }
}

function initLenis() {
  destroyLenis();
  lenisInstance = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    smooth: true,
    smoothTouch: false,
    touchMultiplier: 2,
  });

  function raf(time) {
    if (!lenisInstance) return;
    lenisInstance.raf(time);
    lenisRafId = requestAnimationFrame(raf);
  }

  lenisRafId = requestAnimationFrame(raf);
  window.lenis = lenisInstance;
  return lenisInstance;
}

function animateCounters(signal) {
  if (counterObserver) {
    counterObserver.disconnect();
    counterObserver = null;
  }

  const counters = document.querySelectorAll('.counter');
  if (counters.length === 0) return;

  const options = { threshold: 0.7 };

  counterObserver = new IntersectionObserver((entries) => {
    if (signal.aborted) return;
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        const target = parseInt(counter.getAttribute('data-target'), 10);
        if (Number.isNaN(target)) return;
        const increment = target / 50;
        let current = 0;

        const timer = setInterval(() => {
          if (signal.aborted) {
            clearInterval(timer);
            return;
          }
          current += increment;
          if (current >= target) {
            counter.textContent = String(target);
            clearInterval(timer);
          } else {
            counter.textContent = String(Math.ceil(current));
          }
        }, 40);

        counterObserver.unobserve(counter);
      }
    });
  }, options);

  counters.forEach((counter) => counterObserver.observe(counter));
}

function initSmoothScroll(lenis, signal) {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener(
      'click',
      function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target && lenis) {
          e.preventDefault();
          lenis.scrollTo(target, {
            offset: -80,
            duration: 1.2,
          });
        }
      },
      { signal }
    );
  });
}

function initScrollAnimations() {
  if (legacyFadeObserver) {
    legacyFadeObserver.disconnect();
    legacyFadeObserver = null;
  }

  const animateElements = document.querySelectorAll(
    '.service-card, .cta-card, .hero-content'
  );

  if (animateElements.length === 0) return;

  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px',
  };

  legacyFadeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-fade-in-up');
        legacyFadeObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animateElements.forEach((el) => legacyFadeObserver.observe(el));
}

function initScrollReveals(reduceMotion) {
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  if (reduceMotion) {
    document
      .querySelectorAll('[data-reveal], [data-reveal-stagger]')
      .forEach((el) => {
        el.classList.add('is-revealed');
      });
    return;
  }

  const opts = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };

  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const t = entry.target;
      if (t.hasAttribute('data-reveal-stagger')) {
        t.classList.add('is-revealed');
      } else if (t.hasAttribute('data-reveal')) {
        t.classList.add('is-revealed');
      }
      revealObserver.unobserve(t);
    });
  }, opts);

  document.querySelectorAll('[data-reveal-stagger]').forEach((el) => {
    revealObserver.observe(el);
  });
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    if (!el.closest('[data-reveal-stagger]')) {
      revealObserver.observe(el);
    }
  });
}

function runParallaxFrame() {
  const hero = document.querySelector('#home.hero-section');
  if (!hero) return;
  const scrolled = window.scrollY || window.pageYOffset;
  const rate = scrolled * -0.35;
  if (scrolled <= hero.offsetHeight) {
    hero.style.transform = `translateY(${rate}px)`;
  }
}

function initParallax(reduceMotion) {
  if (reduceMotion || parallaxOnScroll) return;

  parallaxOnScroll = () => {
    if (parallaxTicking) return;
    parallaxTicking = true;
    requestAnimationFrame(() => {
      runParallaxFrame();
      parallaxTicking = false;
    });
  };

  window.addEventListener('scroll', parallaxOnScroll, { passive: true });
}

function teardownParallax() {
  if (parallaxOnScroll) {
    window.removeEventListener('scroll', parallaxOnScroll);
    parallaxOnScroll = null;
  }
  const hero = document.querySelector('#home.hero-section');
  if (hero) hero.style.transform = '';
}

function initFormEnhancements(signal) {
  document.querySelectorAll('form').forEach((form) => {
    form.querySelectorAll('input, textarea, select').forEach((input) => {
      input.addEventListener(
        'focus',
        function () {
          this.parentElement?.classList.add('focused');
        },
        { signal }
      );

      input.addEventListener(
        'blur',
        function () {
          if (!this.value) {
            this.parentElement?.classList.remove('focused');
          }
        },
        { signal }
      );

      if (input.value) {
        input.parentElement?.classList.add('focused');
      }
    });
  });
}

function initLoadingAnimation() {
  document.body.classList.add('loaded');
}

function teardownBridgewares() {
  teardownParallax();
  destroyLenis();
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }
  if (legacyFadeObserver) {
    legacyFadeObserver.disconnect();
    legacyFadeObserver = null;
  }
  if (counterObserver) {
    counterObserver.disconnect();
    counterObserver = null;
  }
  if (interactionAbort) {
    interactionAbort.abort();
    interactionAbort = null;
  }
}

function bootBridgewares() {
  teardownBridgewares();

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  interactionAbort = new AbortController();
  const { signal } = interactionAbort;

  const lenis = reduceMotion ? null : initLenis();
  if (lenis) {
    initSmoothScroll(lenis, signal);
  }

  initScrollAnimations();
  initScrollReveals(reduceMotion);
  initFormEnhancements(signal);
  animateCounters(signal);

  if (!reduceMotion) {
    initParallax(reduceMotion);
  }

  initLoadingAnimation();
}

document.addEventListener('DOMContentLoaded', bootBridgewares);
document.addEventListener('astro:page-load', bootBridgewares);

window.BridgewaresAnimations = {
  initLenis,
  animateCounters,
  initSmoothScroll,
  initScrollAnimations,
  initScrollReveals,
  teardownBridgewares,
  bootBridgewares,
};
