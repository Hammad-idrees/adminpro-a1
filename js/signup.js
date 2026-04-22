(function () {
  document.addEventListener("DOMContentLoaded", function () {
    AppStorage.seedIfEmpty();
    if (AppAuth.isLoggedIn()) {
      window.location.replace("dashboard.html");
      return;
    }
    const form = document.getElementById("signupForm");
    const err = document.getElementById("signupError");
    const ok = document.getElementById("signupOk");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      err.classList.add("hidden");
      ok.classList.add("hidden");
      err.textContent = "";
      const email = form.elements.email.value.trim();
      const password = form.elements.password.value;
      const confirm = form.elements.confirmPassword.value;
      if (!email || !password || !confirm) {
        err.textContent = "All fields are required.";
        err.classList.remove("hidden");
        return;
      }
      if (password !== confirm) {
        err.textContent = "Passwords do not match.";
        err.classList.remove("hidden");
        return;
      }
      const res = AppAuth.signup(email, password);
      if (!res.ok) {
        err.textContent = res.message || "Could not sign up.";
        err.classList.remove("hidden");
        return;
      }
      ok.textContent = "Account created. Redirecting…";
      ok.classList.remove("hidden");
      window.location.href = "dashboard.html";
    });
  });
})();
