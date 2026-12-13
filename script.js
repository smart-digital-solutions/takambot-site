/**
 * TakamBot Landing — script.js (WOW Edition)
 * Notebooks · Particles · 3D Tilt · Cursor Spotlight · Glitch · Sparkles
 * Magnetic Pills · Scroll Reveal · Counter · Clipboard · Toast · Mobile menu
 */

/* ─────────────────────────────────────────────────────────
   1. LOAD NOTEBOOKS FROM JSON
   ───────────────────────────────────────────────────────── */
const ACCENT_CLASSES = ['accent-cyber', 'accent-purple', 'accent-green', 'accent-pink', 'accent-orange'];
const ACCENT_MAP = {
    cyber: 'accent-cyber', purple: 'accent-purple',
    green:  'accent-green', pink:   'accent-pink', orange: 'accent-orange'
};

async function loadNotebooks() {
    const grid = document.getElementById('notebooks-grid');
    if (!grid) return;

    const FALLBACK_URL = 'https://notebooklm.google.com';

    try {
        const res  = await fetch('notebooks.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const list = Array.isArray(data.notebooks) ? data.notebooks : [];

        grid.replaceChildren();
        if (!list.length) {
            const p = document.createElement('p');
            p.className = 'text-xs text-gray-400';
            p.textContent = 'לא נמצאו מחברות.';
            grid.appendChild(p);
            return;
        }

        list.forEach((nb, i) => {
            const accentKey   = nb.accentClass || '';
            const accentClass = ACCENT_MAP[accentKey] || ACCENT_CLASSES[i % ACCENT_CLASSES.length];
            const safeUrl     = isSafeHttpsUrl(nb.url) ? nb.url : FALLBACK_URL;

            const pill = document.createElement('a');
            pill.href   = safeUrl;
            pill.target = '_blank';
            pill.rel    = 'noopener noreferrer';
            pill.className = `notebook-pill ${accentClass}`;
            pill.style.animationDelay = `${i * 0.07}s`;

            const dot = document.createElement('div');
            dot.className = 'pill-label-dot';
            dot.textContent = String(nb.label || (i + 1));

            const textWrap = document.createElement('div');
            textWrap.className = 'pill-text';

            const titleEl = document.createElement('span');
            titleEl.className = 'pill-title';
            titleEl.textContent = String(nb.title || nb.label || `מחברת ${i + 1}`);

            const subEl = document.createElement('span');
            subEl.className = 'pill-subtitle';
            subEl.textContent = String(nb.subtitle || '');

            textWrap.appendChild(titleEl);
            textWrap.appendChild(subEl);

            const arrow = document.createElement('span');
            arrow.className = 'pill-arrow';
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = '←';

            pill.appendChild(dot);
            pill.appendChild(textWrap);
            pill.appendChild(arrow);

            // Magnetic hover effect
            attachMagnetic(pill);

            // Fire GA4 event synchronously & allow native <a target="_blank"> navigation (never blocked by popup blockers!)
            pill.addEventListener('click', () => {
                if (typeof gtag === 'function') {
                    gtag('event', 'notebook_click', {
                        'notebook_id': nb.id || `notebook-${i}`,
                        'notebook_title': nb.title || nb.label
                    });
                    const cleanId = String(nb.id || `notebook-${i}`).replace(/-/g, '_');
                    gtag('event', `click_${cleanId}`);
                }
            });

            grid.appendChild(pill);
        });
    } catch (err) {
        console.warn('notebooks.json load failed:', err);
        grid.replaceChildren();
        const fallback = document.createElement('a');
        fallback.href = FALLBACK_URL;
        fallback.target = '_blank';
        fallback.rel = 'noopener noreferrer';
        fallback.className = 'notebook-pill accent-cyber col-span-2';
        fallback.addEventListener('click', () => {
            if (typeof gtag === 'function') {
                gtag('event', 'notebook_click', { 'notebook_id': 'fallback', 'notebook_title': 'NotebookLM' });
            }
        });
        const dot = document.createElement('div');
        dot.className = 'pill-label-dot';
        dot.textContent = '📖';
        const textWrap = document.createElement('div');
        textWrap.className = 'pill-text';
        const titleEl = document.createElement('span');
        titleEl.className = 'pill-title';
        titleEl.textContent = 'פתחו NotebookLM';
        textWrap.appendChild(titleEl);
        const arrow = document.createElement('span');
        arrow.className = 'pill-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '←';
        fallback.appendChild(dot);
        fallback.appendChild(textWrap);
        fallback.appendChild(arrow);
        grid.appendChild(fallback);
    }
}

/* ─────────────────────────────────────────────────────────
   2. MAGNETIC HOVER EFFECT FOR PILLS
   ───────────────────────────────────────────────────────── */
function attachMagnetic(el) {
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const cx   = rect.left + rect.width  / 2;
        const cy   = rect.top  + rect.height / 2;
        const dx   = (e.clientX - cx) * 0.18;
        const dy   = (e.clientY - cy) * 0.18;
        el.style.transform = `translate(${dx}px, ${dy}px) translateY(-2px) scale(1.01)`;
    });
    el.addEventListener('mouseleave', () => {
        el.style.transform = '';
    });
}

/* ─────────────────────────────────────────────────────────
   3. PARTICLE CANVAS
   ───────────────────────────────────────────────────────── */
function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        canvas.style.display = 'none';
        return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W, H, particles = [], rafId = null;
    function resize() {
        W = canvas.width  = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const COUNT = Math.min(50, Math.floor(window.innerWidth / 25));
    for (let i = 0; i < COUNT; i++) {
        particles.push({
            x:  Math.random() * W, y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            r:  Math.random() * 1.2 + 0.3,
            alpha: Math.random() * 0.3 + 0.05,
            color: Math.random() > 0.5 ? '0,212,255' : '168,85,247'
        });
    }

    function draw() {
        if (document.hidden) {
            rafId = null;
            return;
        }
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
            ctx.fill();

            p.x += p.vx; p.y += p.vy;
            if (p.x < 0) p.x = W;
            if (p.x > W) p.x = 0;
            if (p.y < 0) p.y = H;
            if (p.y > H) p.y = 0;
        });
        rafId = requestAnimationFrame(draw);
    }
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !rafId) {
            rafId = requestAnimationFrame(draw);
        }
    });
    draw();
}

/* ─────────────────────────────────────────────────────────
   5. CURSOR SPOTLIGHT
   ───────────────────────────────────────────────────────── */
function initCursorSpotlight() {
    const spot = document.getElementById('cursor-spotlight');
    if (!spot) return;
    document.addEventListener('mousemove', (e) => {
        spot.style.left    = e.clientX + 'px';
        spot.style.top     = e.clientY + 'px';
        spot.style.opacity = '1';
    });
    document.addEventListener('mouseleave', () => {
        spot.style.opacity = '0';
    });
}

/* ─────────────────────────────────────────────────────────
   6. NAVBAR SCROLL GLASS EFFECT
   ───────────────────────────────────────────────────────── */
function initNavbar() {
    const nav = document.getElementById('navbar');
    if (!nav) return;
    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 30);
    }, { passive: true });

    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    menuBtn?.addEventListener('click', () => {
        if (!mobileMenu) return;
        const isNowOpen = !mobileMenu.classList.toggle('hidden');
        menuBtn.setAttribute('aria-expanded', isNowOpen ? 'true' : 'false');
    });

    // Close mobile menu on link click
    document.querySelectorAll('#mobile-menu a').forEach(a =>
        a.addEventListener('click', () => {
            mobileMenu?.classList.add('hidden');
            menuBtn?.setAttribute('aria-expanded', 'false');
        }));
}

/* ─────────────────────────────────────────────────────────
   7. SCROLL REVEAL
   ───────────────────────────────────────────────────────── */
function initScrollReveal() {
    const els = document.querySelectorAll('.feature-card, .example-q');
    if (!els.length) return;

    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('revealed'), i * 80);
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    els.forEach(el => io.observe(el));
}

/* ─────────────────────────────────────────────────────────
   8. COUNTER ANIMATION
   ───────────────────────────────────────────────────────── */
function initCounter() {
    const el = document.getElementById('stat-docs');
    if (!el) return;
    const target = 600;
    let current  = 0;
    const io = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const step = () => {
            current = Math.min(current + Math.ceil(target / 60), target);
            el.textContent = current + '+';
            if (current < target) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    });
    io.observe(el);
}

/* ─────────────────────────────────────────────────────────
   9. EXAMPLE Q — radial mouse-track highlight
   ───────────────────────────────────────────────────────── */
function initExampleQHighlight() {
    document.querySelectorAll('.example-q').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
            const y = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
            btn.style.setProperty('--mx', `${x}%`);
            btn.style.setProperty('--my', `${y}%`);
        });
    });
}

/* ─────────────────────────────────────────────────────────
   10. SPARKLE ON NOTEBOOK PILL CLICK
   ───────────────────────────────────────────────────────── */
const SPARKLE_EMOJIS = ['✨', '⭐', '💫', '🌟', '✦', '❋'];
function spawnSparkles(x, y, count = 8) {
    const container = document.getElementById('sparkle-container');
    if (!container) return;
    for (let i = 0; i < count; i++) {
        const el    = document.createElement('span');
        el.className = 'sparkle';
        el.textContent = SPARKLE_EMOJIS[Math.floor(Math.random() * SPARKLE_EMOJIS.length)];
        const angle   = (Math.PI * 2 / count) * i + Math.random() * 0.5;
        const dist    = 40 + Math.random() * 60;
        const dx      = Math.cos(angle) * dist;
        const dy      = Math.sin(angle) * dist - 20;
        el.style.left = (x - 8) + 'px';
        el.style.top  = (y - 8) + 'px';
        el.style.setProperty('--dx', `${dx}px`);
        el.style.setProperty('--dy', `${dy}px`);
        el.style.animationDelay = `${Math.random() * 0.1}s`;
        container.appendChild(el);
        el.addEventListener('animationend', () => el.remove());
    }
}

function initSparkles() {
    document.getElementById('notebooks-grid')?.addEventListener('click', (e) => {
        const pill = e.target.closest('.notebook-pill');
        if (!pill) return;
        spawnSparkles(e.clientX, e.clientY, 10);
    });
}

/* ─────────────────────────────────────────────────────────
   11. CLIPBOARD COPY + TOAST
   ───────────────────────────────────────────────────────── */
function copyTextWithFeedback(text, anchorEl, toastMessage) {
    if (!text) return;

    const onSuccess = () => showToast(toastMessage);
    const fallback = () => {
        const ta = Object.assign(document.createElement('textarea'),
            { value: text, style: 'position:fixed;opacity:0' });
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); onSuccess(); } catch (_) {}
        ta.remove();
    };

    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(fallback);
    } else {
        fallback();
    }

    if (anchorEl) {
        const rect = anchorEl.getBoundingClientRect();
        spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 6);
    }
}

function copyQuestion(btn) {
    const text = btn.querySelector('span.flex-1')?.textContent?.trim();
    copyTextWithFeedback(text, btn, '✅ השאלה הועתקה!');
}

function showToast(message = '✅ השאלה הועתקה!') {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = message;
    t.classList.replace('translate-y-16', 'translate-y-0');
    t.classList.replace('opacity-0', 'opacity-100');
    clearTimeout(t._hideTimer);
    t._hideTimer = setTimeout(() => {
        t.classList.replace('translate-y-0', 'translate-y-16');
        t.classList.replace('opacity-100', 'opacity-0');
    }, 2400);
}

/* ─────────────────────────────────────────────────────────
   12. AUTO-PLAY VIDEO (with user-gesture fallback)
   ───────────────────────────────────────────────────────── */
function initVideo() {
    const video = document.getElementById('guide-video');
    if (!video) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    video.muted = true;
    if (!prefersReduced) {
        const attemptPlay = () => video.play().catch(() => {});
        attemptPlay();
    }

    // Only unmute when the user clicks explicitly on the video itself
    const unlockAudio = () => {
        video.muted = false;
        video.play().catch(() => { video.muted = true; });
        video.removeEventListener('click', unlockAudio);
    };
    video.addEventListener('click', unlockAudio);
}



/* ─────────────────────────────────────────────────────────
   14. SMOOTH SCROLL for nav links
   ───────────────────────────────────────────────────────── */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const id = link.getAttribute('href').slice(1);
            const el = document.getElementById(id);
            if (!el) return;
            e.preventDefault();
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}

/* ─────────────────────────────────────────────────────────
   15. LIVE WEEKLY CHANGELOG (Google Sheet + Static Fallback)
   ───────────────────────────────────────────────────────── */
const CHANGELOG_SHEET_ID  = '1VrTI3rQP7isI1dQ0UPk4mlsdqt6IDnaA8JPJz4wQWVc';
const CHANGELOG_SHEET_GID = '323637405';

function parseCsvRows(csvText) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < csvText.length; i++) {
        const ch = csvText[i];
        const next = csvText[i + 1];

        if (inQuotes) {
            if (ch === '"' && next === '"') {
                field += '"';
                i++;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                field += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === ',') {
            row.push(field.trim());
            field = '';
        } else if (ch === '\r' && next === '\n') {
            row.push(field.trim());
            rows.push(row);
            row = [];
            field = '';
            i++;
        } else if (ch === '\n' || ch === '\r') {
            row.push(field.trim());
            rows.push(row);
            row = [];
            field = '';
        } else {
            field += ch;
        }
    }
    if (field.length > 0 || row.length > 0) {
        row.push(field.trim());
        rows.push(row);
    }
    return rows;
}

function isSafeHttpsUrl(rawUrl) {
    try {
        const u = new URL(rawUrl);
        return u.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

function normalizeSheetCsvToEntries(csvText) {
    const rows = parseCsvRows(csvText);
    if (rows.length < 2) return [];

    const entries = [];
    for (let i = 1; i < rows.length; i++) {
        const r = rows[i];
        const syncDate = (r[0] || '').trim();
        if (!syncDate || syncDate.startsWith('סה"כ') || syncDate.startsWith('סה״כ')) continue;
        entries.push({
            sync_date:         syncDate,
            publish_date:      (r[1] || '').trim(),
            chapter:           (r[2] || '').trim(),
            doc_id:            (r[3] || '').trim(),
            doc_title:         (r[4] || '').trim(),
            edition:           (r[5] || '').trim(),
            affected_sections: (r[6] || '').trim(),
            change_summary:    (r[7] || '').trim(),
            reference:         (r[8] || '').trim(),
            source_url:        (r[9] || '').trim()
        });
    }
    return entries;
}

function createBadge(text, className) {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = text;
    return span;
}

async function initWeeklyChangelog() {
    const listEl        = document.getElementById('updates-list');
    const weekBtn       = document.getElementById('filter-week-btn');
    const allBtn        = document.getElementById('filter-all-btn');
    const chapSelect    = document.getElementById('chapter-filter-select');
    const searchInput   = document.getElementById('updates-search');
    const liveBadge     = document.getElementById('updates-live-badge');
    if (!listEl) return;

    let allEntries = [];
    let isLive = false;
    let fallbackLatestPdfUrl = '';

    const cacheBucket = Math.floor(Date.now() / 300000);
    const liveEndpoints = [
        // Primary: Google Visualization CSV — direct 200 OK on docs.google.com (no 307 redirect to googleusercontent.com)
        `https://docs.google.com/spreadsheets/d/${CHANGELOG_SHEET_ID}/gviz/tq?tqx=out:csv&gid=${CHANGELOG_SHEET_GID}&_=${cacheBucket}`,
        // Secondary: Standard Sheets CSV export
        `https://docs.google.com/spreadsheets/d/${CHANGELOG_SHEET_ID}/export?format=csv&gid=${CHANGELOG_SHEET_GID}&t=${cacheBucket}`
    ];

    for (const url of liveEndpoints) {
        const controller = new AbortController();
        const timerId = setTimeout(() => controller.abort(), 8000);
        try {
            const res = await fetch(url, { signal: controller.signal });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const csvText = await res.text();
            const parsed = normalizeSheetCsvToEntries(csvText);
            if (parsed.length > 0) {
                allEntries = parsed;
                isLive = true;
                break;
            }
        } catch (err) {
            console.warn(`Live Sheet CSV fetch failed (${url}):`, err);
        } finally {
            clearTimeout(timerId);
        }
    }

    if (!allEntries.length) {
        try {
            const fb = await fetch(`updates.json?v=${cacheBucket}`);
            if (fb.ok) {
                const payload = await fb.json();
                allEntries = payload.entries || [];
                fallbackLatestPdfUrl = payload.latest_pdf_url || '';
            }
        } catch (err2) {
            console.warn('updates.json fallback failed:', err2);
        }
    }

    if (liveBadge && !isLive) {
        liveBadge.textContent = 'עותק שמור';
        liveBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/25 text-[11px] font-semibold text-amber-300';
    }

    if (!allEntries.length) {
        listEl.innerHTML = '';
        const empty = document.createElement('div');
        empty.className = 'p-6 rounded-2xl bg-dark-800/40 border border-white/[0.06] text-center text-xs text-gray-400';
        empty.textContent = 'טרם תועדו עדכונים להצגה.';
        listEl.appendChild(empty);
        return;
    }

    const latestSync = allEntries[0].sync_date;
    const weekEntries = allEntries.filter(e => e.sync_date === latestSync);
    const uniqueWeekDocs = new Set(weekEntries.map(e => e.doc_id || e.doc_title)).size;

    // Keep main & modal PDF buttons synced dynamically to the latest week's Drive PDF
    const latestPdfEntry = weekEntries.find(
        e => isSafeHttpsUrl(e.source_url) && e.source_url.includes('drive.google.com/file/')
    );
    const activeLatestPdfUrl = latestPdfEntry?.source_url
        || (isSafeHttpsUrl(fallbackLatestPdfUrl) ? fallbackLatestPdfUrl : '');
    if (activeLatestPdfUrl) {
        const latestPdfBtn = document.getElementById('latest-pdf-btn');
        const modalPdfBtn  = document.getElementById('wn-pdf-link');
        if (latestPdfBtn) latestPdfBtn.href = activeLatestPdfUrl;
        if (modalPdfBtn)  modalPdfBtn.href  = activeLatestPdfUrl;
    }

    // Populate KPI cards & Hero pill
    const kpiWeek  = document.getElementById('cl-kpi-week');
    const kpiDocs  = document.getElementById('cl-kpi-week-docs');
    const kpiDate  = document.getElementById('cl-kpi-date');
    const kpiTotal = document.getElementById('cl-kpi-total');
    if (kpiWeek)  kpiWeek.textContent  = String(weekEntries.length);
    if (kpiDocs)  kpiDocs.textContent  = `ב-${uniqueWeekDocs} הוראות`;
    if (kpiDate)  kpiDate.textContent  = latestSync;
    if (kpiTotal) kpiTotal.textContent = String(allEntries.length);

    if (weekBtn) weekBtn.textContent = `✨ חדש השבוע (${weekEntries.length})`;
    if (allBtn)  allBtn.textContent  = `📚 כל ההיסטוריה (${allEntries.length})`;

    const heroPill = document.getElementById('hero-updates-pill');
    const heroText = document.getElementById('hero-updates-text');
    if (heroPill && heroText) {
        heroText.textContent = `עודכן ${latestSync} · ${uniqueWeekDocs} הוראות התחדשו`;
        heroPill.classList.remove('hidden');
    }

    // Populate chapter filter dropdown
    if (chapSelect) {
        const chapters = Array.from(new Set(allEntries.map(e => e.chapter).filter(Boolean)));
        chapters.forEach(ch => {
            const opt = document.createElement('option');
            opt.value = ch;
            opt.textContent = ch;
            chapSelect.appendChild(opt);
        });
    }

    // Restore filter state from URL query params (shareable deep links)
    const initParams = new URLSearchParams(window.location.search);
    let currentMode = initParams.get('view') === 'all' ? 'all' : 'week';
    if (initParams.get('chapter') && chapSelect) {
        const wanted = initParams.get('chapter');
        if (Array.from(chapSelect.options).some(o => o.value === wanted)) {
            chapSelect.value = wanted;
        }
    }
    if (initParams.get('q') && searchInput) {
        searchInput.value = initParams.get('q');
    }

    function syncFilterButtons() {
        const isWeek = currentMode === 'week';
        weekBtn?.classList.toggle('active', isWeek);
        allBtn?.classList.toggle('active', !isWeek);
        weekBtn?.setAttribute('aria-pressed', isWeek ? 'true' : 'false');
        allBtn?.setAttribute('aria-pressed', !isWeek ? 'true' : 'false');
    }

    function syncUrlParams() {
        try {
            const url = new URL(window.location.href);
            if (currentMode === 'all') url.searchParams.set('view', 'all');
            else url.searchParams.delete('view');

            const chapVal = chapSelect?.value || 'ALL';
            if (chapVal !== 'ALL') url.searchParams.set('chapter', chapVal);
            else url.searchParams.delete('chapter');

            const qVal = (searchInput?.value || '').trim();
            if (qVal) url.searchParams.set('q', qVal);
            else url.searchParams.delete('q');

            window.history.replaceState(null, '', url.toString());
        } catch (_) {}
    }

    syncFilterButtons();

    function renderList() {
        const query = (searchInput?.value || '').trim().toLowerCase();
        const selectedChap = chapSelect?.value || 'ALL';

        const filtered = allEntries.filter(e => {
            if (currentMode === 'week' && e.sync_date !== latestSync) return false;
            if (selectedChap !== 'ALL' && e.chapter !== selectedChap) return false;
            if (query) {
                const hay = [
                    e.doc_id, e.doc_title, e.chapter, e.affected_sections,
                    e.change_summary, e.reference, e.edition, e.publish_date, e.sync_date
                ].join(' ').toLowerCase();
                if (!hay.includes(query)) return false;
            }
            return true;
        });

        listEl.replaceChildren();
        if (!filtered.length) {
            const empty = document.createElement('div');
            empty.className = 'p-6 rounded-2xl bg-dark-800/40 border border-white/[0.06] text-center space-y-3';
            const msg = document.createElement('p');
            msg.className = 'text-xs text-gray-300';
            msg.textContent = 'לא נמצאו עדכונים התואמים לסינון שבחרת.';
            const resetBtn = document.createElement('button');
            resetBtn.type = 'button';
            resetBtn.className = 'min-h-[44px] px-4 py-2 rounded-xl bg-cyber-400/15 hover:bg-cyber-400/25 border border-cyber-400/35 text-xs font-bold text-cyber-200 transition-colors cursor-pointer';
            resetBtn.textContent = '🔄 נקה סינון והצג את כל ההיסטוריה';
            resetBtn.addEventListener('click', () => {
                currentMode = 'all';
                if (chapSelect) chapSelect.value = 'ALL';
                if (searchInput) searchInput.value = '';
                syncFilterButtons();
                syncUrlParams();
                renderList();
            });
            empty.appendChild(msg);
            empty.appendChild(resetBtn);
            listEl.appendChild(empty);
            return;
        }

        filtered.forEach(item => {
            const isLatest = item.sync_date === latestSync;
            const card = document.createElement('article');
            card.className = `update-card p-4 sm:p-5 rounded-2xl ${isLatest ? 'is-latest-week' : ''}`;

            // Header badges row
            const topRow = document.createElement('div');
            topRow.className = 'flex flex-wrap items-center justify-between gap-2 mb-2.5';

            const badgesWrap = document.createElement('div');
            badgesWrap.className = 'flex flex-wrap items-center gap-1.5';

            if (isLatest) {
                badgesWrap.appendChild(
                    createBadge('✨ חדש השבוע', 'px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-bold text-emerald-300')
                );
            }
            if (item.doc_id) {
                badgesWrap.appendChild(
                    createBadge(`הוראה ${item.doc_id}`, 'px-2.5 py-0.5 rounded-full bg-cyber-400/15 border border-cyber-400/30 text-[11px] font-extrabold text-cyber-300')
                );
            }
            if (item.edition) {
                const edLabel = item.edition.startsWith('מהדורה') || item.edition.startsWith('עדכון')
                    ? item.edition : `מהדורה ${item.edition}`;
                badgesWrap.appendChild(
                    createBadge(edLabel, 'px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/25 text-[11px] font-semibold text-purple-300')
                );
            }
            if (item.chapter) {
                badgesWrap.appendChild(
                    createBadge(item.chapter, 'px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[11px] text-gray-300')
                );
            }

            const datesWrap = document.createElement('div');
            datesWrap.className = 'text-[11px] text-gray-400 tabular-nums';
            datesWrap.textContent = item.publish_date
                ? `${item.publish_date} (סנכרון ${item.sync_date})`
                : `סנכרון ${item.sync_date}`;

            topRow.appendChild(badgesWrap);
            topRow.appendChild(datesWrap);

            // Title & section line
            const titleEl = document.createElement('h3');
            titleEl.className = 'text-sm sm:text-base font-bold text-white mb-1.5';
            titleEl.textContent = item.doc_title || `עדכון הוראה ${item.doc_id}`;

            const bodyEl = document.createElement('p');
            bodyEl.className = 'text-xs sm:text-[13px] text-gray-300 leading-relaxed mb-3';
            if (item.affected_sections) {
                const secSpan = document.createElement('strong');
                secSpan.className = 'text-cyber-300 me-1';
                secSpan.textContent = `[סעיף/נספח: ${item.affected_sections}]`;
                bodyEl.appendChild(secSpan);
            }
            bodyEl.appendChild(document.createTextNode(item.change_summary));

            // Footer metadata + interactive buttons
            const footRow = document.createElement('div');
            footRow.className = 'flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/[0.05]';

            const refEl = document.createElement('span');
            refEl.className = 'text-[11px] text-gray-400';
            refEl.textContent = item.reference ? `אסמכתה: ${item.reference}` : '';

            const actionsWrap = document.createElement('div');
            actionsWrap.className = 'w-full sm:w-auto flex flex-wrap items-center gap-2';

            const askBtn = document.createElement('button');
            askBtn.type = 'button';
            askBtn.className = 'min-h-[44px] px-3 py-1.5 rounded-lg bg-cyber-400/10 hover:bg-cyber-400/20 border border-cyber-400/25 text-[11px] font-bold text-cyber-300 transition-colors cursor-pointer';
            askBtn.textContent = '💬 שאל את תכמבוט';
            askBtn.addEventListener('click', () => {
                const promptText = `בהתאם לעדכון בהוראה ${item.doc_id} (${item.doc_title}${item.edition ? `, מהדורה ${item.edition}` : ''}), פרט לי בבקשה מה השתנה ב${item.affected_sections || 'הוראה'} ומה המשמעות המעשית למזמין?`;
                copyTextWithFeedback(promptText, askBtn, '✅ השאלה הועתקה! הדביקו במחברת');
            });
            actionsWrap.appendChild(askBtn);

            const shareText = buildShareSummary(item);

            const waLink = document.createElement('a');
            waLink.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
            waLink.target = '_blank';
            waLink.rel = 'noopener noreferrer';
            waLink.className = 'min-h-[44px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-400/25 text-[11px] font-bold text-emerald-300 transition-colors';
            waLink.textContent = '📤 שתף בוואטסאפ';
            actionsWrap.appendChild(waLink);

            const copyShareBtn = document.createElement('button');
            copyShareBtn.type = 'button';
            copyShareBtn.className = 'min-h-[44px] px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[11px] font-semibold text-gray-200 hover:text-white transition-colors cursor-pointer';
            copyShareBtn.textContent = '📋 העתק לצוות';
            copyShareBtn.addEventListener('click', () => {
                copyTextWithFeedback(shareText, copyShareBtn, '✅ התקציר הועתק לשיתוף בצוות!');
            });
            actionsWrap.appendChild(copyShareBtn);

            if (isSafeHttpsUrl(item.source_url)) {
                const linkEl = document.createElement('a');
                linkEl.href = item.source_url;
                linkEl.target = '_blank';
                linkEl.rel = 'noopener noreferrer';
                linkEl.className = 'min-h-[44px] inline-flex items-center px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[11px] font-semibold text-gray-300 hover:text-white transition-colors';
                linkEl.textContent = item.source_url.includes('drive.google.com')
                    ? '📥 לדוח (PDF)'
                    : '🌐 לאתר התכ"ם הרשמי';
                actionsWrap.appendChild(linkEl);
            }

            footRow.appendChild(refEl);
            footRow.appendChild(actionsWrap);

            card.appendChild(topRow);
            card.appendChild(titleEl);
            card.appendChild(bodyEl);
            card.appendChild(footRow);
            listEl.appendChild(card);
        });
    }

    weekBtn?.addEventListener('click', () => {
        currentMode = 'week';
        syncFilterButtons();
        syncUrlParams();
        renderList();
    });
    allBtn?.addEventListener('click', () => {
        currentMode = 'all';
        syncFilterButtons();
        syncUrlParams();
        renderList();
    });
    chapSelect?.addEventListener('change', () => { syncUrlParams(); renderList(); });
    searchInput?.addEventListener('input', () => { syncUrlParams(); renderList(); });

    renderList();

    initWhatsNewPopup({
        latestSync,
        weekCount: weekEntries.length,
        uniqueDocs: uniqueWeekDocs,
        totalCount: allEntries.length,
    });
}

/* ─────────────────────────────────────────────────────────
   16. WHAT'S NEW ANNOUNCEMENT MODAL (Smart Per-Week Dismissal)
   ───────────────────────────────────────────────────────── */
const WHATS_NEW_STORAGE_KEY = 'takambot_whats_new_dismissed_sync';

function initWhatsNewPopup({ latestSync, weekCount, uniqueDocs, totalCount }) {
    const modal = document.getElementById('whats-new-modal');
    if (!modal || !latestSync) return;

    const weekSummaryEl = document.getElementById('wn-week-summary');
    const histSummaryEl = document.getElementById('wn-history-summary');
    if (weekSummaryEl) {
        weekSummaryEl.textContent = `בסנכרון ${latestSync} אותרו ${weekCount} עדכונים ב-${uniqueDocs} הוראות`;
    }
    if (histSummaryEl) {
        histSummaryEl.textContent = `${totalCount} רשומות היסטוריה · סינון לפי פרק, מס' הוראה, מכרז או סעיף`;
    }

    let seenSync = '';
    try { seenSync = localStorage.getItem(WHATS_NEW_STORAGE_KEY) || ''; } catch (_) {}
    const forcePreview = new URLSearchParams(window.location.search).get('whatsnew') === '1';
    if (!forcePreview && seenSync === latestSync) return;

    const closeBtn  = document.getElementById('wn-close-btn');
    const laterBtn  = document.getElementById('wn-later-btn');
    const goBtn     = document.getElementById('wn-go-updates');
    const pdfBtn    = document.getElementById('wn-pdf-link');
    let prevFocusedEl = null;

    function getModalFocusable() {
        return Array.from(
            modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
        );
    }

    function dismissModal(restoreFocus = true) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.removeEventListener('keydown', onModalKeyDown);
        try { localStorage.setItem(WHATS_NEW_STORAGE_KEY, latestSync); } catch (_) {}
        if (restoreFocus && prevFocusedEl && typeof prevFocusedEl.focus === 'function') {
            prevFocusedEl.focus();
        }
    }

    function onModalKeyDown(e) {
        if (e.key === 'Escape') {
            dismissModal(true);
            return;
        }
        if (e.key === 'Tab') {
            const focusables = getModalFocusable();
            if (!focusables.length) return;
            const first = focusables[0];
            const last  = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    }

    closeBtn?.addEventListener('click', () => dismissModal(true));
    laterBtn?.addEventListener('click', () => dismissModal(true));
    pdfBtn?.addEventListener('click', () => dismissModal(false));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) dismissModal(true);
    });

    goBtn?.addEventListener('click', () => {
        const rect = goBtn.getBoundingClientRect();
        spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
        dismissModal(false);
        const updatesSection = document.getElementById('updates');
        if (updatesSection) {
            updatesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            updatesSection.classList.remove('updates-spotlight');
            void updatesSection.offsetWidth;
            updatesSection.classList.add('updates-spotlight');
        }
    });

    setTimeout(() => {
        prevFocusedEl = document.activeElement;
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.addEventListener('keydown', onModalKeyDown);
        goBtn?.focus();
    }, forcePreview ? 150 : 850);
}

function buildShareSummary(item) {
    const title = item.doc_title || `עדכון הוראה ${item.doc_id || ''}`;
    const lines = [
        `*עדכון תכ"ם${item.doc_id ? ` (${item.doc_id})` : ''} — ${title}*`,
    ];
    if (item.edition) {
        const edLabel = item.edition.startsWith('מהדורה') || item.edition.startsWith('עדכון')
            ? item.edition : `מהדורה ${item.edition}`;
        lines.push(`• ${edLabel}${item.publish_date ? ` (${item.publish_date})` : ''}`);
    } else if (item.publish_date) {
        lines.push(`• תאריך: ${item.publish_date}`);
    }
    if (item.affected_sections) {
        lines.push(`• סעיפים מושפעים: ${item.affected_sections}`);
    }
    if (item.change_summary) {
        lines.push(`• מה השתנה: ${item.change_summary}`);
    }
    if (isSafeHttpsUrl(item.source_url)) {
        lines.push(`📄 לדוח השינויים המלא: ${item.source_url}`);
    }
    lines.push('🤖 למאגר תכמבוט: https://smart-digital-solutions.github.io/takambot-site/#updates');
    return lines.join('\n');
}

function initScrollTopButton() {
    const btn = document.getElementById('scroll-top-btn');
    if (!btn) return;
    const toggle = () => {
        const visible = window.scrollY > 420;
        btn.classList.toggle('is-visible', visible);
        btn.setAttribute('aria-hidden', visible ? 'false' : 'true');
        if (visible) btn.removeAttribute('inert');
        else btn.setAttribute('inert', '');
    };
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ─────────────────────────────────────────────────────────
   BOOT — run everything on DOM ready
   ───────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
    loadNotebooks();
    initWeeklyChangelog();
    initScrollTopButton();
    initParticles();
    initCursorSpotlight();
    initNavbar();
    initScrollReveal();
    initCounter();
    initExampleQHighlight();
    initSparkles();
    initVideo();
    initSmoothScroll();
});
