/* Experience Hub — day/night theme, hashi-co toggle ported exactly.
 *
 * Dark-first: no stored preference means dark. Stored preference wins.
 * The toggle is ONE svg: disc (.thd) + rays (.thr) + mask circle (.thc)
 * that slides in to cut the crescent (see tokens.css). The button gets
 * class .moon when the theme is dark — same as hashi-co.
 *
 * The wipe is the View Transitions API, as in hashi-co: a circle
 * clip-path spreading from the button's centre over 450ms, ease-out,
 * on ::view-transition-new(root). Fallback (no startViewTransition):
 * a 250ms colour cross-fade via html.thx. Reduced motion: instant
 * swap, no wipe, no view transition. Every page links this file.
 * No server call (hashi-co posts /api/theme; the hub has no such
 * endpoint, so that part is skipped).
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'eh-theme';
  var root = document.documentElement;

  function prefersReducedMotion() {
    return window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function storedTheme() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var toggles = document.querySelectorAll('.theme-toggle');
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].classList.toggle('moon', theme === 'dark');
      toggles[i].setAttribute('aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      toggles[i].setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
    }
  }

  function saveTheme(theme) {
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) { /* private mode */ }
  }

  // Initial theme: stored value, otherwise dark (dark-first).
  var initial = storedTheme();
  if (initial !== 'dark' && initial !== 'light') initial = 'dark';
  applyTheme(initial);

  function setTheme(next, button) {
    saveTheme(next);

    // Reduced motion: instant swap, no wipe.
    if (prefersReducedMotion()) { applyTheme(next); return; }

    if (document.startViewTransition && button) {
      var rect = button.getBoundingClientRect();
      var x = rect.left + rect.width / 2;
      var y = rect.top + rect.height / 2;
      var R = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      button.style.viewTransitionName = 'thbtn';
      var vt = document.startViewTransition(function () { applyTheme(next); });
      vt.ready.then(function () {
        document.documentElement.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)',
                       'circle(' + R + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 450, easing: 'ease-out',
            pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(function () {});
      vt.finished.finally(function () { button.style.viewTransitionName = ''; });
    } else {
      // No View Transitions API: cross-fade colours for 250ms.
      root.classList.add('thx');
      applyTheme(next);
      setTimeout(function () { root.classList.remove('thx'); }, 320);
    }
  }

  function bind() {
    var toggles = document.querySelectorAll('.theme-toggle');
    for (var i = 0; i < toggles.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
          setTheme(next, btn);
        });
      })(toggles[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
