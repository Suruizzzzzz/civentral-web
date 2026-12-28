/**
 * Civentral Core — Unified Toast & Dialog Notification Utility
 * Single source of truth rendering sharp-cornered DOM toasts (#civToastStack)
 * with 5 semantic types (success, warning, error, info, progress), optional action button,
 * bottom auto-dismiss progress bar, pause-on-hover, and explicit modal fallback via Swal.fire.
 */
(function (root) {
  'use strict';

  var MAX_VISIBLE_TOASTS = 4;
  var KNOWN_TYPES = {
    success: true,
    warning: true,
    error: true,
    danger: true,
    info: true,
    progress: true,
    question: true
  };
  var TITLE_PREFIX_WORDS = {
    success: 'success',
    'export success': 'success',
    'payload copied': 'success',
    'filters reset': 'info',
    error: 'error',
    warning: 'warning',
    notice: 'warning',
    info: 'info',
    information: 'info'
  };
  var TONE_ICONS = {
    success: 'check-circle-2',
    warning: 'alert-triangle',
    error: 'x-circle',
    info: 'info',
    progress: 'loader-2'
  };
  var DEFAULT_TITLES = {
    success: 'Success',
    warning: 'Attention Required',
    error: 'Action Failed',
    info: 'Notice',
    progress: 'Processing'
  };
  var DEFAULT_MODAL_CLASSES = {
    confirmButton: 'rounded-none px-6 py-2 font-medium tracking-wide shadow-none bg-[#1E3A8A] text-white',
    cancelButton: 'rounded-none px-6 py-2 font-medium tracking-wide shadow-none border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
  };

  var toastRegistry = new Map();
  var toastCounter = 0;

  function normalizeType(rawType) {
    var t = String(rawType || '').trim().toLowerCase();
    if (t === 'danger') return 'error';
    if (t === 'question') return 'info';
    if (t === 'success' || t === 'warning' || t === 'error' || t === 'info' || t === 'progress') {
      return t;
    }
    return 'info';
  }

  function truncate(text, maxLen) {
    var limit = typeof maxLen === 'number' && maxLen > 3 ? maxLen : 75;
    var s = String(text === undefined || text === null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!s || s.length <= limit) return s;
    return s.slice(0, limit - 1).replace(/\s+$/, '') + '…';
  }

  function isKnownType(val) {
    return typeof val === 'string' && Object.prototype.hasOwnProperty.call(KNOWN_TYPES, val.trim().toLowerCase());
  }

  /**
   * Derive a contextual title from message content and severity flags.
   */
  function deriveModalTitle(msgStr, isErr, isWarn) {
    var msg = String(msgStr || '');
    if (isErr) {
      if (/conflict|already exist|duplicate/i.test(msg)) return 'Conflict Detected';
      if (/invalid|required|missing|provide/i.test(msg)) return 'Validation Error';
      if (/unauthorized|forbidden|denied|permission/i.test(msg)) return 'Access Denied';
      if (/not found/i.test(msg)) return 'Record Not Found';
      return 'Action Failed';
    }

    if (isWarn) return 'Attention Required';

    if (/created|registered|added/i.test(msg)) return 'Successfully Created';
    if (/updated|modified|saved|changes|discarded/i.test(msg)) return 'Successfully Updated';
    if (/deleted|removed|purged|archived/i.test(msg)) return 'Successfully Removed';
    if (/status|activated|deactivated|enabled|disabled|locked|unlocked|reset/i.test(msg)) return 'Status Updated';
    if (/password|credential/i.test(msg)) return 'Security Updated';
    if (/imported|exported|downloaded|generated|copied/i.test(msg)) return 'Data Transfer Complete';
    if (/approved|endorsed|certified|issued|signed/i.test(msg)) return 'Approved';
    if (/validated|verified|resolved|completed|submitted|assigned|linked|prepared|started|forwarded|released/i.test(msg)) return 'Action Completed';

    return 'Action Completed';
  }

  function inferTypeFromMessage(msg) {
    var lower = String(msg || '').toLowerCase();
    if (/(error|failed|unable|cannot|invalid|rejected|denied|forbidden|not eligible|not found|conflict|already exist|duplicate)/.test(lower)) {
      return 'error';
    }
    if (/(please|required|must|unresolved|warning|blocker|select |enter |allow popups)/.test(lower)) {
      return 'warning';
    }
    if (/(success|saved|completed|submitted|approved|issued|validated|signed|prepared|created|resolved|started|forwarded|released|linked|assigned|updated|downloaded|exported|copied|reset|extended|cleared)/.test(lower)) {
      return 'success';
    }
    return 'info';
  }

  function getDefaultDuration(type, opts) {
    if (opts && typeof opts.duration === 'number') return opts.duration;
    if (opts && typeof opts.timer === 'number') return opts.timer;
    if (opts && opts.persistent === true) return 0;
    if (type === 'success') return 4000;
    if (type === 'info') return 4500;
    // warning, error, and active progress stay visible until dismissed or updated
    return 0;
  }

  /**
   * Normalize object, 3-arg, 2-arg, and legacy title-first call shapes.
   */
  function normalizeInput(arg1, arg2, arg3, arg4) {
    var opts = {};
    var type = 'info';
    var title = '';
    var message = '';

    if (arg1 && typeof arg1 === 'object' && !Array.isArray(arg1)) {
      opts = arg1;
      type = normalizeType(arg1.type || arg1.icon || inferTypeFromMessage(arg1.message || arg1.text || arg1.title || ''));
      title = String(arg1.title || '').trim();
      message = String(arg1.message || arg1.text || arg1.html || '').trim();
    } else {
      if (arg4 && typeof arg4 === 'object') {
        opts = arg4;
      } else if (arg3 && typeof arg3 === 'object') {
        opts = arg3;
      }

      var s1 = arg1 !== undefined && arg1 !== null ? String(arg1).trim() : '';
      var hasLevelArg2 = typeof arg2 === 'boolean' || isKnownType(arg2);
      var hasLevelArg3 = typeof arg3 === 'string' && isKnownType(arg3);

      if (hasLevelArg2) {
        message = s1;
        type = typeof arg2 === 'boolean' ? (arg2 ? 'error' : 'success') : normalizeType(arg2);
        if (typeof arg3 === 'string' && arg3.trim()) {
          title = arg3.trim();
        }
      } else if (hasLevelArg3) {
        title = s1;
        message = arg2 !== undefined && arg2 !== null ? String(arg2).trim() : '';
        type = normalizeType(arg3);
      } else if (typeof arg2 === 'string' && arg2.trim()) {
        var prefixTone = TITLE_PREFIX_WORDS[s1.toLowerCase()];
        if (prefixTone || (opts && opts.allowTitleMessagePair)) {
          title = s1;
          message = arg2.trim();
          type = prefixTone || (/error|failed|invalid|blocked|fail|denied/i.test(s1) ? 'error' : (/warn|notice|attention/i.test(s1) ? 'warning' : 'success'));
        } else {
          message = arg2.trim();
          title = s1;
          type = inferTypeFromMessage(message);
        }
      } else {
        message = s1;
        type = inferTypeFromMessage(message);
      }
    }

    if (type === 'error' && typeof root.sanitizeErrorMessage === 'function') {
      message = root.sanitizeErrorMessage(message, 'An unexpected error occurred. Please try again later.');
    }

    if (!title) {
      if (type === 'progress') title = DEFAULT_TITLES.progress;
      else if (opts.contextualTitle === false) title = DEFAULT_TITLES[type] || 'Notice';
      else title = deriveModalTitle(message, type === 'error', type === 'warning');
    }

    if (message && title.toLowerCase() === message.toLowerCase()) {
      title = DEFAULT_TITLES[type] || 'Notice';
    }

    return {
      id: opts.id ? String(opts.id) : null,
      type: type,
      title: title,
      message: message,
      duration: getDefaultDuration(type, opts),
      action: opts.action && typeof opts.action === 'object' ? opts.action : null,
      progress: typeof opts.progress === 'number' ? Math.max(0, Math.min(100, opts.progress)) : null,
      modal: Boolean(opts.modal),
      html: opts.html || null
    };
  }

  function ensureStack() {
    if (!root.document || !root.document.body) return null;
    var stack = root.document.getElementById('civToastStack');
    if (!stack) {
      stack = root.document.createElement('div');
      stack.id = 'civToastStack';
      stack.className = 'civ-toast-stack';
      stack.setAttribute('aria-live', 'polite');
      stack.setAttribute('aria-atomic', 'false');
      root.document.body.appendChild(stack);
    }
    return stack;
  }

  function stopToastTimer(entry) {
    if (!entry) return;
    if (entry.timerId) {
      clearTimeout(entry.timerId);
      entry.timerId = null;
    }
  }

  function startToastTimer(entry, durationMs) {
    stopToastTimer(entry);
    if (!durationMs || durationMs <= 0) {
      entry.remainingMs = 0;
      return;
    }
    entry.remainingMs = durationMs;
    entry.startedAt = Date.now();
    entry.timerId = setTimeout(function () {
      dismissToast(entry.id);
    }, durationMs);
  }

  function dismissToast(id) {
    var entry = toastRegistry.get(id);
    if (!entry) return;
    stopToastTimer(entry);
    toastRegistry.delete(id);
    if (entry.el) {
      entry.el.classList.add('is-leaving');
      setTimeout(function () {
        if (entry.el && entry.el.parentNode) {
          entry.el.parentNode.removeChild(entry.el);
        }
      }, 160);
    }
  }

  function clearAllToasts() {
    Array.from(toastRegistry.keys()).forEach(dismissToast);
  }

  function renderToastContent(entry, spec) {
    var el = entry.el;
    el.dataset.tone = spec.type;
    el.setAttribute('role', spec.type === 'error' || spec.type === 'warning' ? 'alert' : 'status');
    el.innerHTML = '';

    var row = root.document.createElement('div');
    row.className = 'civ-toast-row';

    var iconBox = root.document.createElement('div');
    iconBox.className = 'civ-toast-icon';
    var iconName = TONE_ICONS[spec.type] || 'info';
    iconBox.innerHTML = '<i data-lucide="' + iconName + '" stroke-width="1.85" class="w-4 h-4 shrink-0" aria-hidden="true"></i>';

    var body = root.document.createElement('div');
    body.className = 'civ-toast-body';

    var titleEl = root.document.createElement('p');
    titleEl.className = 'civ-toast-title';
    titleEl.textContent = spec.title;
    body.appendChild(titleEl);

    if (spec.message) {
      var msgEl = root.document.createElement('p');
      msgEl.className = 'civ-toast-message';
      msgEl.textContent = spec.message;
      body.appendChild(msgEl);
    }

    if (spec.action && spec.action.label) {
      var actionWrap = root.document.createElement('div');
      actionWrap.className = 'civ-toast-action-wrap';
      var actionBtn = root.document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'civ-toast-action-btn';
      actionBtn.textContent = spec.action.label;
      actionBtn.addEventListener('click', function () {
        var cb = spec.action.onClick;
        if (spec.action.dismiss !== false) {
          dismissToast(entry.id);
        }
        if (typeof cb === 'function') {
          cb(entry.id);
        }
      });
      actionWrap.appendChild(actionBtn);
      body.appendChild(actionWrap);
    }

    var closeBtn = root.document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'civ-toast-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.innerHTML = '<i data-lucide="x" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>';
    closeBtn.addEventListener('click', function () {
      dismissToast(entry.id);
    });

    row.appendChild(iconBox);
    row.appendChild(body);
    row.appendChild(closeBtn);
    el.appendChild(row);

    var showTimerBar = spec.duration > 0;
    var isProgressBar = spec.type === 'progress';
    if (showTimerBar || isProgressBar) {
      var track = root.document.createElement('div');
      track.className = 'civ-toast-progress-track';
      var fill = root.document.createElement('div');
      fill.className = 'civ-toast-progress-fill';

      if (showTimerBar) {
        fill.classList.add('is-timed');
        fill.style.animationDuration = spec.duration + 'ms';
      } else if (spec.progress !== null) {
        fill.style.width = spec.progress + '%';
        fill.style.transition = 'width 0.2s ease';
      } else {
        fill.classList.add('is-indeterminate');
      }

      track.appendChild(fill);
      el.appendChild(track);
    }

    if (typeof root.initLucideIcons === 'function') {
      root.initLucideIcons(el);
    } else if (root.lucide && typeof root.lucide.createIcons === 'function') {
      root.lucide.createIcons({ nodes: [el] });
    }
  }

  function evictExcessToasts(stack) {
    while (stack.children.length >= MAX_VISIBLE_TOASTS) {
      var victim = null;
      for (var i = 0; i < stack.children.length; i++) {
        if (stack.children[i].dataset.tone !== 'progress') {
          victim = stack.children[i];
          break;
        }
      }
      victim = victim || stack.children[0];
      if (!victim) break;
      var victimId = victim.dataset.toastId;
      if (victimId) {
        stopToastTimer(toastRegistry.get(victimId));
        toastRegistry.delete(victimId);
      }
      stack.removeChild(victim);
    }
  }

  function openExplicitModal(spec) {
    if (root.Swal && typeof root.Swal.fire === 'function') {
      var cfg = {
        icon: spec.type === 'progress' ? 'info' : spec.type,
        title: spec.title,
        confirmButtonText: 'OK',
        confirmButtonColor: '#1E3A8A',
        customClass: {
          popup: 'rounded-none dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 shadow-2xl',
          title: 'text-base font-bold text-slate-800 dark:text-white',
          htmlContainer: 'text-xs text-slate-600 dark:text-slate-300',
          confirmButton: DEFAULT_MODAL_CLASSES.confirmButton
        }
      };
      if (spec.html) cfg.html = spec.html;
      else if (spec.message) cfg.text = spec.message;
      return root.Swal.fire(cfg);
    }
    if (typeof root.swal === 'function') {
      return root.swal({ title: spec.title, text: spec.message, icon: spec.type, button: 'OK' });
    }
    return null;
  }

  function showToast(arg1, arg2, arg3, arg4) {
    var spec = normalizeInput(arg1, arg2, arg3, arg4);

    if (spec.modal) {
      return openExplicitModal(spec);
    }

    var stack = ensureStack();
    if (!stack) {
      console.warn('[CiventralToast]', spec.title + ':', spec.message);
      return null;
    }

    var id = spec.id || ('civ-toast-' + (++toastCounter));
    if (toastRegistry.has(id)) {
      return updateToast(id, spec);
    }

    evictExcessToasts(stack);

    var el = root.document.createElement('div');
    el.className = 'civ-toast';
    el.dataset.toastId = id;

    var entry = {
      id: id,
      el: el,
      spec: spec,
      timerId: null,
      remainingMs: spec.duration,
      startedAt: 0
    };

    el.addEventListener('mouseenter', function () {
      if (entry.timerId && entry.remainingMs > 0) {
        clearTimeout(entry.timerId);
        entry.timerId = null;
        entry.remainingMs = Math.max(0, entry.remainingMs - (Date.now() - entry.startedAt));
      }
    });

    el.addEventListener('mouseleave', function () {
      if (!el.classList.contains('is-leaving') && entry.remainingMs > 0 && toastRegistry.has(id)) {
        startToastTimer(entry, entry.remainingMs);
      }
    });

    toastRegistry.set(id, entry);
    renderToastContent(entry, spec);
    stack.appendChild(el);
    startToastTimer(entry, spec.duration);
    return id;
  }

  function updateToast(id, patch) {
    var entry = toastRegistry.get(id);
    if (!entry) {
      return showToast(Object.assign({}, patch, { id: id }));
    }

    var nextOpts = Object.assign({}, entry.spec, patch || {});
    if (patch && patch.type && patch.type !== 'progress' && patch.duration === undefined && patch.timer === undefined && patch.persistent === undefined) {
      nextOpts.duration = getDefaultDuration(normalizeType(patch.type), { persistent: false });
    }
    var nextSpec = normalizeInput(nextOpts);
    entry.spec = nextSpec;

    entry.el.classList.remove('is-leaving');
    renderToastContent(entry, nextSpec);
    startToastTimer(entry, nextSpec.duration);
    return id;
  }

  root.ToastUtils = {
    deriveModalTitle: deriveModalTitle,
    truncate: truncate,
    showToast: showToast,
    update: updateToast,
    dismiss: dismissToast,
    clearAll: clearAllToasts
  };
  root.deriveModalTitle = deriveModalTitle;
  root.showToast = showToast;

  // Legacy swal() compatibility bridge for scripts calling swal(...) directly
  root.swal = function (arg1, arg2, arg3) {
    if (arg1 && typeof arg1 === 'object') {
      var iconType = arg1.icon || (arg1.type === 'error' ? 'error' : 'success');
      var isErr = iconType === 'error';
      var isWarn = iconType === 'warning';
      var textMsg = arg1.text || '';
      var derivedTitle = arg1.title || deriveModalTitle(textMsg, isErr, isWarn);
      if (root.Swal && typeof root.Swal.fire === 'function') {
        root.Swal.fire({
          title: derivedTitle,
          text: textMsg,
          icon: iconType,
          confirmButtonText: arg1.confirmButtonText || 'OK',
          confirmButtonColor: '#1E3A8A',
          customClass: {
            popup: 'rounded-none dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 shadow-2xl',
            confirmButton: 'rounded-none px-6 py-2 font-medium tracking-wide shadow-none bg-[#1E3A8A] text-white',
            cancelButton: 'rounded-none px-6 py-2 font-medium tracking-wide shadow-none border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
          }
        });
      }
    } else {
      showToast(arg2 || arg1, arg3 || false);
    }
  };
})(typeof window !== 'undefined' ? window : this);
