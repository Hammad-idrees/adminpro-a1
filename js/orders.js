(function () {
  let sortKey = "";
  let sortDir = -1;
  let statusFilter = "";
  let editingId = null;

  function tbody() {
    return document.querySelector("#ordersTable tbody");
  }
  function money(n) {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n || 0);
  }

  function normDate(v) {
    if (!v) return "";
    if (v.length >= 10) return v.slice(0, 10);
    return v;
  }

  function compare(a, b) {
    let va = a[sortKey];
    let vb = b[sortKey];
    if (sortKey === "total") {
      va = Number(va);
      vb = Number(vb);
    } else if (sortKey === "date") {
      va = new Date(va).getTime();
      vb = new Date(vb).getTime();
    } else {
      va = String(va || "").toLowerCase();
      vb = String(vb || "").toLowerCase();
    }
    if (va < vb) return -1 * sortDir;
    if (va > vb) return 1 * sortDir;
    return 0;
  }

  function filtered(list) {
    let rows = list.slice().map((o) => ({ ...o, status: o.status || "Pending" }));
    if (statusFilter) rows = rows.filter((o) => o.status === statusFilter);
    const q = (document.getElementById("orderSearch")?.value || "").trim().toLowerCase();
    if (q) {
      rows = rows.filter(
        (o) =>
          (o.id || "").toLowerCase().includes(q) ||
          String(o.total || "").toLowerCase().includes(q) ||
          (o.status || "").toLowerCase().includes(q)
      );
    }
    rows.sort(compare);
    return rows;
  }

  function render() {
    const all = AppStorage.getOrders();
    const rows = filtered(all);
    const tb = tbody();
    if (!tb) return;
    const totalStat = document.getElementById("ordersTotalStat");
    const completedStat = document.getElementById("ordersCompletedStat");
    const revenueStat = document.getElementById("ordersRevenueStat");
    const visibleCount = document.getElementById("ordersVisibleCount");
    if (totalStat) totalStat.textContent = String(all.length);
    if (completedStat) completedStat.textContent = String(all.filter((o) => (o.status || "Pending") === "Completed").length);
    if (revenueStat) revenueStat.textContent = money(all.reduce((sum, o) => sum + (Number(o.total) || 0), 0));
    if (visibleCount) visibleCount.textContent = String(rows.length);
    if (!rows.length) {
      tb.innerHTML =
        '<tr><td colspan="5" class="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">No orders match this filter.</td></tr>';
      return;
    }
    tb.innerHTML = rows
      .map(
        (o) => `
      <tr class="border-b border-slate-100 dark:border-slate-800">
        <td class="px-4 py-2 text-sm font-medium text-slate-900 dark:text-slate-100">${escapeHtml(o.id)}</td>
        <td class="px-4 py-2 text-sm">${escapeHtml(money(Number(o.total || 0)))}</td>
        <td class="px-4 py-2 text-sm">${escapeHtml(o.status || "Pending")}</td>
        <td class="px-4 py-2 text-sm">${escapeHtml(normDate(o.date))}</td>
        <td class="px-4 py-2 text-right text-sm">
          <button type="button" data-edit="${escapeAttr(o.id)}" class="mr-2 font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">Edit</button>
          <button type="button" data-del="${escapeAttr(o.id)}" class="font-medium text-red-600 hover:text-red-500 dark:text-red-400">Delete</button>
        </td>
      </tr>`
      )
      .join("");

    tb.querySelectorAll("[data-edit]").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.getAttribute("data-edit")));
    });
    tb.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => del(btn.getAttribute("data-del")));
    });
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  function escapeAttr(s) {
    return String(s || "").replace(/"/g, "&quot;");
  }

  function openModal(id) {
    editingId = id || null;
    const modal = document.getElementById("orderModal");
    const form = document.getElementById("orderForm");
    document.getElementById("orderModalTitle").textContent = editingId ? "Edit order" : "Add order";
    if (editingId) {
      const o = AppStorage.getOrders().find((x) => x.id === editingId);
      if (o) {
        form.elements.total.value = Number(o.total || 0);
        form.elements.status.value = o.status || "Pending";
        form.elements.date.value = normDate(o.date) || new Date().toISOString().slice(0, 10);
      }
    } else {
      form.reset();
      form.elements.date.value = new Date().toISOString().slice(0, 10);
    }
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  function closeModal() {
    const modal = document.getElementById("orderModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    editingId = null;
  }

  function save(e) {
    e.preventDefault();
    const form = e.target;
    const total = parseFloat(form.elements.total.value);
    const status = form.elements.status.value;
    const date = form.elements.date.value;
    if (Number.isNaN(total) || !date) {
      alert("Please enter a valid total and date.");
      return;
    }
    let list = AppStorage.getOrders();
    if (editingId) {
      list = list.map((o) => (o.id === editingId ? { ...o, total, status, date: new Date(date).toISOString() } : o));
    } else {
      list.unshift({
        id: AppStorage.uid(),
        total,
        status,
        date: new Date(date).toISOString(),
      });
    }
    AppStorage.setOrders(list);
    closeModal();
    render();
  }

  function del(id) {
    if (!confirm("Delete this order?")) return;
    AppStorage.setOrders(AppStorage.getOrders().filter((o) => o.id !== id));
    render();
  }

  function setSort(key) {
    if (sortKey === key) sortDir *= -1;
    else {
      sortKey = key;
      sortDir = key === "date" ? -1 : 1;
    }
    document.querySelectorAll("th[data-col] .sort-ind").forEach((span) => {
      const th = span.closest("th[data-col]");
      const k = th && th.getAttribute("data-col");
      span.textContent = k === sortKey ? (sortDir === 1 ? "▲" : "▼") : "";
    });
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    render();
    document.getElementById("orderSearch")?.addEventListener("input", render);
    document.getElementById("orderFilterStatus")?.addEventListener("change", function () {
      statusFilter = this.value;
      render();
    });
    document.getElementById("btnClearOrderFilters")?.addEventListener("click", function () {
      statusFilter = "";
      const search = document.getElementById("orderSearch");
      const status = document.getElementById("orderFilterStatus");
      if (search) search.value = "";
      if (status) status.value = "";
      render();
    });
    document.getElementById("btnAddOrder")?.addEventListener("click", () => openModal(null));
    document.getElementById("orderForm")?.addEventListener("submit", save);
    document.getElementById("orderModalClose")?.addEventListener("click", closeModal);
    document.getElementById("orderModal")?.addEventListener("click", function (e) {
      if (e.target.id === "orderModal") closeModal();
    });
    document.querySelectorAll("th[data-col]").forEach((th) => {
      th.addEventListener("click", () => setSort(th.getAttribute("data-col")));
    });
    setSort("date");
  });
})();
