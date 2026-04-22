(function () {
  document.addEventListener("DOMContentLoaded", function () {
    AppStorage.seedIfEmpty();
    if (AppAuth.isLoggedIn()) {
      window.location.replace("dashboard.html");
      return;
    }
    const form = document.getElementById("loginForm");
    const err = document.getElementById("loginError");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      err.classList.add("hidden");
      err.textContent = "";
      const email = form.elements.email.value.trim();
      const password = form.elements.password.value;
      if (!email || !password) {
        err.textContent = "Please enter email and password.";
        err.classList.remove("hidden");
        return;
      }
      const res = AppAuth.login(email, password);
      if (!res.ok) {
        err.textContent = res.message || "Invalid email or password";
        err.classList.remove("hidden");
        return;
      }
      window.location.href = "dashboard.html";
    });
  });
})();
