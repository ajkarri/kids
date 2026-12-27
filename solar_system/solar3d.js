(function () {
  'use strict';

  var SolarSystem = (window.SolarSystem = window.SolarSystem || {});

  var TWO_PI = Math.PI * 2;
  var TEX_W = 256;
  var TEX_H = 128;

  // Deterministic pseudo-random generator for repeatable textures & starfields
  function createRng(seed) {
    var s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function drawWrappedEllipse(ctx, cx, cy, rx, ry, rot, fillStyle, alpha) {
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.fillStyle = fillStyle;
    var offsets = [-TEX_W, 0, TEX_W];
    for (var i = 0; i < offsets.length; i++) {
      ctx.save();
      ctx.translate(cx + offsets[i], cy);
      if (rot) ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawWrappedWave(ctx, yBase, amp, freq, phase, strokeStyle, lineWidth, alpha) {
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (var x = 0; x <= TEX_W; x += 4) {
      var angle = (x / TEX_W) * TWO_PI * freq + phase;
      var y = yBase + Math.sin(angle) * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  var textureCache = {};

  function buildPlanetTexture(body) {
    var canvas = document.createElement('canvas');
    canvas.width = TEX_W;
    canvas.height = TEX_H;
    var ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    var rng = createRng(body.id.charCodeAt(0) * 997 + body.id.charCodeAt(1) * 131 + 17);
    var i;

    switch (body.id) {
      case 'sun': {
        var sunGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
        sunGrad.addColorStop(0, '#ffae19');
        sunGrad.addColorStop(0.5, '#ffe04d');
        sunGrad.addColorStop(1, '#ff9219');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        // Glowing granulation & plasma flares
        for (i = 0; i < 65; i++) {
          drawWrappedEllipse(
            ctx,
            rng() * TEX_W,
            rng() * TEX_H,
            8 + rng() * 18,
            6 + rng() * 12,
            0,
            i % 2 === 0 ? '#fff6b0' : '#ff6f00',
            0.3 + rng() * 0.35
          );
        }
        // Subtle sunspots
        for (i = 0; i < 7; i++) {
          drawWrappedEllipse(
            ctx,
            rng() * TEX_W,
            26 + rng() * (TEX_H - 52),
            4 + rng() * 6,
            3 + rng() * 4,
            0,
            '#d9480f',
            0.42
          );
        }
        break;
      }

      case 'mercury': {
        var mercGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
        mercGrad.addColorStop(0, '#d2cbc2');
        mercGrad.addColorStop(0.5, '#a8a095');
        mercGrad.addColorStop(1, '#787067');
        ctx.fillStyle = mercGrad;
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        for (i = 0; i < 28; i++) {
          var mx = rng() * TEX_W;
          var my = 12 + rng() * (TEX_H - 24);
          var mr = 3 + rng() * 10;
          drawWrappedEllipse(ctx, mx, my, mr * 1.1, mr, 0, '#6e675e', 0.45);
          drawWrappedEllipse(ctx, mx - 1.5, my - 1.5, mr * 0.8, mr * 0.72, 0, '#bdb5aa', 0.45);
        }
        break;
      }

      case 'venus': {
        var venGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
        venGrad.addColorStop(0, '#f5d999');
        venGrad.addColorStop(0.35, '#e8ae54');
        venGrad.addColorStop(0.7, '#d98c3f');
        venGrad.addColorStop(1, '#f0cc80');
        ctx.fillStyle = venGrad;
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        for (i = 0; i < 9; i++) {
          drawWrappedWave(
            ctx,
            10 + i * 13,
            3 + rng() * 4,
            1 + Math.floor(rng() * 2),
            rng() * TWO_PI,
            i % 2 === 0 ? '#fff2c2' : '#c9762c',
            7 + rng() * 5,
            0.38
          );
        }
        break;
      }

      case 'earth': {
        var seaGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
        seaGrad.addColorStop(0, '#58b8ff');
        seaGrad.addColorStop(0.5, '#1e82e8');
        seaGrad.addColorStop(1, '#1264bd');
        ctx.fillStyle = seaGrad;
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        // Kid-friendly green continents
        drawWrappedEllipse(ctx, 42, 46, 26, 22, -0.3, '#40c057', 0.95);
        drawWrappedEllipse(ctx, 64, 78, 16, 22, 0.25, '#37b24d', 0.95);
        drawWrappedEllipse(ctx, 132, 42, 32, 19, 0.1, '#51cf66', 0.95);
        drawWrappedEllipse(ctx, 146, 74, 21, 24, -0.1, '#37b24d', 0.95);
        drawWrappedEllipse(ctx, 206, 48, 28, 18, 0.15, '#40c057', 0.95);
        drawWrappedEllipse(ctx, 222, 88, 16, 11, -0.2, '#51cf66', 0.95);
        // Subtle warm desert patch
        drawWrappedEllipse(ctx, 142, 62, 14, 7, 0.1, '#d8c574', 0.55);

        // Polar ice caps
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(0, 0, TEX_W, 11);
        ctx.fillRect(0, TEX_H - 11, TEX_W, 11);

        // Fluffy white clouds
        for (i = 0; i < 16; i++) {
          drawWrappedEllipse(
            ctx,
            rng() * TEX_W,
            16 + rng() * (TEX_H - 32),
            12 + rng() * 18,
            4 + rng() * 4.5,
            0,
            '#ffffff',
            0.55
          );
        }
        break;
      }

      case 'moon': {
        var moonGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
        moonGrad.addColorStop(0, '#f1f3f8');
        moonGrad.addColorStop(0.5, '#d0d6e4');
        moonGrad.addColorStop(1, '#a4aec4');
        ctx.fillStyle = moonGrad;
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        // Soft maria patches
        for (i = 0; i < 9; i++) {
          drawWrappedEllipse(
            ctx,
            rng() * TEX_W,
            24 + rng() * (TEX_H - 48),
            14 + rng() * 18,
            9 + rng() * 11,
            rng() * 0.5,
            '#96a1b8',
            0.35
          );
        }
        // Craters
        for (i = 0; i < 20; i++) {
          var lx = rng() * TEX_W;
          var ly = 14 + rng() * (TEX_H - 28);
          var lr = 3 + rng() * 8;
          drawWrappedEllipse(ctx, lx, ly, lr * 1.05, lr, 0, '#7c869e', 0.42);
          drawWrappedEllipse(ctx, lx - 1, ly - 1, lr * 0.78, lr * 0.72, 0, '#dde1ec', 0.48);
        }
        break;
      }

      case 'mars': {
        var marsGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
        marsGrad.addColorStop(0, '#e87651');
        marsGrad.addColorStop(0.5, '#d9532f');
        marsGrad.addColorStop(1, '#9e3319');
        ctx.fillStyle = marsGrad;
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        // Dusty patches & canyons
        for (i = 0; i < 18; i++) {
          drawWrappedEllipse(
            ctx,
            rng() * TEX_W,
            18 + rng() * (TEX_H - 36),
            10 + rng() * 24,
            5 + rng() * 10,
            (rng() - 0.5) * 0.4,
            i % 2 === 0 ? '#9c2d14' : '#f28f66',
            0.36
          );
        }
        // North & South polar ice caps
        ctx.fillStyle = 'rgba(255, 240, 234, 0.88)';
        ctx.fillRect(0, 0, TEX_W, 10);
        ctx.fillRect(0, TEX_H - 7, TEX_W, 7);
        break;
      }

      case 'jupiter': {
        var bands = [
          { h: 12, color: '#b87649' },
          { h: 11, color: '#f3d8b8' },
          { h: 14, color: '#c8683a' },
          { h: 13, color: '#faebd5' },
          { h: 14, color: '#b35733' },
          { h: 12, color: '#e9bd8d' },
          { h: 14, color: '#a84f2c' },
          { h: 12, color: '#f2d9b8' },
          { h: 13, color: '#b87447' },
          { h: 13, color: '#8f522f' }
        ];
        var y = 0;
        for (i = 0; i < bands.length; i++) {
          ctx.fillStyle = bands[i].color;
          ctx.fillRect(0, y, TEX_W, bands[i].h + 1);
          drawWrappedWave(
            ctx,
            y + bands[i].h,
            2.2,
            2 + (i % 2),
            i * 1.1,
            bands[Math.min(i + 1, bands.length - 1)].color,
            3.5,
            0.65
          );
          y += bands[i].h;
        }
        // Famous Great Red Spot
        drawWrappedEllipse(ctx, 118, 82, 22, 12, -0.05, '#d9482c', 0.92);
        drawWrappedEllipse(ctx, 118, 82, 14, 7, -0.05, '#f07c4f', 0.85);
        drawWrappedEllipse(ctx, 118, 82, 7, 3.5, -0.05, '#ffd0a6', 0.55);
        break;
      }

      case 'saturn': {
        var satBands = [
          { h: 14, color: '#c9a966' },
          { h: 15, color: '#f7e4b2' },
          { h: 14, color: '#dec07c' },
          { h: 18, color: '#fff0c7' },
          { h: 15, color: '#d4b26a' },
          { h: 16, color: '#f0d899' },
          { h: 16, color: '#bfa05c' },
          { h: 20, color: '#e6cb88' }
        ];
        var sy = 0;
        for (i = 0; i < satBands.length; i++) {
          ctx.fillStyle = satBands[i].color;
          ctx.fillRect(0, sy, TEX_W, satBands[i].h + 1);
          sy += satBands[i].h;
        }
        break;
      }

      case 'uranus': {
        var uraGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
        uraGrad.addColorStop(0, '#c6fbff');
        uraGrad.addColorStop(0.5, '#74dceb');
        uraGrad.addColorStop(1, '#36a9bd');
        ctx.fillStyle = uraGrad;
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        for (i = 0; i < 6; i++) {
          drawWrappedWave(
            ctx,
            18 + i * 18,
            2,
            1,
            i * 0.9,
            '#e3fcff',
            6,
            0.22
          );
        }
        break;
      }

      case 'neptune':
      default: {
        var nepGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
        nepGrad.addColorStop(0, '#6aa0ff');
        nepGrad.addColorStop(0.45, '#2e63e8');
        nepGrad.addColorStop(1, '#163087');
        ctx.fillStyle = nepGrad;
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        for (i = 0; i < 7; i++) {
          drawWrappedWave(
            ctx,
            16 + i * 16,
            2.8,
            2,
            i * 1.4,
            i % 2 === 0 ? '#8eb8ff' : '#1b3da6',
            5.5,
            0.42
          );
        }
        // Great Dark Spot
        drawWrappedEllipse(ctx, 168, 68, 17, 9, -0.06, '#142a73', 0.78);
        drawWrappedEllipse(ctx, 180, 56, 15, 3.5, 0, '#cce0ff', 0.65);
        break;
      }
    }

    return canvas;
  }

  function getPlanetTexture(body) {
    if (!textureCache[body.id]) {
      textureCache[body.id] = buildPlanetTexture(body);
    }
    return textureCache[body.id];
  }

  function drawRingArc(ctx, rx, ry, startAngle, endAngle, ringColor, outerW, innerColor, innerW, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = outerW;
    ctx.stroke();

    if (innerColor && innerW) {
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.79, ry * 0.79, 0, startAngle, endAngle);
      ctx.strokeStyle = innerColor;
      ctx.lineWidth = innerW;
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Renders a spinning 3D shaded sphere with axial tilt, seamless wrapping texture,
   * Sun-directional 3D lighting, atmospheric rim glow, and two-pass 3D rings.
   */
  function drawSpinningSphere(ctx, body, x, y, r, spinAngle, lightDir2D, ringFlatness, options) {
    options = options || {};
    var isSun = body.id === 'sun';
    var hasRings = body.id === 'saturn' || body.id === 'uranus';
    var tilt = body.axialTilt || 0;
    var texture = getPlanetTexture(body);

    var ringRx = body.id === 'saturn' ? r * 1.92 : r * 1.56;
    var ringRy = Math.max(r * 0.22, ringRx * Math.min(0.62, Math.max(0.18, ringFlatness || 0.34)));
    var ringOuterW = body.id === 'saturn' ? r * 0.36 : r * 0.1;
    var ringInnerW = body.id === 'saturn' ? r * 0.16 : 0;
    var ringColor = body.id === 'saturn' ? '#f3dd9e' : '#baf6ff';
    var ringInner = body.id === 'saturn' ? '#c9a65c' : null;

    ctx.save();
    ctx.translate(x, y);

    if (options.wobbleX) {
      ctx.translate(options.wobbleX, 0);
    }

    // Discovered golden dashed halo
    if (options.isDiscovered && !options.hideHalo) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r + (hasRings ? r * 0.45 : 6), 0, TWO_PI);
      ctx.strokeStyle = 'rgba(255, 212, 59, 0.72)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.restore();
    }

    // Hover / Selected highlight halo
    if (options.isHovered || options.isSelected) {
      ctx.save();
      var haloR = r + (hasRings ? r * 0.6 : 10);
      var hGrad = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, haloR);
      hGrad.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
      hGrad.addColorStop(1, 'rgba(116, 192, 252, 0)');
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }

    // Sun outer corona glow
    if (isSun) {
      var corona = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 2.15);
      corona.addColorStop(0, 'rgba(255, 232, 128, 0.85)');
      corona.addColorStop(0.35, 'rgba(255, 168, 38, 0.42)');
      corona.addColorStop(0.7, 'rgba(255, 102, 0, 0.14)');
      corona.addColorStop(1, 'rgba(255, 90, 0, 0)');
      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.15, 0, TWO_PI);
      ctx.fill();
    }

    // Back half of 3D rings (behind the planet sphere)
    if (hasRings) {
      ctx.save();
      ctx.rotate(tilt);
      drawRingArc(ctx, ringRx, ringRy, Math.PI, TWO_PI, ringColor, ringOuterW, ringInner, ringInnerW, body.id === 'saturn' ? 0.62 : 0.46);
      ctx.restore();
    }

    // Clipped spinning sphere body
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TWO_PI);
    ctx.clip();

    // Rotate by axial tilt so the planet visibly spins on its tilted axis
    ctx.save();
    ctx.rotate(tilt);

    // Map spinAngle smoothly into texture horizontal scroll [0..TEX_W)
    var normSpin = ((spinAngle % TWO_PI) + TWO_PI) % TWO_PI;
    var scrollPx = (normSpin / TWO_PI) * TEX_W;
    var drawW = r * 4; // 2x sphere diameter gives convincing curved surface speed
    var drawH = r * 2.15;
    var offsetX = (scrollPx / TEX_W) * drawW;

    // Draw wrapped texture copies for seamless continuous spinning
    for (var copy = -1; copy <= 1; copy++) {
      ctx.drawImage(texture, -offsetX + copy * drawW, -drawH / 2, drawW, drawH);
    }

    ctx.restore();

    // 3D Spherical Lighting & Shading
    if (isSun) {
      var sunSheen = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.08, 0, 0, r);
      sunSheen.addColorStop(0, 'rgba(255, 255, 224, 0.48)');
      sunSheen.addColorStop(0.6, 'rgba(255, 210, 64, 0.06)');
      sunSheen.addColorStop(1, 'rgba(232, 89, 12, 0.45)');
      ctx.fillStyle = sunSheen;
      ctx.fillRect(-r, -r, r * 2, r * 2);
    } else {
      var lx = lightDir2D ? lightDir2D.x : -0.6;
      var ly = lightDir2D ? lightDir2D.y : -0.5;
      var shade = ctx.createRadialGradient(lx * r * 0.58, ly * r * 0.58, r * 0.14, 0, 0, r * 1.18);
      shade.addColorStop(0, 'rgba(255, 255, 240, 0.26)');
      shade.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
      shade.addColorStop(0.84, 'rgba(6, 12, 34, 0.46)');
      shade.addColorStop(1, 'rgba(4, 8, 24, 0.68)');
      ctx.fillStyle = shade;
      ctx.fillRect(-r, -r, r * 2, r * 2);

      // Gentle atmospheric rim highlight on sunlit edge
      var rim = ctx.createRadialGradient(0, 0, r * 0.8, 0, 0, r);
      rim.addColorStop(0, 'rgba(255, 255, 255, 0)');
      rim.addColorStop(1, body.glowColor || 'rgba(180, 220, 255, 0.35)');
      ctx.fillStyle = rim;
      ctx.fillRect(-r, -r, r * 2, r * 2);
    }

    // Soft red tint when kids tap a wrong guess in quiz mode
    if (options.wrongFlash > 0) {
      ctx.fillStyle = 'rgba(255, 82, 82, ' + (options.wrongFlash * 0.45).toFixed(2) + ')';
      ctx.fillRect(-r, -r, r * 2, r * 2);
    }

    ctx.restore(); // end sphere clip

    // Front half of 3D rings (passes in front of the planet sphere)
    if (hasRings) {
      ctx.save();
      ctx.rotate(tilt);
      drawRingArc(ctx, ringRx, ringRy, 0, Math.PI, ringColor, ringOuterW, ringInner, ringInnerW, body.id === 'saturn' ? 0.92 : 0.78);
      ctx.restore();
    }

    // Crisp planet label underneath
    if (options.showLabel) {
      var fontSize = body.id === 'moon' ? 11 : Math.max(12, Math.min(15, 11 + r * 0.08));
      var labelY = r + (body.id === 'sun' ? 19 : body.id === 'saturn' ? 20 : body.id === 'moon' ? 14 : 17);
      ctx.font = '700 ' + fontSize.toFixed(1) + 'px Fredoka, Nunito, ui-rounded, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(6, 11, 30, 0.92)';
      ctx.strokeText(body.shortName, 0, labelY);
      ctx.fillStyle = options.isHovered || options.isSelected ? '#ffd43b' : '#f1f5ff';
      ctx.fillText(body.shortName, 0, labelY);
    }

    ctx.restore();
  }

  /**
   * 3D Solar System Stage with perspective projection, Z-sorting,
   * drag-to-orbit camera, pinch/wheel zoom, and hit-testing.
   */
  function Solar3DStage(canvas, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.bodies = options.bodies || [];
    this.onBodySelect = options.onBodySelect || function () {};
    this.isPlaying = options.isPlaying !== undefined ? options.isPlaying : true;
    this.speedMultiplier = options.speedMultiplier || 1;
    this.isActive = true;
    this.isModalOpen = false;
    this.discovered = {};
    this.selectedId = null;
    this.hoveredId = null;

    // 3D camera spherical angles & zoom
    this.defaultYaw = -0.35;
    this.defaultPitch = 0.56;
    this.defaultZoom = 1.0;

    this.yaw = this.defaultYaw;
    this.pitch = this.defaultPitch;
    this.zoom = this.defaultZoom;
    this.targetYaw = this.defaultYaw;
    this.targetPitch = this.defaultPitch;
    this.targetZoom = this.defaultZoom;

    // Orbit & spin angles
    this.orbitAngles = {};
    this.spinAngles = {};
    this.wrongFlash = {};
    for (var i = 0; i < this.bodies.length; i++) {
      var b = this.bodies[i];
      this.orbitAngles[b.id] = b.startAngle || 0;
      this.spinAngles[b.id] = i * 0.7;
      this.wrongFlash[b.id] = 0;
    }

    // 3D starfield background
    var srng = createRng(2026);
    this.stars = [];
    for (var s = 0; s < 160; s++) {
      var theta = srng() * TWO_PI;
      var phi = Math.acos(2 * srng() - 1);
      var dist = 780 + srng() * 520;
      this.stars.push({
        x: dist * Math.sin(phi) * Math.cos(theta),
        y: dist * Math.cos(phi) * 0.72,
        z: dist * Math.sin(phi) * Math.sin(theta),
        size: 0.9 + srng() * 1.9,
        phase: srng() * TWO_PI
      });
    }

    this._lastProjected = [];
    this._width = 800;
    this._height = 500;
    this._dpr = 1;
    this._lastTime = null;
    this._rafId = null;
    this._resizeObserver = null;

    // Pointer / touch drag state
    this._pointers = {};
    this._dragStart = null;
    this._dragging = false;
    this._pinchDist = null;

    this._bindEvents();
    this._handleResize();
    this._startLoop();
  }

  Solar3DStage.prototype._bindEvents = function () {
    var self = this;
    var canvas = this.canvas;

    this._onResizeBound = function () {
      self._handleResize();
    };
    window.addEventListener('resize', this._onResizeBound);

    if (typeof window.ResizeObserver === 'function' && canvas.parentElement) {
      this._resizeObserver = new window.ResizeObserver(function () {
        self._handleResize();
      });
      this._resizeObserver.observe(canvas.parentElement);
    }

    canvas.addEventListener('pointerdown', function (ev) {
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      self._pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(self._pointers);
      if (ids.length === 1) {
        self._dragStart = {
          x: ev.clientX,
          y: ev.clientY,
          yaw: self.targetYaw,
          pitch: self.targetPitch,
          moved: false
        };
        self._dragging = true;
        canvas.classList.add('is-dragging');
      } else if (ids.length === 2) {
        self._pinchDist = self._getPinchDistance();
      }
    });

    canvas.addEventListener('pointermove', function (ev) {
      var rect = canvas.getBoundingClientRect();
      var lx = ev.clientX - rect.left;
      var ly = ev.clientY - rect.top;

      if (self._pointers[ev.pointerId]) {
        self._pointers[ev.pointerId].x = ev.clientX;
        self._pointers[ev.pointerId].y = ev.clientY;
      }

      var ids = Object.keys(self._pointers);
      if (ids.length === 2) {
        var newDist = self._getPinchDistance();
        if (self._pinchDist && newDist > 0) {
          self._setTargetZoom(self.targetZoom * (newDist / self._pinchDist));
        }
        self._pinchDist = newDist;
        if (self._dragStart) self._dragStart.moved = true;
        return;
      }

      if (self._dragging && self._dragStart) {
        var dx = ev.clientX - self._dragStart.x;
        var dy = ev.clientY - self._dragStart.y;
        if (Math.hypot(dx, dy) > 6) {
          self._dragStart.moved = true;
        }
        self.targetYaw = self._dragStart.yaw - dx * 0.0065;
        self.targetPitch = clamp(self._dragStart.pitch + dy * 0.0055, 0.14, 1.42);
      } else {
        var hit = self._hitTest(lx, ly);
        self.hoveredId = hit ? hit.body.id : null;
        canvas.classList.toggle('is-hovering', !!hit);
      }
    });

    function finishPointer(ev) {
      var wasSingle = Object.keys(self._pointers).length === 1;
      var rect = canvas.getBoundingClientRect();
      var lx = ev.clientX - rect.left;
      var ly = ev.clientY - rect.top;

      if (wasSingle && self._dragStart && !self._dragStart.moved && ev.type === 'pointerup') {
        var hit = self._hitTest(lx, ly);
        if (hit) {
          self.onBodySelect(hit.body.id, canvas);
        }
      }

      delete self._pointers[ev.pointerId];
      if (Object.keys(self._pointers).length < 2) {
        self._pinchDist = null;
      }
      if (Object.keys(self._pointers).length === 0) {
        self._dragging = false;
        self._dragStart = null;
        canvas.classList.remove('is-dragging');
      }
    }

    canvas.addEventListener('pointerup', finishPointer);
    canvas.addEventListener('pointercancel', finishPointer);
    canvas.addEventListener('pointerleave', function () {
      if (!self._dragging) {
        self.hoveredId = null;
        canvas.classList.remove('is-hovering');
      }
    });

    canvas.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      var factor = ev.deltaY < 0 ? 1.12 : 0.89;
      self._setTargetZoom(self.targetZoom * factor);
    }, { passive: false });
  };

  Solar3DStage.prototype._getPinchDistance = function () {
    var ids = Object.keys(this._pointers);
    if (ids.length < 2) return 0;
    var p1 = this._pointers[ids[0]];
    var p2 = this._pointers[ids[1]];
    return Math.hypot(p2.x - p1.x, p2.y - p1.y);
  };

  Solar3DStage.prototype._setTargetZoom = function (z) {
    this.targetZoom = clamp(z, 0.55, 2.35);
  };

  Solar3DStage.prototype._handleResize = function () {
    var parent = this.canvas.parentElement;
    if (!parent) return;
    var rect = parent.getBoundingClientRect();
    var w = Math.max(240, Math.floor(rect.width));
    var h = Math.max(260, Math.floor(rect.height));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    this._width = w;
    this._height = h;
    this._dpr = dpr;

    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
  };

  Solar3DStage.prototype._project = function (x, y, z) {
    var cosY = Math.cos(this.yaw);
    var sinY = Math.sin(this.yaw);
    var cosP = Math.cos(this.pitch);
    var sinP = Math.sin(this.pitch);

    // Rotate around Y axis (yaw)
    var x1 = x * cosY - z * sinY;
    var z1 = x * sinY + z * cosY;

    // Rotate around X axis (pitch)
    var y2 = y * cosP - z1 * sinP;
    var z2 = y * sinP + z1 * cosP;

    var baseScale = Math.min(this._width / 1020, this._height / 660) * this.zoom;
    var fov = 980;
    var depth = fov + z2;
    if (depth < 120) depth = 120;
    var perspective = (fov / depth) * baseScale;

    return {
      x: this._width * 0.5 + x1 * perspective,
      y: this._height * 0.5 + y2 * perspective,
      z: z2,
      scale: perspective
    };
  };

  Solar3DStage.prototype._hitTest = function (lx, ly) {
    // Check front-to-back (last item in Z-sorted list is closest to viewer)
    for (var i = this._lastProjected.length - 1; i >= 0; i--) {
      var item = this._lastProjected[i];
      var hitR = Math.max(26, item.radius + 12);
      if (Math.hypot(lx - item.x, ly - item.y) <= hitR) {
        return item;
      }
    }
    return null;
  };

  Solar3DStage.prototype._computeOrbitPoint = function (body, angle) {
    var r = body.orbitRadius || 0;
    var inc = body.orbitInclination || 0;
    var x = Math.cos(angle) * r;
    var z = Math.sin(angle) * r;
    var y = Math.sin(angle) * r * Math.sin(inc);
    return { x: x, y: y, z: z };
  };

  Solar3DStage.prototype._drawOrbitRing = function (ctx, body, parentPos) {
    var segments = body.id === 'moon' ? 40 : 88;
    ctx.beginPath();
    for (var i = 0; i <= segments; i++) {
      var a = (i / segments) * TWO_PI;
      var pt = this._computeOrbitPoint(body, a);
      var p = this._project(parentPos.x + pt.x, parentPos.y + pt.y, parentPos.z + pt.z);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle =
      body.id === 'moon' ? 'rgba(230, 232, 240, 0.36)' : 'rgba(173, 204, 255, 0.24)';
    ctx.lineWidth = body.id === 'moon' ? 1.1 : 1.4;
    ctx.setLineDash(body.id === 'moon' ? [3, 4] : [5, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  Solar3DStage.prototype._render = function (nowSec) {
    var ctx = this.ctx;
    if (!ctx) return;

    ctx.save();
    ctx.scale(this._dpr, this._dpr);
    ctx.clearRect(0, 0, this._width, this._height);

    // Subtle radial nebula backdrop behind the Sun
    var bgGrad = ctx.createRadialGradient(
      this._width * 0.5, this._height * 0.5, 20,
      this._width * 0.5, this._height * 0.5, Math.max(this._width, this._height) * 0.72
    );
    bgGrad.addColorStop(0, 'rgba(34, 52, 118, 0.52)');
    bgGrad.addColorStop(0.55, 'rgba(12, 20, 52, 0.28)');
    bgGrad.addColorStop(1, 'rgba(4, 8, 22, 0.08)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this._width, this._height);

    // 3D twinkling starfield
    for (var s = 0; s < this.stars.length; s++) {
      var st = this.stars[s];
      var sp = this._project(st.x, st.y, st.z);
      if (sp.x < -10 || sp.x > this._width + 10 || sp.y < -10 || sp.y > this._height + 10) continue;
      var twinkle = this.isPlaying ? 0.5 + 0.5 * Math.sin(nowSec * 1.8 + st.phase) : 0.85;
      ctx.globalAlpha = 0.35 + twinkle * 0.6;
      ctx.fillStyle = '#f8f9ff';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, st.size, 0, TWO_PI);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Compute 3D world positions
    var worldPos = {};
    var i;
    for (i = 0; i < this.bodies.length; i++) {
      var b = this.bodies[i];
      if (b.orbitParent) continue;
      worldPos[b.id] = b.orbitRadius > 0
        ? this._computeOrbitPoint(b, this.orbitAngles[b.id])
        : { x: 0, y: 0, z: 0 };
    }
    for (i = 0; i < this.bodies.length; i++) {
      var sat = this.bodies[i];
      if (!sat.orbitParent) continue;
      var pPos = worldPos[sat.orbitParent] || { x: 0, y: 0, z: 0 };
      var rel = this._computeOrbitPoint(sat, this.orbitAngles[sat.id]);
      worldPos[sat.id] = { x: pPos.x + rel.x, y: pPos.y + rel.y, z: pPos.z + rel.z };
    }

    // Draw 3D orbit rings
    for (i = 0; i < this.bodies.length; i++) {
      var ob = this.bodies[i];
      if (ob.orbitRadius <= 0) continue;
      var center = ob.orbitParent ? (worldPos[ob.orbitParent] || { x: 0, y: 0, z: 0 }) : { x: 0, y: 0, z: 0 };
      this._drawOrbitRing(ctx, ob, center);
    }

    // Project Sun screen center for accurate 3D directional lighting
    var sunProj = this._project(0, 0, 0);

    // Project all bodies & Z-sort (farthest first -> closest last)
    var projected = [];
    for (i = 0; i < this.bodies.length; i++) {
      var body = this.bodies[i];
      var wp = worldPos[body.id];
      var pr = this._project(wp.x, wp.y, wp.z);
      var scaledR = Math.max(body.id === 'moon' ? 6 : 8, body.radius * pr.scale * 1.15);
      projected.push({
        body: body,
        x: pr.x,
        y: pr.y,
        z: pr.z,
        radius: scaledR
      });
    }

    projected.sort(function (a, b) {
      return b.z - a.z;
    });
    this._lastProjected = projected;

    // Draw each spinning 3D body in depth order
    var ringFlatness = Math.max(0.22, Math.sin(this.pitch) * 0.62);
    for (i = 0; i < projected.length; i++) {
      var item = projected[i];
      var bd = item.body;

      // Light direction points from planet toward the Sun
      var dx = sunProj.x - item.x;
      var dy = sunProj.y - item.y;
      var len = Math.hypot(dx, dy) || 1;
      var lightDir = { x: dx / len, y: dy / len };

      var flash = this.wrongFlash[bd.id] || 0;
      var wobbleX = flash > 0 ? Math.sin(flash * Math.PI * 6) * 7 * flash : 0;

      drawSpinningSphere(
        ctx,
        bd,
        item.x,
        item.y,
        item.radius,
        this.spinAngles[bd.id] || 0,
        lightDir,
        ringFlatness,
        {
          isDiscovered: !!this.discovered[bd.id],
          isHovered: this.hoveredId === bd.id,
          isSelected: this.selectedId === bd.id,
          showLabel: true,
          wrongFlash: flash,
          wobbleX: wobbleX
        }
      );
    }

    ctx.restore();
  };

  Solar3DStage.prototype._startLoop = function () {
    var self = this;
    function tick(now) {
      if (self._lastTime === null) self._lastTime = now;
      var dt = Math.min(0.05, (now - self._lastTime) / 1000);
      self._lastTime = now;

      // Smooth camera interpolation
      var ease = Math.min(1, dt * 10);
      self.yaw += (self.targetYaw - self.yaw) * ease;
      self.pitch += (self.targetPitch - self.pitch) * ease;
      self.zoom += (self.targetZoom - self.zoom) * ease;

      // Decay wrong-guess flashes
      for (var f = 0; f < self.bodies.length; f++) {
        var fid = self.bodies[f].id;
        if (self.wrongFlash[fid] > 0) {
          self.wrongFlash[fid] = Math.max(0, self.wrongFlash[fid] - dt * 1.9);
        }
      }

      if (self.isActive && !self.isModalOpen) {
        if (self.isPlaying) {
          for (var i = 0; i < self.bodies.length; i++) {
            var b = self.bodies[i];
            if (b.orbitSpeed > 0) {
              self.orbitAngles[b.id] += b.orbitSpeed * self.speedMultiplier * dt;
            }
            if (b.spinSpeed) {
              self.spinAngles[b.id] += b.spinSpeed * self.speedMultiplier * dt;
            }
          }
        }
        self._render(now / 1000);
      }

      self._rafId = window.requestAnimationFrame(tick);
    }
    this._rafId = window.requestAnimationFrame(tick);
  };

  Solar3DStage.prototype.setPlaying = function (playing) {
    this.isPlaying = !!playing;
  };

  Solar3DStage.prototype.setSpeedMultiplier = function (mult) {
    this.speedMultiplier = mult || 1;
  };

  Solar3DStage.prototype.setDiscovered = function (map) {
    this.discovered = map || {};
  };

  Solar3DStage.prototype.setSelectedId = function (id) {
    this.selectedId = id || null;
  };

  Solar3DStage.prototype.setActive = function (active) {
    this.isActive = !!active;
    if (this.isActive) {
      this._handleResize();
      this._render(performance.now ? performance.now() / 1000 : 0);
    }
  };

  Solar3DStage.prototype.setModalOpen = function (open) {
    this.isModalOpen = !!open;
  };

  Solar3DStage.prototype.zoomIn = function () {
    this._setTargetZoom(this.targetZoom * 1.25);
  };

  Solar3DStage.prototype.zoomOut = function () {
    this._setTargetZoom(this.targetZoom * 0.8);
  };

  Solar3DStage.prototype.resetView = function () {
    this.targetYaw = this.defaultYaw;
    this.targetPitch = this.defaultPitch;
    this.targetZoom = this.defaultZoom;
  };

  Solar3DStage.prototype.triggerWrongFlash = function (bodyId) {
    if (bodyId) {
      this.wrongFlash[bodyId] = 1.0;
    }
  };

  /**
   * Live spinning 3D preview inside the Info Modal hero area.
   */
  function Solar3DPreview(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.body = null;
    this.active = false;
    this.spinAngle = 0;
    this._lastTime = null;
    this._rafId = null;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.size = 136;
    canvas.width = this.size * dpr;
    canvas.height = this.size * dpr;
    canvas.style.width = this.size + 'px';
    canvas.style.height = this.size + 'px';
    this.dpr = dpr;
  }

  Solar3DPreview.prototype.setBody = function (body) {
    this.body = body || null;
    this.spinAngle = 0.6;
    this._render();
  };

  Solar3DPreview.prototype.setActive = function (active) {
    this.active = !!active;
    if (this.active && !this._rafId) {
      this._lastTime = null;
      this._tickLoop();
    } else if (!this.active && this._rafId) {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  };

  Solar3DPreview.prototype._render = function () {
    var ctx = this.ctx;
    var body = this.body;
    if (!ctx || !body) return;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.size, this.size);

    var r = body.id === 'saturn' ? 32 : body.id === 'uranus' ? 38 : body.id === 'sun' ? 36 : 44;
    drawSpinningSphere(
      ctx,
      body,
      this.size / 2,
      this.size / 2,
      r,
      this.spinAngle,
      { x: -0.68, y: -0.52 },
      0.32,
      {
        hideHalo: true,
        showLabel: false
      }
    );
    ctx.restore();
  };

  Solar3DPreview.prototype._tickLoop = function () {
    var self = this;
    function step(now) {
      if (!self.active) {
        self._rafId = null;
        return;
      }
      if (self._lastTime === null) self._lastTime = now;
      var dt = Math.min(0.05, (now - self._lastTime) / 1000);
      self._lastTime = now;

      if (self.body) {
        var speed = self.body.spinSpeed || 0.7;
        // Keep modal preview lively and clearly spinning while still showing Venus backward
        self.spinAngle += speed * 0.9 * dt;
        self._render();
      }
      self._rafId = window.requestAnimationFrame(step);
    }
    this._rafId = window.requestAnimationFrame(step);
  };

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  SolarSystem.Solar3D = {
    createStage: function (canvas, options) {
      return new Solar3DStage(canvas, options);
    },
    createPreview: function (canvas) {
      return new Solar3DPreview(canvas);
    }
  };
})();
