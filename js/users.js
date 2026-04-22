(function () {
  let editingId = null;
  let statusFilter = "";

  function tbody() {
    return document.querySelector("#usersTable tbody");
  }

  function render(rows) {
    const tb = tbody();
    if (!tb) return;
    const q = (document.getElementById("userSearch")?.value || "").trim().toLowerCase();
    let filtered = !q
      ? rows.slice()
      : rows.filter(
          (r) =>
            (r.name || "").toLowerCase().includes(q) ||
            (r.email || "").toLowerCase().includes(q) ||
            (r.role || "").toLowerCase().includes(q) ||
            (r.status || "").toLowerCase().includes(q)
        );
    if (statusFilter) filtered = filtered.filter((r) => r.status === statusFilter);
    const totalStat = document.getElementById("usersTotalStat");
    const activeStat = document.getElementById("usersActiveStat");
    const inactiveStat = document.getElementById("usersInactiveStat");
    const visibleCount = document.getElementById("usersVisibleCount");
    if (totalStat) totalStat.textContent = String(rows.length);
    if (activeStat) activeStat.textContent = String(rows.filter((r) => r.status === "Active").length);
    if (inactiveStat) inactiveStat.textContent = String(rows.filter((r) => r.status === "Inactive").length);
    if (visibleCount) visibleCount.textContent = String(filtered.length);
    if (!filtered.length) {
      tb.innerHTML =
        '<tr><td colspan="5" class="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">No users found for the selected filters.</td></tr>';
      return;
    }
    tb.innerHTML = filtered
      .map(
        (u) => `
      <tr class="border-b border-slate-100 dark:border-slate-800">
        <td class="px-4 py-3 text-sm text-slate-900 dark:text-slate-100">${escapeHtml(u.name)}</td>
        <td class="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">${escapeHtml(u.email)}</td>
        <td class="px-4 py-3 text-sm">${escapeHtml(u.role)}</td>
        <td class="px-4 py-3 text-sm">
          <span class="inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
            u.status === "Active"
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          }">${escapeHtml(u.status)}</span>
        </td>
        <td class="px-4 py-3 text-right text-sm">
          <button type="button" data-edit="${escapeHtml(u.id)}" class="mr-2 font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">Edit</button>
          <button type="button" data-del="${escapeHtml(u.id)}" class="font-medium text-red-600 hover:text-red-500 dark:text-red-400">Delete</button>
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

  function openModal(id) {
    const modal = document.getElementById("userModal");
    const form = document.getElementById("userForm");
    editingId = id || null;
    document.getElementById("modalTitle").textContent = editingId ? "Edit user" : "Add user";
    if (editingId) {
      const u = AppStorage.getCrmUsers().find((x) => x.id === editingId);
      if (u) {
        form.elements.name.value = u.name;
        form.elements.email.value = u.email;
        form.elements.role.value = u.role;
        form.elements.status.value = u.status;
      }
    } else {
      form.reset();
    }
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  function closeModal() {
    const modal = document.getElementById("userModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    editingId = null;
  }

  function save(e) {
    e.preventDefault();
    const form = e.target;
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const role = form.elements.role.value;
    const status = form.elements.status.value;
    if (!name || !email) {
      alert("Please fill name and email.");
      return;
    }
    let list = AppStorage.getCrmUsers();
    if (editingId) {
      list = list.map((u) =>
        u.id === editingId ? { ...u, name, email, role, status } : u
      );
    } else {
      list.push({ id: AppStorage.uid(), name, email, role, status });
    }
    AppStorage.setCrmUsers(list);
    closeModal();
    render(AppStorage.getCrmUsers());
  }

  function del(id) {
    if (!confirm("Delete this user?")) return;
    AppStorage.setCrmUsers(AppStorage.getCrmUsers().filter((u) => u.id !== id));
    render(AppStorage.getCrmUsers());
  }

  document.addEventListener("DOMContentLoaded", function () {
    render(AppStorage.getCrmUsers());
    document.getElementById("userSearch")?.addEventListener("input", () => render(AppStorage.getCrmUsers()));
    document.getElementById("userStatusFilter")?.addEventListener("change", function () {
      statusFilter = this.value;
      render(AppStorage.getCrmUsers());
    });
    document.getElementById("btnAddUser")?.addEventListener("click", () => openModal(null));
    document.getElementById("userForm")?.addEventListener("submit", save);
    document.getElementById("modalClose")?.addEventListener("click", closeModal);
    document.getElementById("userModal")?.addEventListener("click", function (e) {
      if (e.target.id === "userModal") closeModal();
    });
  });
})();
