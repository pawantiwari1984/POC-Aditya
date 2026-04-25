/**
 * app.js
 * Main application entry point — wires all modules together
 */

(function () {
  'use strict';

  // ══════════════════════════════════════════════════
  // INIT
  // ══════════════════════════════════════════════════
  const viewport = document.getElementById('viewport');
  SceneManager.init(viewport);
  UI.init();
  UI.initSearch();

  // Wire selection callback
  SceneManager.onSelect = obj => {
    if (obj) {
      UI.showProperties(obj);
      const selectedCount = SceneManager.selectedObjects.length;
      if (selectedCount > 1) {
        UI.setStatus(`Selected ${selectedCount} parts (Ctrl/Shift+Click to add/remove)`);
      } else {
        UI.setStatus(`Selected: ${obj.userData.label || obj.userData.type}`);
      }
    } else {
      UI.hideProperties();
      UI.setStatus('Ready');
    }
  };

  // ══════════════════════════════════════════════════
  // TOOLBAR — TOOL MODES
  // ══════════════════════════════════════════════════
  let currentMode = 'select'; // select, move, rotate, scale
  const toolButtons = {
    select: document.getElementById('tool-select'),
    move:   document.getElementById('tool-move'),
    rotate: document.getElementById('tool-rotate'),
    scale:  document.getElementById('tool-scale'),
  };

  function setTool(mode) {
    currentMode = mode;
    Object.entries(toolButtons).forEach(([k, btn]) => {
      btn.classList.toggle('active', k === mode);
    });
    UI.setMode(mode.charAt(0).toUpperCase() + mode.slice(1));
    // Cursor
    viewport.style.cursor = mode === 'select' ? 'crosshair' :
                            mode === 'move'   ? 'move' :
                            mode === 'rotate' ? 'grab' : 'nesw-resize';
  }

  Object.entries(toolButtons).forEach(([k, btn]) => {
    btn.addEventListener('click', () => setTool(k));
  });

  // ══════════════════════════════════════════════════
  // TOOLBAR — ACTIONS
  // ══════════════════════════════════════════════════
  document.getElementById('tool-duplicate').addEventListener('click', () => {
    const sel = SceneManager.selected;
    if (!sel) { UI.toast('Select a part first', 'warn'); return; }
    SceneManager.duplicatePart(sel);
    UI.toast('Part duplicated', 'success');
  });

  const _combineBtn  = document.getElementById('tool-combine');
  const _separateBtn = document.getElementById('tool-separate');
  if (_combineBtn)  _combineBtn.addEventListener('click', combineSelection);
  if (_separateBtn) _separateBtn.addEventListener('click', separateSelection);

  document.getElementById('tool-delete').addEventListener('click', deleteCurrent);

  function deleteCurrent() {
    const sel = SceneManager.selected;
    if (!sel) { UI.toast('No part selected', 'warn'); return; }
    SceneManager.removePart(sel);
    UI.toast('Part deleted', 'info');
  }

  function combineSelection() {
    const assembly = SceneManager.combineSelected();
    if (!assembly) {
      UI.toast('Select 2 or more parts (Ctrl/Shift+Click) to combine', 'warn');
      return;
    }
    UI.toast('Parts combined into assembly', 'success');
    UI.setStatus(`Assembly created: ${assembly.userData.label}`);
    UI.showProperties(assembly);
  }

  function separateSelection() {
    const released = SceneManager.separateSelected();
    if (!released.length) {
      UI.toast('Select an assembly to separate', 'warn');
      return;
    }
    UI.toast(`Assembly separated into ${released.length} parts`, 'info');
    UI.setStatus(`Separated assembly into ${released.length} parts`);
    if (SceneManager.selected) UI.showProperties(SceneManager.selected);
    else UI.hideProperties();
  }

  // ── View buttons ──
  document.getElementById('view-front').addEventListener('click', () => SceneManager.setCameraView('front'));
  document.getElementById('view-top'  ).addEventListener('click', () => SceneManager.setCameraView('top'));
  document.getElementById('view-side' ).addEventListener('click', () => SceneManager.setCameraView('side'));
  document.getElementById('view-persp').addEventListener('click', () => SceneManager.setCameraView('persp'));

  // ── Toggle buttons ──
  document.getElementById('toggle-grid').addEventListener('click', function () {
    SceneManager.toggleGrid();
    this.classList.toggle('active');
  });
  document.getElementById('toggle-axes').addEventListener('click', function () {
    SceneManager.toggleAxes();
    this.classList.toggle('active');
  });
  document.getElementById('toggle-wire').addEventListener('click', function () {
    SceneManager.toggleWireframe();
    this.classList.toggle('active');
    UI.toast('Wireframe ' + (this.classList.contains('active') ? 'ON' : 'OFF'), 'info');
  });

  // ══════════════════════════════════════════════════
  // HEADER BUTTONS
  // ══════════════════════════════════════════════════

  // ── New Scene ──
  document.getElementById('btn-new').addEventListener('click', () => {
    if (!confirm('Start a new scene? All unsaved work will be lost.')) return;
    SceneManager.deserializeScene([]);
    UI.toast('New scene created', 'success');
    UI.setStatus('New scene — add parts from the library');
  });

  // ── Save Scene ──
  document.getElementById('btn-save').addEventListener('click', () => {
    const data = SceneManager.serializeScene();
    const json = JSON.stringify({ version: 1, parts: data }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'industrial_scene.json';
    a.click();
    URL.revokeObjectURL(url);
    UI.toast('Scene saved as JSON', 'success');
  });

  // ── Load Scene ──
  document.getElementById('btn-load').addEventListener('click', () => {
    const input = document.createElement('input');
    input.type   = 'file';
    input.accept = '.json';
    input.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        try {
          const parsed = JSON.parse(ev.target.result);
          const parts = parsed.parts || parsed;
          SceneManager.deserializeScene(parts);
          UI.toast(`Loaded ${parts.length} parts`, 'success');
          UI.setStatus(`Scene loaded from ${file.name}`);
        } catch (err) {
          UI.toast('Failed to parse scene file', 'error');
        }
      };
      reader.readAsText(file);
    });
    input.click();
  });

  // ── Export GLTF ──
  document.getElementById('btn-export').addEventListener('click', () => {
    if (typeof THREE.GLTFExporter === 'undefined') {
      UI.toast('GLTF Exporter not available', 'error');
      return;
    }
    UI.showLoading('Exporting GLTF…');
    const exporter = new THREE.GLTFExporter();
    exporter.parse(
      SceneManager.scene,
      gltf => {
        UI.hideLoading();
        const blob = new Blob([JSON.stringify(gltf)], { type: 'application/json' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = 'industrial_scene.gltf';
        a.click();
        URL.revokeObjectURL(url);
        UI.toast('Exported as GLTF', 'success');
      },
      err => {
        UI.hideLoading();
        UI.toast('Export failed', 'error');
        console.error(err);
      }
    );
  });

  // ── Help ──
  document.getElementById('btn-help').addEventListener('click', () => UI.openModal('modal-help'));
  document.getElementById('btn-help-close').addEventListener('click', () => UI.closeModal('modal-help'));

  // ── Import URL Modal ──
  document.getElementById('btn-import-url').addEventListener('click', () => UI.openModal('modal-url'));
  document.getElementById('btn-url-cancel').addEventListener('click', () => UI.closeModal('modal-url'));
  document.getElementById('btn-url-import').addEventListener('click', importFromURL);

  document.getElementById('modal-backdrop').addEventListener('click', () => {
    UI.closeModal('modal-url');
    UI.closeModal('modal-help');
  });

  // ══════════════════════════════════════════════════
  // PART LIBRARY — Click once OR double-click to add
  // ══════════════════════════════════════════════════
  document.querySelectorAll('.part-item').forEach(item => {
    // Highlight on click
    item.addEventListener('click', () => {
      document.querySelectorAll('.part-item').forEach(i => i.classList.remove('active-item'));
      item.classList.add('active-item');
      addPartFromLibrary(item.dataset.type, item.dataset.label);
    });
  });

  function addPartFromLibrary(type, label) {
    try {
      const obj = PartBuilder.build(type);
      SceneManager.addPart(obj);
      SceneManager.focusOnSelected();
      UI.toast(`Added: ${label}`, 'success');
      UI.setStatus(`Added ${label} — use Move/Rotate/Scale tools to position`);
    } catch (err) {
      console.error(err);
      UI.toast('Failed to add ' + label + ': ' + err.message, 'error');
    }
  }

  // ══════════════════════════════════════════════════
  // FILE UPLOAD
  // ══════════════════════════════════════════════════
  document.getElementById('btn-upload-model').addEventListener('click', () => {
    document.getElementById('file-input').click();
  });

  document.getElementById('file-input').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    loadFile(file);
    e.target.value = '';
  });

  // Drag-and-drop onto viewport
  const viewportEl = document.getElementById('viewport');
  viewportEl.addEventListener('dragover', e => {
    e.preventDefault();
    viewportEl.classList.add('drag-over');
  });
  viewportEl.addEventListener('dragleave', () => viewportEl.classList.remove('drag-over'));
  viewportEl.addEventListener('drop', e => {
    e.preventDefault();
    viewportEl.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) loadFile(file);
  });

  function loadFile(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    const url  = URL.createObjectURL(file);
    UI.showLoading(`Loading ${file.name}…`);

    if (ext === 'glb' || ext === 'gltf') {
      const loader = new THREE.GLTFLoader();
      loader.load(url, gltf => {
        URL.revokeObjectURL(url);
        UI.hideLoading();
        SceneManager.addImportedObject(gltf.scene, file.name);
        UI.toast(`Imported: ${file.name}`, 'success');
      }, undefined, err => {
        URL.revokeObjectURL(url); UI.hideLoading();
        UI.toast(`Failed to load ${file.name}`, 'error');
        console.error(err);
      });

    } else if (ext === 'obj') {
      const loader = new THREE.OBJLoader();
      loader.load(url, obj => {
        URL.revokeObjectURL(url);
        UI.hideLoading();
        // Apply default steel material
        obj.traverse(c => {
          if (c.isMesh) c.material = new THREE.MeshStandardMaterial({ color: 0x8090a0, metalness: 0.7, roughness: 0.4 });
        });
        SceneManager.addImportedObject(obj, file.name);
        UI.toast(`Imported: ${file.name}`, 'success');
      }, undefined, err => {
        URL.revokeObjectURL(url); UI.hideLoading();
        UI.toast(`Failed to load ${file.name}`, 'error');
        console.error(err);
      });

    } else if (ext === 'stl') {
      const loader = new THREE.STLLoader();
      loader.load(url, geometry => {
        URL.revokeObjectURL(url);
        UI.hideLoading();
        const mat = new THREE.MeshStandardMaterial({ color: 0x8090a0, metalness: 0.7, roughness: 0.4 });
        const mesh = new THREE.Mesh(geometry, mat);
        const group = new THREE.Group();
        group.add(mesh);
        SceneManager.addImportedObject(group, file.name);
        UI.toast(`Imported: ${file.name}`, 'success');
      }, undefined, err => {
        URL.revokeObjectURL(url); UI.hideLoading();
        UI.toast(`Failed to load ${file.name}`, 'error');
        console.error(err);
      });

    } else {
      URL.revokeObjectURL(url);
      UI.hideLoading();
      const cadNative = ['sldprt', 'sldasm', 'igs', 'iges', 'step', 'stp'];
      if (cadNative.includes(ext)) {
        UI.toast(
          `.${ext.toUpperCase()} is a CAD-native format. Convert to GLB/GLTF/OBJ/STL first, then import.`,
          'warn'
        );
      } else {
        UI.toast(`Unsupported format: .${ext}. Use GLB, GLTF, OBJ, or STL.`, 'warn');
      }
    }
  }

  // ══════════════════════════════════════════════════
  // IMPORT FROM URL
  // ══════════════════════════════════════════════════
  function importFromURL() {
    const raw = document.getElementById('url-input').value.trim();
    if (!raw) { UI.toast('Enter a URL first', 'warn'); return; }

    // Validate URL format (must be http/https, direct file link)
    let parsedUrl;
    try {
      parsedUrl = new URL(raw);
    } catch {
      UI.toast('Invalid URL format', 'error');
      return;
    }
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      UI.toast('Only http/https URLs are supported', 'error');
      return;
    }

    const ext = raw.split('?')[0].split('.').pop().toLowerCase();
    if (!['glb', 'gltf', 'obj', 'stl'].includes(ext)) {
      UI.toast('URL must point to a .glb, .gltf, .obj, or .stl file', 'warn');
      return;
    }

    UI.closeModal('modal-url');
    UI.showLoading('Downloading model…');
    const filename = raw.split('/').pop().split('?')[0];

    const loaders = {
      glb:  () => { const l = new THREE.GLTFLoader(); l.load(raw, g => { UI.hideLoading(); SceneManager.addImportedObject(g.scene, filename); UI.toast(`Imported: ${filename}`, 'success'); }, undefined, onErr); },
      gltf: () => { const l = new THREE.GLTFLoader(); l.load(raw, g => { UI.hideLoading(); SceneManager.addImportedObject(g.scene, filename); UI.toast(`Imported: ${filename}`, 'success'); }, undefined, onErr); },
      obj:  () => {
        const l = new THREE.OBJLoader();
        l.load(raw, obj => {
          UI.hideLoading();
          obj.traverse(c => { if (c.isMesh) c.material = new THREE.MeshStandardMaterial({ color: 0x8090a0, metalness: 0.7, roughness: 0.4 }); });
          SceneManager.addImportedObject(obj, filename);
          UI.toast(`Imported: ${filename}`, 'success');
        }, undefined, onErr);
      },
      stl: () => {
        const l = new THREE.STLLoader();
        l.load(raw, geo => {
          UI.hideLoading();
          const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x8090a0, metalness: 0.7, roughness: 0.4 }));
          const grp = new THREE.Group(); grp.add(mesh);
          SceneManager.addImportedObject(grp, filename);
          UI.toast(`Imported: ${filename}`, 'success');
        }, undefined, onErr);
      },
    };

    function onErr(err) {
      UI.hideLoading();
      UI.toast(`Download failed — check CORS policy or URL`, 'error');
      console.error(err);
    }

    if (loaders[ext]) loaders[ext]();
    else { UI.hideLoading(); UI.toast('Unsupported format', 'warn'); }
  }

  // ══════════════════════════════════════════════════
  // PROPERTIES PANEL — APPLY
  // ══════════════════════════════════════════════════
  document.getElementById('btn-apply-props').addEventListener('click', applyProperties);
  document.getElementById('btn-delete-part').addEventListener('click', deleteCurrent);

  // Live color update
  document.getElementById('prop-color').addEventListener('input', e => {
    const sel = SceneManager.selected;
    if (sel) {
      sel.userData.color = e.target.value;
      PartBuilder.updateColor(sel, e.target.value);
    }
  });

  function applyProperties() {
    const sel = SceneManager.selected;
    if (!sel) {
      UI.toast('No part selected — click a part in the viewport first', 'warn');
      return;
    }

    const label    = document.getElementById('prop-name').value.trim();
    const material = document.getElementById('prop-material').value;
    const color    = document.getElementById('prop-color').value;
    const notes    = document.getElementById('prop-notes').value;

    const x  = parseFloat(document.getElementById('prop-x').value)  || 0;
    const y  = parseFloat(document.getElementById('prop-y').value)  || 0;
    const z  = parseFloat(document.getElementById('prop-z').value)  || 0;
    const rx = parseFloat(document.getElementById('prop-rx').value) || 0;
    const ry = parseFloat(document.getElementById('prop-ry').value) || 0;
    const rz = parseFloat(document.getElementById('prop-rz').value) || 0;

    const pw = parseFloat(document.getElementById('prop-w').value);
    const ph = parseFloat(document.getElementById('prop-h').value);
    const pd = parseFloat(document.getElementById('prop-d').value);

    sel.userData.label    = label;
    sel.userData.material = material;
    sel.userData.color    = color;
    sel.userData.notes    = notes;

    SceneManager.applyTransform(sel, { x, y, z }, { x: rx, y: ry, z: rz });
    PartBuilder.updateColor(sel, color);

    // Scale to requested dimensions if they changed
    if (pw > 0 && ph > 0 && pd > 0) {
      const box = new THREE.Box3().setFromObject(sel);
      const curSize = box.getSize(new THREE.Vector3());
      if (curSize.x > 0 && curSize.y > 0 && curSize.z > 0) {
        sel.scale.set(
          (pw / curSize.x) * sel.scale.x,
          (ph / curSize.y) * sel.scale.y,
          (pd / curSize.z) * sel.scale.z
        );
      }
    }

    UI.toast('Properties applied', 'success');
    UI.setStatus(`Updated: ${label}`);
  }

  // ══════════════════════════════════════════════════
  // KEYBOARD SHORTCUTS
  // ══════════════════════════════════════════════════
  const NUDGE = 5; // mm per arrow key press

  window.addEventListener('keydown', e => {
    // Ignore when typing in inputs
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

    switch (e.key.toLowerCase()) {
      case 'q': setTool('select'); break;
      case 'w': setTool('move');   break;
      case 'e': setTool('rotate'); break;
      case 'r': setTool('scale');  break;
      case 'd': {
        const sel = SceneManager.selected;
        if (sel) { SceneManager.duplicatePart(sel); UI.toast('Duplicated', 'success'); }
        break;
      }
      case 'f': SceneManager.focusOnSelected(); break;
      case 'delete':
      case 'backspace': deleteCurrent(); break;
      case 'escape': SceneManager.deselect(); break;
      case 'z':
        if (e.ctrlKey || e.metaKey) { SceneManager.undo(); UI.toast('Undo', 'info'); }
        break;
      case 'g':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (e.shiftKey) separateSelection();
          else combineSelection();
        }
        break;
      case 'arrowleft':
        e.preventDefault();
        SceneManager.nudgeSelected('x', -NUDGE, currentMode); break;
      case 'arrowright':
        e.preventDefault();
        SceneManager.nudgeSelected('x', NUDGE, currentMode);  break;
      case 'arrowup':
        e.preventDefault();
        SceneManager.nudgeSelected(e.shiftKey ? 'y' : 'z', -NUDGE, currentMode); break;
      case 'arrowdown':
        e.preventDefault();
        SceneManager.nudgeSelected(e.shiftKey ? 'y' : 'z', NUDGE, currentMode);  break;
    }

    // Update props panel if something is selected
    const sel = SceneManager.selected;
    if (sel) UI.showProperties(sel);
  });

  // ══════════════════════════════════════════════════
  // MOUSE DRAG — MOVE / ROTATE / SCALE in viewport
  // ══════════════════════════════════════════════════
  let dragging = false;
  let lastMouse = { x: 0, y: 0 };

  viewportEl.addEventListener('mousedown', e => {
    if (e.button !== 0) return; // only left mouse
    if (currentMode === 'select') return;
    if (!SceneManager.selected) return;
    dragging = true;
    lastMouse = { x: e.clientX, y: e.clientY };
    e.preventDefault();
  });

  window.addEventListener('mousemove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastMouse.x;
    const dy = e.clientY - lastMouse.y;
    lastMouse = { x: e.clientX, y: e.clientY };
    const sel = SceneManager.selected;
    if (!sel) return;

    if (currentMode === 'move') {
      sel.position.x += dx * 0.5;
      sel.position.y -= dy * 0.5;
    } else if (currentMode === 'rotate') {
      sel.rotation.y += dx * 0.01;
      sel.rotation.x += dy * 0.01;
    } else if (currentMode === 'scale') {
      const factor = 1 + (dx - dy) * 0.004;
      sel.scale.multiplyScalar(Math.max(0.05, factor));
    }

    // Live update props panel
    UI.showProperties(sel);
  });

  window.addEventListener('mouseup', () => { dragging = false; });

  // ══════════════════════════════════════════════════
  // WELCOME
  // ══════════════════════════════════════════════════
  UI.setStatus('Welcome to IndustrialCAD 3D — double-click a part in the library to add it to the scene');

})();
