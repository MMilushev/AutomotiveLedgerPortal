// =========================================================================
// Nissan CR14DE — 1.4L DOHC 16V (2002–2013)
// All torque values sourced from the Nissan CR14DE Service Manual (EM
// section). Citations below may refer to the shared CR-family manual used
// for Micra K12, Note E11, and Cube Z12.
// =========================================================================

registerEngine({
  id: 'cr14de',
  name: 'CR14DE',
  manufacturer: 'Nissan',
  displacement_cc: 1386,
  displacement_l: 1.4,
  configuration: 'Inline-4',
  valvetrain: 'DOHC 16V, VTC intake',
  fuel: 'Petrol',
  years: '2002–2013',
  used_in: ['micra-k12'],

  hero_image: {
    placeholder: true,
    caption: 'Engine bay / overview photo wanted'
  },

  specs: {
    displacement: '1,386 cc (1.4L)',
    configuration: 'Inline-4, DOHC 16V',
    bore_stroke: '73.0 × 82.8 mm',
    compression_ratio: '9.8:1 / 9.9:1',
    power: '88–98 PS @ 5,600–6,000 rpm',
    torque: '136–137 Nm @ 3,200 rpm',
    firing_order: '1-3-4-2',
    fuel_system: 'Multi-Point Injection',
    valvetrain: 'DOHC 16V with VTC on intake cam',
    block_material: 'Aluminum alloy',
    head_material: 'Aluminum DOHC',
    production: '2002–2013'
  },

  overview_notes: [
    {
      kind: 'warning',
      title: 'Electronic throttle + VTC:',
      text: 'Always disconnect the battery before major service to avoid ECU calibration drift. VTC operation depends on clean oil at correct level — use only 5W-30.'
    }
  ],

  quick_links: [
    { icon: '🛢️', title: 'Routine Service', description: 'Oil change, filter replacement, fluid checks. Every 5,000–10,000 km depending on conditions.', ref: 'oil-change', difficulty: 'Easy', time: '30 min' },
    { icon: '⛓️', title: 'Timing Chain', description: 'Chain inspection and tensioner service. Listen for cold-start rattle.', ref: 'timing-chain', difficulty: 'Hard', time: '4–6 hrs' },
    { icon: '⚡',  title: 'Ignition Service', description: 'Coil-on-plug replacement and spark plugs. Misfires often caused by coil degradation.', ref: 'spark-plugs', difficulty: 'Medium', time: '1 hr' }
  ],

  procedures: [
    {
      id: 'oil-change',
      icon: '🛢️',
      title: 'Oil & filter change',
      description: 'Standard maintenance procedure.',
      hero_image: {
        placeholder: true,
        caption: 'Drain plug location · photo wanted'
      },
      tools: [
        '14mm socket (drain plug)', 'Oil filter wrench', 'Torque wrench',
        '3.5 L 5W-30 API SN', 'New drain plug crush washer', 'New oil filter',
        'Funnel', 'Drain pan'
      ],
      steps: [
        { title: 'Warm up engine', text: 'Run engine for 3–5 minutes to warm the oil. Warm oil drains faster and carries more contaminants. Do not overheat.' },
        { title: 'Safety preparation', text: 'Park on level ground. Engage parking brake. Place wheel chocks. Raise front of vehicle securely on jack stands if needed.' },
        { title: 'Drain old oil', text: 'Remove oil filler cap (allows air flow). Position drain pan. Remove 14mm drain plug at bottom of oil pan. Allow 10–15 minutes for complete drainage.' },
        {
          title: 'Replace drain plug',
          text: 'Install new aluminum crush washer on drain plug. Thread by hand to prevent cross-threading. Torque to {{drain_plug}}.',
          torque_refs: {
            drain_plug: { nm_min: 25, nm_max: 34, verified: true, source: { ref: 'CR14DE FSM, EM-74' } }
          },
          images: [
            { placeholder: true, caption: 'Drain plug + crush washer · photo wanted' },
            { placeholder: true, caption: 'Torque wrench on 14mm drain plug · photo wanted' }
          ]
        },
        { title: 'Replace oil filter', text: 'Remove old filter using wrench. Clean mounting surface. Apply thin film of new oil to filter gasket. Install hand-tight plus 3/4 turn. Do not overtighten.' },
        { title: 'Fill new oil', text: 'Add approximately 3.0 L of 5W-30. Wait 2 minutes, check dipstick. Total capacity is ~3.5 L including filter. Do not overfill.' },
        { title: 'Verify & check', text: 'Start engine, check for leaks at filter and drain plug. Shut off, wait 5 minutes, recheck level. Top up if necessary.' }
      ],
      warnings: [
        { title: 'Overfill warning:', text: 'Overfilling can cause crankshaft frothing and VTC system malfunction. Always fill to the upper mark on the dipstick, never above.' }
      ]
    },

    {
      id: 'spark-plugs',
      icon: '⚡',
      title: 'Spark plugs & ignition coils',
      description: 'Coil-on-plug replacement and spark plug service.',
      tools: [
        '10mm socket (coil bolts)', '14mm deep spark plug socket',
        '3/8" ratchet with extension', 'Torque wrench', 'Dielectric grease',
        'NGK LZKAR6AP-11 or equivalent', 'Compressed air'
      ],
      steps: [
        { title: 'Access components', text: 'Remove plastic engine cover (if equipped). Disconnect negative battery terminal. Remove ignition coil harness connectors.' },
        { title: 'Remove coils', text: 'Remove 10mm bolts securing each coil. Gently twist and pull coils straight up. Inspect boots for oil contamination (indicates valve cover gasket leak).' },
        { title: 'Blow out debris', text: 'Use compressed air to clean spark plug tubes. Prevents dirt from falling into cylinders when removing plugs.' },
        {
          title: 'Remove spark plugs',
          text: 'Use 14mm deep socket with extension. Turn counter-clockwise. Inspect old plugs for fouling, oil deposits, or electrode wear. Gap new plugs to 1.1 mm (0.043 in).'
        },
        {
          title: 'Install new plugs',
          text: 'Thread by hand to prevent cross-threading. Torque to {{plug}}. Apply dielectric grease to coil boots.',
          torque_refs: {
            plug: { nm_min: 20, nm_max: 25, verified: true, source: { ref: 'CR14DE FSM, EM-84' } }
          }
        },
        {
          title: 'Reinstall coils',
          text: 'Push coils firmly onto plugs. Install bolts and torque to {{coil}}. Reconnect harness. Reconnect battery.',
          torque_refs: {
            coil: { nm_min: 8, nm_max: 10, verified: true, source: { ref: 'CR14DE FSM, EM-84' } }
          }
        }
      ],
      warnings: [
        { title: 'Coil order:', text: 'Do not mix up coil connectors — they are paired to specific cylinders.' }
      ]
    },

    {
      id: 'timing-chain',
      icon: '⛓️',
      title: 'Timing chain service',
      description: 'Chain inspection, tensioner replacement, and timing verification.',
      tools: [
        'Crankshaft pulley holder', 'Harmonic balancer puller',
        'Timing chain locking tools', 'Torque angle gauge',
        'New tensioner gasket', 'RTV sealant'
      ],
      steps: [
        {
          title: 'Preparation',
          text: 'Disconnect battery. Remove engine mount, drive belts, crankshaft pulley (torque {{cp}}), and timing chain cover. Drain coolant.',
          torque_refs: {
            cp: { nm_min: 132, nm_max: 152, verified: true, source: { ref: 'CR14DE FSM, EM-48' } }
          }
        },
        { title: 'Set to TDC', text: 'Rotate crankshaft clockwise until timing marks align. Cylinder #1 at TDC on compression stroke. Install crankshaft locking pin.' },
        { title: 'Remove old chain', text: 'Remove chain tensioner (watch for spring pressure). Remove chain guides. Remove cam sprocket bolts (hold cam with wrench). Remove old chain.' },
        { title: 'Install new chain', text: 'Match colored links to timing marks on sprockets. Install crankshaft sprocket with chain. Install cam sprockets with aligned marks.' },
        { title: 'Tension & verify', text: 'Install new tensioner. Release tensioner pin. Rotate engine 2 full turns by hand. Re-verify timing marks align perfectly.' },
        {
          title: 'Reassembly',
          text: 'Cam sprocket bolts torque: {{cam}}. Reinstall cover with RTV sealant. Refill coolant. Run and check for leaks/noises.',
          torque_refs: {
            cam: { nm_min: 78, nm_max: 88, verified: true, source: { ref: 'CR14DE FSM, EM-52' } }
          }
        }
      ],
      warnings: [
        { title: 'Interference engine:', text: 'CR14DE is an interference design. Incorrect timing will cause valve-piston contact and catastrophic damage. Triple-check marks before cranking.' }
      ]
    },

    {
      id: 'cooling',
      icon: '❄️',
      title: 'Coolant drain & refill',
      description: 'Flush interval: every 100,000 km or 5 years.',
      tools: [
        '10mm socket (drain plug)', 'Distilled water',
        'Nissan Long Life Coolant (blue) or equivalent',
        'Drain pan', 'Funnel'
      ],
      steps: [
        { title: 'Drain system', text: 'Ensure engine is cool. Open radiator cap. Open drain cock at bottom of radiator. Remove engine block drain plug (if equipped) for complete drain.' },
        { title: 'Flush (optional)', text: 'Close drains. Fill with distilled water. Run engine to thermostat opening. Drain again. Repeat until water runs clear.' },
        { title: 'Refill', text: 'Close all drains. Fill slowly with 50/50 premixed coolant to bleed air. Fill radiator to neck, reservoir to MAX line.' },
        { title: 'Bleed air', text: 'Run engine with heater on max and cap off. Add coolant as level drops. When thermostat opens, bubbles should stop. Install cap.' }
      ]
    },

    {
      id: 'cylinder-head',
      icon: '🔩',
      title: 'Cylinder head bolt torque sequence',
      description: 'Torque-to-yield procedure — head bolts are single-use.',
      tools: [
        'Torque wrench', 'Torque angle gauge', 'New cylinder head bolts',
        'New head gasket'
      ],
      steps: [
        {
          title: 'Initial torque',
          text: 'Torque all bolts in sequence (center outward) to {{h1}}.',
          torque_refs: { h1: { nm_min: 61.7, nm_max: 71.7, verified: true, source: { ref: 'CR14DE FSM, EM-66' } } }
        },
        { title: 'Loosen completely', text: 'Loosen ALL bolts fully in reverse sequence. This seats the gasket evenly.' },
        {
          title: 'Retorque base',
          text: 'Retorque in sequence to {{h2}}.',
          torque_refs: { h2: { nm_min: 22.5, nm_max: 32.5, verified: true, source: { ref: 'CR14DE FSM, EM-66' } } }
        },
        {
          title: 'Angle tighten',
          text: 'Turn all bolts {{h3}} in sequence using angle gauge.',
          torque_refs: { h3: { deg_min: 90, deg_max: 95, verified: true, source: { ref: 'CR14DE FSM, EM-66' } } }
        }
      ],
      warnings: [
        { title: 'Torque-to-yield:', text: 'Head bolts MUST be replaced after removal. Reusing old bolts causes uneven clamping and head gasket failure.' }
      ]
    },

    {
      id: 'rods',
      icon: '🔲',
      title: 'Connecting rod bearing torque',
      description: 'Rod cap installation — 2-stage torque-to-yield.',
      tools: ['Torque wrench', 'Torque angle gauge', 'New rod bolts/nuts', 'Plastigauge'],
      steps: [
        {
          title: 'Step 1 — torque',
          text: 'Torque rod cap nuts to {{r1}}.',
          torque_refs: { r1: { nm_min: 13.7, nm_max: 15.7, verified: true, source: { ref: 'CR14DE FSM, EM-100' } } }
        },
        {
          title: 'Step 2 — angle',
          text: 'Turn nuts additional {{r2}} using angle gauge. Cap orientation marks must face outward (toward flywheel side on #1).',
          torque_refs: { r2: { deg_min: 45, deg_max: 50, verified: true, source: { ref: 'CR14DE FSM, EM-100' } } }
        }
      ]
    },

    {
      id: 'crankshaft',
      icon: '🔄',
      title: 'Main bearing caps & crankshaft pulley',
      description: 'Torque sequence and the critical crank pulley bolt.',
      tools: ['Torque wrench (large)', 'Torque angle gauge', 'Crankshaft holder tool', 'New main bearing bolts'],
      steps: [
        {
          title: 'Main caps — initial torque',
          text: 'Torque all main cap bolts in sequence (center caps first, work outward) to {{m1}}.',
          torque_refs: { m1: { nm_min: 24.5, nm_max: 30.3, verified: true, source: { ref: 'CR14DE FSM, EM-104' } } }
        },
        {
          title: 'Main caps — angle tighten',
          text: 'Turn all bolts {{m2}} additional. Verify crankshaft rotates smoothly by hand after each cap.',
          torque_refs: { m2: { deg_min: 95, deg_max: 100, verified: true, source: { ref: 'CR14DE FSM, EM-104' } } }
        },
        {
          important: true,
          title: 'Crankshaft pulley bolt',
          text: 'Torque to {{cp}} using a crankshaft holder tool. Do not use an impact gun for final torque.',
          torque_refs: { cp: { nm_min: 132, nm_max: 152, verified: true, source: { ref: 'CR14DE FSM, EM-48' } } }
        }
      ],
      warnings: [
        { title: 'Crankshaft pulley:', text: 'Loosening of this bolt is a known issue on CR-series engines. If you ever remove the pulley, use a new bolt and fresh threadlock per FSM.' }
      ]
    },

    {
      id: 'vtc',
      icon: '🎚️',
      title: 'VTC solenoid cleaning / replacement',
      description: 'Variable Timing Control on the intake cam. Depends on clean oil.',
      tools: ['10mm socket', 'Brake cleaner', 'New O-ring', 'Multimeter or 12V source'],
      steps: [
        { title: 'Locate solenoid', text: 'VTC solenoid is mounted on the intake camshaft cover, near the timing chain. Disconnect electrical connector.' },
        { title: 'Remove & inspect', text: 'Remove 10mm bolt. Pull solenoid straight out. Check screen for debris. Clean with brake cleaner if clogged. Replace O-ring.' },
        { title: 'Test operation', text: 'Apply 12V to solenoid — should click sharply. If sluggish or silent, replace solenoid. Reinstall with new O-ring.' }
      ],
      warnings: [
        { title: 'Oil quality critical:', text: 'VTC operation depends entirely on clean engine oil. Dirty oil causes solenoid clogging and rattle on startup. Use only specified 5W-30.' }
      ]
    }
  ],

  torque_specs: [
    {
      component: 'Main Bearing Caps',
      stages: [
        { nm_min: 24.5, nm_max: 30.3, note: 'Initial, center-out' },
        { deg_min: 95, deg_max: 100, note: 'Angle' }
      ],
      notes: 'Angle gauge required',
      bolt_reuse: false,
      verified: true,
      source: { type: 'fsm', ref: 'Nissan CR14DE Service Manual, EM-104' }
    },
    {
      component: 'Connecting Rod Nuts',
      stages: [
        { nm_min: 13.7, nm_max: 15.7 },
        { deg_min: 45, deg_max: 50 }
      ],
      notes: 'Cap marks face outward (toward flywheel on #1)',
      bolt_reuse: false,
      verified: true,
      source: { type: 'fsm', ref: 'Nissan CR14DE Service Manual, EM-100' }
    },
    {
      component: 'Cylinder Head Bolts',
      stages: [
        { nm_min: 61.7, nm_max: 71.7, note: 'Initial' },
        { action: 'loosen_all' },
        { nm_min: 22.5, nm_max: 32.5, note: 'Retorque base' },
        { deg_min: 90, deg_max: 95, note: 'Angle' }
      ],
      notes: 'Torque-to-yield — replace bolts after removal',
      bolt_reuse: false,
      verified: true,
      source: { type: 'fsm', ref: 'Nissan CR14DE Service Manual, EM-66' }
    },
    {
      component: 'Camshaft Sprocket Bolts',
      nm_min: 78, nm_max: 88,
      notes: 'Hold camshaft with wrench while tightening',
      verified: true,
      source: { type: 'fsm', ref: 'Nissan CR14DE Service Manual, EM-52' }
    },
    {
      component: 'Crankshaft Pulley Bolt',
      nm_min: 132, nm_max: 152,
      notes: 'Use crankshaft holder tool. No impact gun for final torque.',
      verified: true,
      source: { type: 'fsm', ref: 'Nissan CR14DE Service Manual, EM-48' }
    },
    {
      component: 'Flywheel Bolts (M/T)',
      nm_min: 83, nm_max: 93,
      notes: 'Loctite recommended',
      verified: true,
      source: { type: 'fsm', ref: 'Nissan CR14DE Service Manual, EM-110' }
    },
    {
      component: 'Drive Plate Bolts (A/T)',
      nm_min: 93, nm_max: 103,
      notes: 'Replace washers',
      verified: true,
      source: { type: 'fsm', ref: 'Nissan CR14DE Service Manual, EM-110' }
    },
    {
      component: 'Oil Drain Plug',
      nm_min: 25, nm_max: 34,
      notes: 'New aluminum crush washer each time',
      verified: true,
      source: { type: 'fsm', ref: 'Nissan CR14DE Service Manual, EM-74' }
    },
    {
      component: 'Spark Plugs',
      nm_min: 20, nm_max: 25,
      notes: 'Thread by hand first — gap 1.1 mm',
      verified: true,
      source: { type: 'fsm', ref: 'Nissan CR14DE Service Manual, EM-84' }
    },
    {
      component: 'Ignition Coil Bolts',
      nm_min: 8, nm_max: 10,
      notes: 'Do not overtighten',
      verified: true,
      source: { type: 'fsm', ref: 'Nissan CR14DE Service Manual, EM-84' }
    }
  ],

  maintenance: [
    { interval: 'Every 5,000 km / 3,750 miles',  icon: '🛢️', category: 'Severe conditions',  priority: 'High',   tasks: ['Engine oil & filter replacement', 'Tire rotation & pressure check', 'Visual inspection of belts/hoses'] },
    { interval: 'Every 10,000 km / 6,000 miles', icon: '🛢️', category: 'Standard',          priority: 'Normal', tasks: ['Engine oil & filter replacement', 'Brake inspection', 'Suspension check'] },
    { interval: 'Every 20,000 km / 12,000 miles', icon: '🌬️', category: 'Standard',         priority: 'Normal', tasks: ['Engine air filter inspect/replace', 'Cabin filter replacement', 'Brake fluid inspect'] },
    { interval: 'Every 40,000 km / 24,000 miles', icon: '⚡',  category: 'Standard',         priority: 'Normal', tasks: ['Spark plug inspection', 'Coolant replacement', 'Transmission fluid inspect'] },
    { interval: 'Every 100,000 km / 60,000 miles', icon: '🏁', category: 'Major service',    priority: 'High',   tasks: ['Spark plug replacement', 'Timing chain inspection (listen for rattle)', 'VTC solenoid cleaning'] },
    { interval: 'Every 160,000 km / 100,000 miles', icon: '⛓️', category: 'Major service',   priority: 'High',   tasks: ['Timing chain replacement (preventive)', 'Water pump inspection', 'Coolant flush'] }
  ],

  troubleshooting: [
    { icon: '🔊', symptom: 'Cold start rattle', cause: 'VTC solenoid sticking or timing chain tensioner bleed-down.', fix: 'Change oil to spec 5W-30. Clean/replace VTC solenoid. If persists, inspect chain tensioner.' },
    { icon: '⚡', symptom: 'Engine misfire',    cause: 'Ignition coil degradation (common after 80k miles).',        fix: 'Swap coils between cylinders to isolate. Replace faulty coil and spark plugs.' },
    { icon: '🌡️', symptom: 'Overheating',      cause: 'Thermostat failure, coolant leak, or water pump impeller erosion.', fix: 'Pressure test system. Replace thermostat (82°C). Check water pump weep hole for coolant.' },
    { icon: '⛽', symptom: 'High fuel consumption', cause: 'Dirty MAF sensor, clogged injectors, or lazy O2 sensor.', fix: 'Clean MAF with sensor cleaner. Check fuel trims with scanner. Replace O2 if switching slow.' },
    { icon: '💨', symptom: 'Oil in spark plug tubes', cause: 'Valve cover gasket failure (tube seals harden with age).', fix: 'Replace valve cover gasket and tube seals. Clean coils and tubes thoroughly.' },
    { icon: '🔄', symptom: 'Rough idle',        cause: 'Throttle body carbon buildup or vacuum leak.',                fix: 'Clean electronic throttle body (do not force plate open). Smoke test for vacuum leaks.' }
  ],

  sources: [
    'Nissan CR14DE Service Manual (EM section) — values cross-referenced with Haynes Publishing and community-maintained repair databases for the Micra K12.',
    'Nissan Technical Information (NTI) Service Bulletins covering CR-series VTC system and crankshaft pulley bolt recalls.'
  ]
});
