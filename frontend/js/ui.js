/**
 * AnnadataAI - UI Helpers, Notifications, Markdown Formatting & Mobile Menu
 */

const ui = {
  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  },

  /**
   * Safely formats assistant markdown (**bold**, *italic*, bullets, newlines) into crisp HTML
   */
  formatChatMarkdown(rawText) {
    if (!rawText) return '';
    let safe = this.escapeHtml(rawText);
    // Bold **text**
    safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Italic *text*
    safe = safe.replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>');
    // Line breaks
    safe = safe.replace(/\n/g, '<br>');
    return safe;
  },

  showToast(message, type = 'success', durationMs = 4000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = '✔';
    if (type === 'error') icon = '✖';
    if (type === 'warning') icon = '⚠';
    if (type === 'info') icon = 'ℹ';

    toast.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.6rem;">
        <span style="font-weight: bold;">${icon}</span>
        <span>${this.escapeHtml(message)}</span>
      </div>
      <button onclick="this.parentElement.remove()" style="background: none; border: none; cursor: pointer; color: inherit; font-size: 1.15rem; line-height: 1;">&times;</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, durationMs);
  },

  showLoading(message = 'Processing request... कृपया प्रतीक्षा करें...') {
    let loader = document.getElementById('global-loading-overlay');
    if (!loader) {
      loader = document.createElement('div');
      loader.id = 'global-loading-overlay';
      loader.className = 'loading-overlay';
      document.body.appendChild(loader);
    }

    loader.innerHTML = `
      <div class="spinner spinner-primary" style="width: 48px; height: 48px; margin-bottom: 1rem;"></div>
      <h3 style="color: var(--primary-dark); font-weight: 700; margin-bottom: 0.25rem;">AnnadataAI</h3>
      <p style="color: var(--text-muted); font-size: 0.95rem;">${this.escapeHtml(message)}</p>
    `;
    loader.style.display = 'flex';
  },

  hideLoading() {
    const loader = document.getElementById('global-loading-overlay');
    if (loader) {
      loader.style.display = 'none';
    }
  },

  formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  renderConfidenceBadge(tier, score) {
    const t = String(tier || '').toUpperCase();
    const pct = (Number(score || 0) * 100).toFixed(1);
    if (t === 'HIGH' || t === 'DEFINITIVE_PREDICTION') {
      return `<span class="badge badge-success">High Confidence (${pct}%)</span>`;
    } else if (t === 'MEDIUM' || t === 'UNCERTAIN_PREDICTION' || t === 'UNCERTAIN') {
      return `<span class="badge badge-warning">Medium / Moderate (${pct}%)</span>`;
    } else {
      return `<span class="badge badge-danger">Low / Unreliable (${pct}%)</span>`;
    }
  },

  renderSeverityBadge(category, pct) {
    const cat = String(category || '').toLowerCase();
    const formattedPct = typeof pct === 'number' ? `${pct.toFixed(1)}%` : '';
    if (cat === 'low') {
      return `<span class="badge badge-success">Low Severity (${formattedPct})</span>`;
    } else if (cat === 'moderate') {
      return `<span class="badge badge-warning">Moderate Severity (${formattedPct})</span>`;
    } else if (cat === 'high') {
      return `<span class="badge badge-danger">High Severity (${formattedPct})</span>`;
    } else {
      return `<span class="badge badge-info">Healthy Crop</span>`;
    }
  },

  // Notification Subsystem Helpers
  notificationsCache: [],
  unreadNotificationsCount: 0,

  async fetchNotifications() {
    if (!api.getToken()) return;
    try {
      const res = await api.get('/api/notifications?limit=10');
      this.notificationsCache = res.notifications || [];
      this.unreadNotificationsCount = res.unreadCount || 0;
      this.updateNotificationBadge();
      this.renderNotificationList();
    } catch (err) {
      console.warn('Failed to load notifications:', err.message);
    }
  },

  updateNotificationBadge() {
    const badge = document.getElementById('notification-badge');
    if (!badge) return;
    if (this.unreadNotificationsCount > 0) {
      badge.textContent = this.unreadNotificationsCount > 99 ? '99+' : this.unreadNotificationsCount;
      badge.style.display = 'block';
    } else {
      badge.style.display = 'none';
    }
  },

  toggleNotifications() {
    const dropdown = document.getElementById('notification-dropdown');
    if (!dropdown) return;
    if (dropdown.style.display === 'block') {
      dropdown.style.display = 'none';
    } else {
      dropdown.style.display = 'block';
      this.renderNotificationList();
    }
  },

  renderNotificationList() {
    const listContainer = document.getElementById('notification-items-container');
    if (!listContainer) return;

    if (!this.notificationsCache || this.notificationsCache.length === 0) {
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 1.5rem 0.5rem; color: var(--text-muted); font-size: 0.85rem;">
          🔔 No notifications at this time
        </div>
      `;
      return;
    }

    listContainer.innerHTML = this.notificationsCache.map(n => {
      let icon = '📢';
      if (n.type === 'expert_assignment') icon = '👨‍🔬';
      if (n.type === 'info_requested') icon = '❓';
      if (n.type === 'review_completed') icon = '✅';
      if (n.type === 'weather_alert') icon = '🌦';

      const unreadStyle = !n.isRead ? 'background: var(--primary-surface); font-weight: 600;' : 'background: transparent;';
      return `
        <div onclick="ui.handleNotificationClick('${n._id}', '${n.referenceId || ''}', '${n.type}')" 
             style="padding: 0.65rem 0.75rem; border-bottom: 1px solid var(--border-color); border-radius: var(--radius-sm); cursor: pointer; transition: background 0.2s; ${unreadStyle}">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem;">
            <div style="display: flex; gap: 0.5rem; align-items: flex-start;">
              <span style="font-size: 1.1rem;">${icon}</span>
              <div>
                <div style="font-size: 0.85rem; color: var(--text-main);">${this.escapeHtml(n.title)}</div>
                <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.15rem;">${this.escapeHtml(n.message)}</div>
              </div>
            </div>
            ${!n.isRead ? '<span style="width: 8px; height: 8px; border-radius: 50%; background: var(--primary); margin-top: 4px; flex-shrink: 0;"></span>' : ''}
          </div>
          <div style="font-size: 0.7rem; color: var(--text-muted); text-align: right; margin-top: 0.25rem;">
            ${ui.formatDate(n.createdAt)}
          </div>
        </div>
      `;
    }).join('');
  },

  async handleNotificationClick(notificationId, referenceId, type) {
    try {
      await api.put(`/api/notifications/${notificationId}/read`, {});
      this.unreadNotificationsCount = Math.max(0, this.unreadNotificationsCount - 1);
      this.updateNotificationBadge();
    } catch (e) {
      console.warn(e);
    }

    const dropdown = document.getElementById('notification-dropdown');
    if (dropdown) dropdown.style.display = 'none';

    if (referenceId) {
      if (type === 'review_completed' || type === 'info_requested' || type === 'expert_assignment') {
        const user = auth.getUser();
        if (user && user.role === 'expert') {
          window.location.href = `expert-review.html?id=${referenceId}`;
        } else {
          window.location.href = `history.html`;
        }
      }
    }
  },

  async markAllNotificationsRead() {
    try {
      await api.put('/api/notifications/read-all', {});
      this.unreadNotificationsCount = 0;
      this.notificationsCache.forEach(n => n.isRead = true);
      this.updateNotificationBadge();
      this.renderNotificationList();
      this.showToast('All notifications marked as read', 'success');
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }
};

function toggleMobileMenu() {
  const menu = document.querySelector('.nav-menu');
  if (menu) {
    menu.classList.toggle('mobile-open');
  }
}

// Shared English/Hindi/Hinglish language control for every frontend page.
const annadataLanguage = {
  current: localStorage.getItem('annadata-language') || 'hinglish',
  translations: {
    'Home': 'होम',
    'Home / होम': 'होम',
    'Welcome to AnnadataAI': 'अन्नदाता एआई में आपका स्वागत है',
    'Crop Health': 'फसल स्वास्थ्य',
    'Crop Name': 'फसल का नाम',
    'Crop Type': 'फसल का प्रकार',
    'Plot Name': 'खेत का नाम',
    'Area': 'क्षेत्र',
    'State': 'राज्य',
    'District': 'जिला',
    'Village': 'गांव',
    'Disease': 'रोग',
    'Severity': 'गंभीरता',
    'Confidence': 'विश्वसनीयता',
    'Diagnosis': 'निदान',
    'Treatment': 'उपचार',
    'Recovery': 'सुधार',
    'History': 'इतिहास',
    'Recommendations': 'सुझाव',
    'Weather': 'मौसम',
    'Temperature': 'तापमान',
    'Humidity': 'नमी',
    'Rainfall': 'वर्षा',
    'Expert': 'विशेषज्ञ',
    'Expert Review': 'विशेषज्ञ समीक्षा',
    'Request Expert': 'विशेषज्ञ से सलाह लें',
    'Upload Image': 'चित्र अपलोड करें',
    'Choose File': 'फाइल चुनें',
    'Analyze': 'विश्लेषण करें',
    'Success': 'सफल',
    'Failed': 'असफल',
    'Pending': 'लंबित',
    'Completed': 'पूर्ण',
    'No data available': 'कोई डेटा उपलब्ध नहीं है',
    'Please wait': 'कृपया प्रतीक्षा करें',
    'Something went wrong': 'कुछ गलत हो गया',
    'Try Again': 'फिर प्रयास करें',
    'Dashboard': 'डैशबोर्ड',
    'Dashboard / डैशबोर्ड': 'डैशबोर्ड',
    'Scan': 'जांच',
    'Scan Leaf': 'पत्ता जांचें',
    'Scan Leaf / फोटो जांचें': 'पत्ता जांचें',
    'Scan Crop / जांच करें': 'फसल जांचें',
    'History': 'इतिहास',
    'History / इतिहास': 'इतिहास',
    'Agri Hub': 'कृषि केंद्र',
    'Agri Hub / उपचार': 'कृषि केंद्र',
    'Disease Atlas': 'रोग सूची',
    'Kisan Sahayak': 'किसान सहायक',
    'Kisan Sahayak 🤖': 'किसान सहायक 🤖',
    'Sahayak': 'सहायक',
    'Login': 'लॉगिन',
    'Login / लॉगिन': 'लॉगिन',
    'Register': 'पंजीकरण',
    'Register / पंजीकरण': 'पंजीकरण',
    'Logout': 'लॉगआउट',
    'Welcome,': 'स्वागत है,',
    'Notifications': 'सूचनाएं',
    'Notifications / सूचनाएं': 'सूचनाएं',
    'Mark all read': 'सभी पढ़ी गई',
    'Loading...': 'लोड हो रहा है...',
    'Add Crop Plot / नया खेत': 'नया खेत जोड़ें',
    'Scan New Leaf / फोटो जांचें': 'नई पत्ती जांचें',
    'AI Crop Disease Scanner': 'एआई फसल रोग स्कैनर',
    'Roggrast patte ka spasht photo upload kare': 'रोगग्रस्त पत्ते का स्पष्ट फोटो अपलोड करें',
    'Instant diagnosis in seconds': 'कुछ सेकंड में तुरंत निदान',
    'Select Affected Plot / प्रभावित खेत चुनें': 'प्रभावित खेत चुनें',
    'Loading your registered plots...': 'आपके पंजीकृत खेत लोड हो रहे हैं...',
    'Leaf Photograph / पत्ते का फोटो': 'पत्ते का फोटो',
    'Click to Capture or Select Leaf Photo': 'फोटो खींचने या पत्ती का फोटो चुनने पर क्लिक करें',
    'Take Photo With Camera': 'कैमरे से फोटो लें',
    'Choose from Gallery': 'गैलरी से चुनें',
    'Farmer Observations / आपकी टिप्पणियां (Optional)': 'किसान टिप्पणियां (वैकल्पिक)',
    'Analyze Leaf With AI / एआई जांच शुरू करें': 'एआई से पत्ती का विश्लेषण करें',
    'Uploading & analyzing leaf...': 'पत्ती अपलोड और जांच हो रही है...',
    'No notifications at this time': 'इस समय कोई सूचना नहीं है',
    'All notifications marked as read': 'सभी सूचनाओं को पढ़ा हुआ चिह्नित किया गया',
    'Processing request... कृपया प्रतीक्षा करें...': 'अनुरोध संसाधित हो रहा है... कृपया प्रतीक्षा करें...',
    'Password': 'पासवर्ड',
    'Email': 'ईमेल',
    'Phone Number': 'मोबाइल नंबर',
    'Full Name': 'पूरा नाम',
    'Submit': 'जमा करें',
    'Save': 'सेव करें',
    'Cancel': 'रद्द करें',
    'Next': 'आगे',
    'Back': 'पीछे',
    'Search': 'खोजें',
    'Status': 'स्थिति',
    'Details': 'विवरण',
    'Close': 'बंद करें',
    'Refresh': 'रीफ्रेश करें',
    'View': 'देखें',
    'Edit': 'संपादित करें',
    'Delete': 'हटाएं',
    'Retry': 'दोबारा प्रयास करें',
    'English': 'English',
    'हिन्दी': 'हिन्दी'
  },
  originalText: new WeakMap(),
  originalPlaceholder: new WeakMap(),

  containsDevanagari(text) {
    return /[\u0900-\u097F]/.test(text);
  },

  mixedTextForMode(original) {
    if (this.current === 'hinglish') return original;

    const separators = [' / ', ' • ', ' — ', ' - '];
    let parts = [original];

    for (const separator of separators) {
      if (original.includes(separator)) {
        parts = original.split(separator);
        break;
      }
    }

    if (parts.length > 1) {
      if (this.current === 'en') {
        const englishPart = parts.find(part => !this.containsDevanagari(part));
        return englishPart ? englishPart.trim() : '';
      }
      const hindiPart = parts.find(part => this.containsDevanagari(part));
      return hindiPart ? hindiPart.trim() : '';
    }

    const trimmed = original.trim();
    if (this.current === 'en') {
      if (this.containsDevanagari(trimmed)) return '';
      return trimmed;
    }

    if (this.translations[trimmed]) return this.translations[trimmed];
    if (this.containsDevanagari(trimmed)) return trimmed;
    return trimmed;
  },

  translatePage() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!this.originalText.has(node)) this.originalText.set(node, node.nodeValue);
      const original = this.originalText.get(node);
      node.nodeValue = this.mixedTextForMode(original);
    }

    document.querySelectorAll('[placeholder]').forEach(element => {
      if (!this.originalPlaceholder.has(element)) {
        this.originalPlaceholder.set(element, element.getAttribute('placeholder'));
      }
      const original = this.originalPlaceholder.get(element);
      element.setAttribute('placeholder', this.mixedTextForMode(original));
    });
    document.documentElement.lang = this.current === 'hi' ? 'hi' : this.current === 'hinglish' ? 'hi-IN' : 'en';
  },

  setLanguage(language) {
    this.current = language;
    localStorage.setItem('annadata-language', language);
    document.querySelectorAll('.language-option').forEach(button => {
      button.classList.toggle('active', button.dataset.language === language);
      button.setAttribute('aria-pressed', button.dataset.language === language ? 'true' : 'false');
    });
    this.translatePage();
  },

  injectControl() {
    const navContainer = document.querySelector('.nav-container');
    if (!navContainer || document.getElementById('language-switcher')) return;

    const switcher = document.createElement('div');
    switcher.id = 'language-switcher';
    switcher.className = 'language-switcher';
    switcher.setAttribute('aria-label', 'Choose website language');
    switcher.innerHTML = `
      <button type="button" class="language-option" data-language="en" aria-label="View in English">EN</button>
      <button type="button" class="language-option" data-language="hi" aria-label="हिन्दी में देखें">हिंदी</button>
      <button type="button" class="language-option" data-language="hinglish" aria-label="View in Hinglish">Hinglish</button>
    `;

    const menuToggle = navContainer.querySelector('.menu-toggle');
    navContainer.insertBefore(switcher, menuToggle || null);
    switcher.querySelectorAll('.language-option').forEach(button => {
      button.addEventListener('click', () => this.setLanguage(button.dataset.language));
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  annadataLanguage.injectControl();
  annadataLanguage.setLanguage(annadataLanguage.current);

  const languageObserver = new MutationObserver(() => {
    languageObserver.disconnect();
    annadataLanguage.translatePage();
    languageObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  });
  languageObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
});

window.toggleMobileMenu = toggleMobileMenu;
window.ui = ui;
