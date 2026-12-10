// ==========================================================================
// KETAN.DEV — Navigation, Mobile Drawer & Back-to-Top
// ==========================================================================

export function getBasePath() {
  return window.location.pathname.includes('/projects/') ? '../' : './';
}

export function initNavigation() {
  const toggleBtn = document.querySelector('[data-mobile-toggle]');
  const navLinks = document.querySelector('[data-nav-links]');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.textContent = isOpen ? '✕' : '☰';
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.textContent = '☰';
      });
    });
  }

  // Highlight active nav link
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach((link) => {
    const href = link.getAttribute('href') || '';
    const target = href.split('/').pop();
    if (
      target === path ||
      (window.location.pathname.includes('/projects/') && target === 'projects.html')
    ) {
      link.classList.add('active');
    }
  });

  // Back to top button
  const backTop = document.querySelector('[data-back-to-top]');
  if (backTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 360) {
        backTop.classList.add('visible');
      } else {
        backTop.classList.remove('visible');
      }
    }, { passive: true });

    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}
