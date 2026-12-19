import { useEffect, useRef } from "react";

interface SplatColor {
  r: number;
  g: number;
  b: number;
}

/**
 * Pick one of the three specified colors according to the exact probability distribution:
 * - 22%: Deep blue-ish cyan  rgba(58, 127, 245, ...)
 * - 38%: Neutral grey/silver rgba(158, 163, 178, ...)
 * - 40%: Dark slate          rgba(92, 94, 107, ...)
 */
function pickSplatColor(isDark: boolean): SplatColor {
  const rand = Math.random();
  if (rand < 0.22) {
    // 22% Deep blue-ish cyan: rgb(58, 127, 245)
    return isDark
      ? { r: 58 / 255, g: 127 / 255, b: 245 / 255 }
      : { r: 38 / 255, g: 98 / 255, b: 235 / 255 };
  }
  if (rand < 0.6) {
    // 38% Neutral grey/silver: rgb(158, 163, 178)
    return isDark
      ? { r: 158 / 255, g: 163 / 255, b: 178 / 255 }
      : { r: 132 / 255, g: 138 / 255, b: 156 / 255 };
  }
  // 40% Dark slate: rgb(92, 94, 107)
  return isDark
    ? { r: 92 / 255, g: 94 / 255, b: 107 / 255 }
    : { r: 92 / 255, g: 96 / 255, b: 115 / 255 };
}

const BASE_VERTEX_SHADER = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPosition;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
uniform vec2 uTexelSize;

void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(uTexelSize.x, 0.0);
  vR = vUv + vec2(uTexelSize.x, 0.0);
  vT = vUv + vec2(0.0, uTexelSize.y);
  vB = vUv - vec2(0.0, uTexelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const SPLAT_FRAG_SHADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTarget;
uniform float uAspectRatio;
uniform vec2 uPoint;
uniform vec3 uColor;
uniform float uRadius;

void main () {
  vec2 p = vUv - uPoint.xy;
  p.x *= uAspectRatio;
  vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat, 1.0);
}
`;

const ADVECTION_FRAG_SHADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexelSize;
uniform float uDt;
uniform float uDissipation;

void main () {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexelSize;
  fragColor = uDissipation * texture(uSource, coord);
}
`;

const DIVERGENCE_FRAG_SHADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uVelocity;

void main () {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

const CURL_FRAG_SHADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uVelocity;

void main () {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  fragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_FRAG_SHADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float uCurlStrength;
uniform float uDt;

void main () {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;

  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;
  force.y *= -1.0;

  vec2 vel = texture(uVelocity, vUv).xy;
  vel += force * uDt;
  vel = clamp(vel, -1000.0, 1000.0);
  fragColor = vec4(vel, 0.0, 1.0);
}
`;

const PRESSURE_FRAG_SHADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;

void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  float pressure = (L + R + B + T - divergence) * 0.25;
  fragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_SUBTRACT_FRAG_SHADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;

void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B) * 0.5;
  fragColor = vec4(velocity, 0.0, 1.0);
}
`;

const DISPLAY_FRAG_SHADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTexture;
uniform float uIsDark;

void main () {
  vec3 c = texture(uTexture, vUv).rgb;
  // Soft center mask so smoke stays concentrated in the middle of the section
  vec2 centered = (vUv - 0.5) * vec2(1.0, 1.35);
  float vignette = smoothstep(0.95, 0.18, length(centered));
  c *= vignette;

  float density = clamp(max(c.r, max(c.g, c.b)), 0.0, 1.0);
  float alpha = smoothstep(0.005, 0.85, density) * (uIsDark > 0.5 ? 0.55 : 0.34);

  // Premultiplied output for ONE, ONE_MINUS_SRC_ALPHA blending
  vec3 finalRgb = uIsDark > 0.5 ? c * 0.72 : c * alpha * 1.15;
  fragColor = vec4(finalRgb, alpha);
}
`;

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  attach: (id: number) => number;
}

interface DoubleFBO {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

/**
 * High-performance WebGL2 Navier-Stokes Fluid Smoke Simulation
 * - Uses EXT_color_buffer_float floating-point FBOs
 * - Multi-pass pipeline: Splat -> Curl -> Vorticity Confinement -> Divergence ->
 *   18x Jacobi Pressure Iterations -> Gradient Subtraction -> Semi-Lagrangian Advection
 * - Reacts to pointermove velocity + triggers ambient idle splats every 1-2s
 */
export function FluidSmokeBackground({
  className = "",
}: {
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    });

    if (!gl) return;

    const extFloat = gl.getExtension("EXT_color_buffer_float");
    if (!extFloat) return;
    gl.getExtension("OES_texture_float_linear");

    const compileShader = (type: number, source: string): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const createProgram = (fragSource: string): WebGLProgram | null => {
      const vs = compileShader(gl.VERTEX_SHADER, BASE_VERTEX_SHADER);
      const fs = compileShader(gl.FRAGMENT_SHADER, fragSource);
      if (!vs || !fs) return null;
      const prog = gl.createProgram();
      if (!prog) return null;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        return null;
      }
      return prog;
    };

    const splatProg = createProgram(SPLAT_FRAG_SHADER);
    const advectionProg = createProgram(ADVECTION_FRAG_SHADER);
    const divergenceProg = createProgram(DIVERGENCE_FRAG_SHADER);
    const curlProg = createProgram(CURL_FRAG_SHADER);
    const vorticityProg = createProgram(VORTICITY_FRAG_SHADER);
    const pressureProg = createProgram(PRESSURE_FRAG_SHADER);
    const gradSubtractProg = createProgram(GRADIENT_SUBTRACT_FRAG_SHADER);
    const displayProg = createProgram(DISPLAY_FRAG_SHADER);

    if (
      !splatProg ||
      !advectionProg ||
      !divergenceProg ||
      !curlProg ||
      !vorticityProg ||
      !pressureProg ||
      !gradSubtractProg ||
      !displayProg
    ) {
      return;
    }

    // Fullscreen quad geometry
    const quadVao = gl.createVertexArray();
    gl.bindVertexArray(quadVao);
    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      gl.STATIC_DRAW,
    );
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array([0, 1, 2, 0, 2, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const createFBO = (
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      filter: number,
    ): FBO => {
      gl.activeTexture(gl.TEXTURE0);
      const texture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0,
      );
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);

      return {
        texture,
        fbo,
        width: w,
        height: h,
        attach(id: number) {
          gl.activeTexture(gl.TEXTURE0 + id);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          return id;
        },
      };
    };

    const createDoubleFBO = (
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      filter: number,
    ): DoubleFBO => {
      let fbo1 = createFBO(w, h, internalFormat, format, type, filter);
      let fbo2 = createFBO(w, h, internalFormat, format, type, filter);
      return {
        width: w,
        height: h,
        texelSizeX: 1.0 / w,
        texelSizeY: 1.0 / h,
        get read() {
          return fbo1;
        },
        set read(value) {
          fbo1 = value;
        },
        get write() {
          return fbo2;
        },
        set write(value) {
          fbo2 = value;
        },
        swap() {
          const temp = fbo1;
          fbo1 = fbo2;
          fbo2 = temp;
        },
      };
    };

    const blit = (target: FBO | null) => {
      if (target === null) {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      } else {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };

    const SIM_RES = 128;
    const DYE_RES = 384;

    const velocity = createDoubleFBO(
      SIM_RES,
      SIM_RES,
      gl.RG16F,
      gl.RG,
      gl.HALF_FLOAT,
      gl.LINEAR,
    );
    const dye = createDoubleFBO(
      DYE_RES,
      DYE_RES,
      gl.RGBA16F,
      gl.RGBA,
      gl.HALF_FLOAT,
      gl.LINEAR,
    );
    const divergence = createFBO(
      SIM_RES,
      SIM_RES,
      gl.R16F,
      gl.RED,
      gl.HALF_FLOAT,
      gl.NEAREST,
    );
    const curl = createFBO(
      SIM_RES,
      SIM_RES,
      gl.R16F,
      gl.RED,
      gl.HALF_FLOAT,
      gl.NEAREST,
    );
    const pressure = createDoubleFBO(
      SIM_RES,
      SIM_RES,
      gl.R16F,
      gl.RED,
      gl.HALF_FLOAT,
      gl.NEAREST,
    );

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(Math.floor(rect.width * dpr), 300);
      const h = Math.max(Math.floor(rect.height * dpr), 200);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const splat = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      color: SplatColor,
      radius = 0.0022,
    ) => {
      gl.useProgram(splatProg);
      gl.uniform1i(
        gl.getUniformLocation(splatProg, "uTarget"),
        velocity.read.attach(0),
      );
      gl.uniform1f(
        gl.getUniformLocation(splatProg, "uAspectRatio"),
        canvas.width / Math.max(canvas.height, 1),
      );
      gl.uniform2f(gl.getUniformLocation(splatProg, "uPoint"), x, y);
      gl.uniform3f(gl.getUniformLocation(splatProg, "uColor"), dx, dy, 0.0);
      gl.uniform1f(gl.getUniformLocation(splatProg, "uRadius"), radius);
      blit(velocity.write);
      velocity.swap();

      gl.uniform1i(
        gl.getUniformLocation(splatProg, "uTarget"),
        dye.read.attach(0),
      );
      gl.uniform3f(
        gl.getUniformLocation(splatProg, "uColor"),
        color.r,
        color.g,
        color.b,
      );
      blit(dye.write);
      dye.swap();
    };

    let lastPointerTime = performance.now();
    let prevX = -1;
    let prevY = -1;
    let activeColor = pickSplatColor(
      document.documentElement.classList.contains("dark"),
    );
    let movesCount = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        prevX = -1;
        prevY = -1;
        return;
      }

      const normX = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const normY = 1.0 - (e.clientY - rect.top) / Math.max(rect.height, 1);

      if (prevX < 0 || prevY < 0) {
        prevX = normX;
        prevY = normY;
        return;
      }

      const dx = (normX - prevX) * 4200;
      const dy = (normY - prevY) * 4200;
      prevX = normX;
      prevY = normY;
      lastPointerTime = performance.now();

      movesCount++;
      if (movesCount % 18 === 0) {
        activeColor = pickSplatColor(
          document.documentElement.classList.contains("dark"),
        );
      }

      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        splat(normX, normY, dx, dy, activeColor, 0.0024);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Seed initial ethereal smoke wisps in the center of the section
    const isDarkInit = document.documentElement.classList.contains("dark");
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2;
      splat(
        0.5 + Math.cos(angle) * 0.12,
        0.5 + Math.sin(angle) * 0.08,
        Math.cos(angle + 1.2) * 140,
        Math.sin(angle + 1.2) * 110,
        pickSplatColor(isDarkInit),
        0.0035,
      );
    }

    let nextAmbientTime = performance.now() + 1200;
    let animId = 0;

    const stepSimulation = () => {
      animId = requestAnimationFrame(stepSimulation);
      const now = performance.now();
      const dt = 0.016;
      const isDark = document.documentElement.classList.contains("dark");

      // Trigger subtle ambient splat every 1.0 - 2.0 seconds when mouse is idle
      if (now - lastPointerTime > 900 && now >= nextAmbientTime) {
        const rx = 0.3 + Math.random() * 0.4;
        const ry = 0.32 + Math.random() * 0.36;
        const angle = Math.random() * Math.PI * 2;
        const speed = 95 + Math.random() * 90;
        splat(
          rx,
          ry,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          pickSplatColor(isDark),
          0.003,
        );
        nextAmbientTime = now + 1000 + Math.random() * 1000;
      }

      gl.disable(gl.BLEND);

      // 1. Curl pass
      gl.useProgram(curlProg);
      gl.uniform2f(
        gl.getUniformLocation(curlProg, "uTexelSize"),
        velocity.texelSizeX,
        velocity.texelSizeY,
      );
      gl.uniform1i(
        gl.getUniformLocation(curlProg, "uVelocity"),
        velocity.read.attach(0),
      );
      blit(curl);

      // 2. Vorticity Confinement pass
      gl.useProgram(vorticityProg);
      gl.uniform2f(
        gl.getUniformLocation(vorticityProg, "uTexelSize"),
        velocity.texelSizeX,
        velocity.texelSizeY,
      );
      gl.uniform1i(
        gl.getUniformLocation(vorticityProg, "uVelocity"),
        velocity.read.attach(0),
      );
      gl.uniform1i(gl.getUniformLocation(vorticityProg, "uCurl"), curl.attach(1));
      gl.uniform1f(gl.getUniformLocation(vorticityProg, "uCurlStrength"), 28.0);
      gl.uniform1f(gl.getUniformLocation(vorticityProg, "uDt"), dt);
      blit(velocity.write);
      velocity.swap();

      // 3. Divergence pass
      gl.useProgram(divergenceProg);
      gl.uniform2f(
        gl.getUniformLocation(divergenceProg, "uTexelSize"),
        velocity.texelSizeX,
        velocity.texelSizeY,
      );
      gl.uniform1i(
        gl.getUniformLocation(divergenceProg, "uVelocity"),
        velocity.read.attach(0),
      );
      blit(divergence);

      // 4. Pressure pass — 18 Jacobi iterations per frame
      gl.useProgram(pressureProg);
      gl.uniform2f(
        gl.getUniformLocation(pressureProg, "uTexelSize"),
        velocity.texelSizeX,
        velocity.texelSizeY,
      );
      gl.uniform1i(
        gl.getUniformLocation(pressureProg, "uDivergence"),
        divergence.attach(0),
      );
      for (let i = 0; i < 18; i++) {
        gl.uniform1i(
          gl.getUniformLocation(pressureProg, "uPressure"),
          pressure.read.attach(1),
        );
        blit(pressure.write);
        pressure.swap();
      }

      // 5. Gradient Subtraction pass
      gl.useProgram(gradSubtractProg);
      gl.uniform2f(
        gl.getUniformLocation(gradSubtractProg, "uTexelSize"),
        velocity.texelSizeX,
        velocity.texelSizeY,
      );
      gl.uniform1i(
        gl.getUniformLocation(gradSubtractProg, "uPressure"),
        pressure.read.attach(0),
      );
      gl.uniform1i(
        gl.getUniformLocation(gradSubtractProg, "uVelocity"),
        velocity.read.attach(1),
      );
      blit(velocity.write);
      velocity.swap();

      // 6. Advect Velocity (high dissipation 0.96)
      gl.useProgram(advectionProg);
      gl.uniform2f(
        gl.getUniformLocation(advectionProg, "uTexelSize"),
        velocity.texelSizeX,
        velocity.texelSizeY,
      );
      const velId = velocity.read.attach(0);
      gl.uniform1i(gl.getUniformLocation(advectionProg, "uVelocity"), velId);
      gl.uniform1i(gl.getUniformLocation(advectionProg, "uSource"), velId);
      gl.uniform1f(gl.getUniformLocation(advectionProg, "uDt"), dt);
      gl.uniform1f(gl.getUniformLocation(advectionProg, "uDissipation"), 0.96);
      blit(velocity.write);
      velocity.swap();

      // 7. Advect Dye (smooth smoke fade 0.965)
      gl.uniform2f(
        gl.getUniformLocation(advectionProg, "uTexelSize"),
        dye.texelSizeX,
        dye.texelSizeY,
      );
      gl.uniform1i(
        gl.getUniformLocation(advectionProg, "uVelocity"),
        velocity.read.attach(0),
      );
      gl.uniform1i(
        gl.getUniformLocation(advectionProg, "uSource"),
        dye.read.attach(1),
      );
      gl.uniform1f(gl.getUniformLocation(advectionProg, "uDissipation"), 0.965);
      blit(dye.write);
      dye.swap();

      // 8. Display pass with ONE, ONE_MINUS_SRC_ALPHA premultiplied blending
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clearColor(0.0, 0.0, 0.0, 0.0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(displayProg);
      gl.uniform1i(
        gl.getUniformLocation(displayProg, "uTexture"),
        dye.read.attach(0),
      );
      gl.uniform1f(
        gl.getUniformLocation(displayProg, "uIsDark"),
        isDark ? 1.0 : 0.0,
      );
      blit(null);
    };

    stepSimulation();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden opacity-90 ${className}`}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
