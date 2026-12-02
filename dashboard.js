(function () {
  const TOKEN_KEY = "pablomiguel_admin_token";

  const loginView = document.getElementById("login-view");
  const dashView = document.getElementById("dash-view");
  const loginForm = document.getElementById("login-form");
  const passInput = document.getElementById("admin-pass");
  const loginError = document.getElementById("login-error");
  const logoutBtn = document.getElementById("logout-btn");
  const refreshBtn = document.getElementById("refresh-btn");
  const seedBtn = document.getElementById("seed-btn");

  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY) || "";
  }

  function setToken(token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  }

  function clearToken() {
    sessionStorage.removeItem(TOKEN_KEY);
  }

  async function api(method, body) {
    const res = await fetch("/api/dashboard", {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      throw new Error("UNAUTHORIZED");
    }
    if (!res.ok) {
      throw new Error(data.error || "Error de servidor");
    }
    return data;
  }

  function showLogin(msg = "") {
    dashView.classList.add("hidden");
    logoutBtn.classList.add("hidden");
    loginView.classList.remove("hidden");
    loginError.textContent = msg;
  }

  function showDashboard() {
    loginView.classList.add("hidden");
    dashView.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
  }

  function renderChart(series) {
    const container = document.getElementById("chart-container");
    const maxVal = Math.max(1, ...series.map((d) => d.pageViews));
    const width = 760;
    const height = 160;
    const barGap = 4;
    const barWidth = Math.floor((width - barGap * series.length) / series.length);

    const bars = series
      .map((d, i) => {
        const barH = Math.max(d.pageViews > 0 ? 4 : 1, Math.round((d.pageViews / maxVal) * (height - 28)));
        const x = i * (barWidth + barGap);
        const y = height - 20 - barH;
        const fill = d.pageViews > 0 ? "#1e1d1b" : "#e5e1d8";
        return `
          <g>
            <rect x="${x}" y="${y}" width="${barWidth}" height="${barH}" fill="${fill}">
              <title>${d.date}: ${d.pageViews} visitas (${d.uniqueVisitors} únicos)</title>
            </rect>
          </g>
        `;
      })
      .join("");

    const firstDate = series[0] ? series[0].date.slice(5) : "";
    const midDate = series[14] ? series[14].date.slice(5) : "";
    const lastDate = series[series.length - 1] ? series[series.length - 1].date.slice(5) : "";

    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
        ${bars}
        <text x="0" y="${height - 4}" font-size="10" fill="#706c64">${firstDate}</text>
        <text x="${Math.round(width / 2) - 16}" y="${height - 4}" font-size="10" fill="#706c64">${midDate}</text>
        <text x="${width - 34}" y="${height - 4}" font-size="10" fill="#706c64">${lastDate}</text>
      </svg>
    `;
  }

  function renderRankList(elId, items, emptyText, labelFn) {
    const el = document.getElementById(elId);
    if (!items || !items.length) {
      el.innerHTML = `<li style="color:var(--text-muted);">${emptyText}</li>`;
      return;
    }
    el.innerHTML = items
      .map((item) => {
        const label = labelFn ? labelFn(item.key) : item.key;
        return `<li><span>${label}</span><strong>${item.count}</strong></li>`;
      })
      .join("");
  }

  function renderInquiries(inquiries) {
    const wrap = document.getElementById("inquiries-wrap");
    if (!inquiries.length) {
      wrap.innerHTML = `<p style="color:var(--text-muted); margin:0; font-size:0.86rem;">Aún no hay consultas registradas desde el formulario web.</p>`;
      return;
    }
    wrap.innerHTML = `
      <table class="dash-table">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Coleccionista</th>
            <th>Obra</th>
            <th>País</th>
            <th>Mensaje</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${inquiries
            .map((inq) => {
              const dateStr = new Date(inq.createdAt).toLocaleDateString("es-ES");
              const nextStatus = inq.status === "new" ? "replied" : "new";
              const label = inq.status === "new" ? "Nueva" : "Respondida";
              return `
                <tr>
                  <td>${dateStr}</td>
                  <td>
                    <strong>${escapeHtml(inq.name)}</strong><br>
                    <a href="mailto:${encodeURIComponent(inq.email)}">${escapeHtml(inq.email)}</a>
                  </td>
                  <td>${escapeHtml(inq.artworkTitle || "General")}</td>
                  <td>${escapeHtml(inq.country)}</td>
                  <td style="max-width:300px;">${escapeHtml(inq.message)}</td>
                  <td>
                    <button class="status-pill ${inq.status === "new" ? "new" : "replied"}"
                            data-inq-id="${inq.id}" data-next="${nextStatus}">
                      ${label}
                    </button>
                  </td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    `;

    wrap.querySelectorAll("[data-inq-id]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await api("PATCH", {
          action: "update_inquiry",
          id: btn.getAttribute("data-inq-id"),
          status: btn.getAttribute("data-next")
        });
        loadDashboard();
      });
    });
  }

  function renderArtworks(artworks) {
    const wrap = document.getElementById("artworks-wrap");
    if (!artworks.length) {
      seedBtn.classList.remove("hidden");
      wrap.innerHTML = `<p style="color:var(--text-muted); margin:0; font-size:0.86rem;">La colección <code>artworks</code> en MongoDB está vacía. Pulsa <strong>Importar obras de catalog-data.js</strong> para gestionarlas desde aquí.</p>`;
      return;
    }
    seedBtn.classList.add("hidden");

    wrap.innerHTML = `
      <table class="dash-table">
        <thead>
          <tr>
            <th>Título</th>
            <th>Técnica</th>
            <th>Medidas</th>
            <th>Precio USD</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${artworks
            .map((art) => {
              const isSold = art.status === "sold";
              const nextStatus = isSold ? "available" : "sold";
              return `
                <tr>
                  <td><strong>${escapeHtml(art.title)}</strong></td>
                  <td>${art.category === "oil" ? "Oil" : "Watercolor"}</td>
                  <td>${art.widthCm} × ${art.heightCm} cm</td>
                  <td>
                    <input class="price-input" type="number" min="0" value="${art.priceUsd}" data-price-for="${art.id}">
                  </td>
                  <td>
                    <button class="status-pill ${isSold ? "sold" : "available"}"
                            data-toggle-id="${art.id}" data-next-status="${nextStatus}">
                      ${isSold ? "Sold" : "Available"}
                    </button>
                  </td>
                  <td>
                    <button class="btn btn-outline btn-xs" type="button" data-save-price="${art.id}">Guardar $</button>
                  </td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    `;

    wrap.querySelectorAll("[data-toggle-id]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await api("PATCH", {
          action: "update_artwork",
          id: btn.getAttribute("data-toggle-id"),
          status: btn.getAttribute("data-next-status")
        });
        loadDashboard();
      });
    });

    wrap.querySelectorAll("[data-save-price]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-save-price");
        const input = wrap.querySelector(`[data-price-for="${id}"]`);
        await api("PATCH", {
          action: "update_artwork",
          id,
          priceUsd: Number(input.value)
        });
        btn.textContent = "Guardado";
        setTimeout(() => (btn.textContent = "Guardar $"), 1200);
      });
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function loadDashboard() {
    try {
      const data = await api("GET");
      showDashboard();

      const { totals, storage } = data;
      document.getElementById("kpi-views30").textContent = totals.views30d.toLocaleString("es-ES");
      document.getElementById("kpi-views-sub").textContent =
        `Hoy: ${totals.todayViews} · Histórico: ${totals.totalViews}`;
      document.getElementById("kpi-unique30").textContent = totals.unique30d.toLocaleString("es-ES");
      document.getElementById("kpi-unique-sub").textContent =
        `Últimos 7 días: ${totals.views7d} visitas`;
      document.getElementById("kpi-artviews").textContent = totals.artworkViews30d.toLocaleString("es-ES");
      document.getElementById("kpi-clicks-sub").textContent =
        `Clics de consulta: ${totals.inquiryClicks30d}`;

      const newInquiries = data.inquiries.filter((i) => i.status === "new").length;
      document.getElementById("kpi-inquiries").textContent = data.inquiries.length;
      document.getElementById("kpi-inquiries-sub").textContent = `Sin responder: ${newInquiries}`;

      document.getElementById("storage-info").innerHTML = `
        <span>MongoDB Atlas: <strong>${storage.usedMb} MB</strong> / ${storage.limitMb} MB (${storage.percent}%)</span>
        <div class="storage-bar"><div class="storage-fill" style="width:${Math.min(100, Math.max(1, storage.percent))}%"></div></div>
      `;

      renderChart(data.series30d);

      const titleLookup = new Map();
      (data.artworks.length ? data.artworks : window.ARTWORKS || []).forEach((a) => {
        const safeKey = String(a.id).replace(/[^a-zA-Z0-9_-]/g, "_");
        titleLookup.set(safeKey, a.title);
        titleLookup.set(a.id, a.title);
      });

      renderRankList("countries-list", data.topCountries, "Sin visitas registradas aún");
      renderRankList("referrers-list", data.topReferrers, "Sin orígenes registrados aún");
      renderRankList("top-artworks-list", data.topArtworks, "Sin vistas de obras aún", (k) => titleLookup.get(k) || k);
      renderInquiries(data.inquiries);
      renderArtworks(data.artworks);
    } catch (err) {
      clearToken();
      showLogin(err.message === "UNAUTHORIZED" ? "Contraseña incorrecta." : err.message);
    }
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    setToken(passInput.value.trim());
    loadDashboard();
  });

  logoutBtn.addEventListener("click", () => {
    clearToken();
    passInput.value = "";
    showLogin();
  });

  refreshBtn.addEventListener("click", loadDashboard);

  seedBtn.addEventListener("click", async () => {
    const list = window.ARTWORKS || [];
    if (!list.length) return;
    seedBtn.disabled = true;
    seedBtn.textContent = "Importando...";
    await api("POST", { action: "seed", artworks: list });
    seedBtn.disabled = false;
    seedBtn.textContent = "Importar obras de catalog-data.js a MongoDB";
    loadDashboard();
  });

  if (getToken()) {
    loadDashboard();
  }
})();
