(function () {
  const config = window.CATALOG_CONFIG || {};
  let artworks = Array.isArray(window.ARTWORKS) ? window.ARTWORKS.slice() : [];
  const isHttp = location.protocol === "http:" || location.protocol === "https:";

  const gridEl = document.getElementById("catalog-grid");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const currencySelect = document.getElementById("currency-select");
  const heroTitleEl = document.getElementById("hero-title");
  const heroSubEl = document.getElementById("hero-subtitle");
  const heroVisualEl = document.getElementById("hero-visual");
  const heroCaptionEl = document.getElementById("hero-caption");

  const modal = document.getElementById("art-modal");
  const modalMedia = document.getElementById("modal-media");
  const modalTitle = document.getElementById("modal-title");
  const modalStory = document.getElementById("modal-story");
  const modalSpecs = document.getElementById("modal-specs");
  const modalActions = document.getElementById("modal-actions");
  const modalClose = document.getElementById("modal-close");

  let activeFilter = "all";
  let currency = "USD";
  let heroBound = false;

  function getVisitorId() {
    try {
      const key = "pm_visitor_id";
      let id = localStorage.getItem(key);
      if (!id) {
        id = Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem(key, id);
      }
      return id;
    } catch {
      return "";
    }
  }

  function trackEvent(type, extra = {}) {
    if (!isHttp) return;
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        type,
        visitorId: getVisitorId(),
        referrer: document.referrer || "",
        ...extra
      })
    }).catch(() => {});
  }

  function cmToIn(cm) {
    return (cm / 2.54).toFixed(1);
  }

  function formatDimensions(wCm, hCm) {
    return `${cmToIn(wCm)} × ${cmToIn(hCm)} in (${wCm} × ${hCm} cm)`;
  }

  function formatPrice(usd) {
    const eur = Math.round(usd * (config.eurRate || 0.92));
    if (currency === "EUR") {
      return {
        main: `€${eur.toLocaleString("en-US")} EUR`,
        sub: `$${usd.toLocaleString("en-US")} USD`
      };
    }
    return {
      main: `$${usd.toLocaleString("en-US")} USD`,
      sub: `€${eur.toLocaleString("en-US")} EUR`
    };
  }

  function createPlaceholderSvg(art) {
    const [c1, c2, c3] = art.placeholderPalette || ["#2c2723", "#8c6d46", "#e6d8c0"];
    const uid = art.id.replace(/[^a-z0-9]/gi, "");
    return `
      <svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${art.title}">
        <defs>
          <linearGradient id="bg-${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c1}" />
            <stop offset="55%" stop-color="${c2}" />
            <stop offset="100%" stop-color="${c3}" />
          </linearGradient>
        </defs>
        <rect width="400" height="500" fill="url(#bg-${uid})" />
      </svg>
    `;
  }

  function renderMedia(art) {
    if (art.image) {
      return `<img src="${art.image}" alt="${art.title} — ${art.medium}" loading="lazy">`;
    }
    return createPlaceholderSvg(art);
  }

  function renderHero() {
    if (config.heroTitle && heroTitleEl) {
      heroTitleEl.innerHTML = config.heroTitle;
    }
    if (config.heroSubtitle && heroSubEl) {
      heroSubEl.textContent = config.heroSubtitle;
    }
    const heroArt =
      artworks.find((a) => a.id === config.heroArtworkId) || artworks[0];

    if (heroArt && heroVisualEl) {
      heroVisualEl.innerHTML = `<img src="${heroArt.image}" alt="${heroArt.title} — ${heroArt.medium}">`;
      if (!heroBound) {
        heroBound = true;
        heroVisualEl.addEventListener("click", () => {
          const currentHero =
            artworks.find((a) => a.id === config.heroArtworkId) || artworks[0];
          if (currentHero) openModal(currentHero.id);
        });
      }
      if (heroCaptionEl) {
        heroCaptionEl.textContent = `${heroArt.title}, ${heroArt.year} · ${heroArt.medium}`;
      }
    }
  }

  function matchesFilter(art) {
    if (activeFilter === "all") return true;
    if (activeFilter === "available") return art.status === "available";
    return art.category === activeFilter;
  }

  function renderCatalog() {
    const filtered = artworks.filter(matchesFilter);
    if (!filtered.length) {
      gridEl.innerHTML = `<p style="color: var(--text-muted);">No artworks match this selection.</p>`;
      return;
    }

    gridEl.innerHTML = filtered
      .map((art) => {
        const price = formatPrice(art.priceUsd);
        const isSold = art.status === "sold";
        const shortMedium = art.category === "oil" ? "Oil on canvas" : "Watercolor on paper";

        return `
          <article class="art-card">
            <div class="art-thumb" data-open-id="${art.id}">
              ${renderMedia(art)}
              ${isSold ? `<span class="status-sold-badge">Sold</span>` : ""}
            </div>
            <div class="art-body">
              <h3 class="art-title">${art.title}</h3>
              <p class="art-meta">${art.year} · ${shortMedium}</p>
              <p class="art-meta">${formatDimensions(art.widthCm, art.heightCm)}</p>
              <div class="art-price-line">
                ${
                  isSold
                    ? `<span class="art-sold-text"><span class="sold-dot"></span>Sold · Private Collection</span>`
                    : `${price.main}`
                }
              </div>
              <button type="button" class="art-action" data-open-id="${art.id}">
                View artwork <span aria-hidden="true">→</span>
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    gridEl.querySelectorAll("[data-open-id]").forEach((el) => {
      el.addEventListener("click", () => openModal(el.getAttribute("data-open-id")));
    });
  }

  function openModal(id) {
    const art = artworks.find((a) => a.id === id);
    if (!art) return;

    trackEvent("artwork_view", { artworkId: art.id, artworkTitle: art.title });

    const price = formatPrice(art.priceUsd);
    const isSold = art.status === "sold";

    modalMedia.innerHTML = renderMedia(art);
    modalTitle.textContent = art.title;
    modalStory.textContent = art.story;

    modalSpecs.innerHTML = `
      <li><span class="spec-label">Medium</span><span class="spec-value">${art.medium}</span></li>
      <li><span class="spec-label">Dimensions</span><span class="spec-value">${formatDimensions(art.widthCm, art.heightCm)}</span></li>
      <li><span class="spec-label">Year</span><span class="spec-value">${art.year}</span></li>
      <li><span class="spec-label">Availability</span><span class="spec-value" style="${isSold ? "color: var(--sold-red); font-weight: 600;" : ""}">${isSold ? "Sold — Private Collection" : "Available"}</span></li>
      <li><span class="spec-label">Price</span><span class="spec-value">${isSold ? "Private Collection" : `${price.main} (${price.sub})`}</span></li>
      <li><span class="spec-label">Shipping</span><span class="spec-value">${art.shipping}</span></li>
    `;

    const subject = encodeURIComponent(`Acquisition Inquiry: ${art.title} (${art.widthCm}x${art.heightCm} cm)`);
    const body = encodeURIComponent(
      `Hello Pablo,\n\nI am interested in "${art.title}" (${formatDimensions(art.widthCm, art.heightCm)}).\n\nCould you please share availability, shipping details, and payment options?\n\nBest regards,`
    );

    const actions = [];
    if (config.email) {
      actions.push(
        `<a class="btn btn-primary" data-track-inquiry href="mailto:${config.email}?subject=${subject}&body=${body}">${isSold ? "Inquire About Similar Commission" : "Acquire / Inquire by Email"}</a>`
      );
    }
    if (config.instagramUrl) {
      actions.push(
        `<a class="btn btn-outline" data-track-inquiry href="${config.instagramUrl}" target="_blank" rel="noopener">Message on Instagram (${config.handle || "@pablomiguelarte"})</a>`
      );
    }
    if (config.whatsappNumber) {
      const waText = encodeURIComponent(`Hi Pablo, I'm interested in "${art.title}".`);
      actions.push(
        `<a class="btn btn-outline" data-track-inquiry href="https://wa.me/${config.whatsappNumber}?text=${waText}" target="_blank" rel="noopener">Inquire via WhatsApp</a>`
      );
    }

    if (isHttp) {
      actions.push(`
        <form id="direct-inquiry-form" class="inquiry-form">
          <span style="font-size:0.72rem; letter-spacing:0.12em; text-transform:uppercase; color:var(--text-muted);">Or leave a direct studio note</span>
          <input name="name" type="text" placeholder="Your name" required>
          <input name="email" type="email" placeholder="Your email" required>
          <textarea name="message" rows="2" placeholder="Questions about shipping, framing, or private viewing..." required></textarea>
          <button class="btn btn-outline" type="submit">Send Note to Studio</button>
          <p id="inquiry-feedback" class="inquiry-feedback"></p>
        </form>
      `);
    }

    modalActions.innerHTML = actions.join("");
    modalActions.querySelectorAll("[data-track-inquiry]").forEach((link) => {
      link.addEventListener("click", () => trackEvent("inquiry_click", { artworkId: art.id }));
    });

    const form = document.getElementById("direct-inquiry-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const feedback = document.getElementById("inquiry-feedback");
        const submitBtn = form.querySelector("button[type='submit']");
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
        try {
          const res = await fetch("/api/inquire", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              artworkId: art.id,
              artworkTitle: art.title,
              name: fd.get("name"),
              email: fd.get("email"),
              message: fd.get("message")
            })
          });
          if (!res.ok) throw new Error("Could not send inquiry");
          trackEvent("inquiry_click", { artworkId: art.id });
          form.reset();
          feedback.textContent = "Thank you — your inquiry has been saved for Pablo.";
        } catch {
          feedback.style.color = "var(--sold-red)";
          feedback.textContent = "Please use the Email or Instagram button above.";
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send Note to Studio";
        }
      });
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter");
      renderCatalog();
    });
  });

  if (currencySelect) {
    currencySelect.addEventListener("change", (e) => {
      currency = e.target.value;
      renderCatalog();
    });
  }

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  async function init() {
    renderHero();
    renderCatalog();
    trackEvent("pageview");

    if (isHttp) {
      try {
        const res = await fetch("/api/artworks");
        if (res.ok) {
          const data = await res.json();
          if (data.seeded && Array.isArray(data.artworks) && data.artworks.length) {
            artworks = data.artworks;
            renderHero();
            renderCatalog();
          }
        }
      } catch {
        // Fallback to catalog-data.js silently if API is not active yet
      }
    }
  }

  init();
})();
