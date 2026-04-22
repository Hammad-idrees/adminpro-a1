(function () {
  if (typeof AppAuth === "undefined" || typeof AppStorage === "undefined") return;
  AppStorage.seedIfEmpty();
  if (!AppAuth.isLoggedIn()) {
    window.location.replace("login.html");
  }
})();
