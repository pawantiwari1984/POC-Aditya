/**
 * partSpecs.js
 * Specifications database for all industrial parts
 */

var PART_SPECS = {
  /* ── FASTENERS ── */
  'bolt': {
    label: 'Hex Bolt M12',
    category: 'Fasteners',
    material: 'steel',
    color: '#8ab0d0',
    specs: {
      'Standard':      'ISO 4014',
      'Thread':        'M12 × 1.75',
      'Grade':         '8.8 (High Tensile)',
      'Tensile Str.':  '800 MPa',
      'Length':        '50 mm',
      'Head Width':    '19 mm',
      'Head Height':   '7.5 mm',
      'Weight':        '~45 g',
    },
    defaultSize: { w: 19, h: 57.5, d: 19 },
    function: 'Fastens structural components under high load conditions'
  },
  'nut': {
    label: 'Hex Nut M12',
    category: 'Fasteners',
    material: 'steel',
    color: '#9ab0c8',
    specs: {
      'Standard':     'ISO 4032',
      'Thread':       'M12 × 1.75',
      'Grade':        '8',
      'Width A/F':    '19 mm',
      'Thickness':    '10.8 mm',
      'Material':     'Carbon Steel',
    },
    defaultSize: { w: 19, h: 10.8, d: 19 },
    function: 'Secures bolts and threaded rods'
  },
  'washer': {
    label: 'Flat Washer M12',
    category: 'Fasteners',
    material: 'steel',
    color: '#b0b8c8',
    specs: {
      'Standard':     'ISO 7089',
      'Inner Dia.':   '13 mm',
      'Outer Dia.':   '24 mm',
      'Thickness':    '2.5 mm',
      'Material':     'Carbon Steel',
    },
    defaultSize: { w: 24, h: 2.5, d: 24 },
    function: 'Distributes load and prevents surface damage'
  },
  'screw': {
    label: 'Cap Screw M8',
    category: 'Fasteners',
    material: 'steel',
    color: '#8090a8',
    specs: {
      'Standard':     'ISO 4762',
      'Thread':       'M8 × 1.25',
      'Grade':        '12.9 (Ultra High Tensile)',
      'Tensile Str.': '1220 MPa',
      'Length':       '30 mm',
      'Head Dia.':    '13 mm',
      'Socket':       '6 mm Hex',
    },
    defaultSize: { w: 13, h: 38, d: 13 },
    function: 'High-strength precision fastening in machinery'
  },

  /* ── GEARS ── */
  'spur-gear': {
    label: 'Spur Gear',
    category: 'Gears',
    material: 'steel',
    color: '#d4822a',
    specs: {
      'Module':       '2',
      'Teeth':        '24',
      'Pitch Dia.':   '48 mm',
      'Face Width':   '20 mm',
      'Pressure Angle':'20°',
      'Profile':      'Involute',
      'Material':     'Case Hardened Steel',
      'AGMA Class':   '9',
    },
    defaultSize: { w: 50, h: 20, d: 50 },
    function: 'Transmits torque between parallel shafts'
  },
  'bevel-gear': {
    label: 'Bevel Gear',
    category: 'Gears',
    material: 'steel',
    color: '#c47020',
    specs: {
      'Module':       '3',
      'Teeth':        '20',
      'Pitch Angle':  '45°',
      'Pressure Angle':'20°',
      'Face Width':   '18 mm',
      'Shaft Angle':  '90°',
      'Material':     'Alloy Steel',
    },
    defaultSize: { w: 65, h: 40, d: 65 },
    function: 'Changes rotation direction by 90 degrees'
  },
  'worm-gear': {
    label: 'Worm Gear',
    category: 'Gears',
    material: 'brass',
    color: '#d4aa50',
    specs: {
      'Module':       '2',
      'Teeth':        '40',
      'Lead Angle':   '5.7°',
      'Ratio':        '40:1',
      'Center Dist.': '55 mm',
      'Material':     'Phosphor Bronze',
      'Efficiency':   '60-85%',
    },
    defaultSize: { w: 80, h: 30, d: 80 },
    function: 'High reduction ratio drive with self-locking capability'
  },
  'rack': {
    label: 'Rack Gear',
    category: 'Gears',
    material: 'steel',
    color: '#b06820',
    specs: {
      'Module':       '2',
      'Length':       '200 mm',
      'Width':        '20 mm',
      'Height':       '20 mm',
      'Pressure Angle':'20°',
      'Material':     'Carbon Steel',
    },
    defaultSize: { w: 200, h: 20, d: 20 },
    function: 'Converts rotary motion to linear motion'
  },

  /* ── MOTORS ── */
  'motor-ac': {
    label: 'AC Motor',
    category: 'Motors',
    material: 'aluminium',
    color: '#3a7fd4',
    specs: {
      'Power':        '5.5 kW (7.5 HP)',
      'Voltage':      '415V 3-Phase',
      'Speed':        '1450 RPM',
      'Frequency':    '50 Hz',
      'Efficiency':   'IE3 (92.1%)',
      'Frame':        'IEC 132M',
      'IP Rating':    'IP55',
      'Insulation':   'Class F',
    },
    defaultSize: { w: 210, h: 220, d: 150 },
    function: 'General purpose industrial induction motor'
  },
  'motor-dc': {
    label: 'DC Motor',
    category: 'Motors',
    material: 'steel',
    color: '#2a6fc4',
    specs: {
      'Power':        '2.2 kW (3 HP)',
      'Voltage':      '180V DC',
      'Speed':        '1750 RPM',
      'Torque':       '37.2 Nm',
      'Efficiency':   '87%',
      'Frame':        'NEMA 180',
      'Duty Cycle':   'Continuous',
    },
    defaultSize: { w: 170, h: 190, d: 130 },
    function: 'Variable speed drive applications'
  },
  'stepper': {
    label: 'Stepper Motor',
    category: 'Motors',
    material: 'steel',
    color: '#445090',
    specs: {
      'Type':         'Hybrid NEMA 23',
      'Step Angle':   '1.8° (200 steps/rev)',
      'Holding Torque':'2.2 Nm',
      'Voltage':      '4.2V per phase',
      'Current':      '3.0A per phase',
      'Body Length':  '76 mm',
      'Shaft Dia.':   '6.35 mm',
    },
    defaultSize: { w: 57, h: 76, d: 57 },
    function: 'Precise positioning in CNC and automation'
  },
  'servo': {
    label: 'Servo Motor',
    category: 'Motors',
    material: 'aluminium',
    color: '#5068b0',
    specs: {
      'Power':        '750W',
      'Speed':        '3000 RPM',
      'Torque':       '2.39 Nm',
      'Encoder':      '20-bit Absolute',
      'Voltage':      '220V AC',
      'Response':     '<2 ms',
      'Braking':      'Dynamic + Mechanical',
    },
    defaultSize: { w: 80, h: 140, d: 80 },
    function: 'High precision closed-loop motion control'
  },

  /* ── MECHANICAL ── */
  'bearing': {
    label: 'Ball Bearing 6205',
    category: 'Mechanical',
    material: 'steel',
    color: '#809090',
    specs: {
      'Type':         'Deep Groove Ball Bearing',
      'Designation':  '6205-2RS',
      'Bore (d)':     '25 mm',
      'O.D. (D)':     '52 mm',
      'Width (B)':    '15 mm',
      'Dynamic Load': '14.8 kN',
      'Speed Limit':  '14000 RPM',
      'Seal':         'Rubber (2RS)',
    },
    defaultSize: { w: 52, h: 15, d: 52 },
    function: 'Supports radial and axial loads on rotating shafts'
  },
  'shaft': {
    label: 'Drive Shaft',
    category: 'Mechanical',
    material: 'steel',
    color: '#a0a8b0',
    specs: {
      'Material':     '4140 Alloy Steel',
      'Diameter':     '25 mm',
      'Length':       '300 mm',
      'Tolerance':    'h6 (-0/-0.013)',
      'Surface':      'Ground, Ra 0.8',
      'Hardness':     'HRC 28-32',
      'Key slot':     '8×4 mm DIN 6885',
    },
    defaultSize: { w: 25, h: 300, d: 25 },
    function: 'Transmits torque from motor to load'
  },
  'pulley': {
    label: 'V-Belt Pulley',
    category: 'Mechanical',
    material: 'cast-iron',
    color: '#606870',
    specs: {
      'Belt Section':  'B (17×11 mm)',
      'Pitch Dia.':    '150 mm',
      'Face Width':    '40 mm',
      'No. of Grooves':'2',
      'Bore':          '28 mm',
      'Key':           '8×7 mm',
      'Material':      'CI Grade FG260',
    },
    defaultSize: { w: 155, h: 40, d: 155 },
    function: 'Belt drive power transmission'
  },
  'coupling': {
    label: 'Jaw Coupling',
    category: 'Mechanical',
    material: 'aluminium',
    color: '#9090c0',
    specs: {
      'Type':           'Jaw / Spider',
      'Bore Range':     '5–19 mm',
      'Torque (nom.)':  '9 Nm',
      'Speed Limit':    '10000 RPM',
      'Spider Mat.':    'Polyurethane (98A)',
      'O.D.':           '38 mm',
      'Length':         '45 mm',
    },
    defaultSize: { w: 38, h: 45, d: 38 },
    function: 'Flexible shaft-to-shaft connection'
  },
  'spring': {
    label: 'Compression Spring',
    category: 'Mechanical',
    material: 'steel',
    color: '#70d090',
    specs: {
      'Wire Dia.':    '2 mm',
      'Outer Dia.':   '20 mm',
      'Free Length':  '60 mm',
      'Rate':         '5 N/mm',
      'Max Load':     '120 N',
      'Coils (Total)':'10',
      'Material':     'Spring Steel 65Mn',
    },
    defaultSize: { w: 20, h: 60, d: 20 },
    function: 'Stores mechanical energy and absorbs shock'
  },
  'piston': {
    label: 'Hydraulic Piston',
    category: 'Mechanical',
    material: 'steel',
    color: '#c0c8d8',
    specs: {
      'Bore':         '80 mm',
      'Stroke':       '200 mm',
      'Pressure':     '250 bar (max)',
      'Force (ext.)': '125.7 kN',
      'Rod Dia.':     '45 mm',
      'Seal':         'Viton NBR',
      'Mounting':     'Clevis',
    },
    defaultSize: { w: 80, h: 280, d: 80 },
    function: 'Converts hydraulic pressure to linear force'
  },

  /* ── ELECTRICAL ── */
  'wire-bundle': {
    label: 'Wire Bundle',
    category: 'Electrical',
    material: 'copper',
    color: '#f5d020',
    specs: {
      'Conductors':   '5-core + Earth',
      'Cross-section':'2.5 mm²',
      'Voltage':      '600/1000V',
      'Insulation':   'PVC (THHN/THWN)',
      'Outer Dia.':   '12 mm',
      'Color Code':   'IEC 60446',
      'Flex Rating':  'Class 5',
    },
    defaultSize: { w: 12, h: 200, d: 12 },
    function: 'Power and signal distribution'
  },
  'conduit': {
    label: 'Conduit Pipe',
    category: 'Electrical',
    material: 'steel',
    color: '#808898',
    specs: {
      'Type':         'Rigid Metal (IMC)',
      'Trade Size':   '1 inch',
      'OD':           '32.46 mm',
      'Wall':         '2.42 mm',
      'Length':       '3658 mm (10 ft)',
      'Standard':     'ANSI C80.6',
      'Finish':       'Hot-dip Galvanised',
    },
    defaultSize: { w: 32, h: 400, d: 32 },
    function: 'Protects wiring from mechanical damage'
  },
  'junction-box': {
    label: 'Junction Box',
    category: 'Electrical',
    material: 'steel',
    color: '#708090',
    specs: {
      'Size':         '200×200×80 mm',
      'IP Rating':    'IP65',
      'Material':     'Sheet Steel',
      'Finish':       'Powder Coated RAL7035',
      'Entries':      '4× Ø20 knockouts',
      'Standard':     'IEC 62208',
      'Earth Stud':   'M6',
    },
    defaultSize: { w: 200, h: 80, d: 200 },
    function: 'Houses and protects electrical connections'
  },
  'transformer': {
    label: 'Control Transformer',
    category: 'Electrical',
    material: 'steel',
    color: '#4060a0',
    specs: {
      'kVA Rating':   '1 kVA',
      'Primary V':    '415V ±5%',
      'Secondary V':  '110V / 24V',
      'Frequency':    '50 Hz',
      'Regulation':   '< 5%',
      'Efficiency':   '>98%',
      'Standard':     'IEC 61558',
      'IP Rating':    'IP20',
    },
    defaultSize: { w: 120, h: 140, d: 100 },
    function: 'Steps down voltage for control circuits'
  },
  'capacitor': {
    label: 'Power Factor Capacitor',
    category: 'Electrical',
    material: 'aluminium',
    color: '#50b0c0',
    specs: {
      'Capacitance':  '50 µF',
      'Voltage':      '450V AC',
      'Type':         'PP Film (MKP)',
      'Tolerance':    '±5%',
      'Dissipation':  '<0.3 W/kvar',
      'Dia.':         '50 mm',
      'Height':       '85 mm',
    },
    defaultSize: { w: 50, h: 85, d: 50 },
    function: 'Power factor correction and motor starting'
  },

  /* ── STRUCTURES ── */
  'i-beam': {
    label: 'I-Beam IPE 200',
    category: 'Structures',
    material: 'steel',
    color: '#788090',
    specs: {
      'Designation':   'IPE 200',
      'Height (h)':    '200 mm',
      'Flange Width':  '100 mm',
      'Flange Thick.': '8.5 mm',
      'Web Thick.':    '5.6 mm',
      'Section Area':  '28.48 cm²',
      'Weight/m':      '22.4 kg/m',
      'Material':      'S275 / S355',
    },
    defaultSize: { w: 100, h: 500, d: 200 },
    function: 'Structural support beam in frames and machines'
  },
  'l-bracket': {
    label: 'Angle Bracket L100×100×10',
    category: 'Structures',
    material: 'steel',
    color: '#8090a0',
    specs: {
      'Designation':   'L100×100×10',
      'Leg Length':    '100 mm',
      'Thickness':     '10 mm',
      'Section Area':  '19.2 cm²',
      'Weight/m':      '15.1 kg/m',
      'Material':      'S275 (A36)',
    },
    defaultSize: { w: 100, h: 100, d: 10 },
    function: 'Structural angle iron for frame connections'
  },
  'plate': {
    label: 'Steel Plate 200×200×10',
    category: 'Structures',
    material: 'steel',
    color: '#909aaa',
    specs: {
      'Width':         '200 mm',
      'Length':        '200 mm',
      'Thickness':     '10 mm',
      'Material':      'S275 / A36',
      'Yield Str.':    '275 MPa',
      'Tensile Str.':  '430-580 MPa',
      'Finish':        'Mill Scale',
    },
    defaultSize: { w: 200, h: 10, d: 200 },
    function: 'Base plate, mounting plate, stiffener'
  },
  'pipe': {
    label: 'Steel Pipe Ø50',
    category: 'Structures',
    material: 'steel',
    color: '#707880',
    specs: {
      'OD':            '50 mm',
      'Wall Thick.':   '3.2 mm',
      'ID':            '43.6 mm',
      'Schedule':      'SCH 40',
      'Material':      'ASTM A53 Gr. B',
      'Pressure':      '50 bar max',
      'Standard':      'ASME B36.10',
    },
    defaultSize: { w: 50, h: 300, d: 50 },
    function: 'Fluid conveyance and structural hollow section'
  },
  'channel': {
    label: 'C-Channel UPN 100',
    category: 'Structures',
    material: 'steel',
    color: '#686e78',
    specs: {
      'Designation':   'UPN 100',
      'Height':        '100 mm',
      'Flange Width':  '50 mm',
      'Flange Thick.': '8.5 mm',
      'Web Thick.':    '6 mm',
      'Weight/m':      '11.0 kg/m',
      'Material':      'S235 / A36',
    },
    defaultSize: { w: 50, h: 400, d: 100 },
    function: 'Frame rails, cable tray supports, linear guides'
  }
};
