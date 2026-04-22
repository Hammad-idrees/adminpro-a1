(function () {
  const state = {
    rangeDays: 30,
    mainChartType: "line",
  };

  const charts = {
    trend: null,
    status: null,
    products: null,
  };

  function money(n) {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function randomInt(min, max) {
    return Math.floor(min + Math.random() * (max - min + 1));
  }

  function dateKey(d) {
    return d.toISOString().slice(0, 10);
  }

  function rangeDates(days) {
    const out = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      out.push(d);
    }
    return out;
  }

  function safeStatus(status) {
    const s = String(status || "").toLowerCase();
    if (s === "completed" || s === "cancelled" || s === "pending") return s;
    return "pending";
  }

  function normalizeOrders(raw) {
    return raw.map((o) => ({
      id: o.id,
      total: Number(o.total) || 0,
      date: new Date(o.date || Date.now()),
      status: safeStatus(o.status),
    }));
  }

  function synthesizeSeries(orders, days) {
    const byDay = {};
    orders.forEach((o) => {
      const k = dateKey(o.date);
      byDay[k] = (byDay[k] || 0) + o.total;
    });

    const labels = [];
    const values = [];
    rangeDates(days).forEach((d) => {
      const k = dateKey(d);
      labels.push(
        d.toLocaleDateString(undefined, {
          month: days > 30 ? "short" : "numeric",
          day: "numeric",
        })
      );
      const base = byDay[k] || 0;
      const uplift = randomInt(15, 75);
      values.push(Number((base + uplift).toFixed(2)));
    });
    return { labels, values };
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function renderActivity(notifications) {
    const list = document.getElementById("activityList");
    if (!list) return;
    const items = notifications
      .slice()
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 5);
    if (!items.length) {
      list.innerHTML = '<li class="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">No recent activity</li>';
      return;
    }
    list.innerHTML = items
      .map((n) => {
        const dot = n.read ? "bg-slate-400" : "bg-indigo-500";
        const stamp = new Date(n.time || Date.now()).toLocaleString();
        return `
        <li class="flex items-start gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
          <span class="mt-1 inline-block h-2.5 w-2.5 rounded-full ${dot}"></span>
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-slate-900 dark:text-slate-100">${escapeHtml(n.text || "Activity")}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(stamp)}</p>
          </div>
        </li>`;
      })
      .join("");
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  function renderKpis(users, orders, products, revenue, trendValues) {
    const avgOrder = orders.length ? revenue / orders.length : 0;
    const newUsers = randomInt(1, Math.max(2, users.length));
    const newOrders = trendValues.slice(-7).reduce((sum, v) => sum + v, 0);
    const prevOrders = trendValues.slice(-14, -7).reduce((sum, v) => sum + v, 0) || 1;
    const growth = ((newOrders - prevOrders) / prevOrders) * 100;
    const conversion = clamp(Math.round((orders.length / Math.max(1, users.length * 3)) * 100), 5, 97);

    setText("statUsers", String(users.length));
    setText("statOrders", String(orders.length));
    setText("statRevenue", money(revenue));
    setText("statAvgOrder", money(avgOrder));
    setText("usersDelta", "+" + newUsers + " this period");
    setText("ordersDelta", "+" + randomInt(2, 20) + " this period");
    setText("revenueDelta", (growth >= 0 ? "+" : "") + growth.toFixed(1) + "% growth");
    setText("conversionRate", "Conversion: " + conversion + "%");

    const activeUsers = clamp(Math.round((users.filter((u) => String(u.status).toLowerCase() === "active").length / Math.max(1, users.length)) * 100), 0, 100);
    const inventoryHealth = clamp(
      Math.round((products.filter((p) => String(p.status).toLowerCase() === "in stock").length / Math.max(1, products.length)) * 100),
      0,
      100
    );
    setText("activeUsersLabel", activeUsers + "%");
    setText("inventoryHealthLabel", inventoryHealth + "%");
    const activeBar = document.getElementById("activeUsersBar");
    const inventoryBar = document.getElementById("inventoryHealthBar");
    if (activeBar) activeBar.style.width = activeUsers + "%";
    if (inventoryBar) inventoryBar.style.width = inventoryHealth + "%";
  }

  function renderTrendChart(labels, values) {
    const ctx = document.getElementById("revenueTrendChart");
    if (!ctx || typeof Chart === "undefined") return;
    if (charts.trend) charts.trend.destroy();
    charts.trend = new Chart(ctx, {
      type: state.mainChartType,
      data: {
        labels,
        datasets: [
          {
            label: "Revenue",
            data: values,
            borderColor: "rgb(79, 70, 229)",
            backgroundColor: state.mainChartType === "line" ? "rgba(79, 70, 229, 0.12)" : "rgba(79, 70, 229, 0.75)",
            fill: state.mainChartType === "line",
            tension: 0.35,
            borderRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: true },
          tooltip: {
            callbacks: {
              label: function (ctx2) {
                return " " + money(ctx2.raw || 0);
              },
            },
          },
        },
        scales: {
          y: { beginAtZero: true, grid: { color: "rgba(148, 163, 184, 0.2)" } },
          x: { grid: { display: false } },
        },
      },
    });
  }

  function renderStatusChart(orders) {
    const ctx = document.getElementById("orderStatusChart");
    if (!ctx || typeof Chart === "undefined") return;
    if (charts.status) charts.status.destroy();
    const counts = { pending: 0, completed: 0, cancelled: 0 };
    orders.forEach((o) => {
      counts[safeStatus(o.status)] += 1;
    });
    charts.status = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["Pending", "Completed", "Cancelled"],
        datasets: [
          {
            data: [counts.pending, counts.completed, counts.cancelled],
            backgroundColor: ["rgba(245, 158, 11, 0.85)", "rgba(16, 185, 129, 0.85)", "rgba(239, 68, 68, 0.85)"],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "bottom" } },
      },
    });
  }

  function renderTopProductsChart(products) {
    const ctx = document.getElementById("topProductsChart");
    if (!ctx || typeof Chart === "undefined") return;
    if (charts.products) charts.products.destroy();
    const top = products
      .slice()
      .sort((a, b) => (Number(b.quantity) || 0) - (Number(a.quantity) || 0))
      .slice(0, 6);
    charts.products = new Chart(ctx, {
      type: "bar",
      data: {
        labels: top.map((p) => p.name || "Item"),
        datasets: [
          {
            label: "Quantity",
            data: top.map((p) => Number(p.quantity) || 0),
            backgroundColor: "rgba(14, 165, 233, 0.75)",
            borderRadius: 8,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, grid: { color: "rgba(148, 163, 184, 0.2)" } },
          y: { grid: { display: false } },
        },
      },
    });
  }

  function refresh() {
    const users = AppStorage.getCrmUsers();
    const orders = normalizeOrders(AppStorage.getOrders());
    const products = AppStorage.getProducts();
    const notifications = AppStorage.getNotifications();
    const revenue = orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
    const trend = synthesizeSeries(orders, state.rangeDays);

    renderKpis(users, orders, products, revenue, trend.values);
    renderTrendChart(trend.labels, trend.values);
    renderStatusChart(orders);
    renderTopProductsChart(products);
    renderActivity(notifications);
  }

  function bindControls() {
    const range = document.getElementById("rangeSelect");
    const refreshBtn = document.getElementById("refreshDashboardBtn");
    const toggleType = document.getElementById("toggleMainChartType");

    if (range) {
      range.addEventListener("change", function () {
        state.rangeDays = Number(this.value) || 30;
        refresh();
      });
    }
    if (refreshBtn) refreshBtn.addEventListener("click", refresh);
    if (toggleType) {
      toggleType.addEventListener("click", function () {
        state.mainChartType = state.mainChartType === "line" ? "bar" : "line";
        toggleType.textContent = state.mainChartType === "line" ? "Switch to Bar" : "Switch to Line";
        refresh();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindControls();
    refresh();
  });
})();
