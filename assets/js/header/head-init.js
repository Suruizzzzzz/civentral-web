/**
 * Early Header Head Initialization: Theme FOUC Guard & Lucide Icon Hydration
 * Loaded synchronously inside <head> via includes/header.php.
 */
(function (root) {
  'use strict';

  try {
    if (root.localStorage && root.localStorage.getItem('civentral_theme') === 'dark') {
      root.document.documentElement.classList.add('dark');
    } else {
      root.document.documentElement.classList.remove('dark');
    }
  } catch (e) {
    // Ignore storage access errors
  }

  root.initLucideIcons = function (targetRoot) {
    if (!root.lucide || typeof root.lucide.createIcons !== 'function') return;
    if (root._lucideRendering) return;
    root._lucideRendering = true;
    try {
      var target = targetRoot || root.document;
      if (target && target !== root.document && typeof target.querySelectorAll === 'function') {
        var nodes = target.querySelectorAll('i[data-lucide]');
        if (!nodes.length) return;
      }
      root.lucide.createIcons();
    } catch (e) {
      // Ignore transient DOM mutation errors
    } finally {
      root._lucideRendering = false;
    }
  };

  var timer = null;
  var observerStarted = false;

  function startLucideObserver() {
    if (observerStarted || typeof MutationObserver !== 'function' || !root.document.body) return;
    observerStarted = true;
    var obs = new MutationObserver(function (mutations) {
      if (root._lucideRendering) return;
      var hasNewLucide = false;
      for (var i = 0; i < mutations.length; i++) {
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (n.nodeType === 1 && ((n.tagName === 'I' && n.hasAttribute && n.hasAttribute('data-lucide')) || (n.querySelector && n.querySelector('i[data-lucide]')))) {
            hasNewLucide = true;
            break;
          }
        }
        if (hasNewLucide) break;
      }
      if (!hasNewLucide) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        root.initLucideIcons(root.document);
      }, 16);
    });
    obs.observe(root.document.body, { childList: true, subtree: true });
  }

  if (root.document.readyState === 'loading') {
    root.document.addEventListener('DOMContentLoaded', function () {
      root.initLucideIcons(root.document);
      startLucideObserver();
    });
  } else {
    root.initLucideIcons(root.document);
    startLucideObserver();
  }
})(typeof window !== 'undefined' ? window : this);
