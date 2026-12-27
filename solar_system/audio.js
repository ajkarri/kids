(function () {
  'use strict';

  var SolarSystem = (window.SolarSystem = window.SolarSystem || {});

  function AudioEngine() {
    this.isSpeechSupported =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      'SpeechSynthesisUtterance' in window;

    this.synth = this.isSpeechSupported ? window.speechSynthesis : null;
    this.preferredVoice = null;
    this.rate = 0.92;
    this.autoRead = true;
    this.sfxEnabled = true;
    this.audioCtx = null;

    this._speakingToken = 0;
    this._currentSegmentId = null;
    this._isSpeaking = false;
    this._onStateChange = null;

    if (this.isSpeechSupported) {
      this._loadVoices();
      var self = this;
      if (typeof this.synth.addEventListener === 'function') {
        this.synth.addEventListener('voiceschanged', function () {
          self._loadVoices();
        });
      } else {
        this.synth.onvoiceschanged = function () {
          self._loadVoices();
        };
      }
    }
  }

  AudioEngine.prototype.setOnStateChange = function (cb) {
    this._onStateChange = typeof cb === 'function' ? cb : null;
  };

  AudioEngine.prototype.isSpeaking = function () {
    return this._isSpeaking;
  };

  AudioEngine.prototype.getCurrentSegmentId = function () {
    return this._currentSegmentId;
  };

  AudioEngine.prototype._emitState = function () {
    if (this._onStateChange) {
      this._onStateChange({
        isSpeaking: this._isSpeaking,
        segmentId: this._currentSegmentId
      });
    }
  };

  AudioEngine.prototype._loadVoices = function () {
    if (!this.synth) return;
    var voices = [];
    try {
      voices = this.synth.getVoices() || [];
    } catch (e) {
      voices = [];
    }
    if (!voices.length) return;

    var english = [];
    for (var i = 0; i < voices.length; i++) {
      var lang = (voices[i].lang || '').toLowerCase();
      if (lang.indexOf('en') === 0) english.push(voices[i]);
    }
    if (!english.length) {
      this.preferredVoice = voices[0];
      return;
    }

    var preferredNames = ['samantha', 'karen', 'moira', 'tessa', 'aria', 'jenny', 'natural', 'google us english'];
    var best = null;
    for (var j = 0; j < preferredNames.length && !best; j++) {
      for (var k = 0; k < english.length; k++) {
        if ((english[k].name || '').toLowerCase().indexOf(preferredNames[j]) !== -1) {
          best = english[k];
          break;
        }
      }
    }
    if (!best) {
      for (var m = 0; m < english.length; m++) {
        if ((english[m].lang || '').toLowerCase() === 'en-us' && english[m].localService) {
          best = english[m];
          break;
        }
      }
    }
    this.preferredVoice = best || english[0];
  };

  /**
   * Splits long text into short sentences so older/Chrome browsers never cut off mid-speech.
   */
  AudioEngine.prototype._splitIntoChunks = function (text) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    var parts = clean.match(/[^.!?]+[.!?]*/g) || [clean];
    var chunks = [];
    for (var i = 0; i < parts.length; i++) {
      var piece = parts[i].trim();
      if (piece) chunks.push(piece);
    }
    return chunks;
  };

  /**
   * Speaks an array of `{ id, text }` segments sequentially.
   * Safe to call directly from click/tap handlers for iOS/Safari unlock.
   */
  AudioEngine.prototype.speakSegments = function (segments, options) {
    options = options || {};
    var onSegmentStart = options.onSegmentStart;
    var onEnd = options.onEnd;

    if (!this.isSpeechSupported || !this.synth) {
      if (onEnd) onEnd();
      return false;
    }

    var queue = [];
    for (var i = 0; i < segments.length; i++) {
      var seg = segments[i];
      if (!seg || !seg.text) continue;
      var chunks = this._splitIntoChunks(seg.text);
      for (var c = 0; c < chunks.length; c++) {
        queue.push({ id: seg.id || 'default', text: chunks[c] });
      }
    }

    this.stopSpeech();
    if (!queue.length) {
      if (onEnd) onEnd();
      return false;
    }

    var token = ++this._speakingToken;
    var self = this;
    var index = 0;

    this._isSpeaking = true;
    this._currentSegmentId = queue[0].id;
    this._emitState();

    function speakNext() {
      if (token !== self._speakingToken) return;
      if (index >= queue.length) {
        self._isSpeaking = false;
        self._currentSegmentId = null;
        self._emitState();
        if (onEnd) onEnd();
        return;
      }

      var item = queue[index++];
      self._currentSegmentId = item.id;
      self._emitState();
      if (onSegmentStart) onSegmentStart(item.id);

      var utter;
      try {
        utter = new window.SpeechSynthesisUtterance(item.text);
      } catch (e) {
        self._isSpeaking = false;
        self._currentSegmentId = null;
        self._emitState();
        if (onEnd) onEnd();
        return;
      }

      utter.lang = (self.preferredVoice && self.preferredVoice.lang) || 'en-US';
      if (self.preferredVoice) utter.voice = self.preferredVoice;
      utter.rate = self.rate;
      utter.pitch = 1.06;
      utter.volume = 1;

      utter.onend = function () {
        speakNext();
      };
      utter.onerror = function () {
        // Ignore expected cancellations; advance gently on minor errors
        if (token !== self._speakingToken) return;
        speakNext();
      };

      try {
        self.synth.speak(utter);
      } catch (err) {
        self._isSpeaking = false;
        self._currentSegmentId = null;
        self._emitState();
        if (onEnd) onEnd();
      }
    }

    // First utterance called synchronously inside the user gesture for iOS Safari compatibility
    speakNext();
    return true;
  };

  AudioEngine.prototype.speakText = function (text, segmentId, onEnd) {
    return this.speakSegments([{ id: segmentId || 'default', text: text }], {
      onEnd: onEnd
    });
  };

  AudioEngine.prototype.stopSpeech = function () {
    this._speakingToken++;
    this._isSpeaking = false;
    this._currentSegmentId = null;
    if (this.isSpeechSupported && this.synth) {
      try {
        this.synth.cancel();
      } catch (e) {
        // ignore cancel failures on quirky browsers
      }
    }
    this._emitState();
  };

  AudioEngine.prototype._ensureAudioContext = function () {
    if (!this.sfxEnabled) return null;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!this.audioCtx) {
      try {
        this.audioCtx = new Ctx();
      } catch (e) {
        return null;
      }
    }
    if (this.audioCtx.state === 'suspended' && typeof this.audioCtx.resume === 'function') {
      try {
        this.audioCtx.resume();
      } catch (e) {
        // ignore
      }
    }
    return this.audioCtx;
  };

  AudioEngine.prototype._playTone = function (freq, startOffset, duration, type, peakGain) {
    var ctx = this._ensureAudioContext();
    if (!ctx) return;
    try {
      var now = ctx.currentTime + (startOffset || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain || 0.14, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch (e) {
      // ignore audio graph errors gracefully
    }
  };

  AudioEngine.prototype.playChime = function (freq) {
    var f = freq || 440;
    this._playTone(f, 0, 0.28, 'sine', 0.14);
    this._playTone(f * 1.5, 0.07, 0.34, 'triangle', 0.07);
  };

  AudioEngine.prototype.playSparkle = function () {
    var notes = [659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      this._playTone(notes[i], i * 0.06, 0.26, 'sine', 0.1);
    }
  };

  AudioEngine.prototype.playSuccess = function () {
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      this._playTone(notes[i], i * 0.09, 0.34, 'triangle', 0.13);
    }
  };

  AudioEngine.prototype.playTryAgain = function () {
    this._playTone(310, 0, 0.2, 'sine', 0.11);
    this._playTone(255, 0.14, 0.28, 'sine', 0.11);
  };

  SolarSystem.audio = new AudioEngine();
})();
