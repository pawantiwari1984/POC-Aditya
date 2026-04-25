/**
 * sceneManager.js
 * Manages the Three.js scene, camera, renderer, lighting, controls
 */

var SceneManager = (() => {
  let scene, camera, renderer, controls;
  let grid, axesHelper;
  let raycaster, mouse;
  let selectedObject = null;
  let selectedObjects = [];
  let wireframeMode = false;
  let onSelectCallback = null;

  // Outline selection highlight
  let outlineMeshes = [];

  // ── Part registry ──
  const parts = [];   // { id, object3D, label }
  let nextId = 1;

  // ── Undo stack ──
  const undoStack = [];
  const MAX_UNDO = 30;

  function pushUndo(action) {
    if (undoStack.length >= MAX_UNDO) undoStack.shift();
    undoStack.push(action);
  }

  // ══════════════════════════════
  // INIT
  // ══════════════════════════════
  function init(container) {
    const W = container.clientWidth;
    const H = container.clientHeight;

    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070a10);
    scene.fog = new THREE.FogExp2(0x070a10, 0.0006);

    // Camera
    camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 10000);
    camera.position.set(400, 300, 500);
    camera.lookAt(0, 0, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Controls (OrbitControls — right mouse button)
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.mouseButtons = {
      LEFT:   null,               // reserve left for selection
      MIDDLE: THREE.MOUSE.PAN,
      RIGHT:  THREE.MOUSE.ROTATE,
    };
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.screenSpacePanning = true;
    controls.minDistance = 10;
    controls.maxDistance = 5000;

    // Lighting
    setupLights();

    // Grid
    grid = new THREE.GridHelper(2000, 40, 0x1a2236, 0x151922);
    scene.add(grid);

    // Axes
    axesHelper = new THREE.AxesHelper(150);
    scene.add(axesHelper);

    // Raycaster
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Events
    container.addEventListener('click',     onMouseClick);
    container.addEventListener('mousemove', onMouseMove);
    window.addEventListener('resize', () => onResize(container));

    // Render loop
    requestAnimationFrame(animate);

    return renderer;
  }

  function setupLights() {
    // Ambient
    const ambient = new THREE.AmbientLight(0x1a2040, 0.8);
    scene.add(ambient);

    // Key light (cool white)
    const keyLight = new THREE.DirectionalLight(0xd0e8ff, 2.0);
    keyLight.position.set(500, 800, 400);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width  = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far  = 3000;
    keyLight.shadow.camera.left = keyLight.shadow.camera.bottom = -1000;
    keyLight.shadow.camera.right = keyLight.shadow.camera.top   =  1000;
    scene.add(keyLight);

    // Fill light (warm)
    const fillLight = new THREE.DirectionalLight(0xffd0a0, 0.6);
    fillLight.position.set(-300, 200, -300);
    scene.add(fillLight);

    // Rim light (cyan accent)
    const rimLight = new THREE.PointLight(0x00d4e8, 1.2, 2000);
    rimLight.position.set(0, 600, -500);
    scene.add(rimLight);

    // Floor bounce
    const bounceLight = new THREE.HemisphereLight(0x2040a0, 0x080c18, 0.5);
    scene.add(bounceLight);
  }

  // ══════════════════════════════
  // RENDER LOOP
  // ══════════════════════════════
  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    // Rotate gears in scene slowly for visual appeal
    parts.forEach(p => {
      const type = p.object3D.userData.type;
      if (type && (type.includes('gear') || type === 'pulley')) {
        p.object3D.rotation.y += 0.003;
      }
    });
    renderer.render(scene, camera);
  }

  // ══════════════════════════════
  // SELECTION
  // ══════════════════════════════
  function onMouseClick(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x =  ((event.clientX - rect.left)  / rect.width)  * 2 - 1;
    mouse.y = -((event.clientY - rect.top)   / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    // Collect all meshes in scene that belong to parts
    const allMeshes = [];
    parts.forEach(p => {
      p.object3D.traverse(child => {
        if (child.isMesh) allMeshes.push(child);
      });
    });

    const intersects = raycaster.intersectObjects(allMeshes, false);
    if (intersects.length > 0) {
      // find which part group owns this mesh
      const hitMesh = intersects[0].object;
      const part = parts.find(p => {
        let found = false;
        p.object3D.traverse(c => { if (c === hitMesh) found = true; });
        return found;
      });
      if (part) {
        const additive = event.ctrlKey || event.metaKey || event.shiftKey;
        selectPart(part.object3D, { additive });
      }
    } else {
      const additive = event.ctrlKey || event.metaKey || event.shiftKey;
      if (!additive) deselect();
    }
  }

  function onMouseMove(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const nx =  (x / rect.width)  * 2 - 1;
    const ny = -(y / rect.height) * 2 + 1;

    // Project to ground plane for coordinate display
    raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const pt = new THREE.Vector3();
    raycaster.ray.intersectPlane(plane, pt);
    document.getElementById('status-coords').textContent =
      `X: ${pt.x.toFixed(1)}  Y: ${pt.y.toFixed(1)}  Z: ${pt.z.toFixed(1)}`;
  }

  function refreshSelectionVisuals() {
    clearOutline();
    selectedObjects.forEach(addOutline);
  }

  function selectPart(obj, options = {}) {
    if (!obj) return;
    const additive = !!options.additive;

    if (additive) {
      const idx = selectedObjects.indexOf(obj);
      if (idx >= 0) {
        selectedObjects.splice(idx, 1);
        selectedObject = selectedObjects[selectedObjects.length - 1] || null;
      } else {
        selectedObjects.push(obj);
        selectedObject = obj;
      }
    } else {
      selectedObjects = [obj];
      selectedObject = obj;
    }

    refreshSelectionVisuals();
    if (onSelectCallback) onSelectCallback(selectedObject);
  }

  function deselect() {
    clearOutline();
    selectedObject = null;
    selectedObjects = [];
    if (onSelectCallback) onSelectCallback(null);
  }

  function addOutline(obj) {
    // Collect meshes first, THEN add outlines — prevents traverse()
    // from recursing into the newly added outline children (infinite loop).
    const meshes = [];
    obj.traverse(child => {
      if (child.isMesh && child.geometry && !child._isOutline) meshes.push(child);
    });
    meshes.forEach(child => {
      const outlineMat = new THREE.MeshBasicMaterial({
        color: 0x00d4e8,
        side: THREE.BackSide,
        transparent: true,
        opacity: 0.7,
      });
      const outlineMesh = new THREE.Mesh(child.geometry, outlineMat);
      outlineMesh._isOutline = true;
      outlineMesh.scale.setScalar(1.06);
      child.add(outlineMesh);
      outlineMeshes.push({ child, outlineMesh });
    });
  }

  function clearOutline() {
    outlineMeshes.forEach(({ child, outlineMesh }) => {
      child.remove(outlineMesh);
      outlineMesh.material.dispose();
    });
    outlineMeshes = [];
  }

  // ══════════════════════════════
  // PART MANAGEMENT
  // ══════════════════════════════
  function addPart(obj) {
    const id = nextId++;
    obj.userData.id = id;
    // Place at random position in front of camera
    const offset = new THREE.Vector3(
      (Math.random() - 0.5) * 200,
      50,
      (Math.random() - 0.5) * 200
    );
    obj.position.copy(offset);
    scene.add(obj);
    parts.push({ id, object3D: obj, label: obj.userData.label || obj.userData.type });
    selectPart(obj);
    updatePartCount();
    pushUndo({ type: 'add', id, obj });
    return id;
  }

  function removePart(obj) {
    if (!obj) return;
    const idx = parts.findIndex(p => p.object3D === obj);
    if (idx === -1) return;
    const [removed] = parts.splice(idx, 1);
    selectedObjects = selectedObjects.filter(o => o !== obj);
    selectedObject = selectedObjects[selectedObjects.length - 1] || null;
    refreshSelectionVisuals();
    scene.remove(obj);
    updatePartCount();
    pushUndo({ type: 'remove', id: removed.id, obj });
    if (onSelectCallback) onSelectCallback(selectedObject);
  }

  function duplicatePart(obj) {
    if (!obj) return null;
    const clone = obj.clone(true);
    clone.userData = JSON.parse(JSON.stringify(obj.userData));
    clone.userData.id = undefined;
    clone.position.x += 60;
    clone.position.z += 30;
    addPart(clone);
    return clone;
  }

  function combineSelected() {
    const selected = selectedObjects.filter(obj => parts.some(p => p.object3D === obj));
    if (selected.length < 2) return null;

    scene.updateMatrixWorld(true);

    const bounds = new THREE.Box3();
    selected.forEach(obj => bounds.expandByObject(obj));
    const center = bounds.getCenter(new THREE.Vector3());

    const assembly = new THREE.Group();
    assembly.position.copy(center);
    assembly.userData = {
      type: 'assembly',
      label: `Assembly ${nextId}`,
      color: '#78a0d0',
      material: 'steel',
      notes: 'Combined assembly',
      isAssembly: true,
    };

    scene.add(assembly);
    selected.forEach(obj => assembly.attach(obj));

    for (let i = parts.length - 1; i >= 0; i--) {
      if (selected.includes(parts[i].object3D)) parts.splice(i, 1);
    }

    const id = nextId++;
    assembly.userData.id = id;
    parts.push({ id, object3D: assembly, label: assembly.userData.label });

    selectedObjects = [assembly];
    selectedObject = assembly;
    refreshSelectionVisuals();
    updatePartCount();
    if (onSelectCallback) onSelectCallback(assembly);
    return assembly;
  }

  function separateSelected() {
    if (!selectedObject || !selectedObject.userData || !selectedObject.userData.isAssembly) return [];

    const assembly = selectedObject;
    const assemblyIndex = parts.findIndex(p => p.object3D === assembly);
    if (assemblyIndex === -1) return [];

    scene.updateMatrixWorld(true);
    const released = [];

    while (assembly.children.length > 0) {
      const child = assembly.children[0];
      scene.attach(child);
      const id = nextId++;
      child.userData = child.userData || {};
      child.userData.id = id;
      parts.push({
        id,
        object3D: child,
        label: child.userData.label || child.userData.type || `Part ${id}`,
      });
      released.push(child);
    }

    parts.splice(assemblyIndex, 1);
    scene.remove(assembly);

    selectedObjects = released.length ? [released[0]] : [];
    selectedObject = selectedObjects[0] || null;
    refreshSelectionVisuals();
    updatePartCount();
    if (onSelectCallback) onSelectCallback(selectedObject);

    return released;
  }

  function updatePartCount() {
    document.getElementById('part-count').textContent = `Parts: ${parts.length}`;
  }

  // ══════════════════════════════
  // CAMERA VIEWS
  // ══════════════════════════════
  function setCameraView(view) {
    const d = 600;
    const tgt = controls.target.clone();
    let pos;
    switch (view) {
      case 'front': pos = new THREE.Vector3(tgt.x, tgt.y + 50, tgt.z + d); break;
      case 'top':   pos = new THREE.Vector3(tgt.x, tgt.y + d,  tgt.z);     break;
      case 'side':  pos = new THREE.Vector3(tgt.x + d, tgt.y + 50, tgt.z); break;
      default:      pos = new THREE.Vector3(400, 300, 500); break;
    }
    camera.position.copy(pos.add(tgt));
    camera.lookAt(controls.target);
  }

  function focusOnSelected() {
    if (!selectedObject) return;
    const box = new THREE.Box3().setFromObject(selectedObject);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();
    controls.target.copy(center);
    camera.position.copy(center.clone().add(new THREE.Vector3(size, size * 0.8, size)));
    controls.update();
  }

  // ══════════════════════════════
  // TOGGLE HELPERS
  // ══════════════════════════════
  function toggleGrid() {
    grid.visible = !grid.visible;
  }

  function toggleAxes() {
    axesHelper.visible = !axesHelper.visible;
  }

  function toggleWireframe() {
    wireframeMode = !wireframeMode;
    parts.forEach(p => {
      p.object3D.traverse(c => {
        if (c.isMesh && c.material) {
          c.material = c.material.clone();
          c.material.wireframe = wireframeMode;
        }
      });
    });
  }

  // ══════════════════════════════
  // TRANSFORM (move/rotate/scale)
  // ══════════════════════════════
  function applyTransform(obj, position, rotation, scale) {
    if (!obj) return;
    if (position) obj.position.set(position.x, position.y, position.z);
    if (rotation) obj.rotation.set(
      THREE.MathUtils.degToRad(rotation.x),
      THREE.MathUtils.degToRad(rotation.y),
      THREE.MathUtils.degToRad(rotation.z)
    );
    if (scale) obj.scale.set(scale.x, scale.y, scale.z);
  }

  function getTransform(obj) {
    if (!obj) return null;
    return {
      position: {
        x: +obj.position.x.toFixed(2),
        y: +obj.position.y.toFixed(2),
        z: +obj.position.z.toFixed(2),
      },
      rotation: {
        x: +THREE.MathUtils.radToDeg(obj.rotation.x).toFixed(1),
        y: +THREE.MathUtils.radToDeg(obj.rotation.y).toFixed(1),
        z: +THREE.MathUtils.radToDeg(obj.rotation.z).toFixed(1),
      },
      scale: {
        x: +obj.scale.x.toFixed(3),
        y: +obj.scale.y.toFixed(3),
        z: +obj.scale.z.toFixed(3),
      },
    };
  }

  // ══════════════════════════════
  // KEYBOARD MOVE/ROTATE (arrow keys)
  // ══════════════════════════════
  function nudgeSelected(axis, delta, mode) {
    if (!selectedObject) return;
    if (mode === 'move') {
      selectedObject.position[axis] += delta;
    } else if (mode === 'rotate') {
      selectedObject.rotation[axis] += THREE.MathUtils.degToRad(delta);
    } else if (mode === 'scale') {
      selectedObject.scale[axis] += delta;
    }
  }

  // ══════════════════════════════
  // UNDO
  // ══════════════════════════════
  function undo() {
    if (undoStack.length === 0) return;
    const action = undoStack.pop();
    if (action.type === 'add') {
      const p = parts.find(p => p.id === action.id);
      if (p) {
        scene.remove(p.object3D);
        parts.splice(parts.indexOf(p), 1);
        if (selectedObject === p.object3D) {
          selectedObject = null;
          selectedObjects = selectedObjects.filter(o => o !== p.object3D);
          refreshSelectionVisuals();
          if (onSelectCallback) onSelectCallback(selectedObject);
        }
        updatePartCount();
      }
    } else if (action.type === 'remove') {
      addPart(action.obj);
    }
  }

  // ══════════════════════════════
  // SCENE SERIALIZATION
  // ══════════════════════════════
  function serializeScene() {
    return parts.map(p => ({
      type:     p.object3D.userData.type,
      label:    p.object3D.userData.label,
      color:    p.object3D.userData.color,
      material: p.object3D.userData.material,
      notes:    p.object3D.userData.notes || '',
      position: { x: p.object3D.position.x, y: p.object3D.position.y, z: p.object3D.position.z },
      rotation: {
        x: THREE.MathUtils.radToDeg(p.object3D.rotation.x),
        y: THREE.MathUtils.radToDeg(p.object3D.rotation.y),
        z: THREE.MathUtils.radToDeg(p.object3D.rotation.z),
      },
      scale: { x: p.object3D.scale.x, y: p.object3D.scale.y, z: p.object3D.scale.z },
    }));
  }

  function deserializeScene(data) {
    // Clear current parts
    parts.slice().forEach(p => scene.remove(p.object3D));
    parts.length = 0;
    updatePartCount();
    clearOutline();
    selectedObject = null;
    if (onSelectCallback) onSelectCallback(null);

    data.forEach(item => {
      const obj = PartBuilder.build(item.type);
      obj.userData.label    = item.label;
      obj.userData.color    = item.color;
      obj.userData.material = item.material;
      obj.userData.notes    = item.notes;
      obj.position.set(item.position.x, item.position.y, item.position.z);
      obj.rotation.set(
        THREE.MathUtils.degToRad(item.rotation.x),
        THREE.MathUtils.degToRad(item.rotation.y),
        THREE.MathUtils.degToRad(item.rotation.z)
      );
      obj.scale.set(item.scale.x, item.scale.y, item.scale.z);
      if (item.color) PartBuilder.updateColor(obj, item.color);
      addPart(obj);
    });
  }

  // ══════════════════════════════
  // RESIZE
  // ══════════════════════════════
  function onResize(container) {
    const W = container.clientWidth;
    const H = container.clientHeight;
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);
  }

  // ══════════════════════════════
  // ADD IMPORTED MESH (from file/URL)
  // ══════════════════════════════
  function addImportedObject(importedScene, filename) {
    const group = new THREE.Group();
    group.userData = {
      type: 'imported',
      label: filename || 'Imported Model',
      color: '#78a0d0',
      material: 'steel',
      notes: `Imported from: ${filename}`,
    };

    // Auto-scale to fit
    const box = new THREE.Box3().setFromObject(importedScene);
    const size = box.getSize(new THREE.Vector3()).length();
    const center = box.getCenter(new THREE.Vector3());
    const scale = size > 0 ? 200 / size : 1;
    importedScene.scale.setScalar(scale);
    importedScene.position.sub(center.multiplyScalar(scale));

    group.add(importedScene);
    addPart(group);
    return group;
  }

  // ══════════════════════════════
  // PUBLIC API
  // ══════════════════════════════
  return {
    init,
    get scene()    { return scene; },
    get camera()   { return camera; },
    get renderer() { return renderer; },
    get selected() { return selectedObject; },
    get selectedObjects() { return selectedObjects.slice(); },
    get parts()    { return parts; },
    set onSelect(cb) { onSelectCallback = cb; },
    addPart,
    removePart,
    duplicatePart,
    combineSelected,
    separateSelected,
    deselect,
    selectPart,
    setCameraView,
    focusOnSelected,
    toggleGrid,
    toggleAxes,
    toggleWireframe,
    applyTransform,
    getTransform,
    nudgeSelected,
    undo,
    serializeScene,
    deserializeScene,
    addImportedObject,
  };
})();
