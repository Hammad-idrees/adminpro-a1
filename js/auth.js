(function (global) {
  const S = global.AppStorage;

  function isLoggedIn() {
    return localStorage.getItem(S.KEYS.LOGGED_IN) === "true";
  }

  function getSessionEmail() {
    return localStorage.getItem(S.KEYS.SESSION_EMAIL) || "";
  }

  function getProfileName() {
    return localStorage.getItem(S.KEYS.PROFILE_NAME) || "Admin User";
  }

  function setProfileName(name) {
    localStorage.setItem(S.KEYS.PROFILE_NAME, name);
  }

  function login(email, password) {
    const users = S.getAuthUsers();
    const found = users.find((u) => u.email === email && u.password === password);
    if (!found) return { ok: false, message: "Invalid email or password" };
    localStorage.setItem(S.KEYS.LOGGED_IN, "true");
    localStorage.setItem(S.KEYS.SESSION_EMAIL, email);
    return { ok: true };
  }

  function signup(email, password) {
    const users = S.getAuthUsers();
    if (users.some((u) => u.email === email)) {
      return { ok: false, message: "An account with this email already exists." };
    }
    users.push({ email, password });
    S.setAuthUsers(users);
    localStorage.setItem(S.KEYS.LOGGED_IN, "true");
    localStorage.setItem(S.KEYS.SESSION_EMAIL, email);
    if (!localStorage.getItem(S.KEYS.PROFILE_NAME)) {
      setProfileName(email.split("@")[0] || "User");
    }
    return { ok: true };
  }

  function logout() {
    localStorage.removeItem(S.KEYS.LOGGED_IN);
    localStorage.removeItem(S.KEYS.SESSION_EMAIL);
  }

  global.AppAuth = {
    isLoggedIn,
    getSessionEmail,
    getProfileName,
    setProfileName,
    login,
    signup,
    logout,
  };
})(typeof window !== "undefined" ? window : globalThis);
