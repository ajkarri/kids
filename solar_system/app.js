(function () {
  'use strict';

  var SolarSystem = window.SolarSystem;
  var STORAGE_KEY = 'solar_system_kids_discovered_v1';

  var SPEED_MODES = [
    { value: 0.4, icon: '🐢', label: 'Slow' },
    { value: 1.0, icon: '🚀', label: 'Normal' },
    { value: 2.2, icon: '⚡', label: 'Fast' }
  ];

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function loadDiscovered() {
    var set = {};
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (var i = 0; i < parsed.length; i++) {
            set[parsed[i]] = true;
          }
        }
      }
    } catch (e) {
      // ignore storage restrictions (e.g. private browsing or strict file:// settings)
    }
    return set;
  }

  function saveDiscovered(setObj) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.keys(setObj)));
    } catch (e) {
      // ignore storage restrictions
    }
  }

  function init() {
    if (!SolarSystem || !SolarSystem.BODIES || !SolarSystem.audio || !SolarSystem.Solar3D) return;

    var bodies = SolarSystem.BODIES;
    var audio = SolarSystem.audio;

    var prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var state = {
      selectedId: null,
      factIndex: 0,
      viewMode: 'orbit', // 'orbit' | 'lineup'
      isPlaying: !prefersReducedMotion,
      speedIdx: 1,
      voiceSlow: false,
      discovered: loadDiscovered(),
      celebrationShown: false,
      quizActive: false,
      quizOrder: [],
      quizIndex: 0,
      quizScore: 0,
      quizLocked: false,
      lastFocusEl: null
    };

    if (countDiscovered() >= bodies.length) {
      state.celebrationShown = true;
    }

    // DOM elements
    var els = {
      progressText: document.getElementById('progress-text'),
      btnViewToggle: document.getElementById('btn-view-toggle'),
      viewToggleLabel: document.getElementById('view-toggle-label'),
      btnPlayToggle: document.getElementById('btn-play-toggle'),
      playToggleIcon: document.getElementById('play-toggle-icon'),
      playToggleLabel: document.getElementById('play-toggle-label'),
      btnOrbitSpeed: document.getElementById('btn-orbit-speed'),
      orbitSpeedIcon: document.getElementById('orbit-speed-icon'),
      orbitSpeedLabel: document.getElementById('orbit-speed-label'),
      btnAutoRead: document.getElementById('btn-autoread'),
      autoReadIcon: document.getElementById('autoread-icon'),
      autoReadLabel: document.getElementById('autoread-label'),
      btnVoiceSpeed: document.getElementById('btn-voice-speed'),
      voiceSpeedIcon: document.getElementById('voice-speed-icon'),
      voiceSpeedLabel: document.getElementById('voice-speed-label'),
      btnQuiz: document.getElementById('btn-quiz'),
      quizBtnLabel: document.getElementById('quiz-btn-label'),

      quizBanner: document.getElementById('quiz-banner'),
      quizScore: document.getElementById('quiz-score'),
      quizProgress: document.getElementById('quiz-progress'),
      quizClue: document.getElementById('quiz-clue'),
      quizFeedback: document.getElementById('quiz-feedback'),
      btnQuizHear: document.getElementById('btn-quiz-hear'),
      btnQuizExit: document.getElementById('btn-quiz-exit'),

      orbitView: document.getElementById('orbit-view'),
      solar3dCanvas: document.getElementById('solar-3d-canvas'),
      btnZoomIn: document.getElementById('btn-zoom-in'),
      btnZoomOut: document.getElementById('btn-zoom-out'),
      btnReset3d: document.getElementById('btn-reset-3d'),

      lineupView: document.getElementById('lineup-view'),
      lineupGrid: document.getElementById('lineup-grid'),
      speechNotice: document.getElementById('speech-notice'),
      dockList: document.getElementById('dock-list'),

      modal: document.getElementById('info-modal'),
      modalCard: document.getElementById('modal-card'),
      modalType: document.getElementById('modal-type'),
      modalExplored: document.getElementById('modal-explored'),
      btnModalClose: document.getElementById('btn-modal-close'),
      modal3dCanvas: document.getElementById('modal-3d-canvas'),
      modalTitle: document.getElementById('modal-title'),
      modalTagline: document.getElementById('modal-tagline'),

      btnListenAll: document.getElementById('btn-listen-all'),
      listenAllIcon: document.getElementById('listen-all-icon'),
      listenAllLabel: document.getElementById('listen-all-label'),
      soundwave: document.getElementById('soundwave'),
      btnReadAbout: document.getElementById('btn-read-about'),
      btnReadFact: document.getElementById('btn-read-fact'),

      aboutCard: document.getElementById('about-card'),
      factCard: document.getElementById('fact-card'),
      modalAbout: document.getElementById('modal-about'),
      modalFact: document.getElementById('modal-fact'),
      factCounter: document.getElementById('fact-counter'),
      btnNextFact: document.getElementById('btn-next-fact'),
      statsGrid: document.getElementById('stats-grid'),

      btnPrevBody: document.getElementById('btn-prev-body'),
      prevBodyLabel: document.getElementById('prev-body-label'),
      btnNextBody: document.getElementById('btn-next-body'),
      nextBodyLabel: document.getElementById('next-body-label'),

      celebration: document.getElementById('celebration'),
      btnCelebrationClose: document.getElementById('btn-celebration-close')
    };

    // Initialize 3D Solar System Stage and Modal Spinning 3D Preview
    var stage3d = SolarSystem.Solar3D.createStage(els.solar3dCanvas, {
      bodies: bodies,
      isPlaying: state.isPlaying,
      speedMultiplier: SPEED_MODES[state.speedIdx].value,
      onBodySelect: function (bodyId, sourceEl) {
        handleBodySelect(bodyId, sourceEl);
      }
    });

    var modalPreview = SolarSystem.Solar3D.createPreview(els.modal3dCanvas);

    function countDiscovered() {
      var n = 0;
      for (var i = 0; i < bodies.length; i++) {
        if (state.discovered[bodies[i].id]) n++;
      }
      return n;
    }

    function updateProgressUI() {
      var count = countDiscovered();
      els.progressText.textContent = count + ' / ' + bodies.length + ' Explored';

      stage3d.setDiscovered(state.discovered);
      stage3d.setSelectedId(state.selectedId);

      for (var i = 0; i < bodies.length; i++) {
        var id = bodies[i].id;
        var isFound = !!state.discovered[id];

        var lineupCard = els.lineupGrid.querySelector('[data-body-id="' + id + '"]');
        if (lineupCard) {
          lineupCard.classList.toggle('is-discovered', isFound);
          var lStar = lineupCard.querySelector('.lineup-star');
          if (lStar) lStar.hidden = !isFound;
        }
        var dockBtn = els.dockList.querySelector('[data-body-id="' + id + '"]');
        if (dockBtn) {
          dockBtn.classList.toggle('is-selected', id === state.selectedId);
          var dStar = dockBtn.querySelector('.dock-star');
          if (dStar) dStar.hidden = !isFound;
        }
      }
    }

    function updatePlayUI() {
      stage3d.setPlaying(state.isPlaying);
      els.btnPlayToggle.setAttribute('aria-pressed', state.isPlaying ? 'true' : 'false');
      els.playToggleIcon.textContent = state.isPlaying ? '⏸️' : '▶️';
      els.playToggleLabel.textContent = state.isPlaying ? 'Pause' : 'Play';
    }

    function updateOrbitSpeedUI() {
      var mode = SPEED_MODES[state.speedIdx];
      stage3d.setSpeedMultiplier(mode.value);
      els.orbitSpeedIcon.textContent = mode.icon;
      els.orbitSpeedLabel.textContent = mode.label;
    }

    function updateAutoReadUI() {
      els.btnAutoRead.classList.toggle('is-on', audio.autoRead);
      els.btnAutoRead.setAttribute('aria-pressed', audio.autoRead ? 'true' : 'false');
      els.autoReadIcon.textContent = audio.autoRead ? '🔊' : '🔇';
      els.autoReadLabel.textContent = audio.autoRead ? 'Auto-Read ON' : 'Auto-Read OFF';
    }

    function updateVoiceSpeedUI() {
      els.btnVoiceSpeed.setAttribute('aria-pressed', state.voiceSlow ? 'true' : 'false');
      els.voiceSpeedIcon.textContent = state.voiceSlow ? '🐢' : '🗣️';
      els.voiceSpeedLabel.textContent = state.voiceSlow ? 'Slow Voice' : 'Normal Voice';
      audio.rate = state.voiceSlow ? 0.72 : 0.94;
    }

    function updateViewModeUI() {
      var isLineup = state.viewMode === 'lineup';
      els.orbitView.hidden = isLineup;
      els.lineupView.hidden = !isLineup;
      els.btnViewToggle.setAttribute('aria-pressed', isLineup ? 'true' : 'false');
      els.viewToggleLabel.textContent = isLineup ? '3D Orbit View' : 'Line-Up View';
      els.btnPlayToggle.hidden = isLineup;
      els.btnOrbitSpeed.hidden = isLineup;
      stage3d.setActive(!isLineup);
    }

    // Speech highlight synchronization
    audio.setOnStateChange(function (info) {
      var speaking = info.isSpeaking && !els.modal.hidden;
      els.btnListenAll.classList.toggle('is-speaking', speaking);
      els.listenAllIcon.textContent = speaking ? '⏹️' : '🔊';
      els.listenAllLabel.textContent = speaking ? 'Stop Reading' : 'Listen to All';
      els.soundwave.hidden = !speaking;

      els.aboutCard.classList.toggle('speaking-highlight', speaking && info.segmentId === 'about');
      els.factCard.classList.toggle('speaking-highlight', speaking && info.segmentId === 'fact');
    });

    if (!audio.isSpeechSupported) {
      els.speechNotice.hidden = false;
      els.btnAutoRead.hidden = true;
      els.btnVoiceSpeed.hidden = true;
    }

    // Build Line-Up View Cards
    function buildLineupView() {
      var frag = document.createDocumentFragment();
      for (var i = 0; i < bodies.length; i++) {
        var b = bodies[i];
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lineup-card';
        btn.setAttribute('data-body-id', b.id);
        btn.setAttribute('aria-label', b.name + ', ' + b.type + '. Tap to learn and listen.');

        var order = document.createElement('span');
        order.className = 'lineup-order';
        order.textContent = b.id === 'sun' ? 'Center' : b.id === 'moon' ? "Earth's" : '#' + (i >= 4 ? i - 1 : i);

        var star = document.createElement('span');
        star.className = 'lineup-star';
        star.textContent = '⭐';
        star.setAttribute('aria-hidden', 'true');
        star.hidden = !state.discovered[b.id];

        var art = document.createElement('div');
        art.className = 'lineup-art';
        art.innerHTML = SolarSystem.renderBodySVG(b, b.lineupSize);

        var name = document.createElement('span');
        name.className = 'lineup-name';
        name.textContent = b.shortName;

        var type = document.createElement('span');
        type.className = 'lineup-type';
        type.textContent = b.type;

        btn.appendChild(order);
        btn.appendChild(star);
        btn.appendChild(art);
        btn.appendChild(name);
        btn.appendChild(type);

        attachBodyHandlers(btn, b.id);
        frag.appendChild(btn);
      }
      els.lineupGrid.appendChild(frag);
    }

    // Build Bottom Quick-Pick Dock
    function buildDock() {
      var frag = document.createDocumentFragment();
      for (var i = 0; i < bodies.length; i++) {
        var b = bodies[i];
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dock-item';
        btn.setAttribute('data-body-id', b.id);
        btn.setAttribute('aria-label', b.name);

        var star = document.createElement('span');
        star.className = 'dock-star';
        star.textContent = '⭐';
        star.setAttribute('aria-hidden', 'true');
        star.hidden = !state.discovered[b.id];

        var iconWrap = document.createElement('span');
        iconWrap.innerHTML = SolarSystem.renderBodySVG(b, 38);

        var label = document.createElement('span');
        label.textContent = b.shortName;

        btn.appendChild(star);
        btn.appendChild(iconWrap);
        btn.appendChild(label);

        attachBodyHandlers(btn, b.id);
        frag.appendChild(btn);
      }
      els.dockList.appendChild(frag);
    }

    function attachBodyHandlers(el, bodyId) {
      el.addEventListener('click', function () {
        handleBodySelect(bodyId, el);
      });
      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          handleBodySelect(bodyId, el);
        }
      });
    }

    // Handle tapping a Sun, Moon, or Planet
    function handleBodySelect(bodyId, sourceEl) {
      var body = SolarSystem.getBodyById(bodyId);
      if (!body) return;

      if (state.quizActive) {
        handleQuizGuess(body, sourceEl);
        return;
      }

      state.lastFocusEl = sourceEl || document.activeElement;
      openInfoModal(body, 0, true);
    }

    // Info Modal
    function openInfoModal(body, factIdx, allowAutoRead) {
      state.selectedId = body.id;
      state.factIndex = typeof factIdx === 'number' ? factIdx : 0;

      var wasAlreadyAll = countDiscovered() >= bodies.length;
      state.discovered[body.id] = true;
      saveDiscovered(state.discovered);
      updateProgressUI();

      // Populate content
      els.modalType.textContent = body.type;
      els.modalExplored.textContent = '⭐ Explored!';
      els.modalTitle.textContent = body.name;
      els.modalTagline.textContent = body.tagline;
      modalPreview.setBody(body);
      modalPreview.setActive(true);
      stage3d.setModalOpen(true);

      els.modalAbout.textContent = body.about;
      renderFunFact(body);

      // Stats
      els.statsGrid.innerHTML = '';
      for (var i = 0; i < body.stats.length; i++) {
        var st = body.stats[i];
        var chip = document.createElement('div');
        chip.className = 'stat-chip';
        chip.innerHTML =
          '<span class="stat-icon" aria-hidden="true">' + st.icon + '</span>' +
          '<div><span class="stat-label">' + st.label + '</span>' +
          '<span class="stat-value">' + st.value + '</span></div>';
        els.statsGrid.appendChild(chip);
      }

      // Prev / Next labels
      var idx = getBodyIndex(body.id);
      var prevBody = bodies[(idx - 1 + bodies.length) % bodies.length];
      var nextBody = bodies[(idx + 1) % bodies.length];
      els.prevBodyLabel.textContent = prevBody.shortName;
      els.nextBodyLabel.textContent = nextBody.shortName;

      // Show modal
      var wasHidden = els.modal.hidden;
      els.modal.hidden = false;
      els.modalCard.scrollTop = 0;
      if (wasHidden) {
        els.btnModalClose.focus();
      }

      audio.playChime(body.soundFreq);

      if (allowAutoRead && audio.autoRead && audio.isSpeechSupported) {
        speakBodyAll(body);
      } else {
        audio.stopSpeech();
      }

      if (!wasAlreadyAll && countDiscovered() >= bodies.length && !state.celebrationShown) {
        state._pendingCelebration = true;
      }
    }

    function renderFunFact(body) {
      var total = body.funFacts.length;
      var i = ((state.factIndex % total) + total) % total;
      state.factIndex = i;
      els.modalFact.textContent = body.funFacts[i];
      els.factCounter.textContent = (i + 1) + ' of ' + total;
    }

    function speakBodyAll(body) {
      var fact = body.funFacts[state.factIndex];
      audio.speakSegments([
        { id: 'about', text: body.name + '. ' + body.tagline + '. ' + body.about },
        { id: 'fact', text: 'Fun fact! ' + fact }
      ]);
    }

    function closeInfoModal() {
      if (els.modal.hidden) return;
      audio.stopSpeech();
      els.modal.hidden = true;
      modalPreview.setActive(false);
      stage3d.setModalOpen(false);
      state.selectedId = null;
      updateProgressUI();

      if (state._pendingCelebration) {
        state._pendingCelebration = false;
        state.celebrationShown = true;
        showCelebration();
      } else if (state.lastFocusEl && typeof state.lastFocusEl.focus === 'function') {
        try {
          state.lastFocusEl.focus();
        } catch (e) {
          // ignore focus errors on detached elements
        }
      }
    }

    function showCelebration() {
      els.celebration.hidden = false;
      audio.playSuccess();
      if (audio.autoRead && audio.isSpeechSupported) {
        audio.speakText(
          'Hooray! You are a Super Space Explorer! You explored the Sun, the Moon, and all eight planets!',
          'celebration'
        );
      }
      els.btnCelebrationClose.focus();
    }

    function getBodyIndex(id) {
      for (var i = 0; i < bodies.length; i++) {
        if (bodies[i].id === id) return i;
      }
      return 0;
    }

    // Space Quiz ("Guess Who?")
    function startQuiz() {
      closeInfoModal();
      state.quizActive = true;
      state.quizOrder = shuffleArray(bodies.map(function (b) { return b.id; }));
      state.quizIndex = 0;
      state.quizScore = 0;
      state.quizLocked = false;

      els.btnQuiz.classList.add('is-active');
      els.btnQuiz.setAttribute('aria-pressed', 'true');
      els.quizBtnLabel.textContent = 'Playing Quiz';
      els.quizBanner.hidden = false;
      showCurrentQuizRiddle(true);
    }

    function stopQuiz() {
      state.quizActive = false;
      state.quizLocked = false;
      audio.stopSpeech();
      els.btnQuiz.classList.remove('is-active');
      els.btnQuiz.setAttribute('aria-pressed', 'false');
      els.quizBtnLabel.textContent = 'Guess Who?';
      els.quizBanner.hidden = true;
    }

    function showCurrentQuizRiddle(speakNow) {
      els.quizScore.textContent = '🌟 Score: ' + state.quizScore;
      if (state.quizIndex >= state.quizOrder.length) {
        els.quizProgress.textContent = 'All Done!';
        els.quizClue.textContent = 'You got ' + state.quizScore + ' out of ' + state.quizOrder.length + ' stars! Amazing job!';
        els.quizFeedback.textContent = 'Tap Exit Quiz to keep exploring, or play again!';
        els.btnQuizHear.textContent = '🔁 Play Again';
        audio.playSuccess();
        if (speakNow && audio.isSpeechSupported) {
          audio.speakText('Amazing job! You finished the space quiz with ' + state.quizScore + ' stars!', 'quiz');
        }
        return;
      }

      var target = SolarSystem.getBodyById(state.quizOrder[state.quizIndex]);
      els.quizProgress.textContent = 'Riddle ' + (state.quizIndex + 1) + ' of ' + state.quizOrder.length;
      els.quizClue.textContent = target.quizClue;
      els.quizFeedback.textContent = 'Tap the Sun, Moon, or a planet to guess!';
      els.btnQuizHear.innerHTML = '<span aria-hidden="true">🔊</span> Hear Clue Again';

      if (speakNow && audio.isSpeechSupported) {
        audio.speakText(target.quizClue, 'quiz');
      }
    }

    function handleQuizGuess(guessedBody) {
      if (state.quizLocked || state.quizIndex >= state.quizOrder.length) return;
      var targetId = state.quizOrder[state.quizIndex];
      var target = SolarSystem.getBodyById(targetId);

      if (guessedBody.id === targetId) {
        state.quizLocked = true;
        state.quizScore++;
        els.quizScore.textContent = '🌟 Score: ' + state.quizScore;
        els.quizFeedback.textContent = '🎉 Yay! You found ' + target.name + '!';
        audio.playSuccess();

        var proceed = function () {
          if (!state.quizActive) return;
          state.quizIndex++;
          state.quizLocked = false;
          showCurrentQuizRiddle(true);
        };

        if (audio.isSpeechSupported) {
          audio.speakText('Yay! That is ' + target.name + '! Great job!', 'quiz', function () {
            window.setTimeout(proceed, 450);
          });
        } else {
          window.setTimeout(proceed, 1300);
        }
      } else {
        audio.playTryAgain();
        els.quizFeedback.textContent = 'Good try! That is ' + guessedBody.name + '. Try another one!';
        stage3d.triggerWrongFlash(guessedBody.id);
        if (audio.isSpeechSupported) {
          audio.speakText('Good try! That is ' + guessedBody.name + '. Try again!', 'quiz');
        }
      }
    }

    // Wire up 3D Camera Controls
    els.btnZoomIn.addEventListener('click', function () {
      stage3d.zoomIn();
    });
    els.btnZoomOut.addEventListener('click', function () {
      stage3d.zoomOut();
    });
    els.btnReset3d.addEventListener('click', function () {
      stage3d.resetView();
    });

    // Wire up toolbar buttons
    els.btnViewToggle.addEventListener('click', function () {
      state.viewMode = state.viewMode === 'orbit' ? 'lineup' : 'orbit';
      updateViewModeUI();
    });

    els.btnPlayToggle.addEventListener('click', function () {
      state.isPlaying = !state.isPlaying;
      updatePlayUI();
    });

    els.btnOrbitSpeed.addEventListener('click', function () {
      state.speedIdx = (state.speedIdx + 1) % SPEED_MODES.length;
      updateOrbitSpeedUI();
    });

    els.btnAutoRead.addEventListener('click', function () {
      audio.autoRead = !audio.autoRead;
      updateAutoReadUI();
      if (!audio.autoRead) {
        audio.stopSpeech();
      }
    });

    els.btnVoiceSpeed.addEventListener('click', function () {
      state.voiceSlow = !state.voiceSlow;
      updateVoiceSpeedUI();
    });

    els.btnQuiz.addEventListener('click', function () {
      if (state.quizActive) {
        stopQuiz();
      } else {
        startQuiz();
      }
    });

    els.btnQuizHear.addEventListener('click', function () {
      if (state.quizIndex >= state.quizOrder.length) {
        startQuiz();
      } else {
        var target = SolarSystem.getBodyById(state.quizOrder[state.quizIndex]);
        if (target && audio.isSpeechSupported) {
          audio.speakText(target.quizClue, 'quiz');
        }
      }
    });

    els.btnQuizExit.addEventListener('click', stopQuiz);

    // Wire up Modal controls
    els.btnModalClose.addEventListener('click', closeInfoModal);
    els.modal.addEventListener('click', function (ev) {
      if (ev.target === els.modal) closeInfoModal();
    });

    els.btnListenAll.addEventListener('click', function () {
      if (!state.selectedId) return;
      if (audio.isSpeaking()) {
        audio.stopSpeech();
      } else {
        var body = SolarSystem.getBodyById(state.selectedId);
        if (body) speakBodyAll(body);
      }
    });

    els.btnReadAbout.addEventListener('click', function () {
      var body = SolarSystem.getBodyById(state.selectedId);
      if (body) audio.speakText(body.name + '. ' + body.about, 'about');
    });

    els.btnReadFact.addEventListener('click', function () {
      var body = SolarSystem.getBodyById(state.selectedId);
      if (body) {
        audio.playSparkle();
        audio.speakText('Fun fact! ' + body.funFacts[state.factIndex], 'fact');
      }
    });

    els.btnNextFact.addEventListener('click', function () {
      var body = SolarSystem.getBodyById(state.selectedId);
      if (!body) return;
      state.factIndex = (state.factIndex + 1) % body.funFacts.length;
      renderFunFact(body);
      audio.playSparkle();
      if (audio.autoRead && audio.isSpeechSupported) {
        audio.speakText('Fun fact! ' + body.funFacts[state.factIndex], 'fact');
      }
    });

    els.btnPrevBody.addEventListener('click', function () {
      if (!state.selectedId) return;
      var idx = getBodyIndex(state.selectedId);
      var prev = bodies[(idx - 1 + bodies.length) % bodies.length];
      openInfoModal(prev, 0, true);
    });

    els.btnNextBody.addEventListener('click', function () {
      if (!state.selectedId) return;
      var idx = getBodyIndex(state.selectedId);
      var next = bodies[(idx + 1) % bodies.length];
      openInfoModal(next, 0, true);
    });

    els.btnCelebrationClose.addEventListener('click', function () {
      els.celebration.hidden = true;
      audio.stopSpeech();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function (ev) {
      if (!els.celebration.hidden && (ev.key === 'Escape' || ev.key === 'Enter')) {
        els.celebration.hidden = true;
        audio.stopSpeech();
        return;
      }
      if (els.modal.hidden) return;
      if (ev.key === 'Escape') {
        closeInfoModal();
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        els.btnNextBody.click();
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        els.btnPrevBody.click();
      }
    });

    // Build views & sync initial state
    buildLineupView();
    buildDock();
    updateProgressUI();
    updatePlayUI();
    updateOrbitSpeedUI();
    updateAutoReadUI();
    updateVoiceSpeedUI();
    updateViewModeUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
