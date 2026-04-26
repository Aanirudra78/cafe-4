// ============================================================
// AROHA CAFÉ — PREMIUM JAVASCRIPT V2
// Pure vanilla JS — zero dependencies
// ============================================================

(function () {
  'use strict';

  // ================================
  // 1. PAGE LOADER
  // ================================
  const pageLoader = document.getElementById('pageLoader');

  function hideLoader() {
    if (!pageLoader) return;
    pageLoader.classList.add('hidden');
    setTimeout(() => {
      pageLoader.style.display = 'none';
      // Trigger hero animations after loader hides
      triggerHeroAnimations();
    }, 600);
  }

  let loaderTimeout = setTimeout(hideLoader, 1400);
  window.addEventListener('load', () => {
    clearTimeout(loaderTimeout);
    setTimeout(hideLoader, 300);
  });

  // ================================
  // 2. HERO ANIMATIONS
  // ================================
  function triggerHeroAnimations() {
    const heroElements = document.querySelectorAll('.anim-hero');
    heroElements.forEach((el, i) => {
      setTimeout(() => {
        el.classList.add('animate');
      }, i * 150);
    });

    // Counter animation in hero bottom bar
    setTimeout(animateHeroCounters, 800);
  }

  function animateHeroCounters() {
    document.querySelectorAll('.hero-stat-num').forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      animateCounter(el, target, 1200);
    });
  }

  function animateCounter(element, target, duration) {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (target - start) * eased);
      element.textContent = current.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  // ================================
  // 3. NAVIGATION (hamburger + mobile menu)
  // ================================
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const navLinks = document.querySelectorAll('.nav-link');

  function toggleMobileMenu() {
    const isOpen = hamburger.classList.toggle('active');
    mobileMenuOverlay.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMobileMenu() {
    hamburger.classList.remove('active');
    mobileMenuOverlay.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', toggleMobileMenu);
  }

  // Smooth scroll helper
  function smoothScrollTo(href) {
    const target = document.querySelector(href);
    if (target) {
      const offset = navbar.offsetHeight + 10;
      const y = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  // Mobile nav links
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      closeMobileMenu();
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        setTimeout(() => smoothScrollTo(href), 350);
      }
    });
  });

  // Desktop nav links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        smoothScrollTo(href);
      }
    });
  });

  // ================================
  // 4. STICKY NAV + SCROLL PROGRESS
  // ================================
  const scrollProgress = document.getElementById('scrollProgress');
  const SCROLL_THRESHOLD = 80;

  function handleScroll() {
    const scrollY = window.scrollY;

    // Nav background
    if (scrollY > SCROLL_THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Scroll progress bar
    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      scrollProgress.style.width = progress + '%';
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // ================================
  // 5. CUSTOM CURSOR (desktop only)
  // ================================
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');

  if (cursorDot && cursorRing && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });

    // Smooth follow for ring
    function animateRing() {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
      requestAnimationFrame(animateRing);
    }
    animateRing();

    // Hover effect on interactive elements
    const hoverables = document.querySelectorAll('a, button, .menu-card, input, select, textarea, .filter-btn, .type-card, .size-option');
    hoverables.forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovering'));
    });
  } else {
    // Hide cursor on touch devices
    if (cursorDot) cursorDot.style.display = 'none';
    if (cursorRing) cursorRing.style.display = 'none';
  }

  // ================================
  // 6. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
  // ================================
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -80px 0px',
      threshold: 0.1
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('visible'));
  }

  // ================================
  // 7. STATS COUNTER ANIMATION
  // ================================
  const statsStrip = document.getElementById('statsStrip');
  let statsAnimated = false;

  if (statsStrip && 'IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !statsAnimated) {
          statsAnimated = true;
          document.querySelectorAll('.counter').forEach(counter => {
            const target = parseInt(counter.dataset.target, 10);
            animateCounter(counter, target, 2000);
          });
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    statsObserver.observe(statsStrip);
  }

  // ================================
  // 8. MENU FILTER SYSTEM
  // ================================
  const filterTabs = document.getElementById('filterTabs');
  const menuCards = document.querySelectorAll('.menu-card');
  let activeFilter = 'all';

  if (filterTabs) {
    filterTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;

      const filter = btn.dataset.filter;
      if (filter === activeFilter) return;

      // Update active state
      filterTabs.querySelectorAll('.filter-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      activeFilter = filter;

      // Animate filter transition
      let delay = 0;
      menuCards.forEach((card, index) => {
        const category = card.dataset.category;
        const shouldShow = filter === 'all' || category === filter;

        if (!shouldShow) {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95) translateY(10px)';
          card.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
          setTimeout(() => {
            card.classList.add('filter-hidden');
          }, 250);
        } else {
          card.classList.remove('filter-hidden');
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95) translateY(20px)';

          setTimeout(() => {
            card.style.transition = 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
            card.style.opacity = '1';
            card.style.transform = 'scale(1) translateY(0)';
          }, 50 + delay * 80);
          delay++;
        }
      });
    });
  }

  // ================================
  // 9. ORDER MODAL
  // ================================
  const modalBackdrop = document.getElementById('orderModalBackdrop');
  const modalCard = document.getElementById('orderModal');
  const modalClose = document.getElementById('modalClose');
  const modalTitle = document.getElementById('modalTitle');
  const modalPrice = document.getElementById('modalPrice');
  const orderForm = document.getElementById('orderForm');

  let currentItem = '';
  let currentPrice = '';

  // Open modal — event delegation
  const menuGrid = document.getElementById('menuGrid');
  if (menuGrid) {
    menuGrid.addEventListener('click', (e) => {
      const orderBtn = e.target.closest('.btn-order, .btn-order-quick');
      if (!orderBtn) return;

      currentItem = orderBtn.dataset.item;
      currentPrice = orderBtn.dataset.price;

      if (modalTitle) modalTitle.textContent = currentItem;
      if (modalPrice) modalPrice.textContent = currentPrice;

      openModal();
    });
  }

  function openModal() {
    resetForm();
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      const firstInput = modalCard.querySelector('input[type="text"], input[type="tel"]');
      if (firstInput) firstInput.focus();
    }, 500);
  }

  function closeModal() {
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop && modalBackdrop.classList.contains('open')) {
      closeModal();
    }
  });

  // ================================
  // 10. QUANTITY STEPPER
  // ================================
  const qtyMinus = document.getElementById('qtyMinus');
  const qtyPlus = document.getElementById('qtyPlus');
  const qtyValue = document.getElementById('qtyValue');
  let quantity = 1;

  if (qtyMinus) {
    qtyMinus.addEventListener('click', () => {
      if (quantity > 1) {
        quantity--;
        updateQty();
      }
    });
  }

  if (qtyPlus) {
    qtyPlus.addEventListener('click', () => {
      if (quantity < 20) {
        quantity++;
        updateQty();
      }
    });
  }

  function updateQty() {
    if (!qtyValue) return;
    qtyValue.style.transform = 'scale(1.3)';
    qtyValue.textContent = quantity;
    setTimeout(() => {
      qtyValue.style.transform = 'scale(1)';
    }, 150);
  }

  // ================================
  // 11. ORDER TYPE TOGGLE
  // ================================
  const typeDineIn = document.getElementById('typeDineIn');
  const typeTakeaway = document.getElementById('typeTakeaway');
  const tableGroup = document.getElementById('tableGroup');
  let orderType = 'Dine In';

  function setOrderType(type) {
    orderType = type;
    if (typeDineIn) typeDineIn.classList.toggle('active', type === 'Dine In');
    if (typeTakeaway) typeTakeaway.classList.toggle('active', type === 'Takeaway');
    if (tableGroup) {
      if (type === 'Dine In') {
        tableGroup.classList.add('show');
      } else {
        tableGroup.classList.remove('show');
      }
    }
  }

  if (typeDineIn) typeDineIn.addEventListener('click', () => setOrderType('Dine In'));
  if (typeTakeaway) typeTakeaway.addEventListener('click', () => setOrderType('Takeaway'));

  // ================================
  // 12. WHATSAPP MESSAGE + FORM VALIDATION
  // ================================
  const customerName = document.getElementById('customerName');
  const customerPhone = document.getElementById('customerPhone');
  const tableNumber = document.getElementById('tableNumber');

  function getSelectedSize() {
    const checked = document.querySelector('input[name="size"]:checked');
    return checked ? checked.value : 'Regular';
  }

  function validateForm() {
    let isValid = true;
    document.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));

    if (!customerName || !customerName.value.trim()) {
      if (customerName) customerName.classList.add('error');
      isValid = false;
    }

    if (!customerPhone || !customerPhone.value.trim() || customerPhone.value.trim().length < 10) {
      if (customerPhone) customerPhone.classList.add('error');
      isValid = false;
    }

    return isValid;
  }

  function resetForm() {
    quantity = 1;
    if (qtyValue) {
      qtyValue.textContent = '1';
      qtyValue.style.transform = 'scale(1)';
    }
    // Reset size
    const regularRadio = document.querySelector('input[name="size"][value="Regular"]');
    if (regularRadio) regularRadio.checked = true;

    if (customerName) customerName.value = '';
    if (customerPhone) customerPhone.value = '';
    if (tableNumber) tableNumber.value = '';
    orderType = 'Dine In';
    setOrderType('Dine In');
    document.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));
  }

  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!validateForm()) return;

      const name = customerName.value.trim();
      const phone = customerPhone.value.trim();
      const size = getSelectedSize();
      const table = tableNumber ? tableNumber.value.trim() : '';

      let tableInfo = '';
      if (orderType === 'Dine In' && table) {
        tableInfo = '\n🪑 Table: ' + table;
      }

      const message =
        '🍽️ *New Order - Aroha Café*\n\n' +
        '📌 Item: ' + currentItem + '\n' +
        '🔢 Qty: ' + quantity + '\n' +
        '📐 Size: ' + size + '\n' +
        '👤 Name: ' + name + '\n' +
        '📞 Phone: ' + phone + '\n' +
        '🏷️ Type: ' + orderType + tableInfo + '\n\n' +
        'Thank you! We\'ll confirm shortly ✅';

      const encoded = encodeURIComponent(message);
      const url = 'https://wa.me/919876543210?text=' + encoded;

      window.open(url, '_blank');
      closeModal();
    });
  }

  // Clear error on input
  [customerName, customerPhone].forEach(input => {
    if (input) {
      input.addEventListener('input', () => input.classList.remove('error'));
    }
  });

  // ================================
  // 13. BUTTON RIPPLE EFFECT
  // ================================
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const ripple = document.createElement('span');
    ripple.classList.add('ripple');
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    btn.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  });

  // ================================
  // 14. SMOOTH SCROLL FOR ALL ANCHOR LINKS
  // ================================
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (href === '#') return;

    // Skip if it's a nav link (already handled)
    if (anchor.classList.contains('nav-link') || anchor.classList.contains('mobile-nav-link')) return;

    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      smoothScrollTo(href);
    }
  });

  // ================================
  // 15. HERO PARALLAX EFFECT (subtle)
  // ================================
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg && window.matchMedia('(pointer: fine)').matches) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const heroHeight = window.innerHeight;
          if (scrollY < heroHeight) {
            heroBg.style.transform = 'translateY(' + (scrollY * 0.35) + 'px) scale(1.05)';
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // ================================
  // 16. IMAGE LAZY LOAD ENHANCEMENT
  // ================================
  // Add smooth reveal when images load
  document.querySelectorAll('.menu-card-img-wrap img').forEach(img => {
    if (img.complete) {
      img.style.opacity = '1';
    } else {
      img.style.opacity = '0';
      img.style.transition = 'opacity 0.5s ease';
      img.addEventListener('load', () => {
        img.style.opacity = '1';
      });
      img.addEventListener('error', () => {
        img.style.opacity = '0.5';
      });
    }
  });

  // ================================
  // 17. TILT EFFECT ON MENU CARDS (desktop)
  // ================================
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.menu-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -3;
        const rotateY = ((x - centerX) / centerX) * 3;

        card.style.transform = 'perspective(800px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateY(-8px)';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      });

      card.addEventListener('mouseenter', () => {
        card.style.transition = 'box-shadow 0.3s ease, border-color 0.3s ease';
      });
    });
  }

  // ================================
  // 18. QTY VALUE TRANSITION
  // ================================
  if (qtyValue) {
    qtyValue.style.transition = 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)';
  }

})();
