/* Confetti nhỏ gọn, không phụ thuộc thư viện. Dùng: Confetti.burst({ count, spread }) */
const Confetti = (function () {
  const canvas = document.getElementById("confetti");
  const ctx = canvas.getContext("2d");
  const colors = ["#ff6b8b", "#ffc96b", "#7ee0c3", "#9fb4ff", "#ffffff", "#ff9a6b"];
  let parts = [];
  let raf = null;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  }
  addEventListener("resize", resize);
  resize();

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function burst(opts = {}) {
    if (reduceMotion) return;
    const count = opts.count || 140;
    const originX = (opts.x ?? 0.5) * innerWidth;
    const originY = (opts.y ?? 0.35) * innerHeight;
    const spread = opts.spread || 1;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (4 + Math.random() * 8) * spread;
      parts.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 6,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        color: colors[(Math.random() * colors.length) | 0],
        life: 0,
        ttl: 140 + Math.random() * 80,
        shape: Math.random() < 0.15 ? "heart" : "rect",
      });
    }
    if (!raf) loop();
  }

  function rain(seconds = 3) {
    if (reduceMotion) return;
    const end = performance.now() + seconds * 1000;
    (function drop() {
      for (let i = 0; i < 4; i++) {
        parts.push({
          x: Math.random() * innerWidth,
          y: -20,
          vx: (Math.random() - 0.5) * 2,
          vy: 2 + Math.random() * 3,
          w: 6 + Math.random() * 6,
          h: 8 + Math.random() * 8,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          color: colors[(Math.random() * colors.length) | 0],
          life: 0,
          ttl: 400,
          shape: Math.random() < 0.15 ? "heart" : "rect",
        });
      }
      if (!raf) loop();
      if (performance.now() < end) setTimeout(drop, 50);
    })();
  }

  function drawHeart(s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(0, 0, -s * 0.5, 0, -s * 0.5, s * 0.3);
    ctx.bezierCurveTo(-s * 0.5, s * 0.6, 0, s * 0.8, 0, s);
    ctx.bezierCurveTo(0, s * 0.8, s * 0.5, s * 0.6, s * 0.5, s * 0.3);
    ctx.bezierCurveTo(s * 0.5, 0, 0, 0, 0, s * 0.3);
    ctx.fill();
  }

  function loop() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.life < p.ttl && p.y < innerHeight + 40);
    for (const p of parts) {
      p.life++;
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 0.22;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === "heart") drawHeart(p.h * 1.4);
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.life * 0.1)) + 2);
      ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(loop);
    else {
      raf = null;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
  }

  return { burst, rain };
})();
