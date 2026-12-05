// BLEACH: SOUL SURVIVORS v2.4 — DEFINITIVE EDITION: Multi-Shape WebGL2 GPU Particle Engine
// - Unified quality budgets: low (800), med (3,000), high (8,000), ultra (18,000), auto (dynamic FPS)
// - 7 distinct procedural fragment shader shapes + 6 flow fields for all 14 heroes (NOT just color-swapped ellipses!)
// - z-index: 6 (strictly BELOW #hud z-index: 10) + webglcontextlost automatic 2D fallback

export const PARTICLE_BUDGETS = {
  low: 800,
  med: 3000,
  high: 8000,
  ultra: 18000,
};

export function normalizeQuality(q) {
  if (q === 'medium') return 'med';
  if (q === 'low' || q === 'med' || q === 'high' || q === 'ultra' || q === 'auto') return q;
  return 'high';
}

// Per-hero distinct GPU shape & flow-field profiles (PROJECT 4)
export const HERO_GPU_PROFILES = {
  byakuya:   { shape: 0, flow: 1 }, // Metallic sakura razor blades + vortex swirl + Hakuteiken converge
  toshiro:   { shape: 1, flow: 2 }, // 6-pointed ice snowflakes + blizzard sweep
  rukia:     { shape: 1, flow: 5 }, // Pure white ice crystals + radial absolute-zero freeze
  yamamoto:  { shape: 2, flow: 3 }, // Flickering flame tongues & embers + upward thermal convection
  renji:     { shape: 2, flow: 3 }, // Burning ember shards + rising serpent heat
  yoruichi:  { shape: 3, flow: 4 }, // Jagged electric lightning bolts + hyper-speed zigzag
  uryu:      { shape: 3, flow: 5 }, // Sharp Quincy spirit arrow streaks + radial precision convergence
  ichigo:    { shape: 4, flow: 4 }, // Diagonal black-red crescent slash shards + high-speed rush
  kenpachi:  { shape: 4, flow: 5 }, // Jagged cleaving pressure & rock shards + explosive burst
  grimmjow:  { shape: 4, flow: 4 }, // Diagonal feral claw tear streaks + predatory rush
  aizen:     { shape: 5, flow: 1 }, // Shattering glass illusion shards + spatial warp swirl
  urahara:   { shape: 5, flow: 5 }, // Geometric crimson stitch crosses + reconstructing lattice
  ulquiorra: { shape: 6, flow: 2 }, // Dark emerald eclipse wisps + ominous descent
  shunsui:   { shape: 6, flow: 1 }, // Dark theatrical ink droplets & threads + somber drift
};

const VERT_SRC = `#version 300 es
precision mediump float;
in vec2 a_pos;
in vec2 a_vel;
in float a_size;
in float a_seed;
uniform float u_time;
uniform vec2 u_wind;
uniform vec2 u_converge;
uniform float u_convergeAmt;
uniform int u_flowMode;
out float v_seed;
out float v_rot;
void main() {
  vec2 p = a_pos;
  if (u_flowMode == 1) {
    // Swirling vortex flow around screen center / boss focus
    vec2 rel = p - vec2(0.5);
    float r = length(rel) + 0.04;
    float ang = atan(rel.y, rel.x) + u_time * (0.45 + 0.35 * a_seed) / (0.35 + r);
    p = vec2(0.5) + vec2(cos(ang), sin(ang)) * r;
    p = fract(p + u_wind * u_time * 0.06);
  } else if (u_flowMode == 2) {
    // Diagonal blizzard / descent
    p = fract(a_pos + vec2(a_vel.x * 0.45 + u_wind.x, 0.35 + abs(a_vel.y)) * u_time * 0.16);
    p.x += sin(u_time * 2.8 + a_seed * 21.0) * 0.018;
  } else if (u_flowMode == 3) {
    // Upward thermal flame convection spiral
    p = fract(a_pos + vec2(sin(u_time * 2.2 + a_seed * 17.0) * 0.12, -(0.45 + abs(a_vel.y))) * u_time * 0.18);
  } else if (u_flowMode == 4) {
    // Hyper-speed directional streak / zigzag
    p = fract(a_pos + vec2(1.25 + a_vel.x, a_vel.y * 0.3) * u_time * 0.34);
  } else if (u_flowMode == 5) {
    // Radial expansion / shockwave pulse
    vec2 dir = normalize(a_pos - vec2(0.5) + vec2(0.001));
    float rad = fract(length(a_pos - vec2(0.5)) + u_time * (0.18 + a_seed * 0.14));
    p = vec2(0.5) + dir * rad * 0.78;
  } else {
    p = fract(a_pos + (a_vel + u_wind) * u_time * 0.14);
  }

  // Hakuteiken / Finisher inward convergence toward player!
  if (u_convergeAmt > 0.01) {
    p = mix(p, u_converge, clamp(u_convergeAmt * (0.68 + 0.32 * a_seed), 0.0, 0.96));
  }
  vec2 clip = p * 2.0 - 1.0;
  clip.y = -clip.y;
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = a_size * (0.72 + 0.48 * sin(u_time * 3.8 + a_seed * 31.0));
  v_seed = a_seed;
  v_rot = u_time * (2.6 + a_seed * 5.2) + a_seed * 6.2831;
}`;

const FRAG_SRC = `#version 300 es
precision mediump float;
in float v_seed;
in float v_rot;
uniform vec3 u_colA;
uniform vec3 u_colB;
uniform float u_alpha;
uniform int u_shapeMode;
out vec4 outColor;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float c = cos(v_rot), s = sin(v_rot);
  vec2 r = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
  float mask = 0.0;
  float sheen = 0.0;

  if (u_shapeMode == 0) {
    // Tapered metallic sakura razor blade
    float d = (r.x * r.x) / 0.23 + (r.y * r.y) / (0.048 * (1.0 - abs(r.x) * 1.1 + 0.25));
    if (d > 1.0) discard;
    mask = smoothstep(1.0, 0.35, d);
    sheen = smoothstep(0.06, 0.0, abs(r.y)) * 0.45;
  } else if (u_shapeMode == 1) {
    // 6-pointed crystalline ice snowflake / diamond
    float a = atan(r.y, r.x);
    float rad = length(r);
    float star = 0.28 + 0.16 * cos(a * 6.0);
    if (rad > star) discard;
    mask = smoothstep(star, star * 0.45, rad);
    sheen = smoothstep(0.14, 0.0, rad) * 0.5;
  } else if (u_shapeMode == 2) {
    // Flickering flame tongue / teardrop ember
    float w = 0.22 * (0.55 - uv.y);
    float d = (uv.x * uv.x) / max(0.004, w * w) + ((uv.y + 0.1) * (uv.y + 0.1)) / 0.16;
    if (d > 1.0) discard;
    mask = smoothstep(1.0, 0.25, d);
    sheen = smoothstep(0.35, 0.0, length(uv - vec2(0.0, 0.08))) * 0.5;
  } else if (u_shapeMode == 3) {
    // Sharp electric lightning bolt / Quincy spirit arrow streak
    float zig = abs(r.y - sin(r.x * 16.0) * 0.06);
    if (zig > 0.075 || abs(r.x) > 0.46) discard;
    mask = smoothstep(0.075, 0.015, zig) * smoothstep(0.46, 0.2, abs(r.x));
    sheen = 0.4;
  } else if (u_shapeMode == 4) {
    // Diagonal crescent slash / claw tear shard
    float outer = length(r - vec2(0.0, 0.08));
    float inner = length(r - vec2(0.0, 0.22));
    if (outer > 0.42 || inner < 0.30) discard;
    mask = smoothstep(0.42, 0.28, outer) * smoothstep(0.28, 0.34, inner);
    sheen = 0.3;
  } else if (u_shapeMode == 5) {
    // Geometric glass shard / crimson stitch cross
    float crossD = min(abs(r.x), abs(r.y));
    float boxD = max(abs(r.x), abs(r.y));
    if (boxD > 0.42 || crossD > 0.11) discard;
    mask = smoothstep(0.11, 0.03, crossD);
    sheen = 0.35;
  } else {
    // Dark eclipse ink droplet / wisp
    float rad = length(r);
    if (rad > 0.38) discard;
    mask = smoothstep(0.38, 0.12, rad);
    sheen = 0.12;
  }

  vec3 col = mix(u_colA, u_colB, fract(v_seed * 7.13)) + vec3(sheen);
  outColor = vec4(clamp(col, 0.0, 1.0), mask * u_alpha);
}`;

function hexToRgb01(hex) {
  const h = String(hex || '#f472b6').replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16) || 0xf472b6;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const AUTO_TIERS = ['low', 'med', 'high', 'ultra'];

export class WebGLParticleLayer {
  constructor() {
    this.canvas = null;
    this.gl = null;
    this.prog = null;
    this.vao = null;
    this.vbo = null;
    this.vs = null;
    this.fs = null;
    this._onLost = null;
    this._onRestored = null;
    this._parentEl = null;
    this.maxCount = PARTICLE_BUDGETS.ultra;
    this.supported = false;
    this.contextLost = false;
    this.time = 0;

    // Auto-quality hysteresis controller (prevents thrashing)
    this.autoTierIdx = 2; // starts at 'high'
    this.avgFrameMs = 16.6;
    this.autoCooldown = 0;
    this.lastActiveBudget = 0;
    this.lastShapeMode = 0;
    this.lastFlowMode = 0;
  }

  init(parentEl = null) {
    if (typeof document === 'undefined') return false;
    try {
      // Reuse existing canvas if present (prevents duplicate GPU canvases on context restore or restart)
      let c = this.canvas || document.getElementById?.('fxWebglCanvas');
      if (!c) {
        c = document.createElement('canvas');
        c.id = 'fxWebglCanvas';
      }
      this.canvas = c;
      this._parentEl = parentEl;
      // Strictly BELOW #hud (z-index: 10) so GPU particles never cover HUD text/buttons!
      c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6;';
      if (!this._onLost) {
        this._onLost = (e) => { e.preventDefault?.(); this.contextLost = true; this.supported = false; };
        this._onRestored = () => { this.contextLost = false; this.init(this._parentEl); };
        c.addEventListener?.('webglcontextlost', this._onLost);
        c.addEventListener?.('webglcontextrestored', this._onRestored);
      }

      const gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false });
      if (!gl) { this.dispose(); return false; }

      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
        return sh;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return false;

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

      const data = new Float32Array(this.maxCount * 6);
      for (let i = 0; i < this.maxCount; i++) {
        const o = i * 6;
        data[o + 0] = Math.random();
        data[o + 1] = Math.random();
        data[o + 2] = 0.25 + Math.random() * 0.75;
        data[o + 3] = (Math.random() - 0.35) * 0.55;
        data[o + 4] = 4.5 + Math.random() * 9.0;
        data[o + 5] = Math.random();
      }

      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

      const stride = 6 * 4;
      const bindAttr = (name, size, offset) => {
        const loc = gl.getAttribLocation(prog, name);
        if (loc >= 0) {
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset * 4);
        }
      };
      bindAttr('a_pos', 2, 0);
      bindAttr('a_vel', 2, 2);
      bindAttr('a_size', 1, 4);
      bindAttr('a_seed', 1, 5);
      gl.bindVertexArray(null);

      this.canvas = c;
      this.gl = gl;
      this.prog = prog;
      this.vao = vao;
      this.vbo = buf;
      this.vs = vs;
      this.fs = fs;
      this.supported = true;
      if (parentEl && parentEl.appendChild && !c.parentNode) parentEl.appendChild(c);
      return true;
    } catch {
      this.supported = false;
      return false;
    }
  }

  // Resolves effective particle count for any quality setting (including 'auto' with hysteresis)
  resolveBudget(qualitySetting, dt = 0.016) {
    const q = normalizeQuality(qualitySetting);
    if (q !== 'auto') {
      const b = PARTICLE_BUDGETS[q] || PARTICLE_BUDGETS.high;
      this.lastActiveBudget = b;
      return b;
    }
    const frameMs = Math.max(4, Math.min(120, dt * 1000));
    this.avgFrameMs = this.avgFrameMs * 0.92 + frameMs * 0.08;
    if (this.autoCooldown > 0) this.autoCooldown -= dt;
    if (this.autoCooldown <= 0) {
      if (this.avgFrameMs > 24 && this.autoTierIdx > 0) {
        this.autoTierIdx--;
        this.autoCooldown = 4.0;
      } else if (this.avgFrameMs < 15.5 && this.autoTierIdx < AUTO_TIERS.length - 1) {
        this.autoTierIdx++;
        this.autoCooldown = 4.0;
      }
    }
    const b = PARTICLE_BUDGETS[AUTO_TIERS[this.autoTierIdx]];
    this.lastActiveBudget = b;
    return b;
  }

  resize(w, h) {
    if (!this.supported || this.contextLost || !this.canvas) return;
    const dpr = Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 1.5);
    const rw = Math.max(1, Math.floor(w * dpr));
    const rh = Math.max(1, Math.floor(h * dpr));
    if (this.canvas.width !== rw || this.canvas.height !== rh) {
      this.canvas.width = rw;
      this.canvas.height = rh;
      this.gl.viewport(0, 0, rw, rh);
    }
  }

  clear() {
    if (!this.supported || this.contextLost || !this.gl) return;
    this.gl.clearColor(0, 0, 0, 0);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }

  render(dt, opts = {}) {
    const budget = this.resolveBudget(opts.quality || 'high', dt);
    const prof = HERO_GPU_PROFILES[opts.heroId] || { shape: 0, flow: 1 };
    this.lastShapeMode = prof.shape;
    this.lastFlowMode = prof.flow;

    if (!this.supported || this.contextLost || !this.gl) return false;
    const gl = this.gl;
    this.time += dt;
    const count = Math.min(this.maxCount, Math.max(0, Math.round(budget * (opts.intensity ?? 1.0))));

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (count <= 0) return true;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.prog);
    gl.bindVertexArray(this.vao);

    const colA = hexToRgb01(opts.colA || '#f472b6');
    const colB = hexToRgb01(opts.colB || '#fbcfe8');
    gl.uniform1f(gl.getUniformLocation(this.prog, 'u_time'), this.time);
    gl.uniform2f(gl.getUniformLocation(this.prog, 'u_wind'), opts.windX ?? 0.55, opts.windY ?? 0.12);
    gl.uniform2f(gl.getUniformLocation(this.prog, 'u_converge'), opts.convergeX ?? 0.5, opts.convergeY ?? 0.5);
    gl.uniform1f(gl.getUniformLocation(this.prog, 'u_convergeAmt'), opts.convergeAmt ?? 0.0);
    gl.uniform1i(gl.getUniformLocation(this.prog, 'u_flowMode'), prof.flow);
    gl.uniform1i(gl.getUniformLocation(this.prog, 'u_shapeMode'), prof.shape);
    gl.uniform3f(gl.getUniformLocation(this.prog, 'u_colA'), colA[0], colA[1], colA[2]);
    gl.uniform3f(gl.getUniformLocation(this.prog, 'u_colB'), colB[0], colB[1], colB[2]);
    gl.uniform1f(gl.getUniformLocation(this.prog, 'u_alpha'), opts.alpha ?? 0.85);

    gl.drawArrays(gl.POINTS, 0, count);
    gl.bindVertexArray(null);
    return true;
  }

  dispose() {
    if (this.gl) {
      try {
        if (this.vao) this.gl.deleteVertexArray(this.vao);
        if (this.vbo) this.gl.deleteBuffer(this.vbo);
        if (this.vs) this.gl.deleteShader(this.vs);
        if (this.fs) this.gl.deleteShader(this.fs);
        if (this.prog) this.gl.deleteProgram(this.prog);
        this.gl.getExtension?.('WEBGL_lose_context')?.loseContext?.();
      } catch {}
    }
    if (this.canvas) {
      if (this._onLost) this.canvas.removeEventListener?.('webglcontextlost', this._onLost);
      if (this._onRestored) this.canvas.removeEventListener?.('webglcontextrestored', this._onRestored);
      if (this.canvas.parentNode && this.canvas.parentNode.removeChild) {
        this.canvas.parentNode.removeChild(this.canvas);
      }
    }
    this.canvas = null;
    this.gl = null;
    this.prog = null;
    this.vao = null;
    this.vbo = null;
    this.vs = null;
    this.fs = null;
    this._onLost = null;
    this._onRestored = null;
    this.supported = false;
  }
}
