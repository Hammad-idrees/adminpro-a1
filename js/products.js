(function () {
  let sortKey = "name";
  let sortDir = 1;
  let statusFilter = "";

  function tbody() {
    return document.querySelector("#productsTable tbody");
  }

  function compare(a, b) {
    let va = a[sortKey];
    let vb = b[sortKey];
    if (sortKey === "price" || sortKey === "quantity") {
      va = Number(va);
      vb = Number(vb);
    } else {
      va = String(va || "").toLowerCase();
      vb = String(vb || "").toLowerCase();
    }
    if (va < vb) return -1 * sortDir;
    if (va > vb) return 1 * sortDir;
    return 0;
  }

  function filtered(list) {
    let rows = list.slice();
    if (statusFilter) rows = rows.filter((p) => p.status === statusFilter);
    const q = (document.getElementById("productSearch")?.value || "").trim().toLowerCase();
    if (q) {
      rows = rows.filter(
        (p) =>
          (p.name || "").toLowerCase().includes(q) ||
          String(p.price).includes(q) ||
          (p.status || "").toLowerCase().includes(q)
      );
    }
    rows.sort(compare);
    return rows;
  }

  function render() {
    const list = AppStorage.getProducts();
    const rows = filtered(list);
    const tb = tbody();
    if (!tb) return;
    const totalStat = document.getElementById("productsTotalStat");
    const lowStat = document.getElementById("productsLowStockStat");
    const outStat = document.getElementById("productsOutStat");
    const visibleCount = document.getElementById("productsVisibleCount");
    if (totalStat) totalStat.textContent = String(list.length);
    if (lowStat) lowStat.textContent = String(list.filter((p) => p.status === "Low Stock").length);
    if (outStat) outStat.textContent = String(list.filter((p) => p.status === "Out of Stock").length);
    if (visibleCount) visibleCount.textContent = String(rows.length);
    if (!rows.length) {
      tb.innerHTML =
        '<tr><td colspan="6" class="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">No products match this filter.</td></tr>';
      return;
    }
    tb.innerHTML = rows
      .map(
        (p) => `
      <tr class="border-b border-slate-100 dark:border-slate-800">
        <td class="px-4 py-2">
          <span class="text-sm font-medium text-slate-900 dark:text-slate-100">${escapeHtml(p.name)}</span>
        </td>
        <td class="px-4 py-2 text-sm">${escapeHtml(String(p.price))}</td>
        <td class="px-4 py-2 text-sm">${escapeHtml(p.status)}</td>
        <td class="px-4 py-2 text-sm">
          <img src="${escapeAttr(p.picture)}" alt="${escapeAttr(p.name)}" class="h-10 w-10 rounded-md object-cover bg-slate-200 dark:bg-slate-700" width="40" height="40" />
        </td>
        <td class="px-4 py-2 text-sm">${escapeHtml(String(p.quantity))}</td>
        <td class="px-4 py-2 text-right text-sm">
          <button type="button" data-edit="${escapeAttr(p.id)}" class="mr-2 font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">Edit</button>
          <button type="button" data-del="${escapeAttr(p.id)}" class="font-medium text-red-600 hover:text-red-500 dark:text-red-400">Delete</button>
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

  let editingId = null;

  function openModal(id) {
    const modal = document.getElementById("productModal");
    const form = document.getElementById("productForm");
    editingId = id || null;
    document.getElementById("productModalTitle").textContent = editingId ? "Edit product" : "Add product";
    if (editingId) {
      const p = AppStorage.getProducts().find((x) => x.id === editingId);
      if (p) {
        form.elements.name.value = p.name;
        form.elements.price.value = p.price;
        form.elements.status.value = p.status;
        form.elements.picture.value = p.picture;
        form.elements.quantity.value = p.quantity;
      }
    } else {
      form.reset();
    }
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  function closeModal() {
    const modal = document.getElementById("productModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    editingId = null;
  }

  function save(e) {
    e.preventDefault();
    const form = e.target;
    const name = form.elements.name.value.trim();
    const price = parseFloat(form.elements.price.value);
    const status = form.elements.status.value;
    const picture = form.elements.picture.value.trim() || "https://placehold.co/80x80/png";
    const quantity = parseInt(form.elements.quantity.value, 10);
    if (!name || Number.isNaN(price) || Number.isNaN(quantity)) {
      alert("Please fill all fields with valid numbers.");
      return;
    }
    let list = AppStorage.getProducts();
    if (editingId) {
      list = list.map((p) =>
        p.id === editingId ? { ...p, name, price, status, picture, quantity } : p
      );
    } else {
      list.push({ id: AppStorage.uid(), name, price, status, picture, quantity });
    }
    AppStorage.setProducts(list);
    closeModal();
    render();
  }

  function del(id) {
    if (!confirm("Delete this product?")) return;
    AppStorage.setProducts(AppStorage.getProducts().filter((p) => p.id !== id));
    render();
  }

  function setSort(key) {
    if (sortKey === key) sortDir *= -1;
    else {
      sortKey = key;
      sortDir = 1;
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
    document.getElementById("productSearch")?.addEventListener("input", render);
    document.getElementById("filterStatus")?.addEventListener("change", function () {
      statusFilter = this.value;
      render();
    });
    document.getElementById("btnClearProductFilters")?.addEventListener("click", function () {
      statusFilter = "";
      const filter = document.getElementById("filterStatus");
      const search = document.getElementById("productSearch");
      if (filter) filter.value = "";
      if (search) search.value = "";
      render();
    });
    document.getElementById("btnAddProduct")?.addEventListener("click", () => openModal(null));
    document.getElementById("productForm")?.addEventListener("submit", save);
    document.getElementById("productModalClose")?.addEventListener("click", closeModal);
    document.getElementById("productModal")?.addEventListener("click", function (e) {
      if (e.target.id === "productModal") closeModal();
    });
    document.querySelectorAll("th[data-col]").forEach((th) => {
      th.style.cursor = "pointer";
      th.addEventListener("click", () => setSort(th.getAttribute("data-col")));
    });
    document.querySelectorAll("th[data-col] .sort-ind").forEach((span) => {
      const th = span.closest("th[data-col]");
      const k = th && th.getAttribute("data-col");
      span.textContent = k === sortKey ? (sortDir === 1 ? "▲" : "▼") : "";
    });
  });
})();
