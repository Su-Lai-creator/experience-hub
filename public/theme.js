/* Experience Hub — day/night theme.
 *
 * Dark-first: no stored preference means dark. Stored preference wins.
 * The toggle is the sun/moon morph the user loves: the SVG swaps sun and
 * moon groups with a short cross-fade + rotate (see tokens.css), and a
 * circular wipe spreads from the button while the theme flips.
 * Motion is subtle and fast (450ms max); prefers-reduced-motion swaps
 * the theme instantly with no wipe. Every page links this file.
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

  function toggleTheme(button) {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    saveTheme(next);

    // Reduced motion: instant swap, no wipe.
    if (prefersReducedMotion()) { applyTheme(next); return; }

    // Circular wipe from the button's centre. The overlay is the new
    // theme's background; it expands, the theme flips underneath, and
    // the overlay is removed once it covers the screen.
    var rect = button.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var wipe = document.createElement('div');
    wipe.className = 'theme-wipe';
    wipe.style.setProperty('--wipe-x', x + 'px');
    wipe.style.setProperty('--wipe-y', y + 'px');
    document.body.appendChild(wipe);

    // Apply the new theme first so the wipe overlay (which uses the
    // new background colour) expands over the old one.
    applyTheme(next);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () { wipe.classList.add('run'); });
    });
    setTimeout(function () {
      if (wipe.parentNode) wipe.parentNode.removeChild(wipe);
    }, 500);
  }

  function bind() {
    var toggles = document.querySelectorAll('.theme-toggle');
    for (var i = 0; i < toggles.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () { toggleTheme(btn); });
      })(toggles[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
