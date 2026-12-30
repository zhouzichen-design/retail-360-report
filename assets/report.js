/* ==========================================================================
   360° 门店市调报告 · 通用精简渲染与交互引擎
   ========================================================================== */
(function () {
  const data = window.REPORT_DATA;
  if (!data) return;

  const $ = (sel) => document.querySelector(sel);
  const app = $("#report-app");

  const ticksHtml = Array.from({ length: 21 }, (_, i) => {
    const major = i % 5 === 0 ? "major" : "";
    return `<span class="ruler-tick ${major}"></span>`;
  }).join("");

  const categories = ["全部", ...Array.from(new Set(data.garments.map((g) => g.category)))];

  const spectrumHtml = data.palette
    .map(
      (c, idx) =>
        `<div class="spectrum-seg" data-swatch-idx="${idx}" style="width:${c.pct}%;background:${c.hex}" title="${c.name} ${c.pct}%"></div>`
    )
    .join("");

  const swatchesHtml = data.palette
    .map(
      (c, idx) => `
      <button type="button" class="swatch-card" data-swatch-idx="${idx}">
        <span class="swatch-orb" style="background:${c.hex}"></span>
        <span class="swatch-info">
          <div class="swatch-name">${c.name}</div>
          <div class="swatch-code">
            <span class="swatch-pct">${c.pct}%</span>
            <span>${c.hex}</span>
          </div>
        </span>
      </button>`
    )
    .join("");

  // 品牌标签精简至前 3 个最具代表性关键词
  const chipsHtml = data.brand.tags.slice(0, 3).map((t) => `<span class="glass-chip">${t}</span>`).join("");

  // 提取价格带
  const priceMetric = data.metrics.find((m) => m.label.includes("价格")) || data.metrics[data.metrics.length - 1];

  const filtersHtml = categories
    .map(
      (cat, i) =>
        `<button type="button" class="filter-pill ${i === 0 ? "active" : ""}" data-cat="${cat}">${cat}</button>`
    )
    .join("");

  // 款式卡片：大图为主，极简两层信息（工艺说明收进放大灯箱）
  const garmentsHtml = data.garments
    .map(
      (g, i) => `
      <article class="garment-card" data-index="${i}" data-cat="${g.category}" data-color-group="${g.colorGroup}">
        <div class="garment-stage">
          <span class="garment-num">${g.code}</span>
          <img src="${g.image}" alt="${g.name}" decoding="async" />
        </div>
        <div class="garment-body">
          <div class="garment-name">${g.name}</div>
          <div class="garment-foot">
            <span class="color-tag">
              <span class="color-dot" style="background:${g.hex}"></span>
              <span>${g.colorName}</span>
            </span>
            <span>${g.category}</span>
          </div>
        </div>
      </article>`
    )
    .join("");

  const logoImgClass = data.logo.invertWhite ? "invert-white" : "";
  const logoSubHtml = data.logo.subText ? `<span class="brand-logo-sub">${data.logo.subText}</span>` : "";

  app.innerHTML = `
    <div class="scene-backdrop" aria-hidden="true">
      <img src="${data.heroImage}" alt="" />
    </div>
    <canvas id="report-particles" aria-hidden="true"></canvas>
    <div class="scene-scrim" aria-hidden="true"></div>

    <div class="report-shell">
      <!-- 极简顶栏：左返回集合页，右上角固定官方品牌 Logo -->
      <header class="top-bar">
        <a class="back-index-btn" href="./index.html" title="返回品牌集合页">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
          <span>全部品牌</span>
        </a>
        <div class="brand-logo-anchor" aria-label="${data.brand.name}">
          <img src="${data.logo.src}" alt="${data.brand.name}" class="${logoImgClass}" />
          ${logoSubHtml}
        </div>
      </header>

      <!-- 首屏双栏 -->
      <section class="hero-grid">
        <div class="glass-panel hero-visual-panel">
          <div class="hero-stage-frame">
            <img src="${data.heroImage}" alt="${data.brand.name}" />
            <div class="hero-stage-overlay">
              <div class="stage-top-row">
                <span class="season-tag">${data.seasonTag.split("·")[0].trim()}</span>
                <button type="button" class="secret-video-btn" id="open-video-btn" title="查看巡店原始视频">
                  <span class="play-orb">
                    <svg width="8" height="8" viewBox="0 0 12 12" fill="currentColor"><path d="M3 2.2v7.6L10 6 3 2.2z"/></svg>
                  </span>
                  <span>原片</span>
                </button>
              </div>
              <div class="stage-title-block">
                <img src="${data.logo.src}" alt="${data.brand.name}" class="stage-brand-logo ${logoImgClass}" />
                ${data.logo.subText ? `<span class="stage-brand-sub">${data.logo.subText}</span>` : ""}
              </div>
            </div>
          </div>

          <!-- 参考图 1 同款：地点发光圆球 + 透明透镜当地天气 -->
          <div class="context-capsule">
            <div class="ctx-tile loc-tile">
              <div class="ctx-glow-orb" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <div class="ctx-meta">
                <div class="ctx-value">${data.meta.location}</div>
                <div class="ctx-sub">${data.meta.date} ${data.meta.weekday}</div>
              </div>
            </div>
            <div class="ctx-tile weather-tile">
              <div class="ctx-meta">
                <div class="ctx-value">${data.meta.weatherCond}</div>
                <div class="ctx-sub">${data.meta.weatherDetail}</div>
              </div>
              <div class="ctx-temp-big">${data.meta.weatherTemp.replace(/\s*~\s*/, "~")}</div>
            </div>
          </div>
        </div>

        <aside class="glass-panel brand-dossier-panel">
          <div>
            <div class="section-eyebrow">品牌定位</div>
            <h2 class="dossier-title">${data.brand.positioningTitle}</h2>
            <p class="dossier-desc">${data.brand.description}</p>
            <div class="dossier-tags">${chipsHtml}</div>
          </div>

          <div class="dossier-foot-row">
            <div class="key-stats-strip">
              <div class="stat-pair">
                <span class="stat-k">陈列实采</span>
                <span class="stat-v">${data.garments.length} 款</span>
              </div>
              <div class="stat-pair" style="text-align:right;">
                <span class="stat-k">${priceMetric.label}</span>
                <span class="stat-v">${priceMetric.value}</span>
              </div>
            </div>
            <div class="weather-insight-box">${data.weatherInsight}</div>
          </div>
        </aside>
      </section>

      <!-- 整体色仓 -->
      <section class="glass-panel palette-panel">
        <div class="panel-head">
          <div>
            <div class="section-eyebrow">整体色仓</div>
            <h2>当季陈列色彩结构</h2>
          </div>
          <div class="panel-note" id="swatch-filter-hint">点选色卡联动筛款</div>
        </div>

        <div class="spectrum-bar-wrap">
          <div class="spectrum-bar">${spectrumHtml}</div>
          <div class="ruler-ticks" aria-hidden="true">${ticksHtml}</div>
        </div>

        <div class="swatch-grid">${swatchesHtml}</div>
        <div class="palette-summary-line">${data.paletteSummary}</div>
      </section>

      <!-- 完整款式实物图 -->
      <section class="glass-panel garments-panel">
        <div class="panel-head">
          <div>
            <div class="section-eyebrow">款式实物图</div>
            <h2>店内陈列还原（${data.garments.length} 款）</h2>
          </div>
          <div class="filter-pills" id="category-filters">${filtersHtml}</div>
        </div>

        <div class="garment-grid" id="garment-grid">${garmentsHtml}</div>
      </section>

      <footer class="report-footer">
        ${data.brand.name} · ${data.meta.location} · ${data.meta.date}
      </footer>
    </div>

    <!-- 原视频播放弹窗 -->
    <div class="glass-modal" id="video-modal" role="dialog" aria-modal="true" aria-label="巡店原片">
      <div class="modal-card video-modal-card">
        <div class="modal-header">
          <div>
            <div class="modal-title">${data.brand.displayName} · 巡店原片</div>
            <div class="modal-sub">${data.meta.location} · ${data.meta.date}</div>
          </div>
          <button type="button" class="modal-close" id="close-video-btn" aria-label="关闭">✕</button>
        </div>
        <div class="video-wrap">
          <video id="source-video" controls playsinline preload="metadata" src="${data.videoSrc}"></video>
        </div>
      </div>
    </div>

    <!-- 款式详情放大灯箱 -->
    <div class="glass-modal" id="lightbox-modal" role="dialog" aria-modal="true" aria-label="款式详情">
      <div class="modal-card lightbox-card">
        <div class="lightbox-visual">
          <img id="lb-img" alt="款式预览" />
        </div>
        <div class="lightbox-info">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <span class="section-eyebrow" id="lb-code" style="color:rgba(255,255,255,0.72);"></span>
              <button type="button" class="modal-close" id="close-lb-btn" aria-label="关闭">✕</button>
            </div>
            <h3 id="lb-name" style="margin:14px 0 10px;font-size:20px;font-weight:500;line-height:1.3;"></h3>
            <p id="lb-note" style="margin:0;font-size:14px;line-height:1.7;color:rgba(255,255,255,0.78);"></p>
            <div style="margin-top:18px;display:flex;align-items:center;gap:10px;padding:11px 14px;border-radius:14px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);">
              <span id="lb-dot" class="swatch-orb" style="width:22px;height:22px;"></span>
              <div>
                <div id="lb-color-name" style="font-size:13px;font-weight:500;"></div>
                <div id="lb-hex" style="font-size:11px;color:rgba(255,255,255,0.56);font-variant-numeric:tabular-nums;"></div>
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
        card.classList.toggle("dimmed", Number(card.dataset.colorGroup) !== activeSwatch);
      }
    });
  }

  function toggleSwatch(idx) {
    activeSwatch = activeSwatch === idx ? null : idx;
    swatchCards.forEach((btn, i) => btn.classList.toggle("active", i === activeSwatch));
    swatchHint.textContent = activeSwatch !== null ? `已筛选：${data.palette[activeSwatch].name}` : "点选色卡联动筛款";
    applyFilters();
  }

  swatchCards.forEach((btn) => btn.addEventListener("click", () => toggleSwatch(Number(btn.dataset.swatchIdx))));
  document.querySelectorAll(".spectrum-seg").forEach((seg) =>
    seg.addEventListener("click", () => toggleSwatch(Number(seg.dataset.swatchIdx)))
  );

  document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeCat = pill.dataset.cat;
      document.querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      applyFilters();
    });
  });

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
  $("#close-video-btn").addEventListener("click", closeVideo);
  videoModal.addEventListener("click", (e) => { if (e.target === videoModal) closeVideo(); });

  const lbModal = $("#lightbox-modal");
  function showLightbox(idx) {
    currentLbIndex = (idx + data.garments.length) % data.garments.length;
    const g = data.garments[currentLbIndex];
    $("#lb-img").src = g.image;
    $("#lb-img").alt = g.name;
    $("#lb-code").textContent = `${g.code} · ${g.category}`;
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
  cards.forEach((card) => card.addEventListener("click", () => showLightbox(Number(card.dataset.index))));
  $("#close-lb-btn").addEventListener("click", closeLightbox);
  $("#lb-prev").addEventListener("click", () => showLightbox(currentLbIndex - 1));
  $("#lb-next").addEventListener("click", () => showLightbox(currentLbIndex + 1));
  lbModal.addEventListener("click", (e) => { if (e.target === lbModal) closeLightbox(); });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (videoModal.classList.contains("open")) closeVideo();
      if (lbModal.classList.contains("open")) closeLightbox();
    } else if (lbModal.classList.contains("open")) {
      if (e.key === "ArrowLeft") showLightbox(currentLbIndex - 1);
      if (e.key === "ArrowRight") showLightbox(currentLbIndex + 1);
    }
  });

  if (window.initParticleNetwork) {
    window.initParticleNetwork("report-particles", {
      count: window.innerWidth < 768 ? 48 : 88,
      radiusScale: 0.36,
      opacity: 0.42,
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
      el.style.transitionDelay = `${Math.min((i % 4) * 50, 160)}ms`;
      io.observe(el);
    });
  }
})();
