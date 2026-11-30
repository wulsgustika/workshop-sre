(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  // Elements
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("scrollProgressBar");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  const heroCopy = document.querySelector("[data-hero-copy]");
  const heroVisual = document.querySelector("[data-hero-visual]");
  const heroContour = document.getElementById("heroContourGroup");
  const heroNodes = document.getElementById("heroNodesGroup");

  const manifestoSection = document.getElementById("cerita");
  const manifestoQuote = document.getElementById("manifestoQuote");

  const horizontalStage = document.getElementById("eksplorasi");
  const horizontalTrack = document.getElementById("horizontalTrack");
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const trackTracePath = document.getElementById("trackTracePath");
  const trackTraceNode = document.getElementById("trackTraceNode");

  const footer = document.getElementById("kontak");
  const horizonBack = document.getElementById("horizonWaveBack");
  const horizonFront = document.getElementById("horizonWaveFront");

  const copyBtn = document.getElementById("copyEmailBtn");
  const copyBtnText = document.getElementById("copyBtnText");
  const emailEl = document.getElementById("emailAddress");

  // 1. Mobile Navigation Toggle
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileDrawer.hidden = expanded;
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  // 2. Copy Email Interaction
  if (copyBtn && copyBtnText && emailEl) {
    copyBtn.addEventListener("click", () => {
      const emailText = emailEl.textContent.trim();
      const setCopiedState = () => {
        copyBtn.classList.add("is-copied");
        copyBtnText.textContent = "Email Disalin";
        window.setTimeout(() => {
          copyBtn.classList.remove("is-copied");
          copyBtnText.textContent = "Salin Email";
        }, 2200);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(emailText).then(setCopiedState).catch(setCopiedState);
      } else {
        setCopiedState();
      }
    });
  }

  // 3. Prepare Manifesto Word-by-Word Scrub Spans
  const accentWords = new Set(["data", "angka", "wawasan", "jujur,", "sederhana,", "pembelajar", "it."]);
  let scrubWords = [];

  if (manifestoQuote) {
    const rawWords = manifestoQuote.textContent.trim().split(/\s+/);
    manifestoQuote.textContent = "";
    rawWords.forEach((word, index) => {
      const span = document.createElement("span");
      span.className = "scrub-word";
      if (accentWords.has(word.toLowerCase())) {
        span.classList.add("is-accent");
      }
      if (reducedMotion) {
        span.classList.add("is-lit");
      }
      span.textContent = word;
      manifestoQuote.appendChild(span);
      if (index < rawWords.length - 1) {
        manifestoQuote.appendChild(document.createTextNode(" "));
      }
      scrubWords.push(span);
    });
  }

  // Prepare SVG Path Tracer
  let traceLen = 0;
  if (trackTracePath && typeof trackTracePath.getTotalLength === "function") {
    traceLen = trackTracePath.getTotalLength();
    trackTracePath.style.strokeDasharray = `${traceLen}`;
    trackTracePath.style.strokeDashoffset = `${traceLen}`;
  }

  // 4. Cached Layout Metrics (Zero getBoundingClientRect inside renderFrame)
  const layout = {
    vh: window.innerHeight,
    vw: window.innerWidth,
    docScrollable: 1,
    isDesktop: window.innerWidth >= 860 && window.innerHeight > 610,
    manifestoTop: 0,
    manifestoSpan: 1,
    horizTop: 0,
    horizSpan: 1,
    horizMaxShift: 0,
    footerTop: 0,
    footerHeight: 1
  };

  function getBox(el) {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height };
  }

  function measureLayout() {
    layout.vh = window.innerHeight;
    layout.vw = window.innerWidth;
    layout.isDesktop = layout.vw >= 860 && layout.vh > 610;
    layout.docScrollable = Math.max(1, document.documentElement.scrollHeight - layout.vh);

    const mBox = getBox(manifestoSection);
    if (mBox) {
      layout.manifestoTop = mBox.top;
      layout.manifestoSpan = Math.max(1, mBox.height - layout.vh);
    }

    const hBox = getBox(horizontalStage);
    if (hBox && horizontalTrack) {
      layout.horizTop = hBox.top;
      layout.horizSpan = Math.max(1, hBox.height - layout.vh);
      const viewportPad = Math.max(40, (layout.vw - 1120) / 2 + 40);
      layout.horizMaxShift = Math.max(0, horizontalTrack.scrollWidth - layout.vw + viewportPad);
    }

    const fBox = getBox(footer);
    if (fBox) {
      layout.footerTop = fBox.top;
      layout.footerHeight = Math.max(1, fBox.height);
    }
  }

  // 5. Unified LERP Scroll Engine
  let targetScroll = window.scrollY || window.pageYOffset;
  let smoothScroll = targetScroll;
  let rafId = null;

  function renderFrame() {
    const diff = targetScroll - smoothScroll;
    smoothScroll += reducedMotion ? diff : diff * 0.095;
    const velocity = Math.max(-80, Math.min(80, diff));

    const pageP = clamp01(smoothScroll / layout.docScrollable);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${pageP.toFixed(4)})`;
    }

    if (header) {
      header.classList.toggle("is-scrolled", smoothScroll > 16);
    }

    if (!reducedMotion) {
      // Hero Counter-Scroll Planes
      const heroP = clamp01(smoothScroll / Math.max(1, layout.vh * 0.85));
      if (heroCopy) {
        heroCopy.style.transform = `translate3d(0, ${(heroP * -22).toFixed(1)}px, 0)`;
      }
      if (heroVisual) {
        heroVisual.style.transform = `translate3d(0, ${(heroP * 18).toFixed(1)}px, 0)`;
      }
      if (heroContour) {
        heroContour.setAttribute("transform", `translate(0 ${(heroP * -14).toFixed(1)})`);
      }
      if (heroNodes) {
        heroNodes.setAttribute("transform", `translate(0 ${(heroP * 10).toFixed(1)})`);
      }

      // Manifesto Word-by-Word Scrub
      if (scrubWords.length > 0 && layout.isDesktop) {
        const mP = clamp01((smoothScroll - layout.manifestoTop) / layout.manifestoSpan);
        const litCount = Math.floor(mP * (scrubWords.length + 1));
        for (let i = 0; i < scrubWords.length; i += 1) {
          scrubWords[i].classList.toggle("is-lit", i < litCount);
        }
      } else if (scrubWords.length > 0) {
        scrubWords.forEach((word) => word.classList.add("is-lit"));
      }

      // Vertical-to-Horizontal Pinned Track + Velocity Skew
      if (horizontalTrack && layout.isDesktop && layout.horizMaxShift > 0) {
        const hP = clamp01((smoothScroll - layout.horizTop) / layout.horizSpan);
        const shiftX = -hP * layout.horizMaxShift;
        horizontalTrack.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0)`;

        const skew = Math.max(-3.2, Math.min(3.2, velocity * -0.05));
        projectCards.forEach((card) => {
          card.style.transform = `skewX(${skew.toFixed(2)}deg)`;
        });

        if (traceLen > 0) {
          trackTracePath.style.strokeDashoffset = `${(traceLen * (1 - hP)).toFixed(1)}`;
          if (trackTraceNode && typeof trackTracePath.getPointAtLength === "function") {
            const pt = trackTracePath.getPointAtLength(traceLen * hP);
            trackTraceNode.setAttribute("cx", pt.x.toFixed(1));
          }
        }
      } else if (horizontalTrack) {
        horizontalTrack.style.transform = "";
        projectCards.forEach((card) => {
          card.style.transform = "";
        });
      }

      // Footer Rising SVG Topographic Horizon (with bottom-of-page completion guarantee)
      if (horizonBack && horizonFront) {
        const entryP = clamp01((smoothScroll + layout.vh - layout.footerTop) / (layout.vh * 0.8));
        const endWindow = Math.max(120, layout.vh * 0.35);
        const endP = clamp01(1 - (layout.docScrollable - smoothScroll) / endWindow);
        const finaleP = Math.max(entryP, endP);

        const backY = ((1 - finaleP) * 26).toFixed(1);
        const frontY = ((1 - finaleP) * 14).toFixed(1);
        horizonBack.setAttribute("transform", `translate(0 ${backY})`);
        horizonFront.setAttribute("transform", `translate(0 ${frontY})`);
      }
    }

    if (Math.abs(diff) > 0.35) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      smoothScroll = targetScroll;
      rafId = null;
    }
  }

  function onScroll() {
    targetScroll = window.scrollY || window.pageYOffset;
    if (!rafId) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      measureLayout();
      onScroll();
    },
    { passive: true }
  );
  window.addEventListener("load", () => {
    measureLayout();
    renderFrame();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureLayout();
      renderFrame();
    });
  }

  measureLayout();
  renderFrame();
})();
