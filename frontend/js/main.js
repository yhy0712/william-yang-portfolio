/* ============================================================
   main.js — entry point, wires global handlers and boots the desktop
   ============================================================ */

(function () {
  'use strict';

  // PDF modal: close on overlay click + close button + Escape
  document.getElementById('pdfModal').addEventListener('click', e => {
    if (e.target.id === 'pdfModal') Widgets.closePDFModal();
  });
  document.getElementById('pdfClose').addEventListener('click', () => Widgets.closePDFModal());
  document.addEventListener('keydown', e => { if (e.key === 'Escape') Widgets.closePDFModal(); });
  window.addEventListener('beforeprint', () => Widgets.closePDFModal());

  // Delegated click handlers for templated content
  document.body.addEventListener('click', e => {
    // project cards inside the Projects window
    const pc = e.target.closest('.pc');
    if (pc && !e.target.closest('[data-stop]')) {
      const id = pc.dataset.proj;
      if (id) Widgets.openProject(id);
      return;
    }
    // hobby cards
    const hc = e.target.closest('.hc');
    if (hc) {
      if (hc.dataset.open) Desktop.openWin(hc.dataset.open);
      else if (hc.dataset.toast) Widgets.showToast(hc.dataset.toast);
      return;
    }
  });

  window.addEventListener('load', () => {
    Widgets.startTW();
    Widgets.initJourneyImages();
    Desktop.initDock();
    // defer one frame so the title's bounding box is final
    requestAnimationFrame(() => Desktop.initDesktopIcons());
  });
})();
