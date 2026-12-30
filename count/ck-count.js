/* CK: tells our own page which demo was played and which Buy button was pressed (Wren, 2026-12-30, Clay's go).
   For the pages we show inside clayandkelsy.com. It sends only the clip's file name or the product number to the page
   around it, once per clip per visit to the page; it sets no cookie and stores nothing. The WordPress snippet
   "CK: count demo plays and Buy clicks" passes it to our Google Analytics. Opened on its own, it does nothing. */
(function () {
  if (window.parent === window) return;
  var heard = {};
  function tell(what, name) {
    try { window.parent.postMessage({ ckCount: what, name: String(name) }, 'https://clayandkelsy.com'); } catch (e) {}
  }
  document.addEventListener('playing', function (e) {
    var m = e.target;
    if (!m || !m.currentSrc || m.muted || (m.tagName === 'VIDEO' && m.loop)) return;
    var f = m.currentSrc.split('/').pop().split('?')[0].replace(/\.[a-z0-9]+$/i, '');
    if (!f || heard[f]) return;
    heard[f] = 1;
    tell('demo_play', f);
  }, true);
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="add-to-cart="]') : null;
    var id = a && /[?&]add-to-cart=(\d+)/.exec(a.href);
    if (id) tell('buy_click', id[1]);
  }, true);
})();
