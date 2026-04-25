/**
 * partBuilder.js
 * Builds Three.js 3D geometry for each industrial part type
 */

var PartBuilder = (() => {

  // Shared material cache
  const _matCache = {};

  function getMat(hexColor, metallic = true) {
    if (_matCache[hexColor]) return _matCache[hexColor];
    const col = new THREE.Color(hexColor);
    let mat;
    if (metallic) {
      mat = new THREE.MeshStandardMaterial({
        color: col,
        metalness: 0.7,
        roughness: 0.35,
      });
    } else {
      mat = new THREE.MeshStandardMaterial({
        color: col,
        metalness: 0.1,
        roughness: 0.75,
      });
    }
    _matCache[hexColor] = mat;
    return mat;
  }

  function cloneMat(hexColor, metallic = true) {
    // Always return a new cloned material so each part can be colored independently
    const col = new THREE.Color(hexColor);
    return new THREE.MeshStandardMaterial({
      color: col,
      metalness: metallic ? 0.7 : 0.1,
      roughness: metallic ? 0.35 : 0.75,
    });
  }

  // ── Build a labeled group with userData ──
  function makeGroup(type, label, color) {
    const group = new THREE.Group();
    group.userData = {
      type,
      label,
      color,
      notes: '',
      material: PART_SPECS[type] ? PART_SPECS[type].material : 'steel',
    };
    return group;
  }

  // ══════════════════════════════════════
  // FASTENERS
  // ══════════════════════════════════════
  function buildBolt(color) {
    const g = makeGroup('bolt', 'Hex Bolt M12', color);
    const mat = cloneMat(color);
    const hex = hexPrism(9.5, 7.5, mat);
    hex.position.y = 0;
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 42, 16), mat);
    shank.position.y = -25;
    const thread = buildThread(5.9, 28, 1.75, mat);
    thread.position.y = -36;
    g.add(hex, shank, thread);
    return g;
  }

  function buildNut(color) {
    const g = makeGroup('nut', 'Hex Nut M12', color);
    const mat = cloneMat(color);
    const outer = hexPrism(9.5, 10.8, mat);
    const holeMat = new THREE.MeshStandardMaterial({ color: 0x080c14, metalness: 0.5, roughness: 0.5 });
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 12, 16), holeMat);
    g.add(outer, hole);
    return g;
  }

  function buildWasher(color) {
    const g = makeGroup('washer', 'Flat Washer M12', color);
    const mat = cloneMat(color);
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 12, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 6.5, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const ext = new THREE.ExtrudeGeometry(shape, { depth: 2.5, bevelEnabled: false });
    const mesh = new THREE.Mesh(ext, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -1.25;
    g.add(mesh);
    return g;
  }

  function buildScrew(color) {
    const g = makeGroup('screw', 'Cap Screw M8', color);
    const mat = cloneMat(color);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 8, 6), mat);
    head.position.y = 4;
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 22, 12), mat);
    shank.position.y = -7;
    const thread = buildThread(3.9, 16, 1.25, mat);
    thread.position.y = -16;
    g.add(head, shank, thread);
    return g;
  }

  // ══════════════════════════════════════
  // GEARS
  // ══════════════════════════════════════
  function buildSpurGear(color) {
    const g = makeGroup('spur-gear', 'Spur Gear', color);
    const mat = cloneMat(color);
    const teeth = 24, m = 2;
    const r = (m * teeth) / 2;
    const shape = gearShape(r, teeth, m);
    const ext = new THREE.ExtrudeGeometry(shape, { depth: 20, bevelEnabled: false });
    const mesh = new THREE.Mesh(ext, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -10;
    // Hub
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 22, 20), mat);
    // Bore
    const boreMat = new THREE.MeshStandardMaterial({ color: 0x050810, metalness: 0.6, roughness: 0.4 });
    const bore = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 25, 16), boreMat);
    g.add(mesh, hub, bore);
    return g;
  }

  function buildBevelGear(color) {
    const g = makeGroup('bevel-gear', 'Bevel Gear', color);
    const mat = cloneMat(color);
    const geo = new THREE.ConeGeometry(30, 40, 8, 1, false);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.z = Math.PI;
    mesh.position.y = -10;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 20, 16), mat);
    g.add(mesh, hub);
    return g;
  }

  function buildWormGear(color) {
    const g = makeGroup('worm-gear', 'Worm Gear', color);
    const mat = cloneMat(color);
    const shape = gearShape(38, 40, 1.9);
    const ext = new THREE.ExtrudeGeometry(shape, { depth: 28, bevelEnabled: false });
    const mesh = new THREE.Mesh(ext, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -14;
    const bore = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 32, 16),
      new THREE.MeshStandardMaterial({ color: 0x050810 }));
    g.add(mesh, bore);
    return g;
  }

  function buildRack(color) {
    const g = makeGroup('rack', 'Rack Gear', color);
    const mat = cloneMat(color);
    const body = new THREE.Mesh(new THREE.BoxGeometry(200, 15, 18), mat);
    body.position.y = -2.5;
    // teeth
    const toothMat = cloneMat(color);
    const toothCount = 24;
    for (let i = 0; i < toothCount; i++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 18), toothMat);
      tooth.position.set(-106 + i * 9, 6, 0);
      g.add(tooth);
    }
    g.add(body);
    return g;
  }

  // ══════════════════════════════════════
  // MOTORS
  // ══════════════════════════════════════
  function buildACMotor(color) {
    const g = makeGroup('motor-ac', 'AC Motor', color);
    const mat = cloneMat(color);
    const finMat = cloneMat('#6090c0');
    // Body
    const body = new THREE.Mesh(new THREE.CylinderGeometry(55, 55, 160, 8), mat);
    body.rotation.z = Math.PI / 8; // octagonal feel
    // End caps
    const frontCap = new THREE.Mesh(new THREE.CylinderGeometry(57, 57, 22, 8), finMat);
    frontCap.position.y = 91;
    const rearCap = new THREE.Mesh(new THREE.CylinderGeometry(50, 50, 18, 8), finMat);
    rearCap.position.y = -89;
    // Shaft
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 90, 12),
      new THREE.MeshStandardMaterial({ color: 0xc0c8d0, metalness: 0.9, roughness: 0.2 }));
    shaft.position.y = 140;
    // Cooling fins
    for (let i = 0; i < 10; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(120, 12, 3), finMat);
      fin.position.set(0, -60 + i * 14, 57);
      fin.rotation.y = 0;
      g.add(fin);
    }
    // Terminal box
    const tbox = new THREE.Mesh(new THREE.BoxGeometry(50, 35, 20), finMat);
    tbox.position.set(60, 20, 0);
    // Mounting feet
    const footMat = cloneMat('#506080');
    for (let side of [-1, 1]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(160, 8, 30), footMat);
      foot.position.set(0, -65, side * 70);
      g.add(foot);
    }
    g.add(body, frontCap, rearCap, shaft, tbox);
    return g;
  }

  function buildDCMotor(color) {
    const g = makeGroup('motor-dc', 'DC Motor', color);
    const mat = cloneMat(color);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(48, 48, 130, 12), mat);
    const frontCap = new THREE.Mesh(new THREE.CylinderGeometry(50, 50, 18, 12),
      cloneMat('#4070b0'));
    frontCap.position.y = 74;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 70, 12),
      new THREE.MeshStandardMaterial({ color: 0xb0bcc8, metalness: 0.9, roughness: 0.2 }));
    shaft.position.y = 115;
    // Brush end cap
    const brushCap = new THREE.Mesh(new THREE.CylinderGeometry(35, 35, 25, 12),
      cloneMat('#304070'));
    brushCap.position.y = -75;
    g.add(body, frontCap, shaft, brushCap);
    return g;
  }

  function buildStepper(color) {
    const g = makeGroup('stepper', 'Stepper Motor', color);
    const mat = cloneMat(color);
    const body = new THREE.Mesh(new THREE.BoxGeometry(57, 76, 57), mat);
    const face = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 4, 16),
      cloneMat('#707898'));
    face.position.y = 40;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(3.175, 3.175, 25, 12),
      new THREE.MeshStandardMaterial({ color: 0xd0d8e8, metalness: 0.9, roughness: 0.2 }));
    shaft.position.y = 54;
    // Connector
    const conn = new THREE.Mesh(new THREE.BoxGeometry(14, 10, 8), cloneMat('#2a2e40'));
    conn.position.set(0, -35, 30);
    g.add(body, face, shaft, conn);
    return g;
  }

  function buildServo(color) {
    const g = makeGroup('servo', 'Servo Motor', color);
    const mat = cloneMat(color);
    const body = new THREE.Mesh(new THREE.BoxGeometry(80, 120, 80), mat);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(30, 40, 30, 8),
      cloneMat('#5878c0'));
    top.position.y = 75;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 30, 12),
      new THREE.MeshStandardMaterial({ color: 0xd0d8e8, metalness: 0.9, roughness: 0.2 }));
    shaft.position.y = 102;
    // Encoder cap
    const encCap = new THREE.Mesh(new THREE.CylinderGeometry(28, 28, 20, 8),
      cloneMat('#303848'));
    encCap.position.y = -73;
    // Mounting flange
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(50, 50, 8, 8),
      cloneMat('#4060a8'));
    flange.position.y = 66;
    g.add(body, top, shaft, encCap, flange);
    return g;
  }

  // ══════════════════════════════════════
  // MECHANICAL
  // ══════════════════════════════════════
  function buildBearing(color) {
    const g = makeGroup('bearing', 'Ball Bearing 6205', color);
    const mat = cloneMat(color);
    const outerRing = buildTorus(26, 13, 7.5, 32, 2, mat);
    const innerRing = buildTorus(14, 11, 7.5, 32, 2, cloneMat('#909aa8'));
    // Balls
    const ballMat = new THREE.MeshStandardMaterial({ color: 0xd8dce8, metalness: 0.9, roughness: 0.1 });
    for (let i = 0; i < 8; i++) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(2.5, 12, 12), ballMat);
      const a = (i / 8) * Math.PI * 2;
      ball.position.set(Math.cos(a) * 19.5, 0, Math.sin(a) * 19.5);
      g.add(ball);
    }
    // Cage (simplified)
    const cage = new THREE.Mesh(
      new THREE.TorusGeometry(19.5, 0.8, 6, 32),
      new THREE.MeshStandardMaterial({ color: 0xd4a030, metalness: 0.5, roughness: 0.4 })
    );
    g.add(outerRing, innerRing, cage);
    return g;
  }

  function buildShaft(color) {
    const g = makeGroup('shaft', 'Drive Shaft', color);
    const mat = cloneMat(color);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 12.5, 300, 20), mat);
    // Keyway (small notch)
    const key = new THREE.Mesh(new THREE.BoxGeometry(8, 30, 4),
      new THREE.MeshStandardMaterial({ color: 0x303840, metalness: 0.8, roughness: 0.3 }));
    key.position.set(0, 130, 12.5);
    g.add(shaft, key);
    return g;
  }

  function buildPulley(color) {
    const g = makeGroup('pulley', 'V-Belt Pulley', color);
    const mat = cloneMat(color);
    // Hub
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 50, 16), mat);
    // Rim
    const rim1 = buildTorus(60, 72, 10, 32, 2, mat);
    rim1.position.y = 10;
    const rim2 = buildTorus(60, 72, 10, 32, 2, mat);
    rim2.position.y = -10;
    // Groove
    const groove = new THREE.Mesh(new THREE.TorusGeometry(65, 5, 8, 32),
      cloneMat('#404850'));
    groove.position.y = 0;
    groove.rotation.x = Math.PI / 2;
    // Spokes
    const spokeMat = cloneMat(color);
    for (let i = 0; i < 4; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(8, 40, 95), spokeMat);
      spoke.rotation.y = (i / 4) * Math.PI;
      g.add(spoke);
    }
    g.add(hub, rim1, rim2, groove);
    return g;
  }

  function buildCoupling(color) {
    const g = makeGroup('coupling', 'Jaw Coupling', color);
    const mat = cloneMat(color);
    // Two halves
    const half1 = new THREE.Mesh(new THREE.CylinderGeometry(19, 19, 18, 8), mat);
    half1.position.y = 12;
    const half2 = new THREE.Mesh(new THREE.CylinderGeometry(19, 19, 18, 8), mat);
    half2.position.y = -12;
    // Spider (elastomer)
    const spiderMat = new THREE.MeshStandardMaterial({ color: 0xf5a020, metalness: 0.0, roughness: 0.9 });
    const spider = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 6, 6), spiderMat);
    // Jaws
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(6, 14, 8), mat);
      jaw.position.set(Math.cos(a) * 12, 12, Math.sin(a) * 12);
      jaw.rotation.y = a;
      g.add(jaw);
    }
    g.add(half1, half2, spider);
    return g;
  }

  function buildSpring(color) {
    const g = makeGroup('spring', 'Compression Spring', color);
    const mat = cloneMat(color);
    const coils = 10, wireDia = 1.5, outerR = 10, height = 60;
    const tubeRadius = wireDia;
    const path = new THREE.CatmullRomCurve3(
      Array.from({ length: coils * 20 + 1 }, (_, i) => {
        const t = i / (coils * 20);
        const angle = t * coils * Math.PI * 2;
        return new THREE.Vector3(
          Math.cos(angle) * (outerR - wireDia),
          t * height - height / 2,
          Math.sin(angle) * (outerR - wireDia)
        );
      }), false
    );
    const geo = new THREE.TubeGeometry(path, coils * 20, tubeRadius, 8, false);
    g.add(new THREE.Mesh(geo, mat));
    return g;
  }

  function buildPiston(color) {
    const g = makeGroup('piston', 'Hydraulic Piston', color);
    const mat = cloneMat(color);
    const rodMat = new THREE.MeshStandardMaterial({ color: 0xd0e0f0, metalness: 0.95, roughness: 0.1 });
    // Cylinder body
    const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 160, 20), mat);
    cylinder.position.y = -40;
    // End cap
    const endCap = new THREE.Mesh(new THREE.CylinderGeometry(42, 42, 15, 20), cloneMat('#a0aab8'));
    endCap.position.y = -125;
    // Rod
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 120, 16), rodMat);
    rod.position.y = 80;
    // Clevis
    const clevis = new THREE.Mesh(new THREE.BoxGeometry(30, 30, 20), cloneMat('#708090'));
    clevis.position.y = -145;
    g.add(cylinder, endCap, rod, clevis);
    return g;
  }

  // ══════════════════════════════════════
  // ELECTRICAL
  // ══════════════════════════════════════
  function buildWireBundle(color) {
    const g = makeGroup('wire-bundle', 'Wire Bundle', color);
    const colors = [0xf5d020, 0x40a840, 0xd03030, 0x4060d0, 0x202020, 0x60c060];
    for (let i = 0; i < 5; i++) {
      const wMat = new THREE.MeshStandardMaterial({ color: colors[i], metalness: 0.0, roughness: 0.9 });
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 200, 8), wMat);
      const angle = (i / 5) * Math.PI * 2;
      wire.position.set(Math.cos(angle) * 4, 0, Math.sin(angle) * 4);
      g.add(wire);
    }
    // Outer jacket
    const jacket = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 200, 16),
      new THREE.MeshStandardMaterial({ color: 0x202428, metalness: 0.0, roughness: 0.95, transparent: true, opacity: 0.4 }));
    g.add(jacket);
    return g;
  }

  function buildConduit(color) {
    const g = makeGroup('conduit', 'Conduit Pipe', color);
    const mat = cloneMat(color);
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 16.23, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 13.8, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const ext = new THREE.ExtrudeGeometry(shape, { depth: 400, bevelEnabled: false });
    const mesh = new THREE.Mesh(ext, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -200;
    g.add(mesh);
    return g;
  }

  function buildJunctionBox(color) {
    const g = makeGroup('junction-box', 'Junction Box', color);
    const mat = cloneMat(color);
    const body = new THREE.Mesh(new THREE.BoxGeometry(200, 80, 200), mat);
    // Lid
    const lidMat = cloneMat('#607888');
    const lid = new THREE.Mesh(new THREE.BoxGeometry(204, 5, 204), lidMat);
    lid.position.y = -42;
    // Cable knockouts
    const knockMat = new THREE.MeshStandardMaterial({ color: 0x404850, metalness: 0.5, roughness: 0.5 });
    for (let i = 0; i < 4; i++) {
      const ko = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 6, 12), knockMat);
      ko.rotation.z = Math.PI / 2;
      ko.position.set(i % 2 === 0 ? -105 : 105, -20 + Math.floor(i / 2) * 30, 0);
      g.add(ko);
    }
    // DIN rail inside
    const din = new THREE.Mesh(new THREE.BoxGeometry(170, 5, 15), cloneMat('#d0c880'));
    din.position.set(0, 0, 0);
    g.add(body, lid, din);
    return g;
  }

  function buildTransformer(color) {
    const g = makeGroup('transformer', 'Control Transformer', color);
    const mat = cloneMat(color);
    // Core (E-I laminated stack representation)
    const core = new THREE.Mesh(new THREE.BoxGeometry(80, 80, 60), cloneMat('#303840'));
    // Coil bobbins
    const coilMat = new THREE.MeshStandardMaterial({ color: 0xb04020, metalness: 0.1, roughness: 0.8 });
    const coil1 = new THREE.Mesh(new THREE.TorusGeometry(20, 12, 8, 16), coilMat);
    coil1.position.set(-22, 0, 0);
    const coil2 = new THREE.Mesh(new THREE.TorusGeometry(20, 12, 8, 16), coilMat);
    coil2.position.set(22, 0, 0);
    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(105, 120, 90), mat);
    // Terminals
    const termMat = cloneMat('#c0a030');
    for (let i = 0; i < 4; i++) {
      const term = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 18, 8), termMat);
      term.position.set(-15 + i * 10, 68, 0);
      g.add(term);
    }
    g.add(body, core, coil1, coil2);
    return g;
  }

  function buildCapacitor(color) {
    const g = makeGroup('capacitor', 'Capacitor', color);
    const mat = cloneMat(color);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(25, 25, 85, 20), mat);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(25, 25, 4, 20),
      cloneMat('#808898'));
    cap.position.y = 44;
    // Terminals
    const termMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e8, metalness: 0.9, roughness: 0.2 });
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 12, 8), termMat);
    t1.position.set(-6, 51, 0);
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 12, 8), termMat);
    t2.position.set(6, 51, 0);
    // Label stripe
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(25.2, 25.2, 35, 20),
      new THREE.MeshStandardMaterial({ color: 0xf0f8ff, metalness: 0.0, roughness: 0.9 }));
    stripe.position.y = 10;
    g.add(body, cap, t1, t2, stripe);
    return g;
  }

  // ══════════════════════════════════════
  // STRUCTURES
  // ══════════════════════════════════════
  function buildIBeam(color) {
    const g = makeGroup('i-beam', 'I-Beam IPE 200', color);
    const mat = cloneMat(color);
    const h = 400, flangeW = 100, flangeT = 8.5, webT = 5.6, webH = 183;
    const topFlange  = new THREE.Mesh(new THREE.BoxGeometry(flangeW, flangeT, h), mat);
    topFlange.position.y = 95;
    const botFlange  = new THREE.Mesh(new THREE.BoxGeometry(flangeW, flangeT, h), mat);
    botFlange.position.y = -95;
    const web = new THREE.Mesh(new THREE.BoxGeometry(webT, webH, h), mat);
    g.add(topFlange, botFlange, web);
    return g;
  }

  function buildLBracket(color) {
    const g = makeGroup('l-bracket', 'Angle Bracket', color);
    const mat = cloneMat(color);
    const legH = new THREE.Mesh(new THREE.BoxGeometry(100, 10, 200), mat);
    legH.position.y = -45;
    const legV = new THREE.Mesh(new THREE.BoxGeometry(10, 90, 200), mat);
    legV.position.set(-45, 0, 0);
    g.add(legH, legV);
    return g;
  }

  function buildPlate(color) {
    const g = makeGroup('plate', 'Steel Plate', color);
    const mat = cloneMat(color);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(200, 10, 200), mat);
    // Corner holes
    const holeMat = new THREE.MeshStandardMaterial({ color: 0x050810 });
    const positions = [[-85, -85], [-85, 85], [85, -85], [85, 85]];
    for (const [px, pz] of positions) {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 12, 12), holeMat);
      hole.position.set(px, 0, pz);
      g.add(hole);
    }
    g.add(plate);
    return g;
  }

  function buildPipe(color) {
    const g = makeGroup('pipe', 'Steel Pipe Ø50', color);
    const mat = cloneMat(color);
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 25, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 21.8, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const ext = new THREE.ExtrudeGeometry(shape, { depth: 300, bevelEnabled: false });
    const mesh = new THREE.Mesh(ext, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -150;
    g.add(mesh);
    return g;
  }

  function buildChannel(color) {
    const g = makeGroup('channel', 'C-Channel UPN 100', color);
    const mat = cloneMat(color);
    const shape = new THREE.Shape();
    shape.moveTo(-50, -50);
    shape.lineTo(-50, 50);
    shape.lineTo(-44, 50);
    shape.lineTo(-44, -44);
    shape.lineTo(44, -44);
    shape.lineTo(44, 50);
    shape.lineTo(50, 50);
    shape.lineTo(50, -50);
    shape.closePath();
    const ext = new THREE.ExtrudeGeometry(shape, { depth: 400, bevelEnabled: false });
    const mesh = new THREE.Mesh(ext, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -200;
    g.add(mesh);
    return g;
  }

  // ══════════════════════════════════════
  // HELPER GEOMETRY FUNCTIONS
  // ══════════════════════════════════════
  function hexPrism(ri, h, mat) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
      if (i === 0) shape.moveTo(Math.cos(a) * ri, Math.sin(a) * ri);
      else shape.lineTo(Math.cos(a) * ri, Math.sin(a) * ri);
    }
    shape.closePath();
    const ext = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
    const m = new THREE.Mesh(ext, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = h / 2;
    return m;
  }

  function buildThread(r, h, pitch, mat) {
    const path = new THREE.CatmullRomCurve3(
      Array.from({ length: Math.round(h / pitch) * 8 + 1 }, (_, i) => {
        const t = i / (Math.round(h / pitch) * 8);
        const angle = t * (h / pitch) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(angle) * r, t * h - h / 2, Math.sin(angle) * r);
      }), false
    );
    const geo = new THREE.TubeGeometry(path, Math.round(h / pitch) * 8, 0.6, 6, false);
    return new THREE.Mesh(geo, mat);
  }

  function buildTorus(innerR, outerR, h, radialSeg, tubeSeg, mat) {
    // innerR/outerR are the inner and outer radii of the ring cross-section
    const tubeR  = Math.abs(outerR - innerR) / 2;
    const center = (Math.abs(innerR) + Math.abs(outerR)) / 2;
    const geo = new THREE.TorusGeometry(center, tubeR, 8, radialSeg);
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = Math.PI / 2;
    return m;
  }

  function gearShape(r, teeth, m) {
    const shape = new THREE.Shape();
    const toothH = 2.25 * m;
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.3) / teeth) * Math.PI * 2;
      const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
      const a3 = ((i + 0.7) / teeth) * Math.PI * 2;
      if (i === 0) shape.moveTo(Math.cos(a0) * r, Math.sin(a0) * r);
      else         shape.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
      shape.lineTo(Math.cos(a1) * (r + toothH), Math.sin(a1) * (r + toothH));
      shape.lineTo(Math.cos(a2) * (r + toothH), Math.sin(a2) * (r + toothH));
      shape.lineTo(Math.cos(a3) * (r + toothH), Math.sin(a3) * (r + toothH));
    }
    shape.closePath();
    return shape;
  }

  // Add extra CAD-like details so library parts feel closer to production assemblies.
  function addIntricateDetail(type, group, color) {
    group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(group);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(maxDim) || maxDim <= 0) return group;

    const darkMat = new THREE.MeshStandardMaterial({ color: 0x242a34, metalness: 0.75, roughness: 0.45 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e6, metalness: 0.9, roughness: 0.2 });
    const warnMat = new THREE.MeshStandardMaterial({ color: 0xf0a020, metalness: 0.25, roughness: 0.65 });
    const partMat = cloneMat(color);

    const fasteners = ['bolt', 'nut', 'washer', 'screw'];
    const gears = ['spur-gear', 'bevel-gear', 'worm-gear', 'rack'];
    const motors = ['motor-ac', 'motor-dc', 'stepper', 'servo'];
    const mechanical = ['bearing', 'shaft', 'pulley', 'coupling', 'spring', 'piston'];
    const electrical = ['wire-bundle', 'conduit', 'junction-box', 'transformer', 'capacitor'];
    const structures = ['i-beam', 'l-bracket', 'plate', 'pipe', 'channel'];

    if (fasteners.includes(type)) {
      const capY = box.max.y - Math.max(1.2, size.y * 0.02);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const mark = new THREE.Mesh(
          new THREE.CylinderGeometry(maxDim * 0.012, maxDim * 0.012, maxDim * 0.01, 8),
          darkMat
        );
        mark.position.set(
          center.x + Math.cos(a) * maxDim * 0.085,
          capY,
          center.z + Math.sin(a) * maxDim * 0.085
        );
        group.add(mark);
      }
      const chamfer = new THREE.Mesh(
        new THREE.TorusGeometry(maxDim * 0.08, Math.max(0.6, maxDim * 0.008), 8, 24),
        accentMat
      );
      chamfer.rotation.x = Math.PI / 2;
      chamfer.position.set(center.x, capY - maxDim * 0.01, center.z);
      group.add(chamfer);
    }

    if (gears.includes(type)) {
      const hubY = center.y;
      const boltR = Math.max(5, maxDim * 0.12);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const bolt = new THREE.Mesh(
          new THREE.CylinderGeometry(maxDim * 0.012, maxDim * 0.012, maxDim * 0.05, 10),
          accentMat
        );
        bolt.position.set(center.x + Math.cos(a) * boltR, hubY, center.z + Math.sin(a) * boltR);
        group.add(bolt);
      }
      for (let i = 0; i < 3; i++) {
        const rib = new THREE.Mesh(
          new THREE.BoxGeometry(maxDim * 0.03, maxDim * 0.05, maxDim * 0.22),
          darkMat
        );
        rib.position.copy(center);
        rib.rotation.y = (i / 3) * Math.PI;
        group.add(rib);
      }
    }

    if (motors.includes(type)) {
      const ribs = Math.min(12, Math.max(6, Math.floor(size.y / 16)));
      for (let i = 0; i < ribs; i++) {
        const rib = new THREE.Mesh(
          new THREE.BoxGeometry(Math.max(12, size.x * 0.55), Math.max(2, size.y * 0.012), Math.max(2, size.z * 0.03)),
          darkMat
        );
        rib.position.set(center.x, box.min.y + size.y * 0.15 + i * (size.y * 0.65 / Math.max(1, ribs - 1)), box.max.z * 0.7);
        group.add(rib);
      }

      for (let side of [-1, 1]) {
        const terminal = new THREE.Mesh(
          new THREE.CylinderGeometry(maxDim * 0.014, maxDim * 0.014, maxDim * 0.05, 10),
          warnMat
        );
        terminal.position.set(center.x + side * size.x * 0.16, box.max.y - size.y * 0.08, center.z + size.z * 0.18);
        group.add(terminal);
      }
    }

    if (mechanical.includes(type)) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(Math.max(6, maxDim * 0.14), Math.max(1.2, maxDim * 0.012), 10, 32),
        darkMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(center.x, center.y, center.z);
      group.add(ring);

      const grease = new THREE.Mesh(
        new THREE.CylinderGeometry(Math.max(1.4, maxDim * 0.009), Math.max(1.8, maxDim * 0.013), Math.max(4, maxDim * 0.035), 8),
        accentMat
      );
      grease.rotation.z = Math.PI / 2;
      grease.position.set(box.max.x - size.x * 0.08, center.y + size.y * 0.08, center.z);
      group.add(grease);
    }

    if (electrical.includes(type)) {
      const labelPlate = new THREE.Mesh(
        new THREE.BoxGeometry(Math.max(10, size.x * 0.22), Math.max(6, size.y * 0.08), Math.max(1.4, size.z * 0.01)),
        new THREE.MeshStandardMaterial({ color: 0xe8edf4, metalness: 0.05, roughness: 0.9 })
      );
      labelPlate.position.set(center.x, center.y + size.y * 0.1, box.max.z + size.z * 0.015);
      group.add(labelPlate);

      for (let i = 0; i < 4; i++) {
        const lug = new THREE.Mesh(
          new THREE.CylinderGeometry(Math.max(1.6, maxDim * 0.01), Math.max(1.6, maxDim * 0.01), Math.max(5, maxDim * 0.035), 10),
          warnMat
        );
        lug.position.set(center.x - size.x * 0.12 + i * (size.x * 0.08), box.max.y - size.y * 0.05, center.z + size.z * 0.22);
        group.add(lug);
      }
    }

    if (structures.includes(type)) {
      const holeMat = new THREE.MeshStandardMaterial({ color: 0x141920, metalness: 0.45, roughness: 0.6 });
      const holeRadius = Math.max(1.8, maxDim * 0.012);
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        const hole = new THREE.Mesh(new THREE.CylinderGeometry(holeRadius, holeRadius, Math.max(4, size.y * 0.16), 12), holeMat);
        hole.rotation.x = Math.PI / 2;
        hole.position.set(
          center.x - size.x * 0.3 + t * size.x * 0.6,
          center.y,
          center.z + size.z * 0.34
        );
        group.add(hole);
      }

      const stiffener = new THREE.Mesh(
        new THREE.BoxGeometry(Math.max(10, size.x * 0.35), Math.max(2.5, size.y * 0.08), Math.max(10, size.z * 0.05)),
        partMat
      );
      stiffener.position.set(center.x, box.min.y + size.y * 0.1, center.z);
      group.add(stiffener);
    }

    return group;
  }

  // ══════════════════════════════════════
  // PUBLIC API
  // ══════════════════════════════════════
  const BUILDERS = {
    'bolt':         buildBolt,
    'nut':          buildNut,
    'washer':       buildWasher,
    'screw':        buildScrew,
    'spur-gear':    buildSpurGear,
    'bevel-gear':   buildBevelGear,
    'worm-gear':    buildWormGear,
    'rack':         buildRack,
    'motor-ac':     buildACMotor,
    'motor-dc':     buildDCMotor,
    'stepper':      buildStepper,
    'servo':        buildServo,
    'bearing':      buildBearing,
    'shaft':        buildShaft,
    'pulley':       buildPulley,
    'coupling':     buildCoupling,
    'spring':       buildSpring,
    'piston':       buildPiston,
    'wire-bundle':  buildWireBundle,
    'conduit':      buildConduit,
    'junction-box': buildJunctionBox,
    'transformer':  buildTransformer,
    'capacitor':    buildCapacitor,
    'i-beam':       buildIBeam,
    'l-bracket':    buildLBracket,
    'plate':        buildPlate,
    'pipe':         buildPipe,
    'channel':      buildChannel,
  };

  function build(type) {
    const spec = PART_SPECS[type];
    const color = spec ? spec.color : '#78a0d0';
    const builder = BUILDERS[type];
    if (!builder) {
      // Fallback: generic box
      const g = new THREE.Group();
      g.userData = { type, label: type, color, material: 'steel', notes: '' };
      const mat = cloneMat(color);
      g.add(new THREE.Mesh(new THREE.BoxGeometry(50, 50, 50), mat));
      return g;
    }
    return addIntricateDetail(type, builder(color), color);
  }

  function updateColor(object3D, hexColor) {
    const col = new THREE.Color(hexColor);
    object3D.traverse(child => {
      if (child.isMesh && child.material) {
        // Only update main-colored meshes (skip very dark hole materials)
        const brightness = child.material.color ? child.material.color.r + child.material.color.g + child.material.color.b : 0;
        if (brightness > 0.1) {
          child.material = child.material.clone();
          child.material.color = col;
        }
      }
    });
  }

  return { build, updateColor };
})();
