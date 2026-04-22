(function () {
  const pages = [
    { href: "dashboard.html", label: "Dashboard" },
    { href: "users.html", label: "Users" },
    { href: "products.html", label: "Products" },
    { href: "orders.html", label: "Orders" },
    { href: "analytics.html", label: "Analytics" },
    { href: "notifications.html", label: "Notifications" },
    { href: "settings.html", label: "Settings" },
  ];

  function currentFile() {
    const path = window.location.pathname || "";
    const parts = path.split("/");
    return parts[parts.length - 1] || "dashboard.html";
  }

  function renderSidebar(container) {
    if (!container) return;
    const file = currentFile();
    const links = pages
      .map((p) => {
        const active = file === p.href;
        const cls = active
          ? "flex items-center gap-3 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-medium text-white shadow-sm"
          : "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white";
        return `<a href="${p.href}" class="${cls}">${escapeHtml(p.label)}</a>`;
      })
      .join("");
    container.innerHTML = `
      <div class="flex h-16 shrink-0 items-center border-b border-slate-700/80 px-4">
        <a href="dashboard.html" class="text-lg font-semibold tracking-tight text-white hover:text-indigo-200">AdminPro</a>
      </div>
      <nav class="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3" aria-label="Main">${links}</nav>
    `;
  }

  function renderHeader(container) {
    if (!container) return;
    const email = AppAuth.getSessionEmail();
    const name = AppAuth.getProfileName();
    container.innerHTML = `
      <div class="flex min-h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
        <button type="button" class="sidebar-toggle inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden" aria-label="Open menu">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
        <div class="min-w-0 flex-1 text-right md:text-left">
          <p class="truncate text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(name)}</p>
          <p class="truncate text-xs text-slate-500 dark:text-slate-400">${escapeHtml(email)}</p>
        </div>
        <button type="button" class="inline-flex shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700" id="headerLogoutBtn">Logout</button>
      </div>
    `;
    const logoutBtn = container.querySelector("#headerLogoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        AppAuth.logout();
        window.location.href = "login.html";
      });
    }
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function setMobileSidebarOpen(sidebar, open) {
    if (!sidebar) return;
    if (window.innerWidth >= 768) return;
    if (open) {
      sidebar.classList.remove("-translate-x-full");
      sidebar.classList.add("translate-x-0");
    } else {
      sidebar.classList.add("-translate-x-full");
      sidebar.classList.remove("translate-x-0");
    }
  }

  function bindSidebarToggle() {
    const toggle = document.querySelector(".sidebar-toggle");
    const sidebar = document.getElementById("appSidebar");
    if (!toggle || !sidebar) return;
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      const isOpen = sidebar.classList.contains("translate-x-0");
      setMobileSidebarOpen(sidebar, !isOpen);
    });
    document.addEventListener("click", function (e) {
      if (window.innerWidth >= 768) return;
      if (sidebar.classList.contains("-translate-x-full")) return;
      if (sidebar.contains(e.target) || toggle.contains(e.target)) return;
      setMobileSidebarOpen(sidebar, false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth < 768) setMobileSidebarOpen(sidebar, false);
    });
  }

  function applyThemeFromStorage() {
    const dark = localStorage.getItem(AppStorage.KEYS.DARK_MODE) === "true";
    document.documentElement.classList.toggle("dark", dark);
  }

  document.addEventListener("DOMContentLoaded", function () {
    AppStorage.seedIfEmpty();
    applyThemeFromStorage();
    renderSidebar(document.getElementById("sidebarMount"));
    renderHeader(document.getElementById("headerMount"));
    bindSidebarToggle();
  });

  global.AppShell = { applyThemeFromStorage };
})();
