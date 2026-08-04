/**
 * LogiFlow Authentication Simulator & Validation Engine
 */

const auth = {
  getSession() {
    const sessionStr = localStorage.getItem("nexus_session") || localStorage.getItem("logiflow_session");
    return sessionStr ? JSON.parse(sessionStr) : null;
  },

  setSession(user) {
    localStorage.setItem("nexus_session", JSON.stringify(user));
    localStorage.setItem("logiflow_session", JSON.stringify(user));
  },

  logout() {
    localStorage.removeItem("nexus_session");
    localStorage.removeItem("logiflow_session");
    const isHtmlSubdir = window.location.pathname.includes('/html/');
    window.location.href = isHtmlSubdir ? "login.html" : "html/login.html";
  },

  initPasswordToggles() {
    document.querySelectorAll(".password-toggle").forEach(btn => {
      btn.addEventListener("click", () => {
        const input = btn.parentElement.querySelector("input");
        if (input.type === "password") {
          input.type = "text";
          btn.innerHTML = `<i class="fa-solid fa-eye-slash"></i>`;
        } else {
          input.type = "password";
          btn.innerHTML = `<i class="fa-solid fa-eye"></i>`;
        }
      });
    });
  },

  initDemoFill() {
    const demoFactoryBtn = document.getElementById("btn-demo-factory");
    const demoCarrierBtn = document.getElementById("btn-demo-carrier");
    const demoAdminBtn = document.getElementById("btn-demo-admin");

    if (demoFactoryBtn) {
      demoFactoryBtn.addEventListener("click", () => {
        document.getElementById("username").value = "factory_admin";
        document.getElementById("password").value = "password123";
      });
    }
    if (demoCarrierBtn) {
      demoCarrierBtn.addEventListener("click", () => {
        document.getElementById("username").value = "carrier_pro";
        document.getElementById("password").value = "password123";
      });
    }
    if (demoAdminBtn) {
      demoAdminBtn.addEventListener("click", () => {
        document.getElementById("username").value = "admin";
        document.getElementById("password").value = "admin123";
      });
    }
  },

  login(username, password) {
    // Check against demo database or register session
    let role = "Factory";
    let redirectUrl = "factory.html";

    if (username.includes("carrier") || username === "carrier_pro") {
      role = "Carrier";
      redirectUrl = "carrier.html";
    } else if (username === "admin") {
      role = "Administrator";
      redirectUrl = "admin.html";
    }

    const userData = {
      username,
      role,
      firstName: role === "Factory" ? "Jasur" : role === "Carrier" ? "Timur" : "Super",
      lastName: role === "Factory" ? "Tursunov" : role === "Carrier" ? "Alimov" : "Admin",
      phone: "+998 90 123 45 67",
      loginTime: new Date().toISOString()
    };

    this.setSession(userData);
    return { success: true, redirectUrl, user: userData };
  },

  register(formData) {
    const { firstName, lastName, phone, username, password, confirmPassword, role, acceptTerms } = formData;

    if (!firstName || !lastName || !phone || !username || !password || !confirmPassword || !role) {
      return { success: false, messageKey: "fillAllRequired" };
    }

    if (password !== confirmPassword) {
      return { success: false, messageKey: "passwordMismatch" };
    }

    if (!acceptTerms) {
      return { success: false, messageKey: "fillAllRequired" };
    }

    let redirectUrl = "factory.html";
    if (role === "Carrier") redirectUrl = "carrier.html";
    if (role === "Administrator") redirectUrl = "admin.html";

    const newUser = {
      username,
      role,
      firstName,
      lastName,
      phone,
      loginTime: new Date().toISOString()
    };

    this.setSession(newUser);
    return { success: true, redirectUrl, user: newUser };
  },

  requireAuth(expectedRole = null) {
    const session = this.getSession();
    if (!session) {
      window.location.href = "login.html";
      return null;
    }
    if (expectedRole && session.role !== expectedRole && session.role !== "Administrator") {
      if (session.role === "Factory") window.location.href = "factory.html";
      else if (session.role === "Carrier") window.location.href = "carrier.html";
      else if (session.role === "Administrator") window.location.href = "admin.html";
      return null;
    }
    return session;
  },

  getRoleDashboardUrl(role) {
    const isHtmlSubdir = window.location.pathname.includes('/html/');
    const prefix = isHtmlSubdir ? '' : 'html/';
    if (role === 'Carrier') return prefix + 'carrier.html';
    if (role === 'Administrator') return prefix + 'admin.html';
    return prefix + 'factory.html';
  },

  syncHeaderAuthSession() {
    const session = this.getSession();
    const isHtmlSubdir = window.location.pathname.includes('/html/');

    // Update Bosh sahifa links to intelligent dashboard link if logged in
    document.querySelectorAll("a[data-i18n='navHome']").forEach(link => {
      if (session) {
        link.href = this.getRoleDashboardUrl(session.role);
        link.textContent = "Boshqaruv Paneli";
      } else {
        link.href = isHtmlSubdir ? "../index.html" : "index.html";
      }
    });

    // Update Header Auth Buttons
    const loginLink = document.querySelector("a[data-i18n='navLogin']");
    const registerLink = document.querySelector("a[data-i18n='navRegister']");

    if (session && registerLink) {
      const container = registerLink.parentElement;
      if (container) {
        const dashboardUrl = this.getRoleDashboardUrl(session.role);
        const loginPath = isHtmlSubdir ? "login.html" : "html/login.html";

        container.innerHTML = `
          <div class="flex items-center gap-3">
            <a href="${dashboardUrl}" class="btn-primary px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-blue-600/20 flex items-center gap-2">
              <i class="fa-solid fa-gauge-high"></i>
              <span>Mening Boshqaruv Panelim</span>
            </a>
            <div class="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span class="text-white font-bold">${session.firstName || session.username} (${session.role})</span>
            </div>
            <button onclick="auth.logout()" class="p-2 text-slate-400 hover:text-rose-500 text-xs font-bold" title="Chiqish">
              <i class="fa-solid fa-right-from-bracket"></i>
            </button>
          </div>
        `;
      }
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  auth.initPasswordToggles();
  auth.initDemoFill();
  auth.syncHeaderAuthSession();
});
