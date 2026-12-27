/* Number Line Explorer (0–10) — Pure logic + interactive UI */

/**
 * Generates a question for the given mode ('mix' | 'add' | 'sub').
 * Avoids repeating the exact same (op, x, y) back-to-back.
 */
function generateQuestion(mode = 'mix', prevQuestion = null, rng = Math.random) {
  let op;
  if (mode === 'add') {
    op = '+';
  } else if (mode === 'sub') {
    op = '-';
  } else {
    op = rng() < 0.5 ? '-' : '+';
  }

  let x = 0;
  let y = 0;
  let expectedAnswer = 0;

  for (let attempt = 0; attempt < 25; attempt++) {
    if (op === '-') {
      // "x less than y" -> y - x in [0, 9]
      y = 1 + Math.floor(rng() * 10); // 1..10
      x = 1 + Math.floor(rng() * y); // 1..y
      expectedAnswer = y - x;
    } else {
      // "x more than y" -> y + x in [1, 10]
      y = Math.floor(rng() * 10); // 0..9
      x = 1 + Math.floor(rng() * (10 - y)); // 1..(10 - y)
      expectedAnswer = y + x;
    }

    if (
      !prevQuestion ||
      prevQuestion.op !== op ||
      prevQuestion.x !== x ||
      prevQuestion.y !== y
    ) {
      break;
    }
  }

  const phrasingStyle = rng() < 0.5 ? 'whatIs' : 'is';
  const phraseWord = op === '-' ? 'less than' : 'more than';
  const text =
    phrasingStyle === 'whatIs'
      ? `What is ${x} ${phraseWord} ${y}?`
      : `${x} ${phraseWord} ${y} is...`;

  return {
    op,
    x,
    y,
    expectedNum1: y,
    expectedOp: op,
    expectedNum2: x,
    expectedAnswer,
    phraseWord,
    phrasingStyle,
    text,
  };
}

/**
 * Validates the kid's equation and slider answer against the current question.
 * Returns { valid, kind, message, focusSlot?, commutative? }.
 */
function validateAnswer(question, state) {
  const { num1, op, num2, sliderValue, sliderTouched } = state;
  const { x, y, expectedOp, expectedAnswer } = question;
  const opWord = expectedOp === '-' ? 'less than' : 'more than';

  // 1. Check equation completeness first
  if (num1 === null) {
    return {
      valid: false,
      kind: 'incomplete',
      focusSlot: 'num1',
      message: 'Pick the first number to start your equation!',
    };
  }
  if (op === null) {
    return {
      valid: false,
      kind: 'incomplete',
      focusSlot: 'op',
      message: `Now choose + or − for "${x} ${opWord} ${y}"!`,
    };
  }
  if (num2 === null) {
    return {
      valid: false,
      kind: 'incomplete',
      focusSlot: 'num2',
      message: 'Pick the second number to finish your equation!',
    };
  }
  if (!sliderTouched) {
    return {
      valid: false,
      kind: 'incomplete-slider',
      message: 'Now move the slider on the number line to find the answer!',
    };
  }

  // 2. Wrong operator
  if (op !== expectedOp) {
    if (expectedOp === '-') {
      return {
        valid: false,
        kind: 'wrong-op',
        focusSlot: 'op',
        message: 'Hint: "less than" means subtract (−) and hop left on the number line!',
      };
    }
    return {
      valid: false,
      kind: 'wrong-op',
      focusSlot: 'op',
      message: 'Hint: "more than" means add (+) and hop right on the number line!',
    };
  }

  // 3. Wrong numbers
  if (expectedOp === '-') {
    if (num1 === x && num2 === y && x !== y) {
      return {
        valid: false,
        kind: 'reversed-sub',
        focusSlot: 'num1',
        message: `Almost! "${x} less than ${y}" means we start at ${y} and take away ${x}. Try ${y} − ${x}.`,
      };
    }
    if (num1 !== y || num2 !== x) {
      return {
        valid: false,
        kind: 'wrong-numbers',
        focusSlot: 'num1',
        message: `Check the numbers in the question: we need to start at ${y} and take away ${x}.`,
      };
    }
  } else {
    const exactMatch = num1 === y && num2 === x;
    const commutativeMatch = num1 === x && num2 === y;
    if (!exactMatch && !commutativeMatch) {
      return {
        valid: false,
        kind: 'wrong-numbers',
        focusSlot: 'num1',
        message: `Check the numbers in the question: we are adding ${x} and ${y}.`,
      };
    }
  }

  // 4. Right equation, wrong slider answer
  if (sliderValue !== expectedAnswer) {
    const direction = op === '-' ? 'left' : 'right';
    const stepWord = num2 === 1 ? 'step' : 'steps';
    return {
      valid: false,
      kind: 'wrong-slider',
      message: `Great equation! Now start at ${num1} on the number line and hop ${num2} ${stepWord} ${direction}.`,
    };
  }

  // 5. Correct!
  const displayOp = op === '-' ? '−' : '+';
  const isCommutative = expectedOp === '+' && num1 === x && num2 === y && x !== y;
  return {
    valid: true,
    kind: 'correct',
    commutative: isCommutative,
    message: isCommutative
      ? `Awesome! ${num1} ${displayOp} ${num2} = ${expectedAnswer} is right!`
      : `Awesome! You got it: ${num1} ${displayOp} ${num2} = ${expectedAnswer}!`,
  };
}

// Export pure functions for Node.js verification
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { generateQuestion, validateAnswer };
}

// Browser UI Controller
if (typeof document !== 'undefined') {
  (() => {
    const STORAGE_SCORE_KEY = 'number_line_explorer_score_v1';
    const STORAGE_SOUND_KEY = 'number_line_explorer_sound_v1';

    const state = {
      mode: 'mix',
      question: null,
      num1: null,
      op: null,
      num2: null,
      sliderValue: 0,
      sliderTouched: false,
      activeSlot: 'num1',
      solved: false,
      hintActive: false,
      score: 0,
      soundEnabled: true,
    };

    // Load saved preferences safely
    try {
      const savedScore = Number.parseInt(localStorage.getItem(STORAGE_SCORE_KEY) || '0', 10);
      if (Number.isFinite(savedScore) && savedScore >= 0) state.score = savedScore;
      const savedSound = localStorage.getItem(STORAGE_SOUND_KEY);
      if (savedSound === 'false') state.soundEnabled = false;
    } catch {
      // Ignore storage errors (private mode / restricted environments)
    }

    // Elements
    const elQuestionText = document.getElementById('question-text');
    const elSlotNum1 = document.getElementById('slot-num1');
    const elSlotOp = document.getElementById('slot-op');
    const elSlotNum2 = document.getElementById('slot-num2');
    const elSlotResult = document.getElementById('slot-result');
    const elClearBtn = document.getElementById('clear-btn');
    const elNumberLineSection = document.getElementById('number-line-section');
    const elHopSvg = document.getElementById('hop-svg');
    const elTrackFill = document.getElementById('track-fill');
    const elThumbBubble = document.getElementById('thumb-bubble');
    const elThumbBubbleText = document.getElementById('thumb-bubble-text');
    const elSlider = document.getElementById('number-line-slider');
    const elTicksRow = document.getElementById('ticks-row');
    const elSliderCaption = document.getElementById('slider-caption');
    const elKeypadNumbers = document.getElementById('keypad-numbers');
    const elFeedback = document.getElementById('feedback-banner');
    const elHintBtn = document.getElementById('hint-btn');
    const elCheckBtn = document.getElementById('check-btn');
    const elNextBtn = document.getElementById('next-btn');
    const elScoreValue = document.getElementById('score-value');
    const elSoundToggle = document.getElementById('sound-toggle');
    const elSoundIcon = document.getElementById('sound-icon');
    const elConfettiCanvas = document.getElementById('confetti-canvas');
    const modeButtons = Array.from(document.querySelectorAll('.mode-btn'));
    const opButtons = Array.from(document.querySelectorAll('.pad-op'));

    // --- Web Audio Sound Effects (zero external assets) ---
    let audioCtx = null;

    function getAudioCtx() {
      if (!state.soundEnabled) return null;
      try {
        if (!audioCtx) {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return null;
          audioCtx = new Ctx();
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        return audioCtx;
      } catch {
        return null;
      }
    }

    function playTone(freq, duration, type = 'sine', gainVal = 0.12, delay = 0) {
      const ctx = getAudioCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
        // Ignore audio errors
      }
    }

    const sfx = {
      pop: () => playTone(520, 0.08, 'triangle', 0.11),
      tick: (val) => playTone(320 + val * 28, 0.055, 'sine', 0.08),
      win: () => {
        playTone(523.25, 0.16, 'triangle', 0.14, 0.0);
        playTone(659.25, 0.16, 'triangle', 0.14, 0.11);
        playTone(783.99, 0.22, 'triangle', 0.15, 0.22);
        playTone(1046.5, 0.34, 'triangle', 0.15, 0.34);
      },
      boop: () => {
        playTone(260, 0.14, 'sine', 0.11, 0.0);
        playTone(210, 0.18, 'sine', 0.1, 0.1);
      },
    };

    // --- Confetti Celebration ---
    let confettiAnimId = null;

    function launchConfetti() {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      const ctx = elConfettiCanvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      elConfettiCanvas.width = w * dpr;
      elConfettiCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const colors = ['#f97316', '#10b981', '#4f46e5', '#f59e0b', '#ec4899', '#38bdf8'];
      const particles = Array.from({ length: 72 }, () => ({
        x: w * (0.2 + Math.random() * 0.6),
        y: h * 0.25 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 11,
        vy: -7 - Math.random() * 8,
        size: 7 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.28,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0,
        maxLife: 85 + Math.floor(Math.random() * 35),
      }));

      if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

      function step() {
        ctx.clearRect(0, 0, w, h);
        let alive = false;
        for (const p of particles) {
          p.life += 1;
          if (p.life >= p.maxLife) continue;
          alive = true;
          p.vy += 0.26;
          p.vx *= 0.99;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vRot;
          const alpha = 1 - Math.max(0, (p.life - p.maxLife * 0.65) / (p.maxLife * 0.35));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
          ctx.restore();
        }
        if (alive) {
          confettiAnimId = requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, w, h);
          confettiAnimId = null;
        }
      }
      confettiAnimId = requestAnimationFrame(step);
    }

    // --- Build Static Number Line Ticks & Keypad (0–10) ---
    const tickButtons = [];

    function buildTicksAndKeypad() {
      elTicksRow.innerHTML = '';
      elKeypadNumbers.innerHTML = '';

      for (let n = 0; n <= 10; n++) {
        // Tick button under the number line
        const tick = document.createElement('button');
        tick.type = 'button';
        tick.className = 'tick-btn';
        tick.style.setProperty('--tick', String(n));
        tick.dataset.val = String(n);
        tick.setAttribute('aria-label', `Move slider to ${n}`);
        tick.innerHTML = `<span class="tick-mark" aria-hidden="true"></span><span class="tick-num">${n}</span>`;
        tick.addEventListener('click', () => handleSliderChange(n, true));
        elTicksRow.appendChild(tick);
        tickButtons.push(tick);

        // Keypad number button
        const padBtn = document.createElement('button');
        padBtn.type = 'button';
        padBtn.className = 'pad-btn pad-num';
        padBtn.dataset.num = String(n);
        padBtn.textContent = String(n);
        padBtn.setAttribute('aria-label', `Number ${n}`);
        padBtn.addEventListener('click', () => handleNumberInput(n));
        elKeypadNumbers.appendChild(padBtn);
      }
    }

    // --- SVG Hop Arcs Renderer ---
    function svgEl(tag, attrs = {}) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [k, v] of Object.entries(attrs)) {
        el.setAttribute(k, String(v));
      }
      return el;
    }

    function drawHopArcs() {
      elHopSvg.innerHTML = '';

      const width = Math.max(240, Math.round(elHopSvg.clientWidth || 800));
      const height = 104;
      const baseY = height - 4;
      const toX = (n) => (n / 10) * width;
      elHopSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);

      const defs = svgEl('defs');
      const markerSub = svgEl('marker', {
        id: 'arrow-sub',
        viewBox: '0 0 10 10',
        refX: '7',
        refY: '5',
        markerWidth: '6',
        markerHeight: '6',
        orient: 'auto-start-reverse',
      });
      markerSub.appendChild(svgEl('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#ea580c' }));

      const markerAdd = svgEl('marker', {
        id: 'arrow-add',
        viewBox: '0 0 10 10',
        refX: '7',
        refY: '5',
        markerWidth: '6',
        markerHeight: '6',
        orient: 'auto-start-reverse',
      });
      markerAdd.appendChild(svgEl('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#059669' }));

      const markerHint = svgEl('marker', {
        id: 'arrow-hint',
        viewBox: '0 0 10 10',
        refX: '7',
        refY: '5',
        markerWidth: '5.5',
        markerHeight: '5.5',
        orient: 'auto-start-reverse',
      });
      markerHint.appendChild(svgEl('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#d97706' }));

      defs.appendChild(markerSub);
      defs.appendChild(markerAdd);
      defs.appendChild(markerHint);
      elHopSvg.appendChild(defs);

      // Optional Hint ghost arcs from expected start (y) to expected answer
      if (state.hintActive && state.question) {
        const start = state.question.y;
        const end = state.question.expectedAnswer;
        const dir = end >= start ? 1 : -1;
        const steps = Math.abs(end - start);

        for (let i = 0; i < steps; i++) {
          const from = toX(start + i * dir);
          const to = toX(start + (i + 1) * dir);
          const midX = (from + to) / 2;
          const peakY = 40;
          const d = `M ${from} ${baseY} Q ${midX} ${peakY} ${to} ${baseY - 4}`;
          elHopSvg.appendChild(
            svgEl('path', {
              d,
              fill: 'none',
              stroke: '#f59e0b',
              'stroke-width': '3.5',
              'stroke-dasharray': '7 6',
              'stroke-linecap': 'round',
              opacity: '0.85',
              'marker-end': 'url(#arrow-hint)',
            })
          );
        }

        // Start marker for hint
        const hx = toX(start);
        const clampedHx = Math.max(36, Math.min(width - 36, hx));
        const g = svgEl('g');
        g.appendChild(svgEl('circle', { cx: hx, cy: baseY - 8, r: 7, fill: '#fef3c7', stroke: '#d97706', 'stroke-width': '3' }));
        const txt = svgEl('text', {
          x: clampedHx,
          y: 22,
          'text-anchor': 'middle',
          fill: '#b45309',
          'font-size': '14',
          'font-weight': '800',
          'font-family': 'var(--font-sans)',
        });
        txt.textContent = `Start ${start}`;
        g.appendChild(txt);
        elHopSvg.appendChild(g);
      }

      // Kid's Start pin & active hop arcs
      if (state.num1 !== null) {
        const startX = toX(state.num1);

        if (state.sliderTouched && state.sliderValue !== state.num1) {
          const dir = state.sliderValue > state.num1 ? 1 : -1;
          const steps = Math.abs(state.sliderValue - state.num1);
          const strokeColor = dir < 0 ? '#ea580c' : '#059669';
          const markerId = dir < 0 ? 'url(#arrow-sub)' : 'url(#arrow-add)';

          for (let i = 0; i < steps; i++) {
            const from = toX(state.num1 + i * dir);
            const to = toX(state.num1 + (i + 1) * dir);
            const midX = (from + to) / 2;
            const peakY = 46;
            const d = `M ${from} ${baseY} Q ${midX} ${peakY} ${to} ${baseY - 4}`;
            elHopSvg.appendChild(
              svgEl('path', {
                d,
                fill: 'none',
                stroke: strokeColor,
                'stroke-width': '4',
                'stroke-linecap': 'round',
                'marker-end': markerId,
              })
            );

            // Tiny step label (+1 / -1) on top of each arc
            if (width >= 420 || steps <= 5) {
              const stepLabel = svgEl('text', {
                x: midX,
                y: peakY - 4,
                'text-anchor': 'middle',
                fill: strokeColor,
                'font-size': width < 480 ? '11' : '13',
                'font-weight': '800',
                'font-family': 'var(--font-sans)',
              });
              stepLabel.textContent = dir < 0 ? '−1' : '+1';
              elHopSvg.appendChild(stepLabel);
            }
          }

          // Summary pill above the middle of the jump range
          const centerX = toX((state.num1 + state.sliderValue) / 2);
          const clampedX = Math.max(40, Math.min(width - 40, centerX));
          const summaryBg = svgEl('rect', {
            x: clampedX - 34,
            y: 4,
            width: 68,
            height: 24,
            rx: 12,
            fill: dir < 0 ? '#fff1e6' : '#e6fbf3',
            stroke: strokeColor,
            'stroke-width': '2',
          });
          const summaryTxt = svgEl('text', {
            x: clampedX,
            y: 21,
            'text-anchor': 'middle',
            fill: strokeColor,
            'font-size': '14',
            'font-weight': '900',
            'font-family': 'var(--font-sans)',
          });
          summaryTxt.textContent = `${dir < 0 ? '−' : '+'}${steps}`;
          elHopSvg.appendChild(summaryBg);
          elHopSvg.appendChild(summaryTxt);
        }

        // Start pin dot at Slot 1's number
        const pinGroup = svgEl('g');
        pinGroup.appendChild(
          svgEl('circle', {
            cx: startX,
            cy: baseY - 2,
            r: 7,
            fill: '#f59e0b',
            stroke: '#ffffff',
            'stroke-width': '3',
          })
        );
        if (
          (!state.hintActive || state.question.y !== state.num1) &&
          !(state.sliderTouched && state.sliderValue !== state.num1)
        ) {
          const clampedPinX = Math.max(24, Math.min(width - 24, startX));
          const pinLabel = svgEl('text', {
            x: clampedPinX,
            y: baseY - 16,
            'text-anchor': 'middle',
            fill: '#b45309',
            'font-size': '13',
            'font-weight': '800',
            'font-family': 'var(--font-sans)',
          });
          pinLabel.textContent = 'Start';
          pinGroup.appendChild(pinLabel);
        }
        elHopSvg.appendChild(pinGroup);
      }
    }

    // --- UI Rendering ---
    function setFeedback(kind, message) {
      elFeedback.className = `feedback-banner is-${kind}`;
      elFeedback.innerHTML = message;
    }

    function updateSlotVisual(el, value, isActive, isFilled, extraClasses = []) {
      const valEl = el.querySelector('.slot-value');
      valEl.textContent = value;
      el.className = 'eq-slot';
      for (const cls of extraClasses) el.classList.add(cls);
      el.classList.toggle('is-active', Boolean(isActive));
      el.classList.toggle('is-filled', Boolean(isFilled));
      el.classList.toggle('is-empty', !isFilled);
    }

    function render() {
      // Score & sound
      elScoreValue.textContent = String(state.score);
      elSoundIcon.textContent = state.soundEnabled ? '🔊' : '🔇';
      elSoundToggle.setAttribute('aria-label', state.soundEnabled ? 'Mute sound' : 'Unmute sound');
      elSoundToggle.setAttribute('aria-pressed', String(state.soundEnabled));

      // Mode buttons
      for (const btn of modeButtons) {
        const active = btn.dataset.mode === state.mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }

      // Question text with color-coded emphasis
      if (state.question) {
        const { x, y, op, phraseWord, phrasingStyle } = state.question;
        const opClass = op === '-' ? 'is-sub' : 'is-add';
        if (phrasingStyle === 'whatIs') {
          elQuestionText.innerHTML = `What is <span class="q-num">${x}</span> <span class="q-op ${opClass}">${phraseWord}</span> <span class="q-num">${y}</span>?`;
        } else {
          elQuestionText.innerHTML = `<span class="q-num">${x}</span> <span class="q-op ${opClass}">${phraseWord}</span> <span class="q-num">${y}</span> is <span class="q-num">?</span>`;
        }
      }

      // Equation slots
      const allEqFilled = state.num1 !== null && state.op !== null && state.num2 !== null;
      const opDisplay = state.op === '-' ? '−' : state.op === '+' ? '+' : '?';
      const opExtra = ['is-op'];
      if (state.op === '-') opExtra.push('has-sub');
      if (state.op === '+') opExtra.push('has-add');
      if (state.solved) opExtra.push('is-correct');

      const n1Extra = ['is-number'];
      const n2Extra = ['is-number'];
      if (state.solved) {
        n1Extra.push('is-correct');
        n2Extra.push('is-correct');
      }

      updateSlotVisual(
        elSlotNum1,
        state.num1 !== null ? String(state.num1) : '?',
        !state.solved && state.activeSlot === 'num1',
        state.num1 !== null,
        n1Extra
      );
      updateSlotVisual(
        elSlotOp,
        opDisplay,
        !state.solved && state.activeSlot === 'op',
        state.op !== null,
        opExtra
      );
      updateSlotVisual(
        elSlotNum2,
        state.num2 !== null ? String(state.num2) : '?',
        !state.solved && state.activeSlot === 'num2',
        state.num2 !== null,
        n2Extra
      );

      const promptSlider = !state.solved && allEqFilled && !state.sliderTouched;
      const resExtra = ['is-result'];
      if (promptSlider) resExtra.push('is-prompt');
      if (state.solved) resExtra.push('is-correct');

      updateSlotVisual(
        elSlotResult,
        state.sliderTouched ? String(state.sliderValue) : '?',
        false,
        state.sliderTouched,
        resExtra
      );

      elNumberLineSection.classList.toggle('is-prompt', promptSlider);

      // Resting slider position: when untouched and num1 is set, rest thumb at num1 so kid starts hopping from there
      const displayPos = state.sliderTouched
        ? state.sliderValue
        : state.num1 !== null
          ? state.num1
          : 0;
      elSlider.value = String(displayPos);
      elThumbBubble.style.setProperty('--pos', String(displayPos));
      elThumbBubbleText.textContent = state.sliderTouched ? String(state.sliderValue) : '?';

      let moveDir = 'none';
      if (state.sliderTouched && state.num1 !== null && state.sliderValue !== state.num1) {
        moveDir = state.sliderValue < state.num1 ? 'sub' : 'add';
      }

      elThumbBubble.classList.toggle('is-untouched', !state.sliderTouched);
      elThumbBubble.classList.toggle('is-sub', !state.solved && moveDir === 'sub');
      elThumbBubble.classList.toggle('is-add', !state.solved && moveDir === 'add');
      elThumbBubble.classList.toggle('is-correct', state.solved);

      // Track fill between num1 and sliderValue (when slider touched)
      if (state.sliderTouched && state.num1 !== null && state.sliderValue !== state.num1) {
        const minN = Math.min(state.num1, state.sliderValue);
        const maxN = Math.max(state.num1, state.sliderValue);
        elTrackFill.style.left = `calc(var(--thumb-size) / 2 + (100% - var(--thumb-size)) * ${minN / 10})`;
        elTrackFill.style.width = `calc((100% - var(--thumb-size)) * ${(maxN - minN) / 10})`;
        elTrackFill.className = `track-fill is-${moveDir}`;
      } else {
        elTrackFill.style.width = '0';
        elTrackFill.className = 'track-fill';
      }

      // Tick highlights
      for (let n = 0; n <= 10; n++) {
        const tick = tickButtons[n];
        tick.classList.toggle('is-start', state.num1 === n);
        tick.classList.toggle('is-selected', state.sliderTouched && state.sliderValue === n);
        tick.classList.toggle('is-sub', state.sliderTouched && state.sliderValue === n && moveDir === 'sub');
        tick.classList.toggle('is-add', state.sliderTouched && state.sliderValue === n && moveDir === 'add');
        tick.classList.toggle('is-hint', state.hintActive && state.question && state.question.y === n);
      }

      // Slider caption
      elSliderCaption.className = 'slider-caption';
      if (!state.sliderTouched) {
        if (allEqFilled) {
          elSliderCaption.textContent = `Start at ${state.num1}, then slide or tap to find the answer!`;
        } else {
          elSliderCaption.textContent = 'Slide or tap a number on the line to fill the answer!';
        }
      } else if (state.num1 !== null && state.sliderValue !== state.num1) {
        const diff = state.sliderValue - state.num1;
        const steps = Math.abs(diff);
        const stepWord = steps === 1 ? 'step' : 'steps';
        if (diff < 0) {
          elSliderCaption.textContent = `Started at ${state.num1} and moved ${steps} ${stepWord} left → landed on ${state.sliderValue}!`;
          elSliderCaption.classList.add('is-sub');
        } else {
          elSliderCaption.textContent = `Started at ${state.num1} and moved ${steps} ${stepWord} right → landed on ${state.sliderValue}!`;
          elSliderCaption.classList.add('is-add');
        }
      } else if (state.num1 !== null && state.sliderValue === state.num1) {
        elSliderCaption.textContent = `Slider is on ${state.sliderValue} (0 steps moved from ${state.num1}).`;
      } else {
        elSliderCaption.textContent = `Slider is on ${state.sliderValue}.`;
      }

      // Next button highlight when solved
      elNextBtn.classList.toggle('is-highlighted', state.solved);
      elCheckBtn.disabled = false;

      drawHopArcs();
    }

    function pulseShake(el) {
      el.classList.remove('is-shaking');
      void el.offsetWidth; // restart animation
      el.classList.add('is-shaking');
    }

    // --- Event Handlers ---
    function loadNewQuestion() {
      state.question = generateQuestion(state.mode, state.question);
      state.num1 = null;
      state.op = null;
      state.num2 = null;
      state.sliderValue = 0;
      state.sliderTouched = false;
      state.activeSlot = 'num1';
      state.solved = false;
      state.hintActive = false;
      setFeedback(
        'neutral',
        'Tap the numbers and <strong>+</strong> or <strong>−</strong> to build the equation, then move the slider!'
      );
      render();
    }

    function handleClear() {
      if (state.solved) return;
      sfx.pop();
      state.num1 = null;
      state.op = null;
      state.num2 = null;
      state.sliderValue = 0;
      state.sliderTouched = false;
      state.activeSlot = 'num1';
      state.hintActive = false;
      setFeedback('neutral', 'Cleared! Build your equation and slide the number line.');
      render();
    }

    function handleNumberInput(n) {
      if (state.solved) return;
      sfx.pop();
      state.hintActive = false;

      if (state.activeSlot === 'num1' || (state.activeSlot === 'op' && state.num1 === null)) {
        state.num1 = n;
        state.activeSlot = state.op === null ? 'op' : state.num2 === null ? 'num2' : null;
      } else if (state.activeSlot === 'num2' || state.num2 === null) {
        state.num2 = n;
        state.activeSlot = state.op === null ? 'op' : null;
      } else {
        // All slots filled; default to updating num2
        state.num2 = n;
        state.activeSlot = null;
      }

      if (state.num1 !== null && state.op !== null && state.num2 !== null && !state.sliderTouched) {
        setFeedback('neutral', 'Nice! Now move the slider on the number line to find the answer.');
      }
      render();
    }

    function handleOpInput(op) {
      if (state.solved) return;
      sfx.pop();
      state.op = op;
      state.activeSlot = state.num1 === null ? 'num1' : state.num2 === null ? 'num2' : null;

      if (state.num1 !== null && state.op !== null && state.num2 !== null && !state.sliderTouched) {
        setFeedback('neutral', 'Nice! Now move the slider on the number line to find the answer.');
      }
      render();
    }

    function handleSliderChange(val, fromTick = false) {
      const clamped = Math.max(0, Math.min(10, Number(val)));
      if (state.sliderValue !== clamped || !state.sliderTouched) {
        sfx.tick(clamped);
      }
      state.sliderValue = clamped;
      state.sliderTouched = true;
      if (fromTick && state.solved) {
        return;
      }
      render();
    }

    function handleHint() {
      if (!state.question) return;
      sfx.pop();
      state.hintActive = true;
      const { x, y, op } = state.question;
      const dir = op === '-' ? 'left' : 'right';
      const symbol = op === '-' ? '−' : '+';
      const stepWord = x === 1 ? 'step' : 'steps';
      setFeedback(
        'hint',
        `💡 Start at <strong>${y}</strong>, use <strong>${symbol}</strong>, and hop <strong>${x}</strong> ${stepWord} ${dir}!`
      );
      render();
    }

    function handleCheck() {
      if (state.solved) {
        loadNewQuestion();
        return;
      }

      const result = validateAnswer(state.question, state);
      if (result.valid) {
        state.solved = true;
        state.hintActive = false;
        state.score += 1;
        try {
          localStorage.setItem(STORAGE_SCORE_KEY, String(state.score));
        } catch {
          // Ignore storage errors
        }
        setFeedback('success', `🎉 ${result.message}`);
        sfx.win();
        launchConfetti();
        render();
      } else {
        if (result.focusSlot) {
          state.activeSlot = result.focusSlot;
        }
        setFeedback('error', result.message);
        sfx.boop();
        pulseShake(
          result.kind === 'incomplete-slider' || result.kind === 'wrong-slider'
            ? elNumberLineSection
            : elFeedback
        );
        render();
      }
    }

    // Wire up listeners
    [elSlotNum1, elSlotOp, elSlotNum2].forEach((slotEl) => {
      slotEl.addEventListener('click', () => {
        if (state.solved) return;
        sfx.pop();
        state.activeSlot = slotEl.dataset.slot;
        render();
      });
    });

    for (const btn of opButtons) {
      btn.addEventListener('click', () => handleOpInput(btn.dataset.op));
    }

    for (const btn of modeButtons) {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.mode;
        if (nextMode === state.mode) return;
        sfx.pop();
        state.mode = nextMode;
        loadNewQuestion();
      });
    }

    elSlider.addEventListener('input', (e) => handleSliderChange(e.target.value));
    elSlider.addEventListener('pointerdown', () => elThumbBubble.classList.add('is-dragging'));
    window.addEventListener('pointerup', () => elThumbBubble.classList.remove('is-dragging'));
    window.addEventListener('pointercancel', () => elThumbBubble.classList.remove('is-dragging'));

    elClearBtn.addEventListener('click', handleClear);
    elHintBtn.addEventListener('click', handleHint);
    elCheckBtn.addEventListener('click', handleCheck);
    elNextBtn.addEventListener('click', () => {
      sfx.pop();
      loadNewQuestion();
    });

    elSoundToggle.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      try {
        localStorage.setItem(STORAGE_SOUND_KEY, String(state.soundEnabled));
      } catch {
        // Ignore storage errors
      }
      if (state.soundEnabled) sfx.pop();
      render();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.target === elSlider && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        return; // Let native slider handle arrows
      }
      if (e.key >= '0' && e.key <= '9') {
        handleNumberInput(Number(e.key));
      } else if (e.key === '+') {
        handleOpInput('+');
      } else if (e.key === '-') {
        handleOpInput('-');
      } else if (e.key === 'Backspace') {
        if (state.solved) return;
        e.preventDefault();
        if (state.activeSlot === 'num2' && state.num2 !== null) {
          state.num2 = null;
        } else if (state.activeSlot === 'op' && state.op !== null) {
          state.op = null;
        } else if (state.activeSlot === 'num1' && state.num1 !== null) {
          state.num1 = null;
        } else if (state.num2 !== null) {
          state.num2 = null;
          state.activeSlot = 'num2';
        } else if (state.op !== null) {
          state.op = null;
          state.activeSlot = 'op';
        } else if (state.num1 !== null) {
          state.num1 = null;
          state.activeSlot = 'num1';
        }
        render();
      } else if (e.key === 'Enter') {
        // Don't hijack focused buttons
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
        handleCheck();
      }
    });

    // Re-render SVG hop arcs cleanly on resize so coordinates stay 1:1
    window.addEventListener('resize', drawHopArcs);

    // Initialize
    buildTicksAndKeypad();
    loadNewQuestion();
  })();
}
