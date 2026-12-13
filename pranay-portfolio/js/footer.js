(() => {
  // ---- edit these ----
  const COLORS = ["#CC00CC", "#7B2FFF", "#00D4FF", "#FF2E88", "#FFB300"];

  // the text and buttons live in index.html; this adds the effects
  const footer = document.querySelector("footer#contact");
  const title = footer.querySelector("h2");
  const text = title.textContent.trim();
  title.setAttribute("aria-label", text);
  title.innerHTML = text
    .split(/\s+/)
    .map((w) => `<span class="w">${[...w].map((c) => `<i>${c}</i>`).join("")}</span>`)
    .join(" ");
  footer.querySelector(".fx-in").insertAdjacentHTML(
    "afterbegin",
    `<canvas aria-hidden="true"></canvas>
    <button class="fx-badge" aria-label="Back to top">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <path id="fx-ring" fill="none" d="M60 14a46 46 0 1 1-.1 0" />
        <text><textPath href="#fx-ring" textLength="286">OPEN TO WORK • LET’S TALK • BACK TO TOP •</textPath></text>
      </svg>
      <span aria-hidden="true">↑</span>
    </button>`,
  );

  // highlight "Contact" in the menu when the footer is on screen
  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting)
        document.querySelectorAll("nav a").forEach((a) => a.classList.toggle("on", a.hash === "#contact"));
    },
    { rootMargin: "-40% 0px -55%" },
  ).observe(footer);

  const $f = (s) => footer.querySelector(s);
  const canvas = $f("canvas");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const pick = () => rgb(COLORS[Math.floor(performance.now() / 600) % COLORS.length]);

  // ---- fluid simulation (WebGL2) ----
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  const supported =
    gl && (gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));

  const VERT = `#version 300 es
  out vec2 v;
  void main() {
    v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(v * 2.0 - 1.0, 0.0, 1.0);
  }`;
  const HEAD = `#version 300 es
  precision highp float;
  precision highp sampler2D;
  in vec2 v;
  out vec4 o;
  uniform sampler2D a, b;
  uniform vec2 px, pt;
  uniform vec3 col;
  uniform float dt, k;
  #define L texture(a, v - vec2(px.x, 0.0))
  #define R texture(a, v + vec2(px.x, 0.0))
  #define B texture(a, v - vec2(0.0, px.y))
  #define T texture(a, v + vec2(0.0, px.y))
  `;
  const SHADERS = {
    splat: `void main() { vec2 d = v - pt; d.x *= k;
      o = vec4(texture(a, v).rgb + col * exp(-dot(d, d) / 0.0025), 1.0); }`,
    advect: `void main() { o = k * texture(b, v - dt * texture(a, v).xy * px); }`,
    curl: `void main() { o = vec4(0.5 * (R.y - L.y - T.x + B.x), 0.0, 0.0, 1.0); }`,
    swirl: `void main() {
      vec2 f = 0.5 * vec2(abs(T.x) - abs(B.x), abs(R.x) - abs(L.x));
      f /= length(f) + 0.0001;
      f *= 25.0 * texture(a, v).x;
      f.y *= -1.0;
      o = vec4(texture(b, v).xy + f * dt, 0.0, 1.0); }`,
    divergence: `void main() { o = vec4(0.5 * (R.x - L.x + T.y - B.y), 0.0, 0.0, 1.0); }`,
    pressure: `void main() { o = vec4((L.x + R.x + B.x + T.x - texture(b, v).x) * 0.25, 0.0, 0.0, 1.0); }`,
    gradient: `void main() { o = vec4(texture(b, v).xy - vec2(R.x - L.x, T.x - B.x), 0.0, 1.0); }`,
    show: `void main() { vec3 c = texture(a, v).rgb;
      float m = max(c.r, max(c.g, c.b));
      o = vec4(mix(vec3(0.180, 0.204, 0.212), c / max(m, 0.0001), clamp(m, 0.0, 0.9)), 1.0); }`,
  };

  function createFluid() {
    const programs = {};
    for (const [name, frag] of Object.entries(SHADERS)) {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, HEAD + frag]].forEach(([type, src]) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(name, gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      });
      gl.linkProgram(p);
      const loc = {};
      ["a", "b", "px", "pt", "col", "dt", "k"].forEach((u) => (loc[u] = gl.getUniformLocation(p, u)));
      programs[name] = { p, loc };
    }

    function target(w, h) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((n) => gl.texParameteri(gl.TEXTURE_2D, n, gl.LINEAR));
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((n) => gl.texParameteri(gl.TEXTURE_2D, n, gl.CLAMP_TO_EDGE));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fb, w, h };
    }
    const pair = (w, h) => ({
      read: target(w, h),
      write: target(w, h),
      swap() {
        [this.read, this.write] = [this.write, this.read];
      },
    });

    let vel, dye, prs, div, curl, aspect, simW;
    const simH = 128;

    function resize() {
      const scale = Math.min(devicePixelRatio, 1.5);
      const w = Math.round(canvas.clientWidth * scale);
      const h = Math.round(canvas.clientHeight * scale);
      if (!w || !h || (w === canvas.width && h === canvas.height)) return;
      canvas.width = w;
      canvas.height = h;
      if (vel)
        [vel.read, vel.write, dye.read, dye.write, prs.read, prs.write, div, curl].forEach((t) => {
          gl.deleteTexture(t.tex);
          gl.deleteFramebuffer(t.fb);
        });
      aspect = w / h;
      simW = Math.round(simH * aspect);
      vel = pair(simW, simH);
      prs = pair(simW, simH);
      div = target(simW, simH);
      curl = target(simW, simH);
      dye = pair(Math.min(Math.round(512 * aspect), 1400), 512);
    }

    function run(name, out, inputs, u = {}) {
      const { p, loc } = programs[name];
      gl.useProgram(p);
      inputs.forEach((t, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, t.tex);
      });
      gl.uniform1i(loc.a, 0);
      gl.uniform1i(loc.b, 1);
      gl.uniform2f(loc.px, 1 / simW, 1 / simH);
      if (u.pt) gl.uniform2f(loc.pt, ...u.pt);
      if (u.col) gl.uniform3f(loc.col, ...u.col);
      if (u.dt !== undefined) gl.uniform1f(loc.dt, u.dt);
      if (u.k !== undefined) gl.uniform1f(loc.k, u.k);
      gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fb : null);
      gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    return {
      resize,
      splat(x, y, dx, dy, color, amount) {
        if (!vel) return;
        const at = { pt: [x, y], k: aspect };
        run("splat", vel.write, [vel.read], { ...at, col: [dx, dy, 0] });
        vel.swap();
        run("splat", dye.write, [dye.read], { ...at, col: color.map((c) => c * amount) });
        dye.swap();
      },
      step(dt) {
        if (!vel) return;
        run("curl", curl, [vel.read]);
        run("swirl", vel.write, [curl, vel.read], { dt });
        vel.swap();
        run("divergence", div, [vel.read]);
        for (let i = 0; i < 20; i++) {
          run("pressure", prs.write, [prs.read, div]);
          prs.swap();
        }
        run("gradient", vel.write, [prs.read, vel.read]);
        vel.swap();
        run("advect", vel.write, [vel.read, vel.read], { dt, k: 1 / (1 + dt * 0.3) });
        vel.swap();
        run("advect", dye.write, [vel.read, dye.read], { dt, k: 1 / (1 + dt * 1.1) });
        dye.swap();
        run("show", null, [dye.read]);
      },
    };
  }

  const fluid = supported ? createFluid() : null;
  if (!fluid) footer.classList.add("no-gl");

  function burst(count, power) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const force = 600 + power * 1800;
      const color = rgb(COLORS[Math.floor(Math.random() * COLORS.length)]);
      fluid?.splat(
        0.15 + Math.random() * 0.7,
        0.15 + Math.random() * 0.7,
        Math.cos(angle) * force,
        Math.sin(angle) * force,
        color,
        0.5 + power * 0.6,
      );
    }
  }

  // ---- cursor and touch ----
  let prev = null;
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height };
  };
  footer.addEventListener("pointermove", (e) => {
    const now = point(e);
    if (prev) fluid?.splat(now.x, now.y, (now.x - prev.x) * 6000, (now.y - prev.y) * 6000, pick(), 0.35);
    prev = now;
  });
  footer.addEventListener("pointerdown", () => burst(5, 0.6));
  footer.addEventListener("pointerenter", () => document.documentElement.classList.add("on-fx"));
  footer.addEventListener("pointerleave", () => {
    prev = null;
    document.documentElement.classList.remove("on-fx");
  });

  // ---- sound ----
  let stream, audio, analyser, data, source;
  const buttons = [...footer.querySelectorAll("[data-src]")];
  const msg = $f(".fx-msg");
  const bars = [...footer.querySelectorAll("h2 i")];

  function stop() {
    stream?.getTracks().forEach((t) => t.stop());
    audio?.close();
    stream = audio = analyser = source = null;
    buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
    bars.forEach((l) => (l.style.transform = ""));
  }

  buttons.forEach((button) => {
    button.onclick = async () => {
      const same = source === button.dataset.src;
      stop();
      if (same) return;
      try {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true, systemAudio: "include" });
        if (!stream.getAudioTracks().length) throw new Error("no audio");
        audio = new AudioContext();
        analyser = audio.createAnalyser();
        analyser.fftSize = 256;
        audio.createMediaStreamSource(stream).connect(analyser);
        data = new Uint8Array(analyser.frequencyBinCount);
        stream.getTracks().forEach((t) => (t.onended = stop));
        source = button.dataset.src;
        button.setAttribute("aria-pressed", "true");
        msg.textContent = "Listening. Play some music!";
      } catch {
        stop();
        msg.textContent = "No audio shared. In Chrome or Edge, pick a tab and turn on “share audio”.";
      }
    };
  });

  // ---- animation loop (runs only while the footer is visible) ----
  const badge = $f(".fx-badge svg");
  $f(".fx-badge").onclick = () => scrollTo({ top: 0, behavior: "smooth" });

  let frameId = 0, last = 0, lastBeat = 0, lastIdle = 0, slow = 0, orbit = 0, spin = 0;

  function frame(t) {
    const dt = Math.min((t - last) / 1000 || 0.016, 0.033);
    last = t;
    let level = 0;
    fluid?.resize();

    if (analyser) {
      analyser.getByteFrequencyData(data);
      const avg = (from, to) => data.slice(from, to).reduce((s, n) => s + n, 0) / (to - from) / 255;
      const bass = avg(0, 5);
      level = avg(0, 64);
      slow = slow * 0.95 + bass * 0.05;
      if (bass > 0.15 && bass > slow * 1.15 && t - lastBeat > 160) {
        lastBeat = t;
        burst(3, bass);
      }
      if (level > 0.03) {
        orbit += dt * 2.5;
        const cos = Math.cos(orbit), sin = Math.sin(orbit);
        fluid?.splat(0.5 + cos * 0.25, 0.5 + sin * 0.25, -sin * level * 1500, cos * level * 1500, pick(), level * 0.3);
      }
      bars.forEach((l, i) => (l.style.transform = `translateY(${(-data[(2 + i * 3) % 64] / 255) * 34}px)`));
    } else if (!calm && t - lastIdle > 1100) {
      lastIdle = t;
      burst(1, 0.2);
    }

    if (!calm) {
      spin = (spin + dt * (40 + level * 500)) % 360;
      badge.style.rotate = spin + "deg";
    }
    fluid?.step(dt);
    frameId = requestAnimationFrame(frame);
  }

  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !frameId) frameId = requestAnimationFrame(frame);
    else if (!entry.isIntersecting) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  }).observe(footer);
})();
