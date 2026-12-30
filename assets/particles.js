/* ==========================================================================
   3D 球形粒子神经网络动效引擎（致敬小红书 AI 官网参考动效）
   纯原生 Canvas 2D + 3D 透视投影 + 有机噪波呼吸 + 中心暖光脉冲 + 鼠标视差
   ========================================================================== */
(function () {
  window.initParticleNetwork = function (canvasId, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const cfg = {
      count: options.count || (window.innerWidth < 768 ? 78 : 138),
      radiusScale: options.radiusScale || 0.34,
      linkDist: options.linkDist || (window.innerWidth < 768 ? 78 : 108),
      sparkColor: options.sparkColor || "rgba(255, 214, 150, 0.92)",
      lineColor: options.lineColor || [255, 255, 255],
      nodeColor: options.nodeColor || [255, 255, 255],
      opacity: options.opacity !== undefined ? options.opacity : 0.72,
      centerYRatio: options.centerYRatio || 0.46,
    };

    let w = 0, h = 0, dpr = 1;
    let mx = 0, my = 0, tx = 0, ty = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    window.addEventListener("pointermove", (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    // 生成斐波那契球面 + 有机扰动粒子
    const nodes = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < cfg.count; i++) {
      const y = 1 - (i / (cfg.count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const jitter = 0.84 + Math.sin(i * 12.7) * 0.24;
      nodes.push({
        bx: Math.cos(theta) * r * jitter,
        by: y * jitter,
        bz: Math.sin(theta) * r * jitter,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.8,
        size: 1.0 + Math.random() * 1.9,
        hot: i % 11 === 0,
      });
    }

    let t = 0;
    function render() {
      t += reduced ? 0.001 : 0.0065;
      tx += (mx - tx) * 0.04;
      ty += (my - ty) * 0.04;

      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5 + tx * 24;
      const cy = h * cfg.centerYRatio + ty * 18;
      const baseR = Math.min(w, h) * cfg.radiusScale;
      const fov = 560;

      // 中心微妙能量光晕（呼应参考视频核心暖金流光）
      const pulse = 0.72 + Math.sin(t * 2.1) * 0.28;
      const coreGrad = ctx.createRadialGradient(cx + 12, cy + 8, 2, cx, cy, baseR * 0.85);
      coreGrad.addColorStop(0, `rgba(255, 224, 178, ${0.22 * pulse * cfg.opacity})`);
      coreGrad.addColorStop(0.35, `rgba(255, 200, 165, ${0.08 * pulse * cfg.opacity})`);
      coreGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 0.85, 0, Math.PI * 2);
      ctx.fill();

      const rotY = t * 0.55 + tx * 0.45;
      const rotX = Math.sin(t * 0.35) * 0.28 + ty * 0.32;
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

      const projected = new Array(nodes.length);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const breath = 1 + Math.sin(t * 1.4 * n.speed + n.phase) * 0.11;
        let x = n.bx * baseR * breath;
        let y = n.by * baseR * breath;
        let z = n.bz * baseR * breath;

        // Y 轴旋转
        const x1 = x * cosY - z * sinY;
        const z1 = z * cosY + x * sinY;
        // X 轴旋转
        const y2 = y * cosX - z1 * sinX;
        const z2 = z1 * cosX + y * sinX;

        const scale = fov / (fov + z2 + baseR * 0.55);
        projected[i] = {
          sx: cx + x1 * scale,
          sy: cy + y2 * scale,
          z: z2,
          scale,
          size: n.size * scale,
          hot: n.hot,
          phase: n.phase,
        };
      }

      // 神经连线
      const [lr, lg, lb] = cfg.lineColor;
      const maxD = cfg.linkDist;
      const maxD2 = maxD * maxD;

      ctx.lineWidth = 0.75;
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxD2) {
            const distRatio = 1 - Math.sqrt(d2) / maxD;
            const depthAlpha = Math.max(0.12, Math.min(1, (a.scale + b.scale) * 0.55));
            const isSpark = (a.hot || b.hot) && Math.sin(t * 3.2 + a.phase) > 0.55;
            if (isSpark) {
              ctx.strokeStyle = `rgba(255, 224, 170, ${distRatio * 0.62 * cfg.opacity})`;
              ctx.lineWidth = 1.05;
            } else {
              ctx.strokeStyle = `rgba(${lr}, ${lg}, ${lb}, ${distRatio * 0.28 * depthAlpha * cfg.opacity})`;
              ctx.lineWidth = 0.68;
            }
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // 粒子节点
      const [nr, ng, nb] = cfg.nodeColor;
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const alpha = Math.max(0.18, Math.min(0.95, p.scale * 0.9)) * cfg.opacity;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(0.7, p.size), 0, Math.PI * 2);
        if (p.hot && Math.sin(t * 2.8 + p.phase) > 0.35) {
          ctx.fillStyle = cfg.sparkColor;
          ctx.shadowBlur = 10;
          ctx.shadowColor = "rgba(255, 215, 145, 0.9)";
        } else {
          ctx.fillStyle = `rgba(${nr}, ${ng}, ${nb}, ${alpha})`;
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      if (!reduced) {
        requestAnimationFrame(render);
      }
    }

    render();
  };
})();
