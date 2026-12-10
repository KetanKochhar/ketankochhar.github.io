// ==========================================================================
// KETAN.DEV — Scroll Reveals & OS/Terminal Boot Sequence
// ==========================================================================

const BOOT_SESSION_KEY = 'ketan_os_booted_v1';

const BOOT_LINES = [
  { tag: 'OK', text: 'Initializing KetanOS Security Workstation v2.6 (x86_64)...' },
  { tag: 'OK', text: 'Mounted /home/ketan/projects [ext4, rw, nosuid]' },
  { tag: 'OK', text: 'Started Linux Networking & TUN/UDP Stack (WireGuard-inspired R&D)' },
  { tag: 'INFO', text: 'Verified IIT Hyderabad CCS Profile -> ccs.iith.ac.in/people/ketan-kochhar' },
  { tag: 'OK', text: 'Loaded Three.js WebGL Network Topology Renderer' },
  { tag: 'OK', text: 'Starting interactive shell: root@ketan:~$' }
];

export function initAnimations() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');

  if (prefersReduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
  );

  reveals.forEach((el) => observer.observe(el));
}

export function initBootSequence(force = false) {
  const overlay = document.getElementById('boot-overlay');
  if (!overlay) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const alreadyBooted = sessionStorage.getItem(BOOT_SESSION_KEY) === '1';

  if (prefersReduced || (alreadyBooted && !force)) {
    overlay.classList.add('boot-hidden');
    overlay.setAttribute('aria-hidden', 'true');
    return;
  }

  const logEl = overlay.querySelector('[data-boot-log]');
  const fillEl = overlay.querySelector('[data-boot-fill]');
  const pctEl = overlay.querySelector('[data-boot-pct]');
  const skipBtn = overlay.querySelector('[data-boot-skip]');

  if (!logEl) return;

  overlay.classList.remove('boot-hidden');
  overlay.setAttribute('aria-hidden', 'false');
  logEl.innerHTML = '';
  if (fillEl) fillEl.style.width = '0%';
  if (pctEl) pctEl.textContent = '0%';

  let timers = [];
  let finished = false;

  const finishBoot = () => {
    if (finished) return;
    finished = true;
    timers.forEach((t) => clearTimeout(t));
    sessionStorage.setItem(BOOT_SESSION_KEY, '1');
    overlay.classList.add('boot-hidden');
    overlay.setAttribute('aria-hidden', 'true');
  };

  if (skipBtn) {
    skipBtn.onclick = finishBoot;
  }

  const onKey = (e) => {
    if (e.key === 'Escape' || e.key === 'Enter') {
      finishBoot();
      document.removeEventListener('keydown', onKey);
    }
  };
  document.addEventListener('keydown', onKey);

  BOOT_LINES.forEach((item, idx) => {
    const t = setTimeout(() => {
      if (finished) return;
      const line = document.createElement('div');
      line.className = 'boot-line';
      const tagClass = item.tag === 'OK' ? 'boot-tag-ok' : 'boot-tag-info';
      const paddedTag = item.tag === 'OK' ? '[  OK  ]' : '[ INFO ]';
      line.innerHTML = `<span class="${tagClass}">${paddedTag}</span><span>${item.text}</span>`;
      logEl.appendChild(line);

      const pct = Math.round(((idx + 1) / BOOT_LINES.length) * 100);
      if (fillEl) fillEl.style.width = `${pct}%`;
      if (pctEl) pctEl.textContent = `${pct}%`;

      if (idx === BOOT_LINES.length - 1) {
        const endTimer = setTimeout(() => {
          finishBoot();
          document.removeEventListener('keydown', onKey);
        }, 480);
        timers.push(endTimer);
      }
    }, idx * 230);
    timers.push(t);
  });
}

export function initTypingPrompt() {
  const el = document.querySelector('[data-typing-cmd]');
  if (!el) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fullText = el.getAttribute('data-typing-cmd') || 'whoami';
  if (prefersReduced) {
    el.textContent = fullText;
    return;
  }

  el.textContent = '';
  let i = 0;
  const interval = setInterval(() => {
    el.textContent += fullText[i];
    i += 1;
    if (i >= fullText.length) clearInterval(interval);
  }, 65);
}
