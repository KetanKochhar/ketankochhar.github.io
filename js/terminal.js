// ==========================================================================
// KETAN.DEV — Interactive Terminal Engine (Inline Widget + Global Drawer)
// ==========================================================================

import { getBasePath } from './navigation.js';
import { applyTheme } from './theme.js';
import { initBootSequence } from './animations.js';
import { fetchGitHubRepos, escapeHtml } from './github.js';

const COMMAND_LIST = [
  'help',
  'whoami',
  'about',
  'projects',
  'experience',
  'skills',
  'achievements',
  'github',
  'neofetch',
  'contact',
  'cat README.md',
  'theme dark',
  'theme light',
  'replay-boot',
  'clear'
];

const ROUTE_MAP = {
  home: 'index.html',
  index: 'index.html',
  about: 'about.html',
  projects: 'projects.html',
  experience: 'experience.html',
  skills: 'skills.html',
  achievements: 'achievements.html',
  contact: 'contact.html',
  'kernal-module': 'projects/kernal-module.html',
  'kernel-module': 'projects/kernal-module.html',
  'custom-vpn': 'projects/custom-vpn.html',
  vpn: 'projects/custom-vpn.html',
  'network-automation': 'projects/network-automation.html',
  'nac-captive-portal': 'projects/nac-captive-portal.html',
  'canteen-webapp': 'projects/canteen-webapp.html',
  'ai-video-trimmer': 'projects/ai-video-trimmer.html',
  'bill-generator': 'projects/bill-generator.html',
  jarvis: 'projects/jarvis.html',
  additional: 'projects/additional-projects.html'
};

export function initTerminalInstance(containerEl) {
  if (!containerEl) return;
  const outputEl = containerEl.querySelector('[data-term-output]');
  const inputEl = containerEl.querySelector('[data-term-input]');
  const chips = containerEl.querySelectorAll('[data-term-cmd]');

  if (!outputEl || !inputEl) return;

  const history = [];
  let historyIdx = -1;

  const appendEntry = (cmd, htmlResponse) => {
    const entry = document.createElement('div');
    entry.className = 'term-entry';
    entry.innerHTML = `
      <div class="term-cmd-line">
        <span class="term-prompt">root@ketan:~$</span>
        <span>${escapeHtml(cmd)}</span>
      </div>
      <div class="term-response">${htmlResponse}</div>
    `;
    outputEl.appendChild(entry);
    outputEl.scrollTop = outputEl.scrollHeight;
  };

  const runCommand = async (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    history.unshift(trimmed);
    historyIdx = -1;

    const lower = trimmed.toLowerCase();
    const parts = lower.split(/\s+/);
    const cmd = parts[0];
    const arg = parts.slice(1).join(' ');
    const base = getBasePath();

    if (cmd === 'clear') {
      outputEl.innerHTML = '';
      return;
    }

    if (cmd === 'help') {
      appendEntry(
        trimmed,
        `<strong>Available Commands:</strong>
  whoami             Display engineer identity &amp; focus
  about              Education, CGPA &amp; long-term vision
  projects           List featured projects &amp; case studies
  experience         IIT Hyderabad CCS internship &amp; 5G bootcamp
  skills             Categorized technical stack
  achievements       Verified milestones &amp; credentials
  github             Fetch live GitHub repositories for ketankochhar
  neofetch           System &amp; workstation summary
  cd &lt;page&gt;          Navigate (about, projects, experience, skills, contact)
  open &lt;project&gt;     Open project detail (e.g. open custom-vpn, open kernal-module)
  theme dark|light   Switch color theme
  replay-boot        Replay OS boot sequence (homepage)
  contact            Email &amp; verified links
  clear              Clear terminal output`
      );
      return;
    }

    if (cmd === 'whoami') {
      appendEntry(
        trimmed,
        `<strong>Ketan Kochhar</strong> — Cybersecurity &amp; Network Security Enthusiast
B.Tech CSE (Cyber Security) @ Silver Oak University, Ahmedabad (CGPA: 9.19)
Past Member / Intern @ Centre for Cryptography and Cybersecurity (CCS), IIT Hyderabad
Interests: Network Security, Linux, VPNs, Infrastructure Automation, Software Dev`
      );
      return;
    }

    if (cmd === 'about') {
      appendEntry(
        trimmed,
        `Undergraduate Computer Science &amp; Cyber Security student at Silver Oak University (CGPA: 9.19).
Long-term vision: <em>"To contribute towards building a safer and more secure internet."</em>
Read full biography -> <a href="${base}about.html">about.html</a>`
      );
      return;
    }

    if (cmd === 'experience') {
      appendEntry(
        trimmed,
        `<strong>1. Research Intern — IIT Hyderabad (CCS / ISEA, CSE)</strong>
   Duration: 2 Months | Mentor: Prof. Bheemarjuna Reddy Tamma
   Profile: <a href="https://ccs.iith.ac.in/people/ketan-kochhar" target="_blank" rel="noopener">ccs.iith.ac.in/people/ketan-kochhar</a>

<strong>2. IIT Hyderabad 5G Security Bootcamp (March 2026)</strong>
   Achievement: Secured 1st Position for performance
   Topics: 5G Security, Linux, Docker, Networking, Cybersecurity Fundamentals

Full timeline -> <a href="${base}experience.html">experience.html</a>`
      );
      return;
    }

    if (cmd === 'skills') {
      appendEntry(
        trimmed,
        `<strong>Programming:</strong> Python, JavaScript, Java, C/C++
<strong>Cybersecurity:</strong> Ethical Hacking, Nmap, Vulnerability Assessment, Web App Security, SQLi Testing
<strong>Networking:</strong> TCP/IP, DNS, DHCP, VLANs, Routing &amp; Switching, VPN Architecture, Linux Networking
<strong>Infra &amp; DevOps:</strong> Linux, Docker, Ansible, AWX, NetBox, Git, GitHub
<strong>Development:</strong> Node.js, Express.js, EJS, SQLite, HTML5, CSS3, Vanilla JS
Explore all -> <a href="${base}skills.html">skills.html</a>`
      );
      return;
    }

    if (cmd === 'achievements') {
      appendEntry(
        trimmed,
        `• <strong>1st Position</strong> — IIT Hyderabad 5G Security Bootcamp (March 2026)
• <strong>Past Member / Intern</strong> — Centre for Cryptography and Cybersecurity (CCS), IIT Hyderabad
• <strong>9.19 CGPA</strong> — B.Tech CSE (Cyber Security), Silver Oak University
• <strong>CEH Beginner-Level Learning</strong> — Completed foundational ethical hacking coursework
Details -> <a href="${base}achievements.html">achievements.html</a>`
      );
      return;
    }

    if (cmd === 'projects') {
      appendEntry(
        trimmed,
        `<strong>Featured Engineering &amp; Research:</strong>
• <a href="${base}projects/kernal-module.html">kernal-module</a> — Linux Kernel Module (C)
• <a href="${base}projects/custom-vpn.html">custom-vpn</a> — WireGuard-inspired VPN R&amp;D (UDP, TUN, XChaCha20-Poly1305)
• <a href="${base}projects/network-automation.html">network-automation</a> — NetBox + Ansible + AWX (Cisco/Aruba/HP)
• <a href="${base}projects/nac-captive-portal.html">nac-captive-portal</a> — OpenNDS + Raspberry Pi Wired NAC
• <a href="${base}projects/canteen-webapp.html">CanteenWebapp</a> — Node.js, Express, EJS, SQLite
• <a href="${base}projects/ai-video-trimmer.html">Ai-video-trimmer</a> — Python &amp; OpenCV

Tip: Run <code>open custom-vpn</code> or visit <a href="${base}projects.html">projects.html</a>`
      );
      return;
    }

    if (cmd === 'github') {
      appendEntry(trimmed, 'Querying public GitHub API for <strong>ketankochhar</strong>...');
      const { repos, source } = await fetchGitHubRepos();
      if (!repos.length) {
        appendEntry(trimmed, 'Unable to load repositories right now. Visit <a href="https://github.com/ketankochhar" target="_blank" rel="noopener">github.com/ketankochhar</a>.');
        return;
      }
      const list = repos
        .slice(0, 8)
        .map(
          (r) =>
            `• <a href="${escapeHtml(r.html_url)}" target="_blank" rel="noopener">${escapeHtml(r.name)}</a> [${escapeHtml(r.language)}] — ${escapeHtml(r.description)}`
        )
        .join('\n');
      appendEntry(trimmed, `<strong>Repositories (${source}):</strong>\n${list}`);
      return;
    }

    if (cmd === 'neofetch') {
      appendEntry(
        trimmed,
        `<strong>ketan@workstation</strong>
-------------------
<strong>OS:</strong> KetanOS Security Portfolio
<strong>Host:</strong> Silver Oak University (B.Tech CSE - Cyber Security)
<strong>Academic:</strong> CGPA 9.19
<strong>Affiliation:</strong> IIT Hyderabad CCS (Past Member / Intern)
<strong>Location:</strong> Ahmedabad, Gujarat, India
<strong>Shell:</strong> ketan-sh (ES6+ / Three.js)
<strong>Focus:</strong> Network Security, Linux, VPNs, Infra Automation`
      );
      return;
    }

    if (cmd === 'contact') {
      appendEntry(
        trimmed,
        `<strong>Email:</strong> <a href="mailto:gmketan@gmail.com">gmketan@gmail.com</a>
<strong>GitHub:</strong> <a href="https://github.com/ketankochhar" target="_blank" rel="noopener">github.com/ketankochhar</a>
<strong>LinkedIn:</strong> <a href="https://www.linkedin.com/in/ketan-kochhar-0a9582324/" target="_blank" rel="noopener">linkedin.com/in/ketan-kochhar-0a9582324</a>
<strong>TryHackMe:</strong> <a href="https://tryhackme.com/p/KetanKochhar" target="_blank" rel="noopener">tryhackme.com/p/KetanKochhar</a>
Open contact page -> <a href="${base}contact.html">contact.html</a>`
      );
      return;
    }

    if (lower === 'cat readme.md') {
      appendEntry(
        trimmed,
        `# KETAN.DEV
Cybersecurity &amp; Network Security portfolio built with semantic HTML5, CSS3, Vanilla ES6+, and Three.js.
Zero frameworks, static GitHub Pages compatible, with live GitHub REST API integration.`
      );
      return;
    }

    if (cmd === 'theme') {
      if (arg === 'light' || arg === 'dark') {
        applyTheme(arg);
        localStorage.setItem('ketan_portfolio_theme', arg);
        appendEntry(trimmed, `Theme switched to <strong>${arg}</strong>.`);
      } else {
        appendEntry(trimmed, 'Usage: <code>theme dark</code> or <code>theme light</code>');
      }
      return;
    }

    if (cmd === 'replay-boot') {
      const overlay = document.getElementById('boot-overlay');
      if (overlay) {
        appendEntry(trimmed, 'Replaying OS boot sequence...');
        initBootSequence(true);
      } else {
        window.location.href = `${base}index.html?boot=1`;
      }
      return;
    }

    if (cmd === 'cd' || cmd === 'open') {
      const cleanTarget = arg.replace(/^\//, '').replace(/\.html$/, '');
      if (ROUTE_MAP[cleanTarget]) {
        appendEntry(trimmed, `Navigating to <strong>${escapeHtml(ROUTE_MAP[cleanTarget])}</strong>...`);
        setTimeout(() => {
          window.location.href = `${base}${ROUTE_MAP[cleanTarget]}`;
        }, 250);
      } else {
        appendEntry(
          trimmed,
          `Path not found: <code>${escapeHtml(arg)}</code>. Try: home, about, projects, experience, skills, achievements, contact, custom-vpn, kernal-module.`
        );
      }
      return;
    }

    appendEntry(
      trimmed,
      `Command not found: <code>${escapeHtml(cmd)}</code>. Type <code>help</code> to list available commands.`
    );
  };

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = inputEl.value;
      inputEl.value = '';
      runCommand(val);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length && historyIdx < history.length - 1) {
        historyIdx += 1;
        inputEl.value = history[historyIdx];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        historyIdx -= 1;
        inputEl.value = history[historyIdx];
      } else {
        historyIdx = -1;
        inputEl.value = '';
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const val = inputEl.value.trim().toLowerCase();
      if (!val) return;
      const match = COMMAND_LIST.find((c) => c.startsWith(val));
      if (match) inputEl.value = match;
    }
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-term-cmd');
      if (cmd) runCommand(cmd);
      inputEl.focus();
    });
  });
}

export function initGlobalTerminalDrawer() {
  const base = getBasePath();
  // Inject global terminal modal once if not present
  if (!document.getElementById('global-terminal-modal')) {
    const modal = document.createElement('div');
    modal.id = 'global-terminal-modal';
    modal.className = 'term-modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Interactive Portfolio Terminal');
    modal.innerHTML = `
      <div class="term-modal terminal-shell" data-terminal-instance>
        <div class="terminal-topbar">
          <div class="window-dots"><span></span><span></span><span></span></div>
          <span class="terminal-title">ketan-sh — interactive shell (Ctrl+K)</span>
          <button type="button" class="boot-skip-btn" data-close-term>ESC</button>
        </div>
        <div class="terminal-output" data-term-output>
          <div class="term-entry">
            <div class="term-response">Connected to <strong>ketan-sh</strong>. Type <code>help</code> or click a command below.</div>
          </div>
        </div>
        <div class="term-input-row">
          <span class="term-prompt">root@ketan:~$</span>
          <input type="text" class="term-input" data-term-input placeholder="Type a command (e.g. whoami, projects, neofetch, cd experience)..." autocomplete="off" spellcheck="false" />
        </div>
        <div class="term-suggestions">
          <button type="button" class="term-chip" data-term-cmd="whoami">whoami</button>
          <button type="button" class="term-chip" data-term-cmd="projects">projects</button>
          <button type="button" class="term-chip" data-term-cmd="experience">experience</button>
          <button type="button" class="term-chip" data-term-cmd="neofetch">neofetch</button>
          <button type="button" class="term-chip" data-term-cmd="github">github</button>
          <button type="button" class="term-chip" data-term-cmd="help">help</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    initTerminalInstance(modal.querySelector('[data-terminal-instance]'));
  }

  const backdrop = document.getElementById('global-terminal-modal');
  const openBtns = document.querySelectorAll('[data-open-terminal]');
  const closeBtn = backdrop.querySelector('[data-close-term]');
  const input = backdrop.querySelector('[data-term-input]');

  const openModal = () => {
    backdrop.classList.add('open');
    setTimeout(() => input && input.focus(), 40);
  };

  const closeModal = () => {
    backdrop.classList.remove('open');
  };

  openBtns.forEach((btn) => btn.addEventListener('click', openModal));
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (backdrop.classList.contains('open')) closeModal();
      else openModal();
    } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeModal();
    }
  });
}
