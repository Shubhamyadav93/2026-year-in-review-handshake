/**
 * 2026 Year in Review — Yadav Shubham Dashrath
 * Interactive chapter progress, 3D card flips, localStorage voting,
 * animated counters, Recruiter/Judge drawer, and Canvas cover export.
 */

(() => {
  'use strict';

  const STORAGE_KEY_VOTES = 'shubham_2026_highlight_votes_v1';
  const VOTE_KEYS = ['fullstack', 'rag', 'debugging', 'evaluation'];
  const VOTE_LABELS = {
    fullstack: 'Fullstack Momentum',
    rag: 'Diving Deep into AI & RAG',
    debugging: 'Debugging & Persistence',
    evaluation: 'Stepping into AI Evaluation',
  };

  const CHAPTERS = [
    { number: 1, title: 'Opening', selector: '#hero' },
    { number: 2, title: 'Builds', selector: '#chapter-builds-marker' },
    { number: 3, title: 'Craft & Eval', selector: '#chapter-craft-marker' },
    { number: 4, title: 'Top Vote', selector: '#vote' },
    { number: 5, title: 'Cover Card', selector: '#cover' },
    { number: 6, title: '2027 Ahead', selector: '#closing' },
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // Safe Helpers
  // =========================================================================
  function safeReadVotes() {
    const empty = { fullstack: 0, rag: 0, debugging: 0, evaluation: 0 };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_VOTES);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return empty;
      for (const key of VOTE_KEYS) {
        const val = Number(parsed[key]);
        empty[key] = Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;
      }
      return empty;
    } catch {
      return empty;
    }
  }

  function safeWriteVotes(votes) {
    try {
      window.localStorage.setItem(STORAGE_KEY_VOTES, JSON.stringify(votes));
    } catch {
      // Ignore storage quota or private-mode restrictions gracefully
    }
  }

  let toastTimer = null;
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    container.textContent = '';
    const toast = document.createElement('div');
    toast.className = 'toast';

    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    dot.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = message;

    toast.appendChild(dot);
    toast.appendChild(text);
    container.appendChild(toast);

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      container.textContent = '';
    }, 3200);
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }

  // =========================================================================
  // 1. Chapter Progress Rail & Prev/Next Controls
  // =========================================================================
  const progressFill = document.getElementById('top-progress-fill');
  const chapterCounterEl = document.getElementById('chapter-counter');
  const chapterNameEl = document.getElementById('chapter-name');
  const prevChapterBtn = document.getElementById('prev-chapter-btn');
  const nextChapterBtn = document.getElementById('next-chapter-btn');
  const railButtons = Array.from(document.querySelectorAll('[data-chapter-jump]'));

  let activeChapter = 1;
  let scrollLockUntil = 0;

  function renderChapterState(chapterNumber) {
    const clamped = Math.max(1, Math.min(CHAPTERS.length, chapterNumber));
    activeChapter = clamped;
    const chapterMeta = CHAPTERS[clamped - 1];

    if (chapterCounterEl) {
      chapterCounterEl.textContent = `${clamped}/${CHAPTERS.length}`;
    }
    if (chapterNameEl) {
      chapterNameEl.textContent = chapterMeta.title;
    }
    if (progressFill) {
      progressFill.style.transform = `scaleX(${clamped / CHAPTERS.length})`;
    }
    if (prevChapterBtn) {
      prevChapterBtn.disabled = clamped === 1;
    }
    if (nextChapterBtn) {
      nextChapterBtn.disabled = clamped === CHAPTERS.length;
    }

    railButtons.forEach((btn) => {
      const num = Number(btn.dataset.chapterJump);
      btn.classList.toggle('is-active', num === clamped);
      btn.classList.toggle('is-passed', num < clamped);
      if (num === clamped) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  function jumpToChapter(chapterNumber) {
    const clamped = Math.max(1, Math.min(CHAPTERS.length, chapterNumber));
    const chapterMeta = CHAPTERS[clamped - 1];
    const targetEl = document.querySelector(chapterMeta.selector);
    if (!targetEl) return;

    scrollLockUntil = performance.now() + 950;
    renderChapterState(clamped);

    targetEl.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  ['wheel', 'touchstart'].forEach((evt) => {
    window.addEventListener(
      evt,
      () => {
        scrollLockUntil = 0;
      },
      { passive: true }
    );
  });

  function detectActiveChapterFromScroll() {
    if (performance.now() < scrollLockUntil) return;

    const atBottom =
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;
    if (atBottom) {
      if (activeChapter !== CHAPTERS.length) {
        renderChapterState(CHAPTERS.length);
      }
      return;
    }

    const header = document.getElementById('top-nav');
    const headerHeight = header ? header.getBoundingClientRect().height : 96;
    const triggerY = headerHeight + Math.min(180, window.innerHeight * 0.22);

    let detected = 1;
    for (const ch of CHAPTERS) {
      const el = document.querySelector(ch.selector);
      if (!el) continue;
      if (el.getBoundingClientRect().top <= triggerY) {
        detected = ch.number;
      }
    }

    if (detected !== activeChapter) {
      renderChapterState(detected);
    }
  }

  let scrollRafPending = false;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollRafPending) return;
      scrollRafPending = true;
      window.requestAnimationFrame(() => {
        scrollRafPending = false;
        detectActiveChapterFromScroll();
      });
    },
    { passive: true }
  );

  prevChapterBtn?.addEventListener('click', () => jumpToChapter(activeChapter - 1));
  nextChapterBtn?.addEventListener('click', () => jumpToChapter(activeChapter + 1));

  railButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const num = Number(btn.dataset.chapterJump);
      jumpToChapter(num);
    });
  });

  // =========================================================================
  // 2. Animated Number Counters on Scroll
  // =========================================================================
  function formatCounterValue(value, pad, suffix) {
    const rounded = Math.round(value);
    const padded = pad > 0 ? String(rounded).padStart(pad, '0') : String(rounded);
    return `${padded}${suffix}`;
  }

  function animateCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const target = Number(el.dataset.countTo || 0);
    const pad = Number(el.dataset.pad || 0);
    const suffix = el.dataset.suffix || '';

    if (prefersReducedMotion || target <= 0) {
      el.textContent = formatCounterValue(target, pad, suffix);
      return;
    }

    const duration = 850;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      el.textContent = formatCounterValue(target * eased, pad, suffix);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  const counterElements = Array.from(document.querySelectorAll('[data-count-to]'));
  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    counterElements.forEach((el) => counterObserver.observe(el));
  } else {
    counterElements.forEach(animateCounter);
  }

  // =========================================================================
  // 3. Highlight Card 3D Flip / Lesson Reveal
  // =========================================================================
  const flipCards = Array.from(document.querySelectorAll('.flip-card'));
  const toggleAllFlipsBtn = document.getElementById('toggle-all-flips-btn');

  function setCardFlipped(card, flipped, moveFocus = false) {
    const frontFace = card.querySelector('.card-face-front');
    const backFace = card.querySelector('.card-face-back');
    const frontBtn = frontFace?.querySelector('[data-flip-trigger]');
    const backBtn = backFace?.querySelector('[data-flip-trigger]');

    card.dataset.flipped = flipped ? 'true' : 'false';

    if (frontFace && backFace) {
      if (flipped) {
        frontFace.setAttribute('aria-hidden', 'true');
        frontFace.setAttribute('inert', '');
        backFace.setAttribute('aria-hidden', 'false');
        backFace.removeAttribute('inert');
      } else {
        backFace.setAttribute('aria-hidden', 'true');
        backFace.setAttribute('inert', '');
        frontFace.setAttribute('aria-hidden', 'false');
        frontFace.removeAttribute('inert');
      }
    }

    frontBtn?.setAttribute('aria-pressed', String(flipped));
    backBtn?.setAttribute('aria-pressed', String(flipped));

    if (moveFocus) {
      const targetBtn = flipped ? backBtn : frontBtn;
      window.setTimeout(() => targetBtn?.focus({ preventScroll: true }), 180);
    }

    syncAllFlipsButton();
  }

  function syncAllFlipsButton() {
    if (!toggleAllFlipsBtn) return;
    const allFlipped = flipCards.every((c) => c.dataset.flipped === 'true');
    toggleAllFlipsBtn.setAttribute('aria-pressed', String(allFlipped));
    toggleAllFlipsBtn.textContent = allFlipped
      ? 'Show All Case Studies ↺'
      : 'Reveal All Lessons ↻';
  }

  flipCards.forEach((card) => {
    card.addEventListener('click', (event) => {
      const clickedTrigger = event.target.closest('[data-flip-trigger]');
      const clickedOtherInteractive = event.target.closest('a, button');
      if (clickedOtherInteractive && !clickedTrigger) return;

      const isFlipped = card.dataset.flipped === 'true';
      setCardFlipped(card, !isFlipped, Boolean(clickedTrigger));
    });
  });

  toggleAllFlipsBtn?.addEventListener('click', () => {
    const allFlipped = flipCards.every((c) => c.dataset.flipped === 'true');
    const nextState = !allFlipped;
    flipCards.forEach((card) => setCardFlipped(card, nextState, false));
    showToast(nextState ? 'All 4 Lessons Learned revealed.' : 'Showing all 4 Case Studies.');
  });

  // =========================================================================
  // 4. Interactive Highlight Vote (localStorage)
  // =========================================================================
  let votesState = safeReadVotes();

  const totalVotesEl = document.getElementById('total-votes-count');
  const topPickEl = document.getElementById('top-pick-label');
  const resetVotesBtn = document.getElementById('reset-votes-btn');
  const voteButtons = Array.from(document.querySelectorAll('[data-vote-id]'));

  function renderVotes() {
    const total = VOTE_KEYS.reduce((sum, key) => sum + votesState[key], 0);
    const maxVotes = Math.max(...VOTE_KEYS.map((key) => votesState[key]));

    if (totalVotesEl) {
      totalVotesEl.textContent = String(total);
    }

    if (topPickEl) {
      if (total === 0) {
        topPickEl.textContent = 'Cast the first vote';
      } else {
        const leaders = VOTE_KEYS.filter((key) => votesState[key] === maxVotes);
        if (leaders.length === 1) {
          const pct = Math.round((maxVotes / total) * 100);
          topPickEl.textContent = `${VOTE_LABELS[leaders[0]]} (${pct}%)`;
        } else {
          topPickEl.textContent = `Tie: ${leaders.map((k) => VOTE_LABELS[k]).join(' & ')}`;
        }
      }
    }

    VOTE_KEYS.forEach((key) => {
      const count = votesState[key];
      const ratio = total > 0 ? count / total : 0;
      const pct = total > 0 ? Math.round(ratio * 100) : 0;

      const card = document.querySelector(`[data-vote-card="${key}"]`);
      const bar = document.querySelector(`[data-vote-bar="${key}"]`);
      const pctEl = document.querySelector(`[data-vote-pct="${key}"]`);
      const countEl = document.querySelector(`[data-vote-count="${key}"]`);

      if (card) {
        card.classList.toggle('is-leading', total > 0 && count === maxVotes);
      }
      if (bar) {
        bar.style.transform = `scaleX(${ratio})`;
      }
      if (pctEl) {
        pctEl.textContent = `${pct}%`;
      }
      if (countEl) {
        countEl.textContent = `${count} ${count === 1 ? 'vote' : 'votes'}`;
      }
    });
  }

  voteButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.voteId;
      if (!id || !Object.prototype.hasOwnProperty.call(votesState, id)) return;
      votesState[id] += 1;
      safeWriteVotes(votesState);
      renderVotes();
      showToast(`Voted for ${VOTE_LABELS[id]}!`);
    });
  });

  resetVotesBtn?.addEventListener('click', () => {
    votesState = { fullstack: 0, rag: 0, debugging: 0, evaluation: 0 };
    safeWriteVotes(votesState);
    renderVotes();
    showToast('Highlight votes reset to 0.');
  });

  renderVotes();

  // =========================================================================
  // 5. Recruiter / Judge Snapshot Drawer
  // =========================================================================
  const drawer = document.getElementById('snapshot-drawer');
  const backdrop = document.getElementById('snapshot-backdrop');
  const openDrawerBtns = [
    document.getElementById('open-snapshot-btn'),
    document.getElementById('hero-snapshot-btn'),
    document.getElementById('closing-snapshot-btn'),
  ].filter(Boolean);
  const closeDrawerBtn = document.getElementById('close-snapshot-btn');
  const headerSnapshotBtn = document.getElementById('open-snapshot-btn');
  const drawerJumpBtns = Array.from(document.querySelectorAll('[data-jump-target]'));
  const drawerCopyBriefBtn = document.getElementById('drawer-copy-brief-btn');
  const drawerJumpCoverBtn = document.getElementById('drawer-jump-cover-btn');

  let lastFocusedTrigger = null;

  function openDrawer(triggerEl) {
    if (!drawer || !backdrop) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    headerSnapshotBtn?.setAttribute('aria-expanded', 'true');
    window.setTimeout(() => closeDrawerBtn?.focus(), 60);
  }

  function closeDrawer(restoreFocus = true) {
    if (!drawer || !backdrop) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('inert', '');
    headerSnapshotBtn?.setAttribute('aria-expanded', 'false');
    if (restoreFocus && lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  }

  openDrawerBtns.forEach((btn) => {
    btn.addEventListener('click', () => openDrawer(btn));
  });

  closeDrawerBtn?.addEventListener('click', () => closeDrawer(true));
  backdrop?.addEventListener('click', () => closeDrawer(true));

  drawerJumpBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetSelector = btn.dataset.jumpTarget;
      const targetEl = targetSelector ? document.querySelector(targetSelector) : null;
      closeDrawer(false);
      if (targetEl) {
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
  });

  drawerJumpCoverBtn?.addEventListener('click', () => {
    closeDrawer(false);
    jumpToChapter(5);
  });

  drawerCopyBriefBtn?.addEventListener('click', async () => {
    const brief = [
      '2026 Year in Review — Yadav Shubham Dashrath (AI/ML & AI Developer, India)',
      '1. Fullstack Momentum: Modern Digital ToDo App & Marketplace Dispute Resolution workflows.',
      '2. Diving Deep into AI & RAG: self-correcting-agentic-rag & Conversational RAG UI.',
      '3. Debugging & Persistence: CORS policies, backend configs, callbacks & pytest suppressions.',
      '4. Stepping into AI Evaluation: Identity verification & rubric-based AI evaluation (Handshake AI & Rubrics Academy).',
    ].join('\n');

    const ok = await copyTextToClipboard(brief);
    showToast(ok ? 'Judge brief copied to clipboard!' : 'Copy unavailable in this browser.');
  });

  // =========================================================================
  // 6. Submission Cover Preview & PNG Export
  // =========================================================================
  const coverCard = document.getElementById('submission-cover-card');
  const ratioButtons = Array.from(document.querySelectorAll('[data-cover-ratio]'));
  const downloadCoverBtn = document.getElementById('download-cover-btn');
  const printCoverBtn = document.getElementById('print-cover-btn');

  let activeCoverRatio = '16-9';

  ratioButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const ratio = btn.dataset.coverRatio;
      if (!ratio || !coverCard) return;
      activeCoverRatio = ratio;

      coverCard.classList.toggle('ratio-16-9', ratio === '16-9');
      coverCard.classList.toggle('ratio-1200-630', ratio === '1200-630');

      ratioButtons.forEach((b) => {
        const selected = b.dataset.coverRatio === ratio;
        b.classList.toggle('is-active', selected);
        b.setAttribute('aria-pressed', String(selected));
      });
    });
  });

  function drawRoundedPill(ctx, x, y, width, height, radius, fill, stroke) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, width, height, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + width - r, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + r);
      ctx.lineTo(x + width, y + height - r);
      ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
      ctx.lineTo(x + r, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function exportCoverPng() {
    const isOG = activeCoverRatio === '1200-630';
    const width = isOG ? 1200 : 1600;
    const height = isOG ? 630 : 900;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      showToast('Canvas export is unavailable in this browser.');
      return;
    }

    const scale = width / 1200;
    ctx.scale(scale, scale);
    const logicalH = height / scale;

    // Background obsidian base
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 1200, logicalH);

    // Editorial radial glows
    const gViolet = ctx.createRadialGradient(170, 130, 10, 170, 130, 460);
    gViolet.addColorStop(0, 'rgba(139, 92, 246, 0.34)');
    gViolet.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = gViolet;
    ctx.fillRect(0, 0, 1200, logicalH);

    const gCyan = ctx.createRadialGradient(1020, 150, 10, 1020, 150, 420);
    gCyan.addColorStop(0, 'rgba(34, 211, 238, 0.24)');
    gCyan.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = gCyan;
    ctx.fillRect(0, 0, 1200, logicalH);

    const gLime = ctx.createRadialGradient(860, logicalH - 80, 10, 860, logicalH - 80, 380);
    gLime.addColorStop(0, 'rgba(163, 230, 53, 0.2)');
    gLime.addColorStop(1, 'rgba(163, 230, 53, 0)');
    ctx.fillStyle = gLime;
    ctx.fillRect(0, 0, 1200, logicalH);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    for (let x = 72; x < 1200; x += 72) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, logicalH);
      ctx.stroke();
    }
    for (let y = 72; y < logicalH; y += 72) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1200, y);
      ctx.stroke();
    }

    // Outer subtle frame border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 1198, logicalH - 2);

    const padX = 68;
    const topY = 58;

    // Top-left badge
    drawRoundedPill(ctx, padX, topY, 242, 38, 19, '#a3e635', null);
    ctx.fillStyle = '#09090b';
    ctx.font = '800 15px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('2026 YEAR IN REVIEW', padX + 22, topY + 24);

    // Top-right role pill
    const roleText = 'AI/ML & AI DEVELOPER · INDIA';
    drawRoundedPill(ctx, 1200 - padX - 306, topY, 306, 38, 19, 'rgba(255,255,255,0.07)', 'rgba(255,255,255,0.18)');
    ctx.fillStyle = '#fafafa';
    ctx.font = '700 14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(roleText, 1200 - padX - 284, topY + 24);

    // Centerpiece text
    const centerY = logicalH * 0.36;
    ctx.fillStyle = '#22d3ee';
    ctx.font = '700 18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('YADAV SHUBHAM DASHRATH', padX, centerY);

    ctx.fillStyle = '#fafafa';
    ctx.font = '900 66px system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('2026: My Year in', padX, centerY + 74);

    const textGrad = ctx.createLinearGradient(padX, centerY + 110, padX + 430, centerY + 150);
    textGrad.addColorStop(0, '#a78bfa');
    textGrad.addColorStop(0.5, '#22d3ee');
    textGrad.addColorStop(1, '#a3e635');
    ctx.fillStyle = textGrad;
    ctx.fillText('Code & AI', padX, centerY + 146);

    ctx.fillStyle = '#b4b4c0';
    ctx.font = '500 22px system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(
      'From Fullstack Workflows & Self-Correcting Agentic RAG to Rubric-Based AI Evaluation.',
      padX,
      centerY + 196
    );

    // Bottom bar chips
    const bottomY = logicalH - 90;
    const chips = [
      { label: '01 Fullstack', border: 'rgba(139,92,246,0.65)', color: '#a78bfa', w: 146 },
      { label: '02 Agentic RAG', border: 'rgba(34,211,238,0.65)', color: '#22d3ee', w: 164 },
      { label: '03 Debugging', border: 'rgba(163,230,53,0.65)', color: '#a3e635', w: 152 },
      { label: '04 AI Evaluation', border: 'rgba(255,255,255,0.35)', color: '#fafafa', w: 174 },
    ];

    let chipX = padX;
    chips.forEach((chip) => {
      drawRoundedPill(ctx, chipX, bottomY, chip.w, 36, 18, 'rgba(255,255,255,0.06)', chip.border);
      ctx.fillStyle = chip.color;
      ctx.font = '700 15px system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(chip.label, chipX + 20, bottomY + 23);
      chipX += chip.w + 14;
    });

    // Seal bottom right
    ctx.fillStyle = '#a3e635';
    ctx.font = '800 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('2026 → 2027', 1200 - padX - 135, bottomY + 25);

    const filename = isOG
      ? 'shubham-2026-year-in-review-1200x630.png'
      : 'shubham-2026-year-in-review-16x9.png';

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();

    showToast(`Downloaded ${filename}`);
  }

  downloadCoverBtn?.addEventListener('click', exportCoverPng);
  printCoverBtn?.addEventListener('click', () => window.print());

  // =========================================================================
  // 7. Share / Copy Link & Global Keyboard Shortcuts
  // =========================================================================
  const shareLinkBtn = document.getElementById('share-link-btn');

  shareLinkBtn?.addEventListener('click', async () => {
    const ok = await copyTextToClipboard(window.location.href);
    showToast(
      ok
        ? 'Link copied to clipboard! Ready to share.'
        : 'Could not copy automatically — copy URL from address bar.'
    );
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer?.classList.contains('is-open')) {
      closeDrawer(true);
      return;
    }

    // Focus trap inside drawer when open
    if (event.key === 'Tab' && drawer?.classList.contains('is-open')) {
      const focusables = Array.from(
        drawer.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }

    // Chapter step shortcuts using [ and ] (or ArrowLeft/ArrowRight when not modified)
    if (drawer?.classList.contains('is-open')) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (event.key === '[') {
      jumpToChapter(activeChapter - 1);
    } else if (event.key === ']') {
      jumpToChapter(activeChapter + 1);
    }
  });

  // Initial sync
  detectActiveChapterFromScroll();
})();
