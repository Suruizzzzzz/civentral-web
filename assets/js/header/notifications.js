// CIVENTRAL Notification Management Module
window.civNotif = window.civNotif || {};

(function () {
  const basePath = (typeof window.civentralBasePath !== 'undefined') ? window.civentralBasePath : '../';
  const API_MAX_LIMIT = 100;
  const PAGE_SIZE = 25;

  let closeTimer = null;

  window.civNotif = {
    unreadCount: 0,
    notifications: [],
    visibleLimit: PAGE_SIZE,
    pollingInterval: null,

    init() {
      this.fetchCount();
      if (this.pollingInterval) clearInterval(this.pollingInterval);
      this.pollingInterval = setInterval(() => this.fetchCount(), 60000);

      if (!window.__civNotifEventsBound) {
        window.__civNotifEventsBound = true;

        // Close on outside click
        document.addEventListener('click', (e) => {
          const dropdown = document.getElementById('notifDropdownMenu');
          const btn = document.getElementById('notifDropdownBtn');
          if (!dropdown || dropdown.classList.contains('hidden')) return;
          if (!dropdown.contains(e.target) && (!btn || !btn.contains(e.target))) {
            this.closeDropdown(false);
          }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
          if (e.key !== 'Escape') return;
          const dropdown = document.getElementById('notifDropdownMenu');
          const btn = document.getElementById('notifDropdownBtn');
          if (!dropdown || dropdown.classList.contains('hidden')) return;
          const focusInside = dropdown.contains(document.activeElement) || (btn && btn.contains(document.activeElement));
          this.closeDropdown(focusInside);
        });
      }
    },

    async fetchCount() {
      try {
        const res = await fetch(basePath + 'api/employee/notifications.php?action=unread_count');
        const data = await res.json();
        if (data.status === 'success') {
          this.unreadCount = parseInt(data.count, 10) || 0;
          this.updateBadge();
          this.updateSummary();
        }
      } catch (err) {
        console.error('Failed to fetch unread count:', err);
      }
    },

    updateBadge() {
      const badge = document.getElementById('notifBadge');
      if (!badge) return;
      if (this.unreadCount > 0) {
        badge.innerText = this.unreadCount > 99 ? '99+' : String(this.unreadCount);
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    },

    updateSummary() {
      const summaryEl = document.getElementById('notifHeaderSummary');
      if (!summaryEl) return;
      const totalLoaded = this.notifications.length;
      if (this.unreadCount > 0) {
        if (totalLoaded > 0 && this.unreadCount > totalLoaded && totalLoaded >= API_MAX_LIMIT) {
          summaryEl.textContent = `${this.unreadCount.toLocaleString()} unread • Latest ${totalLoaded}`;
        } else {
          summaryEl.textContent = `${this.unreadCount.toLocaleString()} unread`;
        }
      } else if (totalLoaded > 0) {
        summaryEl.textContent = `${totalLoaded} total`;
      } else {
        summaryEl.textContent = '';
      }
    },

    isOpen() {
      const dropdown = document.getElementById('notifDropdownMenu');
      return !!(dropdown && !dropdown.classList.contains('hidden') && dropdown.classList.contains('is-open'));
    },

    async toggle(event) {
      if (event) event.stopPropagation();
      const dropdown = document.getElementById('notifDropdownMenu');
      if (!dropdown) return;

      if (!this.isOpen()) {
        if (typeof window.closeProfileDropdown === 'function') {
          window.closeProfileDropdown(false);
        }
        this.visibleLimit = PAGE_SIZE;
        this.openDropdown();
        await Promise.all([this.fetchCount(), this.loadNotificationsList()]);
      } else {
        this.closeDropdown(false);
      }
    },

    openDropdown() {
      const dropdown = document.getElementById('notifDropdownMenu');
      const btn = document.getElementById('notifDropdownBtn');
      if (!dropdown) return;

      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }

      dropdown.classList.remove('hidden');
      void dropdown.offsetWidth;
      requestAnimationFrame(() => {
        dropdown.classList.add('is-open');
      });

      if (btn) btn.setAttribute('aria-expanded', 'true');
    },

    closeDropdown(restoreFocus = false) {
      const dropdown = document.getElementById('notifDropdownMenu');
      const btn = document.getElementById('notifDropdownBtn');
      if (!dropdown || dropdown.classList.contains('hidden')) {
        if (btn) btn.setAttribute('aria-expanded', 'false');
        return;
      }

      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }

      dropdown.classList.remove('is-open');
      if (btn) btn.setAttribute('aria-expanded', 'false');

      const finishClose = () => {
        if (closeTimer) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
        dropdown.removeEventListener('transitionend', onTransitionEnd);
        if (!dropdown.classList.contains('is-open')) {
          dropdown.classList.add('hidden');
        }
      };

      const onTransitionEnd = (ev) => {
        if (ev.target === dropdown) finishClose();
      };

      dropdown.addEventListener('transitionend', onTransitionEnd);
      closeTimer = setTimeout(finishClose, 200);

      if (restoreFocus && btn) {
        btn.focus();
      }
    },

    async loadNotificationsList() {
      const container = document.getElementById('notifItemsContainer');
      const loadMoreBtn = document.getElementById('notifLoadMoreBtn');
      if (!container) return;

      if (loadMoreBtn) loadMoreBtn.classList.add('hidden');

      try {
        const res = await fetch(`${basePath}api/employee/notifications.php?action=list&limit=${API_MAX_LIMIT}`);
        const data = await res.json();

        if (data.status === 'success' && Array.isArray(data.notifications)) {
          this.notifications = data.notifications;

          // Keep badge synced with loaded dataset when API cap (100) was not reached
          if (this.notifications.length < API_MAX_LIMIT) {
            const unreadInList = this.notifications.filter(n => n.notification_status === 'Unread').length;
            if (this.unreadCount !== unreadInList) {
              this.unreadCount = unreadInList;
              this.updateBadge();
            }
          }

          this.updateSummary();
          this.renderList();
        } else {
          this.notifications = [];
          this.updateSummary();
          container.innerHTML = `
            <div class="py-10 px-4 text-center text-slate-400 dark:text-slate-500">
              <i class="fa-solid fa-bell-slash text-xl mb-1.5 opacity-55"></i>
              <p class="text-xs font-semibold">Failed to load notifications</p>
            </div>
          `;
        }
      } catch (err) {
        console.error('Failed to load notifications list:', err);
        this.notifications = [];
        this.updateSummary();
        container.innerHTML = `
          <div class="py-10 px-4 text-center text-slate-400 dark:text-slate-500">
            <i class="fa-solid fa-triangle-exclamation text-xl mb-1.5 text-rose-500"></i>
            <p class="text-xs font-semibold">Connection error loading notifications</p>
          </div>
        `;
      }
    },

    loadMore(event) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      this.visibleLimit += PAGE_SIZE;
      this.renderList(true);
    },

    renderList(preserveScroll = false) {
      const container = document.getElementById('notifItemsContainer');
      const loadMoreBtn = document.getElementById('notifLoadMoreBtn');
      const footerMeta = document.getElementById('notifFooterMeta');
      if (!container) return;

      const prevScrollTop = preserveScroll ? container.scrollTop : 0;

      if (this.notifications.length === 0) {
        if (loadMoreBtn) loadMoreBtn.classList.add('hidden');
        if (footerMeta) footerMeta.classList.add('hidden');
        container.innerHTML = `
          <div class="py-8 px-4 text-center text-slate-400 dark:text-slate-500 shrink-0">
            <i class="fa-solid fa-bell-slash text-base mb-1 opacity-60"></i>
            <p class="text-[11px] font-semibold text-slate-600 dark:text-slate-300">You're all caught up</p>
            <p class="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">No recent notifications found.</p>
          </div>
        `;
        return;
      }

      const visibleItems = this.notifications.slice(0, this.visibleLimit);
      const remainingLoaded = this.notifications.length - visibleItems.length;

      container.innerHTML = '';
      visibleItems.forEach(notif => {
        container.appendChild(this.buildNotificationItem(notif));
      });

      if (loadMoreBtn) {
        if (remainingLoaded > 0) {
          loadMoreBtn.textContent = `Load more (${remainingLoaded})`;
          loadMoreBtn.classList.remove('hidden');
        } else {
          loadMoreBtn.classList.add('hidden');
        }
      }

      if (footerMeta) {
        if (this.unreadCount > this.notifications.length && this.notifications.length >= API_MAX_LIMIT) {
          footerMeta.textContent = `Latest ${API_MAX_LIMIT} of ${this.unreadCount.toLocaleString()} unread`;
          footerMeta.classList.remove('hidden');
        } else if (visibleItems.length < this.notifications.length) {
          footerMeta.textContent = `${visibleItems.length}/${this.notifications.length}`;
          footerMeta.classList.remove('hidden');
        } else {
          footerMeta.classList.add('hidden');
        }
      }

      if (preserveScroll) {
        container.scrollTop = prevScrollTop;
      }
    },

    buildNotificationItem(notif) {
      const isUnread = notif.notification_status === 'Unread';
      const div = document.createElement('div');

      div.className = `civ-notif-item px-3 py-2 flex items-start gap-2.5 cursor-pointer select-none relative ${
        isUnread ? 'is-unread' : ''
      }`;

      const priorityColors = this.getPriorityColors(notif.priority);
      const avatarSrc = notif.actor_pic && notif.actor_pic !== 'default-avatar.png'
        ? basePath + notif.actor_pic
        : null;

      const esc = window.escapeHtml || (s => s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : '');

      let leftIconHTML = '';
      if (avatarSrc) {
        leftIconHTML = `<img src="${esc(avatarSrc)}" alt="Actor avatar" class="h-7 w-7 rounded-none object-cover border border-slate-200 dark:border-slate-700 shrink-0 mt-0.5">`;
      } else {
        const initials = ((notif.actor_first || 'U')[0] + (notif.actor_last || 'S')[0]).toUpperCase();
        leftIconHTML = `
          <div class="h-7 w-7 rounded-none bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-[10px] shrink-0 mt-0.5">
            ${esc(initials)}
          </div>
        `;
      }

      const routePage = this.getAuditRoute(notif);
      const auditId = notif.audit_id || '';
      const actionUrl = `${basePath}pages/audit/${routePage}?audit_id=${encodeURIComponent(auditId)}`;

      const actorName = (notif.actor_first || notif.actor_last)
        ? `${notif.actor_first || ''} ${notif.actor_last || ''}`.trim()
        : 'System User';

      div.innerHTML = `
        ${leftIconHTML}
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2">
            <span class="${isUnread ? 'font-semibold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-200'} text-[12px] truncate leading-tight" title="${esc(notif.title)}">${esc(notif.title)}</span>
            <span class="px-1 py-px rounded-none text-[9px] font-semibold uppercase shrink-0 tracking-wider leading-tight ${priorityColors.badge}">
              ${esc(notif.priority)}
            </span>
          </div>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug line-clamp-1" title="${esc(notif.message)}">${esc(notif.message)}</p>
          <div class="flex items-center justify-between gap-2 mt-1 text-[10px] leading-none">
            <span class="text-slate-500 dark:text-slate-400 font-medium truncate">${esc(actorName)}</span>
            <div class="flex items-center gap-1.5 shrink-0">
              <span class="text-slate-400 dark:text-slate-500 tabular-nums">${esc(this.timeAgo(notif.created_at))}</span>
              <span class="text-slate-300 dark:text-slate-700" aria-hidden="true">&middot;</span>
              <a href="${actionUrl}" onclick="window.civNotif.handleItemClick(event, ${Number(notif.notification_id)}, '${actionUrl}')"
                 class="text-[#1E3A8A] dark:text-[#93C5FD] hover:underline font-semibold transition inline-flex items-center gap-0.5">
                <span>View log</span>
                <i class="fa-solid fa-arrow-right text-[8px]" aria-hidden="true"></i>
              </a>
            </div>
          </div>
        </div>
      `;

      div.addEventListener('click', (ev) => {
        if (ev.target.closest('a')) return;
        this.handleItemClick(ev, Number(notif.notification_id), actionUrl);
      });

      return div;
    },

    getPriorityColors(priority) {
      switch (priority) {
        case 'Critical':
          return { badge: 'bg-transparent text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-800/80' };
        case 'High':
          return { badge: 'bg-transparent text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800/80' };
        case 'Normal':
        default:
          return { badge: 'bg-transparent text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700' };
      }
    },

    getAuditRoute(notif) {
      const action = (notif.action_name || '').toLowerCase();
      const table = (notif.target_table || '').toLowerCase();

      if (action.includes('login') || action.includes('logout') || action.includes('2fa') || action.includes('session') || table === 'login_history') {
        return 'login-history.php';
      }

      const mutationKeywords = ['create', 'edit', 'update', 'delete', 'archive', 'restore', 'mutation', 'change'];
      const isMutation = mutationKeywords.some(keyword => action.includes(keyword)) || ['users', 'departments', 'positions', 'roles', 'citizen_users'].includes(table);

      if (isMutation && !action.includes('matrix') && !action.includes('permissions')) {
        return 'data-changes.php';
      }

      return 'user-activities.php';
    },

    async handleItemClick(event, notifId, targetUrl) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }

      const targetItem = this.notifications.find(n => Number(n.notification_id) === Number(notifId));
      if (targetItem && targetItem.notification_status === 'Unread') {
        targetItem.notification_status = 'Read';
        this.unreadCount = Math.max(0, this.unreadCount - 1);
        this.updateBadge();
        this.updateSummary();
      }

      try {
        await fetch(basePath + 'api/employee/notifications.php?action=mark_read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notification_id: notifId }),
          keepalive: true
        });
      } catch (err) {
        console.error('Failed to mark notification as read:', err);
      }

      this.closeDropdown(false);
      window.location.href = targetUrl;
    },

    async markAllRead(event) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }

      try {
        const res = await fetch(basePath + 'api/employee/notifications.php?action=mark_all_read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        const data = await res.json();

        if (data.status === 'success') {
          this.unreadCount = 0;
          this.notifications.forEach(n => { n.notification_status = 'Read'; });
          this.updateBadge();
          this.updateSummary();
          this.renderList(true);

          if (window.showToast) {
            window.showToast('Success', 'All notifications marked as read.');
          }
        }
      } catch (err) {
        console.error('Failed to mark all as read:', err);
      }
    },

    timeAgo(dateStr) {
      if (!dateStr) return 'N/A';

      const cleaned = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T') + '+08:00';
      const created = new Date(cleaned);
      const now = new Date();

      const seconds = Math.floor((now - created) / 1000);
      if (seconds < 5) return 'Just now';
      if (seconds < 60) return seconds + 's ago';

      const minutes = Math.floor(seconds / 60);
      if (minutes < 60) return minutes + 'm ago';

      const hours = Math.floor(minutes / 60);
      if (hours < 24) return hours + 'h ago';

      const days = Math.floor(hours / 24);
      if (days === 1) return 'Yesterday';
      if (days < 7) return days + 'd ago';

      return created.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.civNotif.init());
  } else {
    window.civNotif.init();
  }
})();
