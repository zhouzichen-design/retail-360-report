/* ==========================================================================
   360° 门店市调报告 · 通用渲染与交互引擎
   任意品牌只需提供 window.REPORT_DATA，即可自动生成一致的 Apple Liquid Glass 报告
   ========================================================================== */
(function () {
  const data = window.REPORT_DATA;
  if (!data) return;

  const $ = (sel) => document.querySelector(sel);
  const app = $("#report-app");

  // 构建 21 个刻度尺节点
  const ticksHtml = Array.from({ length: 21 }, (_, i) => {
    const major = i % 5 === 0 ? "major" : "";
    return `<span class="ruler-tick ${major}"></span>`;
  }).join("");

  // 提取品类清单
  const categories = ["全部", ...Array.from(new Set(data.garments.map((g) => g.category)))];

  // 色仓条
  const spectrumHtml = data.palette
    .map(
      (c, idx) =>
        `<div class="spectrum-seg" data-swatch-idx="${idx}" style="width:${c.pct}%;background:${c.hex}" title="${c.name} ${c.hex} (${c.pct}%)"></div>`
    )
    .join("");

  // 色仓卡片
  const swatchesHtml = data.palette
    .map(
      (c, idx) => `
      <button type="button" class="swatch-card" data-swatch-idx="${idx}">
        <span class="swatch-orb" style="background:${c.hex}"></span>
        <span class="swatch-info">
          <div class="swatch-name">${c.name}</div>
          <div class="swatch-code">
            <span>${c.hex}</span>
            <span class="swatch-pct">${c.pct}%</span>
          </div>
        </span>
      </button>`
    )
    .join("");

  // 品牌关键词标签
  const chipsHtml = data.brand.tags.map((t) => `<span class="glass-chip">${t}</span>`).join("");

  // 核心指标卡
  const metricsHtml = data.metrics
    .map(
      (m) => `
      <div class="metric-box">
        <div class="metric-k">${m.label}</div>
        <div class="metric-v">${m.value}</div>
      </div>`
    )
    .join("");

  // 品类筛选胶囊
  const filtersHtml = categories
    .map(
      (cat, i) =>
        `<button type="button" class="filter-pill ${i === 0 ? "active" : ""}" data-cat="${cat}">${cat}</button>`
    )
    .join("");

  // 款式实物图卡片
  const garmentsHtml = data.garments
    .map(
      (g, i) => `
      <article class="garment-card" data-index="${i}" data-cat="${g.category}" data-color-group="${g.colorGroup}">
        <div class="garment-stage">
          <span class="garment-num">${g.code}</span>
          <span class="garment-cat-badge">${g.category}</span>
          <img src="${g.image}" alt="${g.name}" decoding="async" />
        </div>
        <div class="garment-body">
          <div class="garment-name">${g.name}</div>
          <div class="garment-note">${g.note}</div>
          <div class="garment-foot">
            <span class="color-tag">
              <span class="color-dot" style="background:${g.hex}"></span>
              <span>${g.colorName}</span>
            </span>
            <span>${g.hex}</span>
          </div>
        </div>
      </article>`
    )
    .join("");

  // Logo HTML（右上角永久统一规范）
  const logoImgClass = data.logo.invertWhite ? "invert-white" : "";
  const logoSubHtml = data.logo.subText ? `<span class="brand-logo-sub">${data.logo.subText}</span>` : "";

  app.innerHTML = `
    <div class="scene-backdrop" aria-hidden="true">
      <img src="${data.heroImage}" alt="" />
    </div>
    <canvas id="report-particles" aria-hidden="true"></canvas>
    <div class="scene-scrim" aria-hidden="true"></div>

    <div class="report-shell">
      <!-- 顶部液态玻璃导航栏：右上角固定品牌 Logo（未来通用标准位） -->
      <header class="top-bar">
        <div class="top-left">
          <a class="back-index-btn" href="./index.html" title="返回 360° 市调总览">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
            <span>市调总览</span>
          </a>
          <span class="report-series-pill">360° 门店视觉市调报告 · ${data.meta.dateShort}</span>
        </div>
        <div class="brand-logo-anchor" aria-label="${data.brand.name}">
          <img src="${data.logo.src}" alt="${data.brand.name}" class="${logoImgClass}" />
          ${logoSubHtml}
        </div>
      </header>

      <!-- 首屏双栏：左当季官网主图视窗+定位天气，右品牌描述与档案 -->
      <section class="hero-grid">
        <div class="glass-panel hero-visual-panel">
          <div class="hero-stage-frame">
            <img src="${data.heroImage}" alt="${data.brand.name} 当季官网主图" />
            <div class="hero-stage-overlay">
              <div class="stage-top-row">
                <span class="season-tag">
                  <span class="season-dot"></span>
                  <span>${data.seasonTag}</span>
                </span>
                <!-- 藏起来的精致小按钮：查看原始巡店视频 -->
                <button type="button" class="secret-video-btn" id="open-video-btn" title="查看巡店原始视频">
                  <span class="play-orb">
                    <svg width="8" height="8" viewBox="0 0 12 12" fill="currentColor"><path d="M3 2.2v7.6L10 6 3 2.2z"/></svg>
                  </span>
                  <span>原片</span>
                </button>
              </div>
              <div class="stage-title-block">
                <h1>${data.brand.displayName}</h1>
                <p class="stage-subtitle">${data.brand.tagline}</p>
              </div>
            </div>
          </div>

          <!-- 地点、当地天气与品牌巡店胶囊组件（参考图 1 + 图 2 液态玻璃风格） -->
          <div class="context-capsule">
            <div class="ctx-tile loc-tile">
              <div class="ctx-glow-orb" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <div class="ctx-value">${data.meta.location}</div>
              <div class="ctx-sub">${data.meta.address}</div>
            </div>
            <div class="ctx-tile weather-tile">
              <div class="ctx-temp-big">${data.meta.weatherTemp.replace(/\s*~\s*/, "~")}</div>
              <div class="ctx-sub" style="color:rgba(255,255,255,0.88);">${data.meta.weatherCond}</div>
              <div class="ctx-sub">${data.meta.weatherDetail}</div>
            </div>
            <div class="ctx-tile status-tile">
              <div class="status-pill-head">
                <span class="status-mini-icon" aria-hidden="true">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                </span>
                <span>${data.meta.date} ${data.meta.weekday}</span>
              </div>
              <div class="ctx-sub" style="color:rgba(255,255,255,0.84);font-weight:500;">${data.brand.name} · ${data.garments.length} 款实采</div>
              <div class="status-switch-row">
                <button type="button" class="status-glow-btn" id="capsule-video-btn" title="查看巡店原视频">▶ 看原片</button>
                <span class="status-muted-tag">360° 档案</span>
              </div>
            </div>
          </div>
        </div>

        <aside class="glass-panel brand-dossier-panel">
          <div>
            <div class="section-eyebrow">
              <span>BRAND PROFILE</span>
              <span>·</span>
              <span>品牌描述</span>
            </div>
            <h2 class="dossier-title">${data.brand.positioningTitle}</h2>
            <p class="dossier-desc">${data.brand.description}</p>
            <div class="dossier-tags">${chipsHtml}</div>
          </div>

          <div class="dossier-metrics">${metricsHtml}</div>

          <div class="weather-insight-box">
            <strong>现场货品与气候观察：</strong>${data.weatherInsight}
          </div>
        </aside>
      </section>

      <!-- 整体色仓面板 -->
      <section class="glass-panel palette-panel">
        <div class="panel-head">
          <div>
            <div class="section-eyebrow">COLOR ARCHIVE · 整体色仓</div>
            <h2>当季陈列色彩结构</h2>
          </div>
          <div class="panel-note">基于店内真实陈列与人台款像素聚类测算（点击色卡可高亮对应同色系款式）。</div>
        </div>

        <div class="spectrum-bar-wrap">
          <div class="spectrum-bar">${spectrumHtml}</div>
          <div class="ruler-ticks" aria-hidden="true">${ticksHtml}</div>
        </div>

        <div class="swatch-grid">${swatchesHtml}</div>

        <div class="palette-summary-line">
          <span><strong>色仓结论：</strong>${data.paletteSummary}</span>
          <span id="swatch-filter-hint">点击色卡筛选 · 再次点击恢复</span>
        </div>
      </section>

      <!-- 完整款式实物图矩阵 -->
      <section class="glass-panel garments-panel">
        <div class="panel-head">
          <div>
            <div class="section-eyebrow">MERCHANDISE MATRIX · 完整款式实物图</div>
            <h2>店内陈列款式还原（共 ${data.garments.length} 款）</h2>
          </div>
          <div class="filter-pills" id="category-filters">${filtersHtml}</div>
        </div>

        <div class="garment-grid" id="garment-grid">${garmentsHtml}</div>
      </section>

      <footer class="report-footer">
        <span>360° Retail Intelligence · ${data.brand.name} · ${data.meta.location}（${data.meta.date}）</span>
        <button type="button" class="footer-video-link" id="footer-video-btn">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          <span>查看原始巡店视频</span>
        </button>
      </footer>
    </div>

    <!-- 原视频播放弹窗 -->
    <div class="glass-modal" id="video-modal" role="dialog" aria-modal="true" aria-label="原始巡店视频">
      <div class="modal-card video-modal-card">
        <div class="modal-header">
          <div>
            <div class="modal-title">${data.brand.displayName} · 原始巡店视频</div>
            <div class="modal-sub">${data.meta.location} · ${data.meta.date}</div>
          </div>
          <button type="button" class="modal-close" id="close-video-btn" aria-label="关闭">✕</button>
        </div>
        <div class="video-wrap">
          <video id="source-video" controls playsinline preload="metadata" src="${data.videoSrc}"></video>
        </div>
      </div>
    </div>

    <!-- 款式高清放大灯箱 -->
    <div class="glass-modal" id="lightbox-modal" role="dialog" aria-modal="true" aria-label="款式详情预览">
      <div class="modal-card lightbox-card">
        <div class="lightbox-visual">
          <img id="lb-img" alt="款式预览" />
        </div>
        <div class="lightbox-info">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <span class="season-tag" id="lb-code">01 · 外套</span>
              <button type="button" class="modal-close" id="close-lb-btn" aria-label="关闭">✕</button>
            </div>
            <h3 id="lb-name" style="margin:16px 0 8px;font-size:20px;line-height:1.3;"></h3>
            <p id="lb-note" style="margin:0;font-size:14px;line-height:1.68;color:rgba(255,255,255,0.8);"></p>
            <div style="margin-top:18px;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);">
              <span id="lb-dot" class="swatch-orb" style="width:24px;height:24px;"></span>
              <div>
                <div id="lb-color-name" style="font-size:13px;font-weight:600;"></div>
                <div id="lb-hex" style="font-size:11.5px;color:rgba(255,255,255,0.6);font-variant-numeric:tabular-nums;"></div>
              </div>
            </div>
          </div>
          <div class="lightbox-nav">
            <button type="button" class="lb-btn" id="lb-prev">← 上一款</button>
            <button type="button" class="lb-btn" id="lb-next">下一款 →</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // ---------- 交互逻辑 ----------
  let activeSwatch = null;
  let activeCat = "全部";
  let currentLbIndex = 0;

  const cards = Array.from(document.querySelectorAll(".garment-card"));
  const swatchCards = Array.from(document.querySelectorAll(".swatch-card"));
  const swatchHint = $("#swatch-filter-hint");

  function applyFilters() {
    cards.forEach((card) => {
      const catMatch = activeCat === "全部" || card.dataset.cat === activeCat;
      card.classList.toggle("hidden-item", !catMatch);
      if (activeSwatch === null) {
        card.classList.remove("dimmed");
      } else {
        const groupMatch = Number(card.dataset.colorGroup) === activeSwatch;
        card.classList.toggle("dimmed", !groupMatch);
      }
    });
  }

  // 色仓联动高亮
  function toggleSwatch(idx) {
    activeSwatch = activeSwatch === idx ? null : idx;
    swatchCards.forEach((btn, i) => btn.classList.toggle("active", i === activeSwatch));
    if (activeSwatch !== null) {
      const p = data.palette[activeSwatch];
      swatchHint.innerHTML = `已高亮 <strong>${p.name}</strong> 系款式 · 再次点击恢复全部`;
    } else {
      swatchHint.textContent = "点击色卡筛选 · 再次点击恢复";
    }
    applyFilters();
  }

  swatchCards.forEach((btn) => {
    btn.addEventListener("click", () => toggleSwatch(Number(btn.dataset.swatchIdx)));
  });
  document.querySelectorAll(".spectrum-seg").forEach((seg) => {
    seg.addEventListener("click", () => toggleSwatch(Number(seg.dataset.swatchIdx)));
  });

  // 品类筛选
  document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeCat = pill.dataset.cat;
      document.querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      applyFilters();
    });
  });

  // 原视频弹窗
  const videoModal = $("#video-modal");
  const videoEl = $("#source-video");
  function openVideo() {
    videoModal.classList.add("open");
    document.body.style.overflow = "hidden";
    videoEl.play().catch(() => {});
  }
  function closeVideo() {
    videoEl.pause();
    videoModal.classList.remove("open");
    document.body.style.overflow = "";
  }
  $("#open-video-btn").addEventListener("click", openVideo);
  $("#footer-video-btn").addEventListener("click", openVideo);
  const capVideoBtn = $("#capsule-video-btn");
  if (capVideoBtn) capVideoBtn.addEventListener("click", openVideo);
  $("#close-video-btn").addEventListener("click", closeVideo);
  videoModal.addEventListener("click", (e) => {
    if (e.target === videoModal) closeVideo();
  });

  // 启动克制的 3D 粒子神经网络背景 + 滚动交错渐显
  if (window.initParticleNetwork) {
    window.initParticleNetwork("report-particles", {
      count: window.innerWidth < 768 ? 52 : 92,
      radiusScale: 0.36,
      opacity: 0.45,
      centerYRatio: 0.38
    });
  }
  const revealTargets = document.querySelectorAll(".glass-panel, .garment-card");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -20px 0px" });
    revealTargets.forEach((el, i) => {
      el.classList.add("reveal-item");
      el.style.transitionDelay = `${Math.min((i % 4) * 55, 180)}ms`;
      io.observe(el);
    });
  }

  // 款式灯箱
  const lbModal = $("#lightbox-modal");
  function showLightbox(idx) {
    currentLbIndex = (idx + data.garments.length) % data.garments.length;
    const g = data.garments[currentLbIndex];
    $("#lb-img").src = g.image;
    $("#lb-img").alt = g.name;
    $("#lb-code").textContent = `款式 ${g.code} · ${g.category}`;
    $("#lb-name").textContent = g.name;
    $("#lb-note").textContent = g.note;
    $("#lb-dot").style.background = g.hex;
    $("#lb-color-name").textContent = g.colorName;
    $("#lb-hex").textContent = g.hex;
    lbModal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lbModal.classList.remove("open");
    document.body.style.overflow = "";
  }
  cards.forEach((card) => {
    card.addEventListener("click", () => showLightbox(Number(card.dataset.index)));
  });
  $("#close-lb-btn").addEventListener("click", closeLightbox);
  $("#lb-prev").addEventListener("click", () => showLightbox(currentLbIndex - 1));
  $("#lb-next").addEventListener("click", () => showLightbox(currentLbIndex + 1));
  lbModal.addEventListener("click", (e) => {
    if (e.target === lbModal) closeLightbox();
  });

  // 键盘快捷键
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (videoModal.classList.contains("open")) closeVideo();
      if (lbModal.classList.contains("open")) closeLightbox();
    } else if (lbModal.classList.contains("open")) {
      if (e.key === "ArrowLeft") showLightbox(currentLbIndex - 1);
      if (e.key === "ArrowRight") showLightbox(currentLbIndex + 1);
    }
  });
})();
