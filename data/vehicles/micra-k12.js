// =========================================================================
// Nissan Micra K12 (2002–2010)
//
// Third-generation Micra, sold globally as Micra, March (JDM), and Renault
// Modus shared some underpinnings. Notable for its B-platform origins and
// the CR-family petrol engines. Pre-facelift to 2007, facelift 2007–2010.
// =========================================================================

registerVehicle({
  id: 'micra-k12',
  name: 'Micra',
  generation: 'K12',
  manufacturer: 'Nissan',
  years: '2002–2010',
  body_styles: ['3-door hatchback', '5-door hatchback', 'CC convertible (2005–2009)'],

  hero_image: {
    placeholder: true,
    caption: 'Exterior photo wanted (any body style)'
  },

  // Engine options documented in this library. (K12 also accepted HR16DE and
  // K9K dCi diesel variants; those will be added as dedicated engine files.)
  engine_options: ['cr12de', 'cr14de'],

  fluids: {
    'Engine oil (CR14DE)': '3.5 L of 5W-30 API SN',
    'Engine oil (CR12DE)': '~3.2 L of 5W-30 API SN',
    'Coolant': '~5.0 L Nissan Long Life (blue) or equivalent',
    'Manual transmission': '2.7 L of 75W-80 GL-4',
    'Automatic transmission': '6.5 L Nissan Matic D (JWS 3309)',
    'Brake fluid': 'DOT 4',
    'Power steering': '0.85 L Nissan PSF II (electrohydraulic variants)',
    'Fuel tank': '46 L'
  },

  service_points: [
    {
      icon: '🔧',
      title: 'Oil drain plug',
      location: 'Bottom of sump, rear-facing. 14mm hex. Access without jacking on LHD cars with steering centred.',
      notes: 'Always a new crush washer. Torque 25–34 Nm.',
      image: { placeholder: true, caption: 'Underside showing drain plug · photo wanted' }
    },
    {
      icon: '🧪',
      title: 'Oil filter',
      location: 'Front of engine block, behind the alternator on CR engines. Canister-style, 74–76mm cap socket.',
      notes: 'Drips on the subframe — lay paper towel.',
      image: { placeholder: true, caption: 'Filter location · photo wanted' }
    },
    {
      icon: '🔌',
      title: 'OBD-II port',
      location: 'Under the steering column on the driver side, behind a small trim cover.',
      notes: 'Pre-2004 units may need a specific pinout adapter.'
    },
    {
      icon: '🔋',
      title: 'Battery',
      location: 'Engine bay, passenger side rear (against the bulkhead).',
      notes: 'Group 55B24L typically. Disconnect before head work.'
    },
    {
      icon: '🪝',
      title: 'Jack points',
      location: 'Pinch welds behind the front wheels and ahead of the rear wheels. Use a rubber pad.',
      notes: 'Factory jack points are reinforced — using the sill seam elsewhere will dent it.'
    },
    {
      icon: '🧃',
      title: 'Coolant drain',
      location: 'Radiator drain cock at the bottom-left of the radiator. Engine block plug on the intake side.',
      notes: 'Drain both for a full flush.'
    },
    {
      icon: '💨',
      title: 'Air filter',
      location: 'Airbox on the left side of the engine bay (LHD), clips off the top.',
      notes: 'Often overlooked — worth checking at every oil change.'
    },
    {
      icon: '🌀',
      title: 'Cabin filter',
      location: 'Behind the glovebox — release the glovebox stops, drop it down, filter cover clips off.',
      notes: 'Missing on some early base trims.'
    }
  ],

  common_issues: [
    {
      symptom: 'Crankshaft pulley bolt loosening',
      detail: 'CR-series engines have a documented tendency for the crank pulley bolt to back off, causing belt misalignment and timing issues.',
      fix: 'Inspect periodically. If removed, replace the bolt and torque to 132–152 Nm with thread prep per FSM.'
    },
    {
      symptom: 'VTC rattle on cold start (CR14DE, late CR12DE)',
      detail: 'Caused by VTC solenoid screen clogging or oil starvation.',
      fix: 'Change oil on time with correct 5W-30. Clean/replace VTC solenoid — see engine page.'
    },
    {
      symptom: 'ABS pump failure',
      detail: 'Pre-facelift units have known ABS hydraulic pump corrosion issues.',
      fix: 'Inspect wiring first; swap with a known-good unit before committing to replacement.'
    },
    {
      symptom: 'Rear wheel bearing rumble',
      detail: 'Sealed unit bearings wear around 120,000 km on salted roads.',
      fix: 'Replace as a complete hub assembly — pressing not practical for the rear.'
    },
    {
      symptom: 'Dashboard top crack (cosmetic)',
      detail: 'UV ageing on the upper dashboard plastic in sunny climates.',
      fix: 'Cosmetic only. Aftermarket dash covers available.'
    },
    {
      symptom: 'Power steering warning (electrohydraulic)',
      detail: 'Loss of assist at idle — usually the EHPAS pump relay or fluid level.',
      fix: 'Check PSF fluid, then relay, then pump. Code via OBD with a scanner that supports Nissan-specific modules.'
    }
  ],

  notes: 'The K12 facelift (from 2007) added the HR16DE petrol and revised bumpers/lights. Engine choice and service points remained largely identical. K12C is the convertible (CC) variant.'
});
