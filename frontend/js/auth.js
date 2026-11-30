/**
 * AnnadataAI - Authentication & RBAC Guard
 */

const auth = {
  check() {
    return !!api.getToken();
  },

  getUser() {
    return api.getUser();
  },

  requireAuth(allowedRoles = []) {
    const user = this.getUser();
    const token = api.getToken();

    if (!token || !user) {
      window.location.href = `login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
      return false;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      alert(`Access restricted. Your account role (${user.role}) is not authorized for this page.`);
      this.redirectDashboard(user.role);
      return false;
    }

    return true;
  },

  redirectDashboard(role) {
    if (role === 'admin') {
      window.location.href = 'admin-dashboard.html';
    } else if (role === 'expert') {
      window.location.href = 'expert-dashboard.html';
    } else {
      window.location.href = 'dashboard.html';
    }
  },

  logout() {
    api.clearSession();
    window.location.href = 'login.html';
  },

  initNav() {
    const user = this.getUser();
    const navAuthContainer = document.getElementById('nav-auth-section');

    if (!navAuthContainer) return;

    if (user) {
      let roleLabel = 'Farmer / किसान';
      if (user.role === 'expert') roleLabel = 'Agronomist / कृषि विशेषज्ञ';
      if (user.role === 'admin') roleLabel = 'Admin / व्यवस्थापक';

      navAuthContainer.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <!-- Notification Bell -->
          <div style="position: relative;" id="notification-bell-container">
            <button id="notification-bell-btn" onclick="ui.toggleNotifications()" title="Notifications" style="background: var(--bg-surface); border: 1.5px solid var(--border-color); border-radius: 50%; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; cursor: pointer; position: relative; font-size: 1.1rem; box-shadow: var(--shadow-sm);">
              🔔
              <span id="notification-badge" style="display: none; position: absolute; top: -5px; right: -5px; background: var(--danger); color: white; border-radius: 999px; font-size: 0.65rem; font-weight: 800; padding: 0.15rem 0.35rem; min-width: 17px; text-align: center; border: 2px solid white;">0</span>
            </button>

            <!-- Dropdown Menu -->
            <div id="notification-dropdown" style="display: none; position: absolute; right: 0; top: 48px; width: 340px; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); z-index: 1000; padding: 0.75rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; margin-bottom: 0.5rem;">
                <strong style="color: var(--primary-dark); font-size: 0.95rem;">Notifications / सूचनाएं</strong>
                <button onclick="ui.markAllNotificationsRead()" style="background: none; border: none; color: var(--primary); font-size: 0.75rem; cursor: pointer; font-weight: 600;">Mark all read</button>
              </div>
              <div id="notification-items-container" style="max-height: 280px; overflow-y: auto; display: flex; flex-direction: column; gap: 0.25rem;">
                <div style="text-align: center; padding: 1rem; color: var(--text-muted); font-size: 0.85rem;">Loading...</div>
              </div>
            </div>
          </div>

          <div class="user-badge">
            <span>👤</span>
            <span>${user.name}</span>
            <span class="badge badge-success" style="font-size: 0.7rem;">${roleLabel}</span>
          </div>
          <button onclick="auth.logout()" class="btn btn-outline" style="padding: 0.4rem 0.85rem; min-height: 36px; font-size: 0.85rem;">
            Logout
          </button>
        </div>
      `;

      // Fetch initial notifications
      if (typeof ui !== 'undefined' && ui.fetchNotifications) {
        ui.fetchNotifications();
      }
    } else {
      navAuthContainer.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <a href="login.html" class="btn btn-outline" style="padding: 0.4rem 0.85rem; min-height: 38px; font-size: 0.9rem;">Login</a>
          <a href="register.html" class="btn btn-primary" style="padding: 0.4rem 0.85rem; min-height: 38px; font-size: 0.9rem;">Register</a>
        </div>
      `;
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  auth.initNav();
});
