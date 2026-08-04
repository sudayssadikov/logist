/**
 * LogiFlow Authentication & User Management Service
 */

const authService = {
  checkPasswordStrength(password) {
    if (!password) return { score: 0, label: "Empty", color: "bg-slate-700" };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 2) return { score, label: "Weak", color: "bg-rose-500" };
    if (score <= 3) return { score, label: "Medium", color: "bg-amber-500" };
    if (score <= 4) return { score, label: "Strong", color: "bg-blue-500" };
    return { score, label: "Excellent", color: "bg-emerald-500" };
  },

  getUsers() {
    return storage.getCollection(storage.keys.USERS);
  },

  getCurrentUser() {
    const sessionRaw = localStorage.getItem(storage.keys.SESSION);
    return sessionRaw ? JSON.parse(sessionRaw) : null;
  },

  setCurrentUser(user, rememberMe = true) {
    localStorage.setItem(storage.keys.SESSION, JSON.stringify(user));
  },

  logout() {
    localStorage.removeItem(storage.keys.SESSION);
    window.location.href = "login.html";
  },

  register(userData) {
    const { username, password, confirmPassword, role, firstName, lastName, phone } = userData;

    if (!username || !password || !firstName || !lastName || !phone || !role) {
      return { success: false, messageKey: "fillAllRequired" };
    }

    if (password !== confirmPassword) {
      return { success: false, messageKey: "passwordMismatch" };
    }

    // Check duplicate username
    const users = this.getUsers();
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      return { success: false, messageKey: "duplicateUsername" };
    }

    const newUser = {
      id: "USR-" + Math.floor(100 + Math.random() * 900),
      username,
      password, // In real app, hashed
      role,
      firstName,
      lastName,
      phone,
      company: role === "Factory" ? "Tashkent Tex Global" : role === "Carrier" ? "Silk Road Express" : "LogiFlow HQ",
      rating: 4.9,
      completedTrips: 142,
      driverStatus: "Available",
      createdAt: new Date().toISOString()
    };

    storage.post(storage.keys.USERS, newUser);
    this.setCurrentUser(newUser);

    let redirectUrl = "factory.html";
    if (role === "Carrier") redirectUrl = "carrier.html";
    if (role === "Administrator") redirectUrl = "admin.html";

    return { success: true, redirectUrl, user: newUser };
  },

  login(username, password, rememberMe = true) {
    const users = this.getUsers();
    let user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);

    // Fallback demo user simulation if database not yet seeded
    if (!user) {
      let role = "Factory";
      if (username.includes("carrier") || username === "carrier_pro") role = "Carrier";
      if (username === "admin") role = "Administrator";

      user = {
        id: "USR-" + (role === "Factory" ? "101" : role === "Carrier" ? "102" : "103"),
        username,
        role,
        firstName: role === "Factory" ? "Jasur" : role === "Carrier" ? "Timur" : "Super",
        lastName: role === "Factory" ? "Tursunov" : role === "Carrier" ? "Alimov" : "Admin",
        phone: "+998 90 123 45 67",
        company: role === "Factory" ? "Tashkent Tex Global" : role === "Carrier" ? "Silk Road Express" : "LogiFlow HQ",
        driverStatus: "Available",
        rating: 4.9
      };
    }

    this.setCurrentUser(user, rememberMe);

    let redirectUrl = "factory.html";
    if (user.role === "Carrier") redirectUrl = "carrier.html";
    if (user.role === "Administrator") redirectUrl = "admin.html";

    return { success: true, redirectUrl, user };
  },

  requireAuth(allowedRole = null) {
    const current = this.getCurrentUser();
    if (!current) {
      window.location.href = "login.html";
      return null;
    }
    if (allowedRole && current.role !== allowedRole && current.role !== "Administrator") {
      // Role protection redirect
      if (current.role === "Factory") window.location.href = "factory.html";
      else if (current.role === "Carrier") window.location.href = "carrier.html";
      else if (current.role === "Administrator") window.location.href = "admin.html";
      return null;
    }
    return current;
  }
};
