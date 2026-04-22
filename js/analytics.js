(function () {
  const state = { range: 30, chartType: "bar" };
  const charts = { main: null, pie: null, stock: null };

  function money(n) {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n || 0);
  }

  function destroyAll() {
    Object.keys(charts).forEach((k) => {
      if (charts[k]) charts[k].destroy();
      charts[k] = null;
    });
  }

  function render() {
    if (typeof Chart === "undefined") return;
    const barCtx = document.getElementById("chartBar");
    const pieCtx = document.getElementById("chartPie");
    const stockCtx = document.getElementById("chartStock");
    if (!barCtx || !pieCtx || !stockCtx) return;

    const orders = AppStorage.getOrders();
    const products = AppStorage.getProducts();
    const shownOrders = orders.slice(-state.range);
    const totals = shownOrders.map((o) => Number(o.total) || 0);
    const labels = shownOrders.map((_, i) => "O" + (i + 1));
    const revenue = totals.reduce((sum, v) => sum + v, 0);
    const avg = totals.length ? revenue / totals.length : 0;

    const ordersStat = document.getElementById("analyticsOrdersStat");
    const revenueStat = document.getElementById("analyticsRevenueStat");
    const avgStat = document.getElementById("analyticsAvgStat");
    if (ordersStat) ordersStat.textContent = String(shownOrders.length);
    if (revenueStat) revenueStat.textContent = money(revenue);
    if (avgStat) avgStat.textContent = money(avg);

    destroyAll();

    charts.main = new Chart(barCtx, {
      type: state.chartType,
      data: {
        labels: labels.length ? labels : ["A", "B", "C"],
        datasets: [
          {
            label: "Order totals",
            data: totals.length ? totals : [40, 70, 55],
            backgroundColor: state.chartType === "line" ? "rgba(79, 70, 229, 0.15)" : "rgba(79, 70, 229, 0.75)",
            borderColor: "rgba(79, 70, 229, 1)",
            fill: state.chartType === "line",
            borderRadius: 6,
            tension: 0.35,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: true } },
        scales: {
          y: { beginAtZero: true, grid: { color: "rgba(148, 163, 184, 0.25)" } },
          x: { grid: { display: false } },
        },
      },
    });

    const pieLabels = products.map((p) => p.name);
    const pieData = products.map((p) => Number(p.quantity) || 0);
    const colors = [
      "rgba(79, 70, 229, 0.85)",
      "rgba(16, 185, 129, 0.85)",
      "rgba(245, 158, 11, 0.85)",
      "rgba(236, 72, 153, 0.85)",
      "rgba(14, 165, 233, 0.85)",
    ];

    charts.pie = new Chart(pieCtx, {
      type: "doughnut",
      data: {
        labels: pieLabels.length ? pieLabels : ["A", "B", "C"],
        datasets: [
          {
            data: pieData.length ? pieData : [30, 40, 30],
            backgroundColor: (pieLabels.length ? pieLabels : ["a", "b", "c"]).map((_, i) => colors[i % colors.length]),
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

    const top = products.slice().sort((a, b) => (Number(b.quantity) || 0) - (Number(a.quantity) || 0)).slice(0, 8);
    charts.stock = new Chart(stockCtx, {
      type: "bar",
      data: {
        labels: top.map((p) => p.name),
        datasets: [
          {
            label: "Stock qty",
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
      },
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("analyticsRange")?.addEventListener("change", function () {
      state.range = Number(this.value) || 30;
      render();
    });
    document.getElementById("analyticsToggleType")?.addEventListener("click", function () {
      state.chartType = state.chartType === "bar" ? "line" : "bar";
      this.textContent = state.chartType === "bar" ? "Switch to Line" : "Switch to Bar";
      render();
    });
    render();
  });
})();
