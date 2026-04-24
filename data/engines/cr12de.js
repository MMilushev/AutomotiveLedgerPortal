// =========================================================================
// Nissan CR12DE — 1.2L DOHC 16V (2002–2010)
//
// Shares architecture with the CR14DE: same block family, head design, and
// service procedures. Many torque values match CR14DE, but we mark specs
// that need dedicated CR12DE FSM confirmation as "unverified" to be honest.
// Please upgrade citations as primary-source values are confirmed.
// =========================================================================

registerEngine({
  id: 'cr12de',
  name: 'CR12DE',
  manufacturer: 'Nissan',
  displacement_cc: 1240,
  displacement_l: 1.2,
  configuration: 'Inline-4',
  valvetrain: 'DOHC 16V',
  fuel: 'Petrol',
  years: '2002–2010',
  used_in: ['micra-k12'],

  specs: {
    displacement: '1,240 cc (1.2L)',
    configuration: 'Inline-4, DOHC 16V',
    bore_stroke: '71.0 × 78.4 mm',
    compression_ratio: '9.8:1',
    power: '65–80 PS @ 5,200 rpm',
    torque: '~105 Nm @ 3,600 rpm',
    firing_order: '1-3-4-2',
    fuel_system: 'Multi-Point Injection',
    valvetrain: 'DOHC 16V (VTC intake on later variants)',
    block_material: 'Aluminum alloy',
    head_material: 'Aluminum DOHC',
    production: '2002–2010'
  },

  overview_notes: [
    {
      kind: 'info',
      title: 'CR-family sibling:',
      text: 'The CR12DE shares its block, head casting approach, and most service procedures with the CR14DE. If a procedure or torque spec is not yet documented here, the CR14DE page is usually a safe reference — but always verify against the CR12DE FSM for final values.'
    },
    {
      kind: 'warning',
      title: 'VTC availability:',
      text: 'Early CR12DE units were fixed-timing; VTC on the intake cam was added on later Micra K12 revisions. Check the engine label before ordering a VTC solenoid.'
    }
  ],

  quick_links: [
    { icon: '🛢️', title: 'Oil change',     description: 'Same drain plug location and oil spec as CR14DE.',       ref: 'oil-change',  difficulty: 'Easy',   time: '30 min' },
    { icon: '⚡',  title: 'Spark plugs',    description: 'Coil-on-plug ignition. Gap and torque mirror CR14DE.',  ref: 'spark-plugs', difficulty: 'Medium', time: '1 hr' },
    { icon: '❄️',  title: 'Cooling',       description: 'Coolant drain & refill with air bleeding.',             ref: 'cooling',     difficulty: 'Medium', time: '1–2 hrs' }
  ],

  procedures: [
    {
      id: 'oil-change',
      icon: '🛢️',
      title: 'Oil & filter change',
      description: 'Same sump and filter architecture as CR14DE — capacity is slightly lower (~3.2 L).',
      tools: [
        '14mm socket (drain plug)', 'Oil filter wrench', 'Torque wrench',
        '3.2 L 5W-30 API SN', 'New drain plug crush washer', 'New oil filter', 'Funnel', 'Drain pan'
      ],
      steps: [
        { title: 'Warm up engine',      text: 'Run engine 3–5 minutes to warm the oil before draining.' },
        { title: 'Drain old oil',       text: 'Remove filler cap, position drain pan, remove 14mm drain plug. Allow 10–15 minutes.' },
        {
          title: 'Replace drain plug',
          text: 'New crush washer. Thread by hand. Torque to {{drain_plug}}.',
          torque_refs: {
            drain_plug: { nm_min: 25, nm_max: 34, verified: false, source: { ref: 'Cross-reference CR14DE — CR12DE FSM citation pending' } }
          }
        },
        { title: 'Replace oil filter',  text: 'Oil the gasket, hand-tight plus 3/4 turn.' },
        { title: 'Fill new oil',        text: 'Add approximately 3.0 L of 5W-30. Check dipstick. Total capacity ~3.2 L including filter.' },
        { title: 'Verify',              text: 'Start engine, check for leaks. Shut off, wait 5 min, recheck level.' }
      ]
    },

    {
      id: 'spark-plugs',
      icon: '⚡',
      title: 'Spark plugs & coils',
      description: 'Coil-on-plug. Same socket size and torque as CR14DE; NGK LZKAR6AP-11 is a common replacement.',
      tools: ['10mm socket', '14mm deep spark plug socket', 'Torque wrench', 'Dielectric grease', 'Compressed air'],
      steps: [
        { title: 'Disconnect battery',    text: 'Negative terminal first. Remove engine cover if fitted.' },
        { title: 'Remove coils',          text: 'Unbolt 10mm coil bolts. Twist and lift coils straight up. Inspect boots.' },
        { title: 'Blow out tubes',        text: 'Compressed air to clear debris before removing plugs.' },
        {
          title: 'Install new plugs',
          text: 'Gap to 1.1 mm. Thread by hand. Torque to {{plug}}.',
          torque_refs: {
            plug: { nm_min: 20, nm_max: 25, verified: false, source: { ref: 'Cross-reference CR14DE — CR12DE FSM citation pending' } }
          }
        },
        {
          title: 'Reinstall coils',
          text: 'Torque coil bolts to {{coil}}. Reconnect harness and battery.',
          torque_refs: {
            coil: { nm_min: 8, nm_max: 10, verified: false, source: { ref: 'Cross-reference CR14DE — CR12DE FSM citation pending' } }
          }
        }
      ]
    },

    {
      id: 'cooling',
      icon: '❄️',
      title: 'Coolant drain & refill',
      description: 'Capacity ~5 L total including engine block and expansion tank.',
      tools: ['10mm socket', 'Distilled water', 'Nissan Long Life Coolant (blue) or equivalent', 'Drain pan'],
      steps: [
        { title: 'Drain system',   text: 'Engine cool. Open radiator cap. Drain at radiator cock and block plug.' },
        { title: 'Flush (optional)', text: 'Refill with distilled water, run to temp, drain. Repeat until clear.' },
        { title: 'Refill',         text: 'Close drains. Fill with 50/50 premixed coolant to radiator neck, reservoir to MAX.' },
        { title: 'Bleed air',      text: 'Run engine with heater on max and cap off. Top up until bubbles stop.' }
      ]
    }
  ],

  torque_specs: [
    {
      component: 'Oil Drain Plug',
      nm_min: 25, nm_max: 34,
      notes: 'Matches CR14DE; needs CR12DE FSM citation to flip to verified',
      verified: false,
      source: { type: 'community', ref: 'CR-family cross-reference (CR14DE FSM EM-74)' }
    },
    {
      component: 'Spark Plugs',
      nm_min: 20, nm_max: 25,
      notes: 'Thread by hand first — gap 1.1 mm',
      verified: false,
      source: { type: 'community', ref: 'CR-family cross-reference (CR14DE FSM EM-84)' }
    },
    {
      component: 'Ignition Coil Bolts',
      nm_min: 8, nm_max: 10,
      notes: 'Do not overtighten',
      verified: false,
      source: { type: 'community', ref: 'CR-family cross-reference (CR14DE FSM EM-84)' }
    },
    {
      component: 'Crankshaft Pulley Bolt',
      nm_min: 132, nm_max: 152,
      notes: 'Same specification as CR14DE per shared parts catalogue',
      verified: false,
      source: { type: 'community', ref: 'CR-family cross-reference (CR14DE FSM EM-48)' }
    },
    {
      component: 'Camshaft Sprocket Bolts',
      nm_min: 78, nm_max: 88,
      notes: 'Hold cam with wrench — assumed identical to CR14DE',
      verified: false,
      source: { type: 'community', ref: 'CR-family cross-reference (CR14DE FSM EM-52)' }
    },
    {
      component: 'Cylinder Head Bolts',
      stages: [
        { nm_min: 61.7, nm_max: 71.7, note: 'Initial' },
        { action: 'loosen_all' },
        { nm_min: 22.5, nm_max: 32.5, note: 'Retorque base' },
        { deg_min: 90, deg_max: 95, note: 'Angle' }
      ],
      notes: 'Assumed to match CR14DE; confirm against CR12DE FSM before use',
      bolt_reuse: false,
      verified: false,
      source: { type: 'community', ref: 'CR-family cross-reference — needs CR12DE FSM' }
    }
  ],

  maintenance: [
    { interval: 'Every 10,000 km / 6,000 miles', icon: '🛢️', category: 'Standard',       priority: 'Normal', tasks: ['Engine oil & filter replacement', 'Brake inspection'] },
    { interval: 'Every 20,000 km / 12,000 miles', icon: '🌬️', category: 'Standard',      priority: 'Normal', tasks: ['Engine air filter inspect/replace', 'Cabin filter replacement'] },
    { interval: 'Every 40,000 km / 24,000 miles', icon: '⚡',  category: 'Standard',      priority: 'Normal', tasks: ['Spark plug inspection', 'Coolant replacement'] },
    { interval: 'Every 100,000 km / 60,000 miles', icon: '🏁', category: 'Major service', priority: 'High',   tasks: ['Spark plug replacement', 'Timing chain inspection'] }
  ],

  troubleshooting: [
    { icon: '🔊', symptom: 'Cold start rattle',   cause: 'Timing chain tensioner bleed-down; common on high-mileage CR engines.', fix: 'Inspect tensioner. Use correct 5W-30. If VTC fitted, clean solenoid.' },
    { icon: '⚡', symptom: 'Misfire / rough idle', cause: 'Worn coil or spark plug; carbon on throttle body.',                      fix: 'Swap coils to isolate. Clean electronic throttle body carefully.' },
    { icon: '🔩', symptom: 'Crank pulley knock',  cause: 'Loose crankshaft pulley bolt — documented issue on CR engines.',         fix: 'Inspect pulley for wobble. If removed, install new bolt with threadlock per FSM torque.' }
  ],

  sources: [
    'Architecture and dimensions cross-referenced against Nissan CR-family parts catalogues and the Micra K12 owner\'s manual.',
    'Torque values currently marked "unverified" pending citation against a CR12DE-specific FSM. Contributions welcome.'
  ]
});
