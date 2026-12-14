/* Loads config.js fresh every time (so your edits show up at once) and catches
   typing mistakes in it so the page can say which line to fix.
   You do not need to edit this file. */
window.__configError = null;
window.addEventListener('error', function (e) {
  if (e && e.filename && /config\.js/.test(e.filename)) {
    window.__configError = { line: e.lineno, message: e.message };
  }
});
document.write('<script src="config.js?v=' + Date.now() + '"><\/script>');
