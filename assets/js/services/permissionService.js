/**
 * LogiFlow Permission & Role Management Service
 * Granular role-based access control with permission matrix
 * Backend-ready: mirrors GET /api/permissions, PUT /api/permissions
 */

const permissionService = {
  defaultRoles: {
    "Super Admin": {
      label: "Super Admin",
      color: "text-rose-500",
      icon: "fa-crown",
      permissions: {
        users_view: true, users_create: true, users_edit: true, users_delete: true,
        freight_view: true, freight_create: true, freight_edit: true, freight_delete: true,
        fleet_view: true, fleet_create: true, fleet_edit: true, fleet_delete: true,
        invoices_view: true, invoices_create: true, invoices_edit: true, invoices_delete: true,
        reports_view: true, reports_export: true,
        analytics_view: true,
        wallet_view: true, wallet_manage: true,
        messages_view: true, messages_send: true,
        notifications_view: true, notifications_manage: true,
        calendar_view: true, calendar_manage: true,
        settings_view: true, settings_manage: true,
        permissions_view: true, permissions_manage: true,
        logs_view: true, logs_clear: true,
        files_view: true, files_upload: true, files_delete: true,
        companies_view: true, companies_manage: true,
        drivers_view: true, drivers_manage: true
      }
    },
    "Admin": {
      label: "Admin",
      color: "text-amber-500",
      icon: "fa-user-shield",
      permissions: {
        users_view: true, users_create: true, users_edit: true, users_delete: false,
        freight_view: true, freight_create: true, freight_edit: true, freight_delete: true,
        fleet_view: true, fleet_create: true, fleet_edit: true, fleet_delete: false,
        invoices_view: true, invoices_create: true, invoices_edit: true, invoices_delete: false,
        reports_view: true, reports_export: true,
        analytics_view: true,
        wallet_view: true, wallet_manage: false,
        messages_view: true, messages_send: true,
        notifications_view: true, notifications_manage: true,
        calendar_view: true, calendar_manage: true,
        settings_view: true, settings_manage: false,
        permissions_view: true, permissions_manage: false,
        logs_view: true, logs_clear: false,
        files_view: true, files_upload: true, files_delete: true,
        companies_view: true, companies_manage: true,
        drivers_view: true, drivers_manage: true
      }
    },
    "Manager": {
      label: "Manager",
      color: "text-blue-500",
      icon: "fa-user-tie",
      permissions: {
        users_view: true, users_create: false, users_edit: false, users_delete: false,
        freight_view: true, freight_create: true, freight_edit: true, freight_delete: false,
        fleet_view: true, fleet_create: true, fleet_edit: true, fleet_delete: false,
        invoices_view: true, invoices_create: true, invoices_edit: false, invoices_delete: false,
        reports_view: true, reports_export: true,
        analytics_view: true,
        wallet_view: true, wallet_manage: false,
        messages_view: true, messages_send: true,
        notifications_view: true, notifications_manage: false,
        calendar_view: true, calendar_manage: true,
        settings_view: false, settings_manage: false,
        permissions_view: false, permissions_manage: false,
        logs_view: true, logs_clear: false,
        files_view: true, files_upload: true, files_delete: false,
        companies_view: true, companies_manage: false,
        drivers_view: true, drivers_manage: false
      }
    },
    "Support": {
      label: "Support",
      color: "text-cyan-500",
      icon: "fa-headset",
      permissions: {
        users_view: true, users_create: false, users_edit: false, users_delete: false,
        freight_view: true, freight_create: false, freight_edit: false, freight_delete: false,
        fleet_view: true, fleet_create: false, fleet_edit: false, fleet_delete: false,
        invoices_view: true, invoices_create: false, invoices_edit: false, invoices_delete: false,
        reports_view: false, reports_export: false,
        analytics_view: false,
        wallet_view: false, wallet_manage: false,
        messages_view: true, messages_send: true,
        notifications_view: true, notifications_manage: false,
        calendar_view: true, calendar_manage: false,
        settings_view: false, settings_manage: false,
        permissions_view: false, permissions_manage: false,
        logs_view: true, logs_clear: false,
        files_view: true, files_upload: false, files_delete: false,
        companies_view: true, companies_manage: false,
        drivers_view: true, drivers_manage: false
      }
    },
    "Factory": {
      label: "Factory",
      color: "text-blue-500",
      icon: "fa-industry",
      permissions: {
        users_view: false, users_create: false, users_edit: false, users_delete: false,
        freight_view: true, freight_create: true, freight_edit: true, freight_delete: true,
        fleet_view: false, fleet_create: false, fleet_edit: false, fleet_delete: false,
        invoices_view: true, invoices_create: true, invoices_edit: false, invoices_delete: false,
        reports_view: true, reports_export: true,
        analytics_view: true,
        wallet_view: true, wallet_manage: true,
        messages_view: true, messages_send: true,
        notifications_view: true, notifications_manage: false,
        calendar_view: true, calendar_manage: true,
        settings_view: true, settings_manage: true,
        permissions_view: false, permissions_manage: false,
        logs_view: false, logs_clear: false,
        files_view: true, files_upload: true, files_delete: true,
        companies_view: true, companies_manage: true,
        drivers_view: true, drivers_manage: false
      }
    },
    "Carrier": {
      label: "Carrier",
      color: "text-emerald-500",
      icon: "fa-truck-moving",
      permissions: {
        users_view: false, users_create: false, users_edit: false, users_delete: false,
        freight_view: true, freight_create: false, freight_edit: false, freight_delete: false,
        fleet_view: true, fleet_create: true, fleet_edit: true, fleet_delete: true,
        invoices_view: true, invoices_create: false, invoices_edit: false, invoices_delete: false,
        reports_view: true, reports_export: true,
        analytics_view: true,
        wallet_view: true, wallet_manage: true,
        messages_view: true, messages_send: true,
        notifications_view: true, notifications_manage: false,
        calendar_view: true, calendar_manage: true,
        settings_view: true, settings_manage: true,
        permissions_view: false, permissions_manage: false,
        logs_view: false, logs_clear: false,
        files_view: true, files_upload: true, files_delete: true,
        companies_view: true, companies_manage: true,
        drivers_view: true, drivers_manage: true
      }
    }
  },

  getRoles() {
    const custom = storage.getObject(storage.keys.PERMISSIONS);
    return custom || this.defaultRoles;
  },

  getRole(roleName) {
    const roles = this.getRoles();
    return roles[roleName] || null;
  },

  hasPermission(roleName, permission) {
    const role = this.getRole(roleName);
    if (!role) return false;
    return role.permissions[permission] === true;
  },

  checkCurrentUserPermission(permission) {
    const user = typeof authService !== "undefined" ? authService.getCurrentUser() : null;
    if (!user) return false;
    if (user.role === "Super Admin" || user.role === "Administrator") return true;
    return this.hasPermission(user.role, permission);
  },

  updateRolePermission(roleName, permission, value) {
    const roles = this.getRoles();
    if (roles[roleName]) {
      roles[roleName].permissions[permission] = value;
      storage.setObject(storage.keys.PERMISSIONS, roles);
      if (typeof activityLogService !== "undefined") {
        activityLogService.log("permission_updated", `Permission "${permission}" ${value ? 'granted' : 'revoked'} for role "${roleName}"`, { roleName, permission, value });
      }
    }
  },

  resetToDefaults() {
    storage.setObject(storage.keys.PERMISSIONS, this.defaultRoles);
  },

  getPermissionCategories() {
    return [
      { key: "users", label: "Users", permissions: ["users_view", "users_create", "users_edit", "users_delete"] },
      { key: "freight", label: "Freight", permissions: ["freight_view", "freight_create", "freight_edit", "freight_delete"] },
      { key: "fleet", label: "Fleet", permissions: ["fleet_view", "fleet_create", "fleet_edit", "fleet_delete"] },
      { key: "invoices", label: "Invoices", permissions: ["invoices_view", "invoices_create", "invoices_edit", "invoices_delete"] },
      { key: "reports", label: "Reports", permissions: ["reports_view", "reports_export"] },
      { key: "analytics", label: "Analytics", permissions: ["analytics_view"] },
      { key: "wallet", label: "Wallet", permissions: ["wallet_view", "wallet_manage"] },
      { key: "messages", label: "Messages", permissions: ["messages_view", "messages_send"] },
      { key: "notifications", label: "Notifications", permissions: ["notifications_view", "notifications_manage"] },
      { key: "calendar", label: "Calendar", permissions: ["calendar_view", "calendar_manage"] },
      { key: "settings", label: "Settings", permissions: ["settings_view", "settings_manage"] },
      { key: "permissions", label: "Permissions", permissions: ["permissions_view", "permissions_manage"] },
      { key: "logs", label: "Logs", permissions: ["logs_view", "logs_clear"] },
      { key: "files", label: "Files", permissions: ["files_view", "files_upload", "files_delete"] },
      { key: "companies", label: "Companies", permissions: ["companies_view", "companies_manage"] },
      { key: "drivers", label: "Drivers", permissions: ["drivers_view", "drivers_manage"] }
    ];
  }
};
