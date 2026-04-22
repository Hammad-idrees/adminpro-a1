(function () {
  function listEl() {
    return document.getElementById("notificationList");
  }

  function timeLabel(iso) {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return "";
    }
  }

  function render() {
    const items = AppStorage.getNotifications().slice().sort((a, b) => {
      const ta = new Date(a.time).getTime();
      const tb = new Date(b.time).getTime();
      return tb - ta;
    });
    const root = listEl();
    if (!root) return;
    const unreadCount = items.filter((n) => !n.read).length;
    const unreadEl = document.getElementById("notifyUnreadCount");
    if (unreadEl) unreadEl.textContent = String(unreadCount);
    if (!items.length) {
      root.innerHTML = `<p class="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">No notifications yet.</p>`;
      return;
    }
    root.innerHTML = items
      .map(
        (n) => `
      <li class="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div class="min-w-0 flex-1">
          <p class="text-sm font-medium text-slate-900 dark:text-slate-100 ${n.read ? "opacity-70" : ""}">${escapeHtml(n.text)}</p>
          <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">${escapeHtml(timeLabel(n.time))} · ${escapeHtml(n.type || "info")}</p>
        </div>
        <div class="flex shrink-0 gap-2">
          ${n.read ? `<span class="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">Read</span>` : `<button type="button" data-read="${escapeAttr(n.id)}" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500">Mark read</button>`}
          <button type="button" data-del="${escapeAttr(n.id)}" class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-slate-600 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-slate-700">Delete</button>
        </div>
      </li>`
      )
      .join("");

    root.querySelectorAll("[data-read]").forEach((btn) => {
      btn.addEventListener("click", () => markRead(btn.getAttribute("data-read")));
    });
    root.querySelectorAll("[data-del]").forEach((btn) => {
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

  function markRead(id) {
    const list = AppStorage.getNotifications().map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    AppStorage.setNotifications(list);
    render();
  }

  function del(id) {
    AppStorage.setNotifications(AppStorage.getNotifications().filter((n) => n.id !== id));
    render();
  }

  function markAllRead() {
    AppStorage.setNotifications(
      AppStorage.getNotifications().map((n) => ({ ...n, read: true }))
    );
    render();
  }

  function clearRead() {
    AppStorage.setNotifications(AppStorage.getNotifications().filter((n) => !n.read));
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("btnSeedNotify")?.addEventListener("click", function () {
      const list = AppStorage.getNotifications();
      list.unshift({
        id: AppStorage.uid(),
        text: "Demo notification added",
        read: false,
        time: new Date().toISOString(),
        type: "demo",
      });
      AppStorage.setNotifications(list);
      render();
    });
    document.getElementById("btnMarkAllRead")?.addEventListener("click", markAllRead);
    document.getElementById("btnClearRead")?.addEventListener("click", clearRead);
    render();
  });
})();
