(function () {
  function load() {
    const name = AppAuth.getProfileName();
    const email = AppAuth.getSessionEmail();
    const form = document.getElementById("settingsForm");
    if (form) {
      form.elements.displayName.value = name;
      form.elements.email.value = email;
    }
    const dark = localStorage.getItem(AppStorage.KEYS.DARK_MODE) === "true";
    const toggle = document.getElementById("darkModeToggle");
    if (toggle) toggle.checked = dark;
  }

  function saveProfile(e) {
    e.preventDefault();
    const form = e.target;
    const displayName = form.elements.displayName.value.trim();
    const email = form.elements.email.value.trim();
    if (!displayName || !email) {
      showMsg("Please enter name and email.", true);
      return;
    }
    const prevEmail = AppAuth.getSessionEmail();
    AppAuth.setProfileName(displayName);
    localStorage.setItem(AppStorage.KEYS.SESSION_EMAIL, email);
    const users = AppStorage.getAuthUsers();
    const idx = users.findIndex((u) => u.email === prevEmail);
    if (idx !== -1 && email !== prevEmail) {
      users[idx] = { ...users[idx], email };
      AppStorage.setAuthUsers(users);
    }
    showMsg("Profile saved (mock — stored in localStorage).", false);
    setTimeout(function () {
      location.reload();
    }, 400);
  }

  function savePassword(e) {
    e.preventDefault();
    const form = e.target;
    const cur = form.elements.currentPassword.value;
    const nw = form.elements.newPassword.value;
    const cf = form.elements.confirmPassword.value;
    if (!cur || !nw || !cf) {
      showMsg("Fill all password fields.", true);
      return;
    }
    if (nw !== cf) {
      showMsg("New passwords do not match.", true);
      return;
    }
    const email = AppAuth.getSessionEmail();
    const users = AppStorage.getAuthUsers();
    const u = users.find((x) => x.email === email);
    if (!u || u.password !== cur) {
      showMsg("Current password is incorrect (mock check).", true);
      return;
    }
    u.password = nw;
    AppStorage.setAuthUsers(users);
    form.reset();
    showMsg("Password updated (mock — stored in localStorage).", false);
  }

  function showMsg(text, isError) {
    const el = document.getElementById("settingsMsg");
    if (!el) return;
    el.textContent = text;
    el.className =
      "rounded-lg px-3 py-2 text-sm " +
      (isError ? "bg-red-50 text-red-800 dark:bg-red-900/30 dark:text-red-200" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200");
    el.classList.remove("hidden");
    setTimeout(function () {
      el.classList.add("hidden");
    }, 3000);
  }

  function passwordStrengthLabel(v) {
    let score = 0;
    if (v.length >= 8) score += 1;
    if (/[A-Z]/.test(v)) score += 1;
    if (/[0-9]/.test(v)) score += 1;
    if (/[^A-Za-z0-9]/.test(v)) score += 1;
    if (score <= 1) return { text: "Weak", pct: 25, cls: "bg-red-500" };
    if (score === 2) return { text: "Fair", pct: 50, cls: "bg-amber-500" };
    if (score === 3) return { text: "Good", pct: 75, cls: "bg-indigo-500" };
    return { text: "Strong", pct: 100, cls: "bg-emerald-500" };
  }

  document.addEventListener("DOMContentLoaded", function () {
    load();
    document.getElementById("settingsForm")?.addEventListener("submit", saveProfile);
    document.getElementById("passwordForm")?.addEventListener("submit", savePassword);
    document.getElementById("darkModeToggle")?.addEventListener("change", function () {
      localStorage.setItem(AppStorage.KEYS.DARK_MODE, this.checked ? "true" : "false");
      document.documentElement.classList.toggle("dark", this.checked);
    });
    document.getElementById("newPassword")?.addEventListener("input", function () {
      const out = passwordStrengthLabel(this.value || "");
      const text = document.getElementById("passwordStrengthText");
      const bar = document.getElementById("passwordStrengthBar");
      if (text) text.textContent = out.text;
      if (bar) {
        bar.style.width = out.pct + "%";
        bar.className = "h-2 rounded-full transition-all " + out.cls;
      }
    });
  });
})();
