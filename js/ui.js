/**
 * ui.js
 * Handles all UI interactions: panels, modals, properties, toasts
 */

var UI = (() => {

  // ══════════════════════════════
  // TOAST NOTIFICATIONS
  // ══════════════════════════════
  let toastContainer;

  function initToasts() {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  function toast(msg, type = 'info', duration = 3000) {
    const icons = { success: '✔', error: '✘', info: 'ℹ', warn: '⚠' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${icons[type] || 'ℹ'}</span> ${msg}`;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.4s';
      setTimeout(() => el.remove(), 400);
    }, duration);
  }

  // ══════════════════════════════
  // MODAL HELPERS
  // ══════════════════════════════
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  // ══════════════════════════════
  // PROPERTIES PANEL
  // ══════════════════════════════
  function showProperties(obj) {
    document.getElementById('no-selection').classList.add('hidden');
    document.getElementById('props-content').classList.remove('hidden');

    const spec = PART_SPECS[obj.userData.type] || {};
    const label = obj.userData.label || obj.userData.type || 'Unknown';

    document.getElementById('prop-name').value     = label;
    document.getElementById('prop-type').textContent = obj.userData.type || 'imported';
    document.getElementById('prop-material').value = obj.userData.material || 'steel';
    document.getElementById('prop-color').value    = obj.userData.color || '#78a0d0';
    document.getElementById('prop-notes').value    = obj.userData.notes || '';

    // Transform
    const xf = SceneManager.getTransform(obj);
    document.getElementById('prop-x').value  = xf.position.x;
    document.getElementById('prop-y').value  = xf.position.y;
    document.getElementById('prop-z').value  = xf.position.z;
    document.getElementById('prop-rx').value = xf.rotation.x;
    document.getElementById('prop-ry').value = xf.rotation.y;
    document.getElementById('prop-rz').value = xf.rotation.z;

    // Dimensions from bounding box
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    document.getElementById('prop-w').value = +size.x.toFixed(1);
    document.getElementById('prop-h').value = +size.y.toFixed(1);
    document.getElementById('prop-d').value = +size.z.toFixed(1);

    // Specs
    const specsEl = document.getElementById('part-specs');
    if (spec.specs) {
      specsEl.innerHTML = Object.entries(spec.specs).map(([k, v]) =>
        `<div class="spec-row"><span>${k}</span><span class="spec-val">${v}</span></div>`
      ).join('');
    } else {
      specsEl.innerHTML = '<div style="color:var(--text-secondary);font-size:11px">No specs available for imported models.</div>';
    }

    // Function description
    if (spec.function) {
      const existingDesc = document.getElementById('part-func-desc');
      if (existingDesc) existingDesc.remove();
      const desc = document.createElement('div');
      desc.id = 'part-func-desc';
      desc.style.cssText = 'font-size:11.5px;color:var(--accent-green);padding:6px 0 2px;line-height:1.5;';
      desc.textContent = '▸ ' + spec.function;
      specsEl.appendChild(desc);
    }
  }

  function hideProperties() {
    document.getElementById('no-selection').classList.remove('hidden');
    document.getElementById('props-content').classList.add('hidden');
  }

  // ══════════════════════════════
  // CATEGORY COLLAPSE
  // ══════════════════════════════
  window.toggleCat = function(header) {
    const body = header.nextElementSibling;
    header.classList.toggle('collapsed');
    body.classList.toggle('collapsed');
  };

  // ══════════════════════════════
  // SEARCH FILTER
  // ══════════════════════════════
  function initSearch() {
    document.getElementById('part-search').addEventListener('input', e => {
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('.part-item').forEach(item => {
        const match = item.dataset.label.toLowerCase().includes(q) ||
                      item.dataset.type.toLowerCase().includes(q);
        item.style.display = match ? '' : 'none';
      });
      // Show/hide categories
      document.querySelectorAll('.lib-category').forEach(cat => {
        const visible = [...cat.querySelectorAll('.part-item')].some(i => i.style.display !== 'none');
        cat.style.display = visible ? '' : 'none';
      });
    });
  }

  // ══════════════════════════════
  // LOADING OVERLAY
  // ══════════════════════════════
  function showLoading(msg = 'Loading…') {
    const existing = document.getElementById('loading-overlay');
    if (existing) existing.remove();
    const overlay = document.createElement('div');
    overlay.id = 'loading-overlay';
    overlay.className = 'loading-overlay';
    overlay.innerHTML = `<div class="spinner"></div><span>${msg}</span>`;
    document.getElementById('viewport').appendChild(overlay);
  }

  function hideLoading() {
    const el = document.getElementById('loading-overlay');
    if (el) el.remove();
  }

  // ══════════════════════════════
  // STATUS
  // ══════════════════════════════
  function setStatus(msg) {
    document.getElementById('status-msg').textContent = msg;
  }

  function setMode(mode) {
    document.getElementById('status-mode').textContent = `Mode: ${mode}`;
  }

  // ══════════════════════════════
  // PUBLIC API
  // ══════════════════════════════
  return {
    init: initToasts,
    toast,
    openModal,
    closeModal,
    showProperties,
    hideProperties,
    initSearch,
    showLoading,
    hideLoading,
    setStatus,
    setMode,
  };
})();
