/**
 * Central localStorage keys and seed data for the admin dashboard demo.
 */
(function (global) {
  const KEYS = {
    AUTH_USERS: "se3003_auth_users",
    CRM_USERS: "se3003_crm_users",
    PRODUCTS: "se3003_products",
    ORDERS: "se3003_orders",
    NOTIFICATIONS: "se3003_notifications",
    LOGGED_IN: "loggedIn",
    SESSION_EMAIL: "sessionEmail",
    PROFILE_NAME: "profileName",
    DARK_MODE: "darkMode",
  };

  function safeParse(json, fallback) {
    try {
      const v = JSON.parse(json);
      return v !== null && v !== undefined ? v : fallback;
    } catch {
      return fallback;
    }
  }

  function getAuthUsers() {
    return safeParse(localStorage.getItem(KEYS.AUTH_USERS), []);
  }

  function setAuthUsers(arr) {
    localStorage.setItem(KEYS.AUTH_USERS, JSON.stringify(arr));
  }

  function getCrmUsers() {
    return safeParse(localStorage.getItem(KEYS.CRM_USERS), []);
  }

  function setCrmUsers(arr) {
    localStorage.setItem(KEYS.CRM_USERS, JSON.stringify(arr));
  }

  function getProducts() {
    return safeParse(localStorage.getItem(KEYS.PRODUCTS), []);
  }

  function setProducts(arr) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(arr));
  }

  function getOrders() {
    return safeParse(localStorage.getItem(KEYS.ORDERS), []);
  }

  function setOrders(arr) {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(arr));
  }

  function getNotifications() {
    return safeParse(localStorage.getItem(KEYS.NOTIFICATIONS), []);
  }

  function setNotifications(arr) {
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(arr));
  }

  function uid() {
    return "id_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 9);
  }

  function seedIfEmpty() {
    if (!localStorage.getItem(KEYS.CRM_USERS)) {
      setCrmUsers([
        { id: uid(), name: "Ayesha Khan", email: "ayesha@example.com", role: "Admin", status: "Active" },
        { id: uid(), name: "Bilal Ahmed", email: "bilal@example.com", role: "Editor", status: "Active" },
        { id: uid(), name: "Sara Malik", email: "sara@example.com", role: "Viewer", status: "Inactive" },
      ]);
    }

    if (!localStorage.getItem(KEYS.PRODUCTS)) {
      setProducts([
        {
          id: uid(),
          name: "Wireless Mouse",
          price: 24.99,
          status: "In Stock",
          picture: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=120&h=120&fit=crop",
          quantity: 120,
        },
        {
          id: uid(),
          name: "USB-C Hub",
          price: 45.5,
          status: "Low Stock",
          picture: "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=120&h=120&fit=crop",
          quantity: 8,
        },
        {
          id: uid(),
          name: "Desk Lamp",
          price: 32.0,
          status: "In Stock",
          picture: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=120&h=120&fit=crop",
          quantity: 45,
        },
      ]);
    }

    if (!localStorage.getItem(KEYS.ORDERS)) {
      setOrders([
        { id: uid(), total: 129.99, date: new Date().toISOString() },
        { id: uid(), total: 59.5, date: new Date().toISOString() },
        { id: uid(), total: 210.0, date: new Date().toISOString() },
        { id: uid(), total: 44.0, date: new Date().toISOString() },
      ]);
    }

    if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
      setNotifications([
        { id: uid(), text: "New user registered", read: false, time: new Date().toISOString(), type: "user" },
        { id: uid(), text: "Order placed — #1042", read: false, time: new Date().toISOString(), type: "order" },
        { id: uid(), text: "Inventory alert: USB-C Hub", read: true, time: new Date().toISOString(), type: "stock" },
      ]);
    }
  }

  global.AppStorage = {
    KEYS,
    seedIfEmpty,
    getAuthUsers,
    setAuthUsers,
    getCrmUsers,
    setCrmUsers,
    getProducts,
    setProducts,
    getOrders,
    setOrders,
    getNotifications,
    setNotifications,
    uid,
  };
})(typeof window !== "undefined" ? window : globalThis);
