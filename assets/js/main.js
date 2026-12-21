/**
 * Souvenir Pernikahan — main.js
 * JavaScript vanilla untuk: navbar, dropdown, mobile menu, accordion, filter katalog
 */

(function () {
  'use strict';

  /* ============================================================
     URL NORMALIZATION: Strip index / index.html from any path in URL
     ============================================================ */
  if (window.history && window.history.replaceState && window.location.protocol !== 'file:') {
    try {
      const pathname = window.location.pathname;
      if (/\/index(?:\.html)?$/i.test(pathname)) {
        let cleanPath = pathname.replace(/\/index(?:\.html)?$/i, '');
        if (!cleanPath) cleanPath = '/';
        const newUrl = cleanPath + window.location.search + window.location.hash;
        window.history.replaceState(null, '', newUrl);
      }
    } catch (e) {
      // Silently ignore in restricted environments
    }
  }

  /* ============================================================
     NAVBAR: Hamburger & Mobile Menu
     ============================================================ */
  const hamburger = document.getElementById('gs-hamburger');
  const mobileMenu = document.getElementById('gs-mobile-menu');

  if (hamburger && mobileMenu) {
    function setMobileMenu(isOpen) {
      hamburger.setAttribute('aria-expanded', String(isOpen));
      hamburger.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
      mobileMenu.classList.toggle('is-open', isOpen);
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    }

    hamburger.addEventListener('click', function () {
      const isOpen = this.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        setMobileMenu(false);
      }
    });

    // Close when clicking outside
    document.addEventListener('click', function (e) {
      if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
        setMobileMenu(false);
      }
    });

    // Close when a nav link is clicked
    mobileMenu.querySelectorAll('.gs-navbar__mobile-link').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenu(false);
      });
    });
  }

  /* ============================================================
     MOBILE SUBMENU TOGGLE
     ============================================================ */
  const mobileSubmenuToggles = document.querySelectorAll('.gs-navbar__mobile-submenu-toggle');
  mobileSubmenuToggles.forEach(function (toggle) {
    toggle.addEventListener('click', function () {
      const controlsId = this.getAttribute('aria-controls');
      const submenu = document.getElementById(controlsId);
      if (!submenu) return;
      const expanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', String(!expanded));
      submenu.classList.toggle('is-open');
    });
  });

  /* ============================================================
     DESKTOP DROPDOWN
     ============================================================ */
  const desktopMedia = window.matchMedia('(min-width: 992px)');
  const dropdowns = document.querySelectorAll('.gs-dropdown');
  dropdowns.forEach(function (dropdown) {
    const toggle = dropdown.querySelector('.gs-dropdown__toggle');
    const menu = dropdown.querySelector('.gs-dropdown__menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      const expanded = this.getAttribute('aria-expanded') === 'true';
      // Close all other dropdowns
      closeAllDropdowns(dropdown);
      this.setAttribute('aria-expanded', String(!expanded));
      menu.classList.toggle('is-open');
    });

    dropdown.addEventListener('mouseenter', function () {
      if (desktopMedia.matches) {
        toggle.setAttribute('aria-expanded', 'true');
      }
    });

    dropdown.addEventListener('mouseleave', function () {
      if (desktopMedia.matches) {
        toggle.setAttribute('aria-expanded', 'false');
        menu.classList.remove('is-open');
      }
    });

    // Keyboard navigation
    toggle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        menu.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
        const firstItem = menu.querySelector('.gs-dropdown__item');
        if (firstItem) firstItem.focus();
      }
    });

    menu.querySelectorAll('.gs-dropdown__item').forEach(function (item, idx, items) {
      item.addEventListener('click', function () {
        closeAllDropdowns();
      });

      item.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          const next = items[idx + 1];
          if (next) next.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = items[idx - 1];
          if (prev) prev.focus();
          else toggle.focus();
        } else if (e.key === 'Escape') {
          closeAllDropdowns();
          toggle.focus();
        } else if (e.key === 'Tab') {
          closeAllDropdowns();
        }
      });
    });
  });

  function closeAllDropdowns(exceptDropdown) {
    dropdowns.forEach(function (dd) {
      if (dd === exceptDropdown) return;
      const t = dd.querySelector('.gs-dropdown__toggle');
      const m = dd.querySelector('.gs-dropdown__menu');
      if (t) t.setAttribute('aria-expanded', 'false');
      if (m) m.classList.remove('is-open');
    });
  }

  // Close dropdown when clicking outside
  document.addEventListener('click', function () {
    closeAllDropdowns();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAllDropdowns();
  });

  /* ============================================================
     FAQ ACCORDION
     ============================================================ */
  const accordionTriggers = document.querySelectorAll('.gs-accordion__trigger');
  accordionTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const panelId = this.getAttribute('aria-controls');
      const panel = document.getElementById(panelId);
      if (!panel) return;
      const expanded = this.getAttribute('aria-expanded') === 'true';

      // Close siblings
      const accordion = this.closest('.gs-accordion');
      if (accordion) {
        accordion.querySelectorAll('.gs-accordion__trigger').forEach(function (t) {
          if (t !== trigger) {
            t.setAttribute('aria-expanded', 'false');
            const pId = t.getAttribute('aria-controls');
            const p = document.getElementById(pId);
            if (p) p.classList.remove('is-open');
          }
        });
      }

      this.setAttribute('aria-expanded', String(!expanded));
      panel.classList.toggle('is-open');
    });
  });

  /* ============================================================
     FILTER TABS (katalog / portofolio)
     ============================================================ */
  /* ============================================================
     KATALOG PRODUK: FILTER, GRID / SLIDE, & LOAD MORE
     (Semua Paket, Paket Tradisional, Paket Modern)
     ============================================================ */
  const mobileMedia = window.matchMedia('(max-width: 767px)');
  const STEP_MOBILE = 4;
  const INITIAL_DESKTOP = 6;
  const STEP_DESKTOP = 3;

  function initCatalogGrid(grid) {
    if (!grid) return;

    const section = grid.closest('section') || grid.parentElement;
    const filterTabs = section ? section.querySelectorAll('.gs-filter-tabs .gs-filter-tab') : [];
    const loadMoreWrap = section ? (section.querySelector('#gs-load-more-wrap') || section.querySelector('.gs-catalog-more-wrap')) : null;
    const loadMoreBtn = loadMoreWrap ? (loadMoreWrap.querySelector('#gs-load-more-btn') || loadMoreWrap.querySelector('button')) : null;
    const emptyState = section ? (section.querySelector('#gs-empty-state') || section.querySelector('.gs-empty-state')) : null;

    // Storage key unik untuk menyimpan posisi scroll & status katalog
    const storageKey = 'gs_catalog_pos_' + (grid.id || window.location.pathname);

    // Ambil state yang tersimpan (jika pengunjung baru saja melihat produk dan menekan Back)
    let savedState = null;
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        savedState = JSON.parse(raw);
        // Kadaluarsa jika lebih dari 3 jam
        if (Date.now() - (savedState.timestamp || 0) > 3 * 3600 * 1000) {
          savedState = null;
          sessionStorage.removeItem(storageKey);
        }
      }
    } catch (err) {
      savedState = null;
    }

    let currentFilter = 'semua';
    let visibleCountMobile = STEP_MOBILE; // 4, 8, 12, ...
    let visibleCountDesktop = INITIAL_DESKTOP; // 6, 9, 12, 15, ...

    // Pulihkan filter & jumlah item tampil jika ada state sebelumnya
    if (savedState) {
      if (typeof savedState.visibleCountMobile === 'number' && savedState.visibleCountMobile >= STEP_MOBILE) {
        visibleCountMobile = savedState.visibleCountMobile;
      }
      if (typeof savedState.visibleCountDesktop === 'number' && savedState.visibleCountDesktop >= INITIAL_DESKTOP) {
        visibleCountDesktop = savedState.visibleCountDesktop;
      }
      if (savedState.currentFilter) {
        currentFilter = savedState.currentFilter;
        if (filterTabs.length) {
          filterTabs.forEach(function (t) {
            const matches = (t.dataset.filter || 'semua') === currentFilter;
            t.classList.toggle('active', matches);
            t.setAttribute('aria-pressed', String(matches));
          });
        }
      }
    }

    function updateDisplay() {
      const isMobile = mobileMedia.matches;
      const isSlideMode = grid.classList.contains('is-slide-mode');
      const cards = Array.from(grid.querySelectorAll('.gs-card'));

      // Filter cards by category
      let matchingCards = [];
      cards.forEach(function (card) {
        const cat = card.dataset.category;
        if (!cat || currentFilter === 'semua' || cat === currentFilter) {
          matchingCards.push(card);
        } else {
          if (card.style.display !== 'none') {
            card.style.display = 'none';
          }
        }
      });

      const total = matchingCards.length;

      // Helper function to safely update display only if changed
      function setCardVisibility(card, isVisible) {
        const targetDisplay = isVisible ? '' : 'none';
        if (card.style.display !== targetDisplay) {
          card.style.display = targetDisplay;
        }
      }

      // 1. SLIDE MODE (khusus mobile saat mode slide aktif):
      if (isMobile && isSlideMode) {
        matchingCards.forEach(function (card) {
          setCardVisibility(card, true);
        });
        if (loadMoreWrap && loadMoreWrap.style.display !== 'none') {
          loadMoreWrap.style.display = 'none';
        }
        if (emptyState) {
          const targetState = total === 0 ? 'block' : 'none';
          if (emptyState.style.display !== targetState) emptyState.style.display = targetState;
        }
        return;
      }

      // 2. MOBILE GRID MODE (versi mobile dipertahankan sepenuhnya):
      if (isMobile) {
        if (loadMoreWrap && loadMoreBtn) {
          matchingCards.forEach(function (card, index) {
            setCardVisibility(card, index < visibleCountMobile);
          });

          if (total <= STEP_MOBILE) {
            if (loadMoreWrap.style.display !== 'none') loadMoreWrap.style.display = 'none';
          } else if (visibleCountMobile < total) {
            // Masih ada produk yang belum tampil -> tombol "Lihat Selengkapnya"
            const remaining = total - visibleCountMobile;
            if (loadMoreWrap.style.display !== 'block') loadMoreWrap.style.display = 'block';
            loadMoreBtn.setAttribute('data-action', 'more');
            loadMoreBtn.setAttribute('aria-label', 'Lihat selengkapnya produk souvenir');
            loadMoreBtn.innerHTML = `Lihat Selengkapnya (${Math.min(remaining, STEP_MOBILE)} Produk Lagi) <svg viewBox="0 0 20 20" fill="currentColor" style="width:18px;height:18px;"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>`;
          } else {
            // Semua produk sudah tampil -> ubah tombol menjadi "Tutup"
            if (loadMoreWrap.style.display !== 'block') loadMoreWrap.style.display = 'block';
            loadMoreBtn.setAttribute('data-action', 'close');
            loadMoreBtn.setAttribute('aria-label', 'Tutup produk tambahan');
            loadMoreBtn.innerHTML = `Tutup <svg viewBox="0 0 20 20" fill="currentColor" style="width:18px;height:18px;transform:rotate(180deg);"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>`;
          }
        } else {
          // Tanpa pembatas tombol load more: tampilkan langsung seluruh kartu katalog
          matchingCards.forEach(function (card) {
            setCardVisibility(card, true);
          });
        }

        if (emptyState) {
          const targetState = total === 0 ? 'block' : 'none';
          if (emptyState.style.display !== targetState) emptyState.style.display = targetState;
        }
        return;
      }

      // 3. DESKTOP MODE (khusus tampilan desktop: bertahap +3 per klik & toggle Lihat Lebih Sedikit):
      if (loadMoreWrap && loadMoreBtn) {
        if (total <= INITIAL_DESKTOP) {
          matchingCards.forEach(function (card) { setCardVisibility(card, true); });
          if (loadMoreWrap.style.display !== 'none') loadMoreWrap.style.display = 'none';
        } else if (visibleCountDesktop < total) {
          // Menampilkan produk bertahap (+3 per klik)
          matchingCards.forEach(function (card, index) {
            setCardVisibility(card, index < visibleCountDesktop);
          });
          if (loadMoreWrap.style.display !== 'block') loadMoreWrap.style.display = 'block';
          loadMoreBtn.setAttribute('data-action', 'desktop-more');
          loadMoreBtn.setAttribute('aria-label', 'Lihat selengkapnya produk souvenir');
          loadMoreBtn.innerHTML = `Lihat Selengkapnya <svg viewBox="0 0 20 20" fill="currentColor" style="width:18px;height:18px;"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>`;
        } else {
          // Seluruh produk sudah ditampilkan -> tombol menjadi "Lihat Lebih Sedikit"
          matchingCards.forEach(function (card) { setCardVisibility(card, true); });
          if (loadMoreWrap.style.display !== 'block') loadMoreWrap.style.display = 'block';
          loadMoreBtn.setAttribute('data-action', 'desktop-collapse');
          loadMoreBtn.setAttribute('aria-label', 'Lihat lebih sedikit produk souvenir');
          loadMoreBtn.innerHTML = `Lihat Lebih Sedikit <svg viewBox="0 0 20 20" fill="currentColor" style="width:18px;height:18px;transform:rotate(180deg);"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>`;
        }
      } else {
        // Tampilkan semua kartu katalog langsung jika tanpa tombol load more
        matchingCards.forEach(function (card) { setCardVisibility(card, true); });
      }

      if (emptyState) {
        const targetState = total === 0 ? 'block' : 'none';
        if (emptyState.style.display !== targetState) emptyState.style.display = targetState;
      }
    }

    // Fungsi menyimpan posisi scroll & status katalog sebelum berpindah halaman
    function saveCatalogState(clickedHref) {
      try {
        const state = {
          scrollY: window.scrollY || window.pageYOffset || 0,
          visibleCountMobile: visibleCountMobile,
          visibleCountDesktop: visibleCountDesktop,
          currentFilter: currentFilter,
          lastClickedUrl: clickedHref || '',
          timestamp: Date.now()
        };
        sessionStorage.setItem(storageKey, JSON.stringify(state));
      } catch (err) {}
    }

    // Tangkap klik produk agar posisi scroll dan kartu tersimpan sebelum buka detail
    grid.addEventListener('click', function (e) {
      const link = e.target.closest('a');
      if (link) {
        const href = link.getAttribute('href') || '';
        if (href.includes('/produk/') || link.closest('.gs-card')) {
          saveCatalogState(href);
        }
      }
    });

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', function () {
        this.blur();
        const isMobile = mobileMedia.matches;
        if (isMobile) {
          const action = loadMoreBtn.getAttribute('data-action');
          if (action === 'close') {
            visibleCountMobile = STEP_MOBILE;
            sessionStorage.removeItem(storageKey);
            updateDisplay();
            window.requestAnimationFrame(function () {
              grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
          } else {
            visibleCountMobile += STEP_MOBILE;
            updateDisplay();
            saveCatalogState('');
          }
        } else {
          const action = loadMoreBtn.getAttribute('data-action');
          if (action === 'desktop-collapse') {
            visibleCountDesktop = INITIAL_DESKTOP;
            sessionStorage.removeItem(storageKey);
            updateDisplay();
            window.requestAnimationFrame(function () {
              grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
          } else {
            visibleCountDesktop += STEP_DESKTOP;
            updateDisplay();
            saveCatalogState('');
          }
        }
      });
    }

    if (filterTabs.length) {
      filterTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          currentFilter = this.dataset.filter || 'semua';
          visibleCountMobile = STEP_MOBILE;
          visibleCountDesktop = INITIAL_DESKTOP;
          sessionStorage.removeItem(storageKey);

          filterTabs.forEach(function (t) {
            t.classList.remove('active');
            t.setAttribute('aria-pressed', 'false');
          });
          this.classList.add('active');
          this.setAttribute('aria-pressed', 'true');

          updateDisplay();
        });
      });
    }

    grid.updateDisplay = updateDisplay;

    if (mobileMedia && typeof mobileMedia.addEventListener === 'function') {
      mobileMedia.addEventListener('change', function () {
        visibleCountMobile = STEP_MOBILE;
        visibleCountDesktop = INITIAL_DESKTOP;
        updateDisplay();
      });
    }

    // Render tampilan kartu awal (dengan jumlah kartu yang dipulihkan jika ada)
    updateDisplay();

    // Pulihkan posisi scroll secara presisi jika ada savedState
    if (savedState && typeof savedState.scrollY === 'number' && savedState.scrollY > 0) {
      if ('scrollRestoration' in history) {
        try {
          history.scrollRestoration = 'manual';
        } catch (e) {}
      }

      function restoreScroll() {
        if (!savedState) return;
        const targetY = savedState.scrollY;
        if (typeof targetY === 'number' && targetY > 0) {
          window.scrollTo({
            top: targetY,
            behavior: 'instant'
          });
        }

        // Pastikan kartu produk yang baru dikunjungi berada tepat dalam viewport
        if (savedState.lastClickedUrl) {
          const targetLink = grid.querySelector(`a[href="${savedState.lastClickedUrl}"]`);
          const targetCard = targetLink ? targetLink.closest('.gs-card') : null;
          if (targetCard) {
            const rect = targetCard.getBoundingClientRect();
            const inView = rect.top >= 0 && rect.bottom <= (window.innerHeight || document.documentElement.clientHeight);
            if (!inView) {
              targetCard.scrollIntoView({ behavior: 'instant', block: 'center' });
            }
          }
        }
      }

      // Eksekusi pemulihan scroll bertahap untuk mengantisipasi layout render
      restoreScroll();
      window.requestAnimationFrame(restoreScroll);
      setTimeout(restoreScroll, 60);
      setTimeout(restoreScroll, 160);

      window.addEventListener('pageshow', function (event) {
        restoreScroll();
      });
    }
  }

  // Inisialisasi grid katalog paket
  ['gs-paket-grid', 'gs-pernikahan-grid', 'gs-perusahaan-grid', 'gs-tradisional-grid', 'gs-modern-grid'].forEach(function (id) {
    const grid = document.getElementById(id);
    if (grid) initCatalogGrid(grid);
  });

  // Filter tabs untuk Portofolio
  const portfolioGrid = document.querySelector('.gs-portfolio-grid');
  if (portfolioGrid) {
    const pTabs = document.querySelectorAll('.gs-filter-tabs .gs-filter-tab');
    pTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const filter = this.dataset.filter || 'semua';
        pTabs.forEach(function (t) {
          t.classList.remove('active');
          t.setAttribute('aria-pressed', 'false');
        });
        this.classList.add('active');
        this.setAttribute('aria-pressed', 'true');

        const items = portfolioGrid.querySelectorAll('.gs-portfolio-card');
        items.forEach(function (item) {
          const cat = item.dataset.category;
          if (filter === 'semua' || cat === filter) {
            item.style.display = '';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  /* ============================================================
     ACTIVE NAV LINK (Robust Path Normalization)
     ============================================================ */
  function normalizeNavPath(rawPath) {
    if (!rawPath) return '/';
    let p = rawPath.replace(/\\/g, '/');
    try {
      const u = new URL(p, window.location.href);
      p = u.pathname;
    } catch (e) {}
    p = p.toLowerCase().replace(/\/index(?:\.html)?$/i, '').replace(/\/+$/, '');
    return p || '/';
  }

  const currentNorm = normalizeNavPath(window.location.pathname);
  const isBlogSection = currentNorm.endsWith('/blog') || currentNorm.endsWith('/blog.html') || currentNorm.includes('/blog/');
  const isPaketSection = currentNorm.endsWith('/paket') || currentNorm.endsWith('/paket.html') || currentNorm.includes('/paket/');
  const isPortofolioSection = currentNorm.endsWith('/portofolio') || currentNorm.endsWith('/portofolio.html') || currentNorm.includes('detail-portofolio');

  // Remove existing active states first
  const allNavLinks = document.querySelectorAll(
    '.gs-navbar__link, .gs-navbar__mobile-link, .gs-dropdown__item, .gs-dropdown__toggle'
  );
  allNavLinks.forEach(function (el) {
    el.classList.remove('active');
    if (el.hasAttribute('aria-current')) {
      el.removeAttribute('aria-current');
    }
  });

  allNavLinks.forEach(function (link) {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;

    const linkNorm = normalizeNavPath(link.pathname || href);

    let isActive = false;

    if (currentNorm === '/' || currentNorm.endsWith('/souvenirkeuda') || currentNorm.endsWith('/souvenirkeuda/')) {
      if (linkNorm === '/' || linkNorm.endsWith('/souvenirkeuda')) isActive = true;
    } else if (isBlogSection) {
      if (linkNorm === currentNorm ||
          ((linkNorm.endsWith('/blog') || linkNorm.endsWith('/blog.html')) &&
           (currentNorm.endsWith('/blog') || currentNorm.endsWith('/blog.html') || currentNorm.includes('/blog/')))) {
        isActive = true;
      }
    } else if (isPaketSection) {
      if (linkNorm === currentNorm ||
          ((linkNorm.endsWith('/paket') || linkNorm.endsWith('/paket.html')) &&
           (currentNorm.endsWith('/paket') || currentNorm.endsWith('/paket.html') || currentNorm.includes('/paket/')))) {
        isActive = true;
      }
    } else if (isPortofolioSection) {
      if (linkNorm === currentNorm ||
          ((linkNorm.endsWith('/portofolio') || linkNorm.endsWith('/portofolio.html')) && isPortofolioSection)) {
        isActive = true;
      }
    } else {
      if (linkNorm === currentNorm) isActive = true;
    }

    if (isActive) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // Highlight parent dropdown button if on any paket page
  if (isPaketSection) {
    const paketToggle = document.getElementById('gs-dropdown-paket-btn');
    if (paketToggle) paketToggle.classList.add('active');
    const mobilePaketToggle = document.querySelector('.gs-navbar__mobile-submenu-toggle[aria-controls="gs-mobile-paket"]');
    if (mobilePaketToggle) mobilePaketToggle.classList.add('active');
  }

  /* ============================================================
     PACKAGE GALLERY THUMBNAILS (detail paket)
     ============================================================ */
  const thumbs = document.querySelectorAll('.gs-paket-gallery__thumb');
  const mainImg = document.querySelector('.gs-paket-gallery__main img');
  if (thumbs.length && mainImg) {
    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        thumbs.forEach(function (t) { t.classList.remove('active'); });
        this.classList.add('active');
        const src = this.querySelector('img')?.src;
        const alt = this.querySelector('img')?.alt;
        if (src) mainImg.src = src;
        if (alt) mainImg.alt = alt;
      });

      thumb.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.click();
        }
      });

      thumb.setAttribute('tabindex', '0');
    });
  }

  /* ============================================================
     YEAR IN FOOTER
     ============================================================ */
  const yearEl = document.getElementById('gs-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();


  /* ============================================================
     PRODUCT DETAIL MODAL
     ============================================================ */
  const modalOverlay = document.getElementById('gs-product-modal');
  if (modalOverlay) {
    const modalClose = modalOverlay.querySelector('.gs-modal__close');
    const modalImg   = modalOverlay.querySelector('#gs-modal-img');
    const modalBadge = modalOverlay.querySelector('#gs-modal-badge');
    const modalTitle = modalOverlay.querySelector('#gs-modal-title');
    const modalDesc  = modalOverlay.querySelector('#gs-modal-desc');
    const modalFeats = modalOverlay.querySelector('#gs-modal-features');
    const modalWaBtn = modalOverlay.querySelector('#gs-modal-wa-btn');
    let lastFocusedTrigger = null;

    function openModal(data, triggerBtn) {
      lastFocusedTrigger = triggerBtn || document.activeElement;

      if (modalImg) {
        if (data.image) {
          modalImg.src = data.image;
          modalImg.alt = data.title ? 'Foto produk ' + data.title : 'Foto produk souvenir';
          modalImg.style.display = 'block';
        } else {
          modalImg.removeAttribute('src');
          modalImg.alt = '';
          modalImg.style.display = 'none';
        }
      }
      if (modalBadge) modalBadge.textContent = data.badge || '';
      if (modalTitle) modalTitle.textContent = data.title || '';
      if (modalDesc)  modalDesc.textContent  = data.desc  || '';
      if (modalFeats) {
        modalFeats.innerHTML = '';
        (data.features || []).forEach(function (f) {
          var li = document.createElement('li');
          li.textContent = f;
          modalFeats.appendChild(li);
        });
      }
      if (modalWaBtn && data.waText) {
        modalWaBtn.href = 'https://wa.me/6282131087971?text=' + encodeURIComponent(data.waText);
      }
      modalOverlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';

      // Move focus into dialog
      setTimeout(function () {
        if (modalClose) modalClose.focus();
      }, 50);
    }

    function closeModal() {
      modalOverlay.classList.remove('is-open');
      document.body.style.overflow = '';

      // Return focus to trigger button
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
        lastFocusedTrigger.focus();
      }
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', function (e) {
      if (e.target === modalOverlay) closeModal();
    });

    // Close on Escape & trap focus inside modal
    document.addEventListener('keydown', function (e) {
      if (!modalOverlay.classList.contains('is-open')) return;

      if (e.key === 'Escape') {
        closeModal();
        return;
      }

      if (e.key === 'Tab') {
        const focusables = modalOverlay.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    });

    // Bind trigger buttons
    document.querySelectorAll('[data-modal-trigger]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var card = this.closest('[data-product]');
        if (!card) return;
        openModal({
          image:    card.dataset.productImage   || '',
          badge:    card.dataset.productBadge   || '',
          title:    card.dataset.productTitle   || '',
          desc:     card.dataset.productDesc    || '',
          features: JSON.parse(card.dataset.productFeatures || '[]'),
          waText:   card.dataset.productWa      || 'Halo Souvenir Pernikahan, saya ingin konsultasi produk.'
        }, this);
      });
    });
  }

  /* ============================================================
     ARTICLE: TABLE OF CONTENTS (TOC) TOGGLE
     ============================================================ */
  const tocWidgets = document.querySelectorAll('.gs-article__toc');
  tocWidgets.forEach(function (toc) {
    const toggleBtn = toc.querySelector('.gs-article__toc-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        toc.classList.toggle('is-collapsed');
        const isCollapsed = toc.classList.contains('is-collapsed');
        toggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
      });
    }
  });

  /* ============================================================
     ARTICLE: FAQ ACCORDION
     ============================================================ */
  const articleFaqQuestions = document.querySelectorAll('.gs-article__faq-question');
  articleFaqQuestions.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const isExpanded = this.getAttribute('aria-expanded') === 'true';
      const answer = this.nextElementSibling;
      if (!answer) return;

      this.setAttribute('aria-expanded', String(!isExpanded));
      answer.classList.toggle('is-open');
    });
  });

  /* ============================================================
     ARTICLE: SHARE BUTTONS & COPY LINK
     ============================================================ */
  const copyBtns = document.querySelectorAll('.gs-article__share-btn--copy');
  copyBtns.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          showCopyFeedback(btn);
        }).catch(function () {
          fallbackCopyText(url, btn);
        });
      } else {
        fallbackCopyText(url, btn);
      }
    });
  });

  function showCopyFeedback(btn) {
    const originalTitle = btn.getAttribute('title') || 'Salin Tautan';
    btn.setAttribute('title', 'Tautan berhasil disalin!');
    btn.style.borderColor = 'var(--gs-green-700)';
    btn.style.color = 'var(--gs-green-700)';
    setTimeout(function () {
      btn.setAttribute('title', originalTitle);
      btn.style.borderColor = '';
      btn.style.color = '';
    }, 2000);
  }

  function fallbackCopyText(text, btn) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      showCopyFeedback(btn);
    } catch (err) {
      console.warn('Copy failed:', err);
    }
    document.body.removeChild(textarea);
  }

  /* ============================================================
     BLOG LISTING: SEARCH, CATEGORY FILTER & PROGRESSIVE LOAD
     - Initial visible: 6 articles
     - Step on click: +3 articles
     - When exhausted: Button toggles to "Lihat Lebih Sedikit"
     - When "Lihat Lebih Sedikit" clicked: resets to initial 6 articles and smooth scrolls up
     ============================================================ */
  const blogSearchInput  = document.getElementById('gs-blog-search-input');
  const blogFilterTabs   = document.querySelectorAll('.gs-blog-filter-tab');
  const blogCards        = document.querySelectorAll('.gs-blog-card-item');
  const blogEmptyState   = document.getElementById('gs-blog-empty-state');
  const blogCountEl      = document.getElementById('gs-blog-count');
  const blogLoadMoreBtn  = document.getElementById('gs-blog-load-more-btn');
  const blogLoadMoreWrap = document.getElementById('gs-blog-load-more-wrap');

  if (blogCards.length && (blogSearchInput || blogFilterTabs.length || blogLoadMoreBtn)) {
    // Dynamic 'Artikel Terbaru' badge manager: ensures only articles with the latest date show the badge
    function syncLatestArticleBadges() {
      let maxDate = '';
      blogCards.forEach(function (card) {
        const dt = card.dataset.date || card.querySelector('time[datetime]')?.getAttribute('datetime') || '';
        if (dt && dt > maxDate) {
          maxDate = dt;
        }
      });
      blogCards.forEach(function (card) {
        const dt = card.dataset.date || card.querySelector('time[datetime]')?.getAttribute('datetime') || '';
        const imgWrap = card.querySelector('.gs-blog-card__image');
        let badgeNew = card.querySelector('.gs-blog-card__badge-new');
        if (dt && dt === maxDate) {
          if (!badgeNew && imgWrap) {
            badgeNew = document.createElement('span');
            badgeNew.className = 'gs-blog-card__badge-new';
            badgeNew.innerHTML = '<span class="gs-badge-pulse" aria-hidden="true"></span>Artikel Terbaru';
            imgWrap.appendChild(badgeNew);
          }
        } else {
          if (badgeNew) {
            badgeNew.remove();
          }
        }
      });
    }
    syncLatestArticleBadges();

    const INITIAL_COUNT = 6;
    const STEP_COUNT    = 3;
    let currentCategory = 'semua';
    let searchQuery     = '';
    let visibleLimit    = INITIAL_COUNT;

    function renderBlogCards() {
      const q = searchQuery.toLowerCase().trim();
      let matchingCards = [];

      // 1. Identify all matching cards
      blogCards.forEach(function (card) {
        const cat = (card.dataset.category || '').toLowerCase();
        const title = (card.querySelector('.gs-blog-card__title')?.textContent || '').toLowerCase();
        const excerpt = (card.querySelector('.gs-blog-card__excerpt')?.textContent || '').toLowerCase();

        const matchesCat = (currentCategory === 'semua' || cat === currentCategory);
        const matchesSearch = !q || title.includes(q) || excerpt.includes(q) || cat.includes(q);

        if (matchesCat && matchesSearch) {
          matchingCards.push(card);
        } else {
          card.classList.add('is-hidden');
          card.setAttribute('hidden', '');
          card.style.setProperty('display', 'none', 'important');
        }
      });

      const totalMatches = matchingCards.length;

      // 2. Empty state handling
      if (blogEmptyState) {
        blogEmptyState.style.display = totalMatches === 0 ? 'block' : 'none';
      }

      // 3. Slice and show matching cards
      const countToShow = Math.min(visibleLimit, totalMatches);

      matchingCards.forEach(function (card, index) {
        if (index < countToShow) {
          card.classList.remove('is-hidden');
          card.removeAttribute('hidden');
          card.style.removeProperty('display');
        } else {
          card.classList.add('is-hidden');
          card.setAttribute('hidden', '');
          card.style.setProperty('display', 'none', 'important');
        }
      });

      // 4. Update stats counter
      if (blogCountEl) {
        if (totalMatches === 0) {
          blogCountEl.textContent = 'Tidak ada artikel yang cocok';
        } else if (countToShow < totalMatches) {
          blogCountEl.textContent = 'Menampilkan ' + countToShow + ' dari ' + totalMatches + ' artikel';
        } else {
          blogCountEl.textContent = 'Menampilkan seluruh ' + totalMatches + ' artikel';
        }
      }

      // 5. Update Load More / Show Less button
      if (blogLoadMoreWrap && blogLoadMoreBtn) {
        if (totalMatches <= INITIAL_COUNT) {
          // If total matching is 6 or less, no button needed
          blogLoadMoreWrap.classList.add('is-hidden');
          blogLoadMoreWrap.setAttribute('hidden', '');
          blogLoadMoreWrap.style.setProperty('display', 'none', 'important');
        } else {
          blogLoadMoreWrap.classList.remove('is-hidden');
          blogLoadMoreWrap.removeAttribute('hidden');
          blogLoadMoreWrap.style.setProperty('display', 'flex', 'important');

          if (countToShow < totalMatches) {
            // Still more articles to show
            blogLoadMoreBtn.setAttribute('data-mode', 'more');
            blogLoadMoreBtn.setAttribute('aria-expanded', 'false');
            blogLoadMoreBtn.innerHTML = '<span>Lihat Selengkapnya</span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:16px;height:16px;"><path d="M4 6l4 4 4-4" /></svg>';
          } else {
            // All articles displayed -> switch to "Lihat Lebih Sedikit"
            blogLoadMoreBtn.setAttribute('data-mode', 'less');
            blogLoadMoreBtn.setAttribute('aria-expanded', 'true');
            blogLoadMoreBtn.innerHTML = '<span>Lihat Lebih Sedikit</span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:16px;height:16px;"><path d="M12 10l-4-4-4 4" /></svg>';
          }
        }
      }
    }

    // Button click handler
    if (blogLoadMoreBtn) {
      blogLoadMoreBtn.addEventListener('click', function () {
        this.blur();
        const mode = this.getAttribute('data-mode') || 'more';
        if (mode === 'more') {
          visibleLimit += STEP_COUNT;
          renderBlogCards();
        } else {
          // Mode is 'less': Reset to initial 6 and scroll smoothly up to grid
          visibleLimit = INITIAL_COUNT;
          renderBlogCards();
          const targetAnchor = document.getElementById('gs-articles-title') || document.querySelector('.gs-blog-toolbar') || document.querySelector('.gs-blog-grid');
          if (targetAnchor) {
            targetAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    }

    // Search input handler
    if (blogSearchInput) {
      blogSearchInput.addEventListener('input', function () {
        searchQuery = this.value;
        visibleLimit = INITIAL_COUNT;
        renderBlogCards();
      });
    }

    // Category tabs handler
    blogFilterTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        blogFilterTabs.forEach(function (t) {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        this.classList.add('active');
        this.setAttribute('aria-selected', 'true');
        currentCategory = (this.dataset.filter || 'semua').toLowerCase();
        visibleLimit = INITIAL_COUNT;
        renderBlogCards();
      });
    });

    // Run initial render
    renderBlogCards();
  }

  /* ============================================================
     ANIMATED CONTENT — Scroll Reveal (React Bits inspired)
     Watches [data-gs-animate] elements and adds .is-visible
     when they enter the viewport via IntersectionObserver.
     ============================================================ */
  if ('IntersectionObserver' in window) {
    var animateObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          animateObserver.unobserve(entry.target); // animate once
        }
      });
    }, {
      threshold: 0.01,
      rootMargin: '300px 0px 300px 0px'
    });

    document.querySelectorAll('[data-gs-animate]').forEach(function (el) {
      animateObserver.observe(el);
    });
  } else {
    // Fallback: show all immediately if observer not supported
    document.querySelectorAll('[data-gs-animate]').forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ============================================================
     OPTIMIZED SCROLL HANDLER (Navbar Shadow & Back-to-Top Button)
     Batched via requestAnimationFrame to eliminate Forced Reflow
     ============================================================ */
  const navbar = document.querySelector('.gs-navbar');
  const backToTopBtn = document.getElementById('gs-back-to-top');

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  let scrollTicking = false;
  let isNavbarScrolled = false;
  let isBackToTopVisible = false;

  function updateScrollState() {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    if (navbar) {
      const shouldScroll = y > 10;
      if (shouldScroll !== isNavbarScrolled) {
        isNavbarScrolled = shouldScroll;
        navbar.classList.toggle('is-scrolled', shouldScroll);
      }
    }
    if (backToTopBtn) {
      const shouldShow = y > 300;
      if (shouldShow !== isBackToTopVisible) {
        isBackToTopVisible = shouldShow;
        backToTopBtn.classList.toggle('is-visible', shouldShow);
      }
    }
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollState);
      scrollTicking = true;
    }
  }, { passive: true });

  // Defer initial scroll state check via rAF to avoid synchronous forced reflow on initial page load
  window.requestAnimationFrame(updateScrollState);

  /* ============================================================
     HORIZONTAL SLIDERS (Mobile Wireframe: Produk & Testimoni)
     ============================================================ */
  function setupHorizontalSlider(wrapperId, trackId, dotsId) {
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;
    const track = document.getElementById(trackId);
    if (!track) return;
    const prevBtn = wrapper.querySelector('.gs-slider-arrow--prev');
    const nextBtn = wrapper.querySelector('.gs-slider-arrow--next');
    const dotsContainer = document.getElementById(dotsId);

    const cards = Array.from(track.children).filter(function (child) {
      return !child.classList.contains('gs-slider-arrow') && !child.classList.contains('gs-slider-hint');
    });

    if (cards.length === 0) return;

    // Build pagination dots with DocumentFragment to eliminate layout thrashing
    if (dotsContainer) {
      dotsContainer.innerHTML = '';
      const fragment = document.createDocumentFragment();
      cards.forEach(function (_, idx) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'gs-slider-dot' + (idx === 0 ? ' is-active' : '');
        dot.setAttribute('aria-label', 'Slide ' + (idx + 1));
        dot.addEventListener('click', function () {
          window.requestAnimationFrame(function () {
            cards[idx].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          });
        });
        fragment.appendChild(dot);
      });
      dotsContainer.appendChild(fragment);
    }

    let cachedStep = 0;
    function getCardStep() {
      if (cachedStep > 0) return cachedStep;
      if (cards[0]) {
        cachedStep = cards[0].offsetWidth + 16;
        return cachedStep;
      }
      return 300;
    }

    if (window.ResizeObserver && track) {
      const ro = new ResizeObserver(function () {
        cachedStep = 0;
      });
      ro.observe(track);
    } else {
      window.addEventListener('resize', function () {
        cachedStep = 0;
      }, { passive: true });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        track.scrollBy({ left: -getCardStep(), behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        track.scrollBy({ left: getCardStep(), behavior: 'smooth' });
      });
    }

    let sliderTicking = false;
    track.addEventListener('scroll', function () {
      if (sliderTicking) return;
      sliderTicking = true;
      window.requestAnimationFrame(function () {
        sliderTicking = false;
        if (!dotsContainer) return;
        const step = getCardStep();
        const activeIdx = Math.min(cards.length - 1, Math.max(0, Math.round(track.scrollLeft / step)));

        const dots = dotsContainer.querySelectorAll('.gs-slider-dot');
        dots.forEach(function (dot, idx) {
          const isActive = (idx === activeIdx);
          if (dot.classList.contains('is-active') !== isActive) {
            dot.classList.toggle('is-active', isActive);
            if (isActive) {
              dot.setAttribute('aria-current', 'true');
            } else {
              dot.removeAttribute('aria-current');
            }
          }
        });
      });
    }, { passive: true });
  }

  setupHorizontalSlider('gs-home-product-slider', 'gs-home-product-track', 'gs-home-product-dots');

  /* ============================================================
     MOBILE VIEW SWITCHER (Grid vs Slide Mode)
     ============================================================ */
  const viewSwitchBtns = document.querySelectorAll('.gs-view-switch__btn');
  viewSwitchBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const mode = this.dataset.viewMode;
      const targetGridId = this.dataset.targetGrid;
      const parentWrap = this.closest('.gs-view-switch-wrap');

      let grid = null;
      if (targetGridId) {
        grid = document.getElementById(targetGridId);
      } else if (parentWrap) {
        const nextSec = parentWrap.nextElementSibling;
        grid = nextSec ? (nextSec.matches('.gs-grid-3') ? nextSec : nextSec.querySelector('.gs-grid-3')) : null;
      }
      if (!grid) {
        grid = document.querySelector('.gs-grid-3');
      }
      if (!grid) return;

      const parentSwitch = this.closest('.gs-view-switch');
      if (parentSwitch) {
        parentSwitch.querySelectorAll('.gs-view-switch__btn').forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
      }
      this.classList.add('active');
      this.setAttribute('aria-pressed', 'true');

      const slideHint = parentWrap ? parentWrap.querySelector('.gs-slide-hint') : null;

      if (mode === 'slide') {
        grid.classList.add('is-slide-mode');
        if (slideHint) slideHint.style.display = 'inline-flex';
      } else {
        grid.classList.remove('is-slide-mode');
        if (slideHint) slideHint.style.display = 'none';
      }

      if (typeof grid.updateDisplay === 'function') {
        grid.updateDisplay();
      }
    });
  });

  /* ============================================================
     AUTHOR PAGE: LOAD MORE / TUTUP ARTIKEL (Responsive Grid)
     ============================================================ */
  const authorGrid = document.getElementById('gs-author-articles-grid');
  const authorMoreBtn = document.getElementById('gs-author-load-more-btn') || document.getElementById('gs-author-more-btn');
  const authorMoreWrap = document.getElementById('gs-author-load-more-wrap') || document.getElementById('gs-author-articles-actions');
  const authorShowAll = document.getElementById('gs-author-show-all');

  if (authorGrid && authorMoreBtn) {
    const cards = Array.from(authorGrid.querySelectorAll('.gs-author-post-card'));
    const total = cards.length;
    const showAllText = authorShowAll?.querySelector('.gs-articles-all-link__text');

    // Sync total article stat if present
    const statEl = document.getElementById('gs-author-stat-articles');
    if (statEl && total) {
      statEl.textContent = String(total);
    }

    function getInitialLimit() {
      if (window.innerWidth >= 1100) return 8; // 2 rows of 4
      if (window.innerWidth >= 820) return 6;  // 2 rows of 3
      if (window.innerWidth >= 540) return 6;  // 3 rows of 2
      return 4;                                // 4 rows of 1
    }

    let isExpanded = false;

    function renderAuthorDisplay(isInitialLoad) {
      const limit = getInitialLimit();

      if (authorShowAll) {
        authorShowAll.style.display = total > limit ? '' : 'none';
        authorShowAll.setAttribute('aria-expanded', String(isExpanded));
        if (showAllText) {
          showAllText.textContent = isExpanded ? 'Tutup Sebagian' : 'Lihat Semua ' + total + ' Artikel';
        }
      }

      if (total <= limit) {
        if (authorMoreWrap) authorMoreWrap.style.display = 'none';
        cards.forEach(card => {
          card.classList.remove('is-hidden');
          card.classList.remove('is-hidden-mobile');
        });
        return;
      }

      if (authorMoreWrap) authorMoreWrap.style.display = 'flex';

      const btnText = authorMoreBtn.querySelector('.gs-author-more-btn__text, .gs-btn-load-more__text');

      if (isExpanded) {
        authorMoreBtn.classList.add('is-expanded');
        authorMoreBtn.setAttribute('aria-expanded', 'true');
        authorMoreBtn.setAttribute('aria-label', 'Tutup artikel tambahan');
        if (btnText) btnText.textContent = 'Tutup Sebagian';

        cards.forEach((card, idx) => {
          const wasHidden = card.classList.contains('is-hidden') || card.classList.contains('is-hidden-mobile');
          card.classList.remove('is-hidden');
          card.classList.remove('is-hidden-mobile');
          if (!isInitialLoad && wasHidden) {
            card.classList.add('is-revealed');
          }
        });
      } else {
        authorMoreBtn.classList.remove('is-expanded');
        authorMoreBtn.setAttribute('aria-expanded', 'false');
        authorMoreBtn.setAttribute('aria-label', 'Lihat artikel lainnya');
        const remaining = total - limit;
        if (btnText) btnText.textContent = 'Lihat Selengkapnya (' + remaining + ' Artikel Lainnya)';

        cards.forEach((card, idx) => {
          if (idx < limit) {
            card.classList.remove('is-hidden');
            card.classList.remove('is-hidden-mobile');
          } else {
            card.classList.add('is-hidden');
            card.classList.remove('is-revealed');
          }
        });
      }
    }

    // Both controls expand and collapse the same author grid.
    function toggleAuthorDisplay(event) {
      event.currentTarget.blur();
      isExpanded = !isExpanded;
      renderAuthorDisplay(false);

      if (!isExpanded) {
        const heading = document.getElementById('articles-heading') || authorGrid;
        if (heading) {
          heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }

    authorMoreBtn.addEventListener('click', toggleAuthorDisplay);
    if (authorShowAll) authorShowAll.addEventListener('click', toggleAuthorDisplay);

    // Handle screen resize when collapsed so row completeness is preserved
    let resizeTimer;
    window.addEventListener('resize', function () {
      if (!isExpanded) {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => renderAuthorDisplay(true), 150);
      }
    }, { passive: true });

    renderAuthorDisplay(true);
  }

  /* ============================================================
     PDP BACK LINK NAVIGATION: Seamless history back to catalog
     ============================================================ */
  document.querySelectorAll('.pdp-back-link').forEach(function (backLink) {
    backLink.addEventListener('click', function (e) {
      if (window.history.length > 1 && document.referrer && (document.referrer.includes('/paket') || document.referrer.includes('souvenir'))) {
        e.preventDefault();
        window.history.back();
      }
    });
  });

})();
