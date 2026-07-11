/**
 * app.js
 * Core Single Page Application (SPA) Router, Navigation, Layout, and Shared Actions
 */

// Global App State
const App = {
  user: null,
  activeRoute: '',
  notifications: [],
  settings: {},
  
  // Initialize App
  init() {
    // 1. Session verification
    const storedUser = localStorage.getItem('vlms_user_profile');
    const token = localStorage.getItem('vlms_session_token');
    
    if (!storedUser || !token) {
      this.logout();
      return;
    }
    
    this.user = JSON.parse(storedUser);
    
    // 2. Setup theme
    this.initTheme();
    
    // 3. Render common elements
    this.renderSidebar();
    this.setupUIListeners();
    this.setupRouter();
    this.loadBranding();
    
    // 4. Notifications poll & fetch
    this.fetchNotifications();
    setInterval(() => this.fetchNotifications(), 30000); // 30s polling
    
    // 5. Global Keyboard shortcuts
    Keyboard.register('ctrl+k', () => {
      document.getElementById('global-search-input').focus();
    });
  },

  // Load dynamic branding info
  async loadBranding() {
    try {
      const res = await API.request('getBranding');
      if (res.success && res.data) {
        this.settings = res.data;
        this.updateBrandingUI();
      }
    } catch (e) {
      console.warn('Failed to load branding:', e);
    }
  },

  // Update DOM elements with active branding
  updateBrandingUI() {
    if (this.settings.CompanyName) {
      document.title = `${this.settings.CompanyName} powered by LedgerSarthi`;
      const sidebarName = document.getElementById('sidebar-company-name');
      if (sidebarName) {
        sidebarName.innerText = this.settings.CompanyName;
      }
    }
    if (this.settings.CompanyLogo) {
      const sidebarLogo = document.getElementById('sidebar-logo');
      if (sidebarLogo) {
        sidebarLogo.src = this.settings.CompanyLogo;
      }
    }
  },

  // Logout routine
  logout() {
    const token = localStorage.getItem('vlms_session_token');
    if (token) {
      // Async logout trigger, don't block UI redirect
      API.request('logout').catch(() => {});
    }
    localStorage.clear();
    window.location.href = 'login.html';
  },

  // Setup Theme Mode (Default dark, saved in local storage)
  initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const savedTheme = localStorage.getItem('vlms_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    this.updateThemeIcon(savedTheme);

    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('vlms_theme', newTheme);
      this.updateThemeIcon(newTheme);
      
      // Notify components if they need to redraw charts
      window.dispatchEvent(new CustomEvent('themechanged', { detail: { theme: newTheme } }));
    });
  },

  updateThemeIcon(theme) {
    const btn = document.getElementById('theme-toggle-btn');
    if (theme === 'dark') {
      btn.innerHTML = `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m10.607 10.607l.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>`;
    } else {
      btn.innerHTML = `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>`;
    }
  },

  // Render Sidebar based on user role
  renderSidebar() {
    const menuList = document.getElementById('sidebar-menu-list');
    const isAdmin = this.user.role === 'ADMIN';
    
    // Set profile avatar initials & display names
    const initials = this.user.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    document.getElementById('user-avatar-initials').innerText = initials;
    document.getElementById('user-display-name').innerText = this.user.fullName;
    document.getElementById('user-display-name').style.display = 'inline';
    document.getElementById('profile-dd-name').innerText = this.user.fullName;
    document.getElementById('profile-dd-role').innerText = this.user.role;
    
    if (isAdmin) {
      document.getElementById('menu-item-settings').style.display = 'flex';
    }

    let menuItems = [];
    if (isAdmin) {
      menuItems = [
        { hash: '#dashboard', label: 'Dashboard', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>` },
        { hash: '#vendors', label: 'Vendor Master', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>` },
        { hash: '#ledgers', label: 'Ledger Registry', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>` },
        { hash: '#reports', label: 'Reports & Export', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 17v-2m3 2v-4m3 2v-6m-9-9h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>` },
        { hash: '#monthly-cycle', label: 'Monthly Cycle', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>` },
        { hash: '#activity-log', label: 'Activity Logs', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>` },
        { hash: '#settings', label: 'Settings', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>` }
      ];
    } else {
      menuItems = [
        { hash: '#dashboard', label: 'My Dashboard', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>` },
        { hash: '#ledger-upload', label: 'Upload Ledger', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>` },
        { hash: '#ledger-history', label: 'Ledger History', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>` },
        { hash: '#notifications', label: 'Notifications', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>` },
        { hash: '#profile', label: 'My Profile', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>` }
      ];
    }

    menuList.innerHTML = menuItems.map(item => `
      <li class="sidebar-item" data-hash="${item.hash}">
        <a href="${item.hash}" class="sidebar-link">
          ${item.icon}
          <span>${item.label}</span>
        </a>
      </li>
    `).join('');
  },

  // Setup Global Header/Sidebar Action Listeners
  setupUIListeners() {
    // 1. Profile Dropdown Trigger
    const profileTrigger = document.getElementById('profile-dropdown-trigger');
    const profileMenu = document.getElementById('profile-dropdown-menu');
    profileTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      profileMenu.classList.toggle('show');
      document.getElementById('quick-notifications-panel').classList.remove('show');
      document.getElementById('search-results-panel').classList.remove('show');
    });

    // 2. Notification Bell Trigger
    const notifBtn = document.getElementById('notification-bell-btn');
    const notifPanel = document.getElementById('quick-notifications-panel');
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifPanel.classList.toggle('show');
      profileMenu.classList.remove('show');
      document.getElementById('search-results-panel').classList.remove('show');
    });

    // Close menus on clicking outside
    document.addEventListener('click', () => {
      profileMenu.classList.remove('show');
      notifPanel.classList.remove('show');
      document.getElementById('search-results-panel').classList.remove('show');
    });

    // 3. Mark All Read Button
    document.getElementById('mark-all-read-btn').addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const res = await API.request('markAllNotificationsRead');
      if (res.success) {
        Toast.show('All notifications marked as read', 'success');
        this.fetchNotifications();
      }
    });

    // 4. Logout Button
    document.getElementById('logout-btn').addEventListener('click', (e) => {
      e.preventDefault();
      this.logout();
    });

    // 5. Global Search Input
    const searchInput = document.getElementById('global-search-input');
    const searchResultsPanel = document.getElementById('search-results-panel');
    searchInput.addEventListener('input', debounce(async (e) => {
      const query = e.target.value.trim();
      if (query.length < 2) {
        searchResultsPanel.classList.remove('show');
        return;
      }

      searchResultsPanel.innerHTML = '<div style="text-align: center; padding: 1rem;"><div class="spinner" style="width: 20px; height: 20px; border-width: 2px; display: inline-block;"></div></div>';
      searchResultsPanel.classList.add('show');

      const res = await API.request('searchGlobal', { query });
      if (res.success) {
        this.renderSearchResults(res.data);
      }
    }, 400));

    // Prevent search input click from closing search panel
    searchInput.addEventListener('click', (e) => {
      e.stopPropagation();
      if (searchInput.value.trim().length >= 2) {
        searchResultsPanel.classList.add('show');
      }
    });

    // 6. Mobile Sidebar Toggle
    const mobileToggle = document.getElementById('mobile-sidebar-toggle');
    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    
    const closeSidebar = () => {
      sidebar.classList.remove('mobile-open');
      backdrop.classList.remove('show');
    };

    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = sidebar.classList.toggle('mobile-open');
      if (isOpen) {
        backdrop.classList.add('show');
      } else {
        backdrop.classList.remove('show');
      }
    });

    backdrop.addEventListener('click', closeSidebar);
  },

  // Render Global Search Results
  renderSearchResults(data) {
    const panel = document.getElementById('search-results-panel');
    let html = '';

    const hasVendors = data.vendors && data.vendors.length > 0;
    const hasLedgers = data.ledgers && data.ledgers.length > 0;
    const hasNotifs = data.notifications && data.notifications.length > 0;

    if (!hasVendors && !hasLedgers && !hasNotifs) {
      panel.innerHTML = '<div class="empty-state" style="padding: 1rem;"><span style="font-size: 0.875rem;">No results found.</span></div>';
      return;
    }

    if (hasVendors) {
      html += '<div style="font-weight: 600; font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.5rem; text-transform: uppercase;">Vendors</div>';
      data.vendors.forEach(v => {
        html += `
          <a href="#vendors" class="dropdown-item" style="flex-direction: column; align-items: flex-start; gap: 0.25rem;">
            <div style="font-weight: 500;">${v.VendorName}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${v.VendorID} &bull; ${v.ContactPerson}</div>
          </a>
        `;
      });
    }

    if (hasLedgers) {
      html += '<div style="font-weight: 600; font-size: 0.75rem; color: var(--text-muted); margin: 0.75rem 0 0.5rem; text-transform: uppercase;">Ledgers</div>';
      data.ledgers.forEach(l => {
        const monthName = Format.month(l.Month);
        html += `
          <a href="${this.user.role === 'ADMIN' ? '#ledgers' : '#ledger-history'}" class="dropdown-item" style="flex-direction: column; align-items: flex-start; gap: 0.25rem;">
            <div style="font-weight: 500;">${l.VendorName || 'My Ledger'} (${monthName} ${l.Year})</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">Status: ${l.Status} &bull; Version: ${l.Version}</div>
          </a>
        `;
      });
    }

    if (hasNotifs) {
      html += '<div style="font-weight: 600; font-size: 0.75rem; color: var(--text-muted); margin: 0.75rem 0 0.5rem; text-transform: uppercase;">Notifications</div>';
      data.notifications.forEach(n => {
        html += `
          <a href="#notifications" class="dropdown-item" style="flex-direction: column; align-items: flex-start; gap: 0.25rem;">
            <div style="font-weight: 500;">${n.Title}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted); text-overflow: ellipsis; overflow: hidden; white-space: nowrap; width: 100%;">${n.Message}</div>
          </a>
        `;
      });
    }

    panel.innerHTML = html;
  },

  // Fetch Notifications
  async fetchNotifications() {
    const res = await API.request('getNotifications');
    if (res.success) {
      this.notifications = res.data;
      this.renderNotificationsUI();
    }
  },

  // Render Header Notification UI Items
  renderNotificationsUI() {
    const badge = document.getElementById('notification-badge');
    const container = document.getElementById('quick-notif-list-container');
    
    const unreadCount = this.notifications.filter(n => !n.IsRead).length;
    
    if (unreadCount > 0) {
      badge.innerText = unreadCount > 99 ? '99+' : unreadCount;
      badge.style.display = 'flex';
      // Pulse animation logic if needed
    } else {
      badge.style.display = 'none';
    }

    if (this.notifications.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding: 2rem 1rem;">
          <div class="empty-title" style="font-size: 0.875rem;">All caught up!</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">No new notifications.</div>
        </div>
      `;
      return;
    }

    // Render latest 5 notifications
    const itemsToShow = this.notifications.slice(0, 5);
    container.innerHTML = itemsToShow.map(n => {
      const typeClass = `notif-${n.Type}`;
      const unreadClass = !n.IsRead ? 'unread' : '';
      
      // Dynamic icons based on type
      let icon = '';
      if (n.Type === 'success') {
        icon = `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
      } else if (n.Type === 'warning') {
        icon = `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;
      } else if (n.Type === 'error') {
        icon = `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
      } else {
        icon = `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
      }

      return `
        <div class="notif-item ${unreadClass} ${typeClass}" data-id="${n.NotificationID}">
          <div class="notif-icon">${icon}</div>
          <div class="notif-content">
            <div class="notif-title">${sanitizeInput(n.Title)}</div>
            <div class="notif-message">${sanitizeInput(n.Message)}</div>
            <div class="notif-time">${Format.date(n.CreatedDate)}</div>
          </div>
        </div>
      `;
    }).join('');

    // Setup click handlers to mark read & redirect
    container.querySelectorAll('.notif-item').forEach(item => {
      item.addEventListener('click', async (e) => {
        const notifId = item.getAttribute('data-id');
        const notif = this.notifications.find(n => n.NotificationID === notifId);
        
        if (notif && !notif.IsRead) {
          await API.request('markNotificationRead', { notificationId: notifId });
          this.fetchNotifications();
        }
        
        // Handle route redirection based on notification reference type
        if (notif.ReferenceType === 'Ledger') {
          window.location.hash = this.user.role === 'ADMIN' ? '#ledgers' : '#ledger-history';
        } else if (notif.ReferenceType === 'Vendor' && this.user.role === 'ADMIN') {
          window.location.hash = '#vendors';
        } else {
          window.location.hash = '#notifications';
        }
      });
    });
  },

  // Setup Router
  setupRouter() {
    const handleRoute = () => {
      let route = window.location.hash || '#dashboard';
      
      // Extract sub-params if any (hash format #ledgers/VND-XXXX)
      const parts = route.split('/');
      route = parts[0];
      const param = parts[1] || '';

      this.activeRoute = route;
      this.updateActiveSidebarLink(route);
      this.renderRoute(route, param);
    };

    window.addEventListener('hashchange', handleRoute);
    handleRoute(); // Call initial route
  },

  updateActiveSidebarLink(route) {
    const items = document.querySelectorAll('.sidebar-item');
    items.forEach(item => {
      const itemHash = item.getAttribute('data-hash');
      if (itemHash === route) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Close mobile menu on navigate
    document.getElementById('app-sidebar').classList.remove('mobile-open');
    document.getElementById('sidebar-backdrop').classList.remove('show');
  },

  // Route Dispatcher
  renderRoute(route, param) {
    const mainContent = document.getElementById('main-content');
    const parentBread = document.getElementById('breadcrumb-parent');
    const currentBread = document.getElementById('breadcrumb-current');

    // Breadcrumb auto naming
    parentBread.innerText = 'System';
    
    // Clear dynamic event listeners if any before loading new page
    window.currentPageCleanup && window.currentPageCleanup();
    window.currentPageCleanup = null;

    if (this.user.role === 'ADMIN') {
      switch (route) {
        case '#dashboard':
          currentBread.innerText = 'Dashboard';
          AdminPortal.renderDashboard(mainContent);
          break;
        case '#vendors':
          currentBread.innerText = 'Vendor Master';
          AdminPortal.renderVendors(mainContent);
          break;
        case '#ledgers':
          currentBread.innerText = 'Ledger Registry';
          AdminPortal.renderLedgers(mainContent);
          break;
        case '#reports':
          currentBread.innerText = 'Reports';
          AdminPortal.renderReports(mainContent);
          break;
        case '#monthly-cycle':
          currentBread.innerText = 'Monthly Cycle';
          AdminPortal.renderMonthlyCycle(mainContent);
          break;
        case '#activity-log':
          currentBread.innerText = 'Activity Logs';
          AdminPortal.renderActivityLog(mainContent);
          break;
        case '#settings':
          currentBread.innerText = 'Settings';
          AdminPortal.renderSettings(mainContent);
          break;
        case '#profile':
          currentBread.innerText = 'Profile';
          this.renderProfileView(mainContent);
          break;
        case '#notifications':
          currentBread.innerText = 'Notifications';
          this.renderNotificationsCenter(mainContent);
          break;
        default:
          window.location.hash = '#dashboard';
      }
    } else {
      // Vendor Routes
      switch (route) {
        case '#dashboard':
          currentBread.innerText = 'Vendor Dashboard';
          VendorPortal.renderDashboard(mainContent);
          break;
        case '#ledger-upload':
          currentBread.innerText = 'Upload Ledger';
          VendorPortal.renderUpload(mainContent);
          break;
        case '#ledger-history':
          currentBread.innerText = 'Ledger History';
          VendorPortal.renderHistory(mainContent);
          break;
        case '#profile':
          currentBread.innerText = 'Profile';
          this.renderProfileView(mainContent);
          break;
        case '#notifications':
          currentBread.innerText = 'Notifications';
          this.renderNotificationsCenter(mainContent);
          break;
        default:
          window.location.hash = '#dashboard';
      }
    }
  },

  // Modal Dialogs Helper
  confirm(title, message, onConfirm) {
    const modal = document.getElementById('confirm-modal');
    document.getElementById('confirm-title').innerText = title;
    document.getElementById('confirm-message').innerText = message;
    modal.classList.add('show');

    const closeBtn = document.getElementById('confirm-close-btn');
    const cancelBtn = document.getElementById('confirm-cancel-btn');
    const okBtn = document.getElementById('confirm-ok-btn');

    const closeModal = () => {
      modal.classList.remove('show');
      // Clean listeners
      okBtn.replaceWith(okBtn.cloneNode(true));
      cancelBtn.replaceWith(cancelBtn.cloneNode(true));
      closeBtn.replaceWith(closeBtn.cloneNode(true));
    };

    document.getElementById('confirm-ok-btn').addEventListener('click', () => {
      onConfirm();
      closeModal();
    });

    document.getElementById('confirm-cancel-btn').addEventListener('click', closeModal);
    document.getElementById('confirm-close-btn').addEventListener('click', closeModal);
  },

  // Show PDF Preview Modal
  preview(title, fileUrl) {
    const modal = document.getElementById('preview-modal');
    document.getElementById('preview-title').innerText = title;
    
    // Embed Drive file preview URL
    document.getElementById('preview-iframe').src = fileUrl;
    document.getElementById('preview-download-btn').href = fileUrl;
    
    modal.classList.add('show');

    const close = () => {
      modal.classList.remove('show');
      document.getElementById('preview-iframe').src = '';
    };

    document.getElementById('preview-close-btn').addEventListener('click', close);
    document.getElementById('preview-close-footer-btn').addEventListener('click', close);
  },

  // Notification Center Page (Common to both Admin & Vendor)
  renderNotificationsCenter(container) {
    container.innerHTML = `
      <div class="glass-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <h2>Notifications Center</h2>
          <div style="display: flex; gap: 0.75rem;">
            <button class="btn btn-secondary" id="notif-center-mark-read">Mark All Read</button>
            <button class="btn btn-danger" id="notif-center-clear-all" style="display: none;">Clear All</button>
          </div>
        </div>
        
        <div id="notif-center-list-container">
          <div class="spinner-container"><div class="spinner"></div></div>
        </div>
      </div>
    `;

    const renderList = () => {
      const listContainer = document.getElementById('notif-center-list-container');
      
      if (this.notifications.length === 0) {
        listContainer.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">&empty;</div>
            <div class="empty-title">No notifications</div>
            <p class="empty-description">You don't have any alerts or notifications at this time.</p>
          </div>
        `;
        return;
      }

      listContainer.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${this.notifications.map(n => {
            const isReadClass = n.IsRead ? 'opacity: 0.75;' : 'border-left: 4px solid var(--color-primary);';
            const badgeClass = n.Type === 'success' ? 'badge-verified' : 
                               (n.Type === 'error' ? 'badge-rejected' : 
                               (n.Type === 'warning' ? 'badge-correction-required' : 'badge-pending'));
            
            return `
              <div class="glass-card" style="padding: 1rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; ${isReadClass}">
                <div style="display: flex; flex-direction: column; gap: 0.25rem; flex: 1;">
                  <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                    <span class="badge ${badgeClass}">${n.Type}</span>
                    <strong style="font-size: 0.9375rem;">${sanitizeInput(n.Title)}</strong>
                    <span style="font-size: 0.75rem; color: var(--text-muted);">${Format.date(n.CreatedDate)}</span>
                  </div>
                  <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.25rem;">${sanitizeInput(n.Message)}</p>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                  ${!n.IsRead ? `<button class="btn btn-secondary btn-icon-only mark-read-item-btn" data-id="${n.NotificationID}" title="Mark Read"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"></path></svg></button>` : ''}
                  <button class="btn btn-secondary btn-icon-only delete-item-btn" data-id="${n.NotificationID}" title="Delete"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;

      // Setup inner action listeners
      listContainer.querySelectorAll('.mark-read-item-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-id');
          const res = await API.request('markNotificationRead', { notificationId: id });
          if (res.success) {
            this.fetchNotifications().then(() => renderList());
          }
        });
      });

      listContainer.querySelectorAll('.delete-item-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-id');
          const res = await API.request('deleteNotification', { notificationId: id });
          if (res.success) {
            Toast.show('Notification deleted', 'info');
            this.fetchNotifications().then(() => renderList());
          }
        });
      });
    };

    // Load initial list
    renderList();

    document.getElementById('notif-center-mark-read').addEventListener('click', async () => {
      const res = await API.request('markAllNotificationsRead');
      if (res.success) {
        Toast.show('All notifications marked read', 'success');
        this.fetchNotifications().then(() => renderList());
      }
    });
  },

  // Shared User Profile & Password Change View
  renderProfileView(container) {
    const isVendor = this.user.role === 'VENDOR';
    
    container.innerHTML = `
      <div class="glass-card" style="max-width: 600px; margin: 0 auto;">
        <h2>My Profile</h2>
        <p style="color: var(--text-secondary); font-size: 0.875rem; margin-bottom: 1.5rem;">Manage your login credentials and view system info.</p>
        
        <div style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem; border-bottom: 1px solid var(--border-color); padding-bottom: 1.5rem;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary); font-size: 0.875rem;">Username</span>
            <strong>${this.user.username}</strong>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary); font-size: 0.875rem;">Full Name</span>
            <strong>${this.user.fullName}</strong>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary); font-size: 0.875rem;">Email Address</span>
            <strong>${this.user.email}</strong>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary); font-size: 0.875rem;">Access Level</span>
            <strong class="badge badge-verified">${this.user.role}</strong>
          </div>
          ${isVendor ? `
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-secondary); font-size: 0.875rem;">Vendor Account ID</span>
              <strong>${this.user.vendorId}</strong>
            </div>
          ` : ''}
        </div>

        <form id="change-password-form">
          <h3>Change Security Password</h3>
          <p style="color: var(--text-secondary); font-size: 0.8125rem; margin-bottom: 1rem;">To update, enter current credentials followed by your new password.</p>
          
          <div class="form-group">
            <label class="form-label" for="profile-old-pwd">Current Password</label>
            <input type="password" id="profile-old-pwd" class="form-control" placeholder="Enter current password" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="profile-new-pwd">New Password</label>
            <input type="password" id="profile-new-pwd" class="form-control" placeholder="Enter new password" required minlength="6">
          </div>
          <div class="form-group">
            <label class="form-label" for="profile-confirm-pwd">Confirm New Password</label>
            <input type="password" id="profile-confirm-pwd" class="form-control" placeholder="Confirm new password" required>
          </div>
          
          <button type="submit" class="btn btn-primary" style="margin-top: 1rem;">Update Password</button>
        </form>
      </div>
    `;

    document.getElementById('change-password-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const oldPwd = document.getElementById('profile-old-pwd').value;
      const newPwd = document.getElementById('profile-new-pwd').value;
      const confirmPwd = document.getElementById('profile-confirm-pwd').value;

      if (newPwd !== confirmPwd) {
        Toast.show('New passwords do not match.', 'error');
        return;
      }

      const btn = e.target.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.innerText = 'Updating...';

      const res = await API.request('changePassword', { oldPassword: oldPwd, newPassword: newPwd });
      
      if (res.success) {
        Toast.show('Password updated successfully!', 'success');
        e.target.reset();
      } else {
        Toast.show(res.message || 'Failed to change password.', 'error');
      }
      btn.disabled = false;
      btn.innerText = 'Update Password';
    });
  }
};

// Start SPA Initialization
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
