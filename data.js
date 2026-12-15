window.PORTFOLIO_DATA = {
  assemblies: [
    // ── 1. Marine Robotics: Autonomous Underwater Glider ──
    {
      id: 'rad-glider',
      domain: 'MARINE ROBOTICS',
      title: 'Nuclear Radiation-Mapping Underwater Glider',
      shortTitle: 'Autonomous Underwater Glider',
      org: 'MSc Dissertation · Univ. of Sheffield',
      period: 'Jul 2021 – Sep 2022',
      location: 'Sheffield, UK · Distinction',
      camera: { pos: [4.5, 2.7, 5.1], target: [0.0, 0.0, 0.0] },
      media: [
        {
          type: 'cad',
          badge: 'CAD RENDER',
          src: 'assets/glider/cad.png',
          title: 'Internal Actuator & Bulkhead CAD',
          caption: '3-rod chassis, anodized blue bulkheads, tri-barrel buoyancy engine, and NEMA17 leadscrew pitch-trim sled.'
        },
        {
          type: 'build',
          badge: 'HARDWARE BUILD',
          src: 'assets/glider/build.jpg',
          title: 'Assembled Workbench Prototype',
          caption: 'Clear acrylic pressure hull, split-clamp wing saddle, and internal actuator bay prior to pool trials.'
        }
      ],
      summary:
        'Designed, built, and pool-tested a clean-sheet autonomous underwater glider capable of carrying a nuclear scintillator payload for oceanic radiation mapping—propelled by a tri-barrel variable buoyancy engine and internal NEMA17 leadscrew pitch-trim carriage.',
      deliverables: [
        'Engineered a tri-cylinder variable buoyancy piston bank and NEMA17 leadscrew pitch-trim carriage mounted on a 3-rod anodized bulkhead chassis.',
        'Optimized NACA hydrofoil wings in XFoil and fabricated high-aspect-ratio hydrofoils mounted via a central split-clamp collar.',
        'Programmed closed-loop Arduino depth and pitch-inflection control and validated sawtooth glide cycles in pool trials.'
      ],
      standards: ['XFoil NACA Study', 'Tri-Barrel VBE', 'NEMA17 Leadscrew Trim', 'Multi-O-Ring Sealing', 'Arduino Closed-Loop'],
      rationale:
        'Underwater gliders achieve multi-week endurance without external thrusters: the tri-barrel buoyancy engine alters net displacement while the NEMA17 leadscrew carriage shifts internal ballast mass fore and aft, converting vertical buoyancy cycles into forward hydrodynamic lift.',
      parts: [
        {
          id: 'gld-hull',
          tag: 'PRESSURE BOUNDARY',
          pinLabel: 'ACRYLIC HULL',
          name: 'Clear Acrylic Pressure Hull & Multi-O-Ring End-Caps',
          color: '#94a3b8',
          material: 'Cast Acrylic Cylinder · Machined Multi-O-Ring End Plugs · Perimeter Bolts',
          explode: [0, 1.15, 0],
          xrayTarget: true,
          pinLocal: [-1.55, 0.46, 0],
          role: 'Provides dry watertight pressure boundary with quad-O-ring axial sealing and direct visual inspection of internal actuators.',
          engineering: [
            'Transparent cylindrical hull allows immediate visual verification of VBE piston stroke and carriage travel during pool trials.',
            'Dual end-caps incorporate 4 axial O-ring grooves and 8 perimeter stainless fasteners.'
          ],
          verification: 'Static hydrostatic leak check & pool immersion trials',
          fieldNote: 'Use Explode (100%) to lift the pressure hull clear of the 3-rod internal chassis.'
        },
        {
          id: 'gld-wings',
          tag: 'HYDRODYNAMICS',
          pinLabel: 'NACA HYDROFOILS',
          name: 'Central Split-Clamp Collar & NACA Hydrofoils',
          color: '#127873',
          material: 'Bolted Polymer/Composite Saddle Collar + Profiled NACA Hydrofoil Wings',
          explode: [0, 1.55, 0],
          xrayTarget: false,
          pinLocal: [0.0, 0.52, 1.35],
          role: 'Converts vertical buoyancy force into forward glide lift while clamping symmetrically around the cylindrical hull.',
          engineering: [
            'Airfoil section optimized in XFoil for low-Reynolds-number lift-to-drag ratio.',
            'Two-piece bolted collar with 4-bolt wing root saddles allows longitudinal CG/CB trim adjustment along the hull.'
          ],
          verification: 'XFoil polar optimization & pool glide-slope validation',
          fieldNote: 'Split-clamp collar permits longitudinal center-of-lift adjustment without penetrating the pressure boundary.'
        },
        {
          id: 'gld-vbe',
          tag: 'BUOYANCY ENGINE',
          pinLabel: 'TRI-BARREL VBE',
          name: 'Tri-Barrel Variable Buoyancy Engine (VBE)',
          color: '#b86246',
          material: '3× Parallel Piston Cylinders · Stepper Leadscrew Drive · Bulkhead Mount',
          explode: [-1.25, -0.45, 0],
          xrayTarget: false,
          pinLocal: [-1.18, 0.25, 0],
          role: 'Varies vehicle displaced volume across dive and climb phases by stroking three parallel pistons simultaneously.',
          engineering: [
            'Three-cylinder parallel arrangement maximizes volumetric displacement within a compact cylindrical cross-section.',
            'Leadscrew drive mechanically locks piston position at depth without continuous motor holding current.'
          ],
          verification: 'Bench stroke-volume calibration & dive/climb cycle testing',
          fieldNote: 'Three parallel pistons stroke in sync when Motion is active.'
        },
        {
          id: 'gld-mass',
          tag: 'PITCH CONTROL',
          pinLabel: 'NEMA17 TRIM SLED',
          name: 'NEMA17 Leadscrew & Mass-Shifting Pitch Carriage',
          color: '#e0b462',
          material: 'NEMA17 Stepper · Shaft Coupler · Brass Leadscrew · Ballast Sled',
          explode: [0.55, -0.65, 0],
          xrayTarget: false,
          pinLocal: [0.82, 0.22, 0],
          role: 'Translates internal ballast mass fore and aft to pitch the glider nose-down on descent and nose-up on ascent.',
          engineering: [
            'Direct shaft-coupled brass leadscrew drives an L-bracket carriage and underslung ballast sled along the lower guide rod.',
            'Synchronized with VBE state to maintain optimal glide pitch angle.'
          ],
          verification: 'Pitch trim moment sweep & closed-loop Arduino sequencing',
          fieldNote: 'Ballast carriage translates smoothly along the brass leadscrew.'
        },
        {
          id: 'gld-chassis',
          tag: 'INTERNAL FRAME',
          pinLabel: '3-ROD CHASSIS',
          name: '3-Rod Bulkhead Chassis & Aft Attitude Servo',
          color: '#6285a8',
          material: '3× Longitudinal Tie-Rods · 7× Anodized Bulkhead Discs · Rotary Servo',
          explode: [1.35, 0, 0],
          xrayTarget: false,
          pinLocal: [1.76, 0.35, 0],
          role: 'Provides rigid modular structural alignment across all internal subsystems and houses the aft attitude servo actuator.',
          engineering: [
            'Seven circular bulkhead plates with 3 square rod-clamp blocks lock axial spacing along the three tie-rods.',
            'Modular bay spacing allows rapid dry bench disassembly and subsystem upgrades.'
          ],
          verification: 'Dimensional alignment & full-system pool test qualification',
          fieldNote: 'Modular bay spacing enabled rapid turnaround between pool test runs.'
        }
      ]
    },

    // ── 2. Automotive / Motorcycle: Triumph Tiger 900 Protection & Control Hardware ──
    {
      id: 'triumph-tiger',
      domain: 'AUTOMOTIVE // MOTO',
      title: 'Triumph Tiger Protection Bars & Rugged Handguards',
      shortTitle: 'Triumph Tiger Pro Bars & Handguards',
      org: 'Triumph Motorcycles',
      period: '2023 – Oct 2025',
      location: 'Hinckley, UK · Production Hardware',
      camera: { pos: [3.6, 2.2, 3.8], target: [0.05, 0.25, 0] },
      media: [
        {
          type: 'build',
          badge: 'VEHICLE HIGHLIGHTS',
          src: 'assets/triumph/vehicle-highlights.jpg',
          title: 'Tiger Installed Kit Highlights',
          caption: 'Installed Stainless Steel Upper Engine Bars (A9788193) and Aluminium-Spine / PP-Shield Enduro Handguards (A9638994).'
        },
        {
          type: 'build',
          badge: 'OEM PART · A9788193',
          src: 'assets/triumph/upper-bars.png',
          title: 'Upper Engine Bars (A9788193)',
          caption: 'CNC mandrel-bent brushed stainless tubular upper protection bars with central black stamped-steel front bridge bracket.'
        },
        {
          type: 'build',
          badge: 'OEM PART · A9638994',
          src: 'assets/triumph/handguards.png',
          title: 'Enduro Handguards — Black (A9638994)',
          caption: 'Dual-point wrap-around PP deflectors with aluminium bar-end bosses, inboard pivot knuckles, and handlebar clamps.'
        }
      ],
      summary:
        'Concept-to-production mechanical design of tubular upper engine protection bars (A9788193) and dual-point Enduro handguards (A9638994) for the Triumph Tiger Rally Pro & GT Adventure platform.',
      deliverables: [
        'Delivered production 3D CAD, BS 8888 engineering drawings, tolerance stack-ups, and Windchill PDMLink release packages.',
        'Validated tip-over impact load paths via nonlinear structural FEA and custom cyclic vibration durability test rigs.',
        'Verified ergonomic clearance, steering lock-to-lock packaging, and harness routing across SLS prototypes and pre-production bikes.'
      ],
      standards: ['SolidWorks & Creo', 'Windchill PDMLink', 'BS 8888 Drawings', 'Nonlinear FEA', 'Cyclic Durability Rig'],
      rationale:
        'Both protection systems isolate impact shock from primary cast housings: the upper bars split at a bolted front bridge clamp to absorb weldment tolerances, while the Enduro handguards anchor coaxially at the bar-end insert and inboard handlebar clamp.',
      parts: [
        {
          id: 'trm-loops',
          tag: 'PART NO. A9788193',
          pinLabel: 'LH / RH TUBULAR LOOPS',
          name: 'CNC Mandrel-Bent Left & Right Protection Loops',
          color: '#cbd5e1',
          material: 'Brushed Stainless Steel Tube · Rubber Frame Sleeves',
          explode: [0, 0.15, 0.85],
          xrayTarget: false,
          pinLocal: [0.44, 0.48, 0.82],
          role: 'Frames the upper radiator shrouds and side fairings with a multi-plane trapezoidal cage and lower frame-tie legs.',
          engineering: [
            'Lower-front S-bend clears the under-beak profile before sweeping wide to protect the radiator cowls.',
            'Lower return rails jog inboard to rear clevis mounts fitted with rubber isolation sleeves.'
          ],
          verification: 'Drop-impact FEA & physical vehicle tip-over validation',
          fieldNote: 'Modeled from production Part Number A9788193.'
        },
        {
          id: 'trm-bridge',
          tag: 'FRONT SUBFRAME INTERFACE',
          pinLabel: 'FRONT BRIDGE BRACKET',
          name: 'Central Front Bridge & Twin-Ear Subframe Clevis',
          color: '#e0b462',
          material: 'Stamped & Formed HSLA Steel · Twin Split Clamps · Hex Hardware',
          explode: [0.95, 0, 0],
          xrayTarget: false,
          pinLocal: [0.82, 0.14, 0],
          role: 'Joins the left and right tube stubs at the front centerline and anchors the bridge upward into the front subframe.',
          engineering: [
            'Four-bolt twin saddle clamp secures both front tube ends with a controlled centerline assembly gap.',
            'Waisted vertical gusset terminates in a twin-ear clevis with horizontal cross-bolts.'
          ],
          verification: 'Custom cyclic vibration durability rig & BS 8888 GD&T audit',
          fieldNote: 'Transfers lateral tip-over loads symmetrically across both sides of the cage.'
        },
        {
          id: 'trm-struts',
          tag: 'UPPER CHASSIS MOUNT',
          pinLabel: 'UPPER FRAME STRUTS',
          name: 'Upper Headstock Mounting Struts & Cowl Tabs',
          color: '#38bdf8',
          material: 'Welded Steel Mounting Tubes · Machined Bosses · Stamped Fairing Tabs',
          explode: [-0.75, 0.35, 0],
          xrayTarget: false,
          pinLocal: [-0.25, 0.50, 0.36],
          role: 'Anchors the upper shoulder apex of each protection loop back to the upper frame bosses and supports adjacent fairing panels.',
          engineering: [
            'Welded directly to the inboard face of the upper radiator-corner bend to triangulate vertical and lateral drop loads.',
            'Includes stamped black support brackets mid-span and machined cylindrical mounting bosses at the frame ends.'
          ],
          verification: 'Tolerance stack-up & cyclic engine-order fatigue qualification',
          fieldNote: 'Triangulates the high shoulder corner back into the main frame.'
        },
        {
          id: 'trm-handguards',
          tag: 'PART NO. A9638994',
          pinLabel: 'HANDGUARDS · A9638994',
          name: 'Enduro Handguards — Black (A9638994)',
          color: '#34d399',
          material: 'PP Polymer Deflector Shield · Aluminium Wrap-Around Bar · Coaxial Mounts',
          explode: [0.25, 0.85, 0.75],
          xrayTarget: false,
          pinLocal: [0.06, 1.06, 0.76],
          role: 'Protects hands and hydraulic brake/clutch controls from wind, weather, and trail impacts via a dual-point wrap-around backbone.',
          engineering: [
            'Compound faceted polymer shield bolts to a full-wrap backbone terminating coaxially at the bar-end insert and inboard handlebar clamp.',
            'Bolted inboard knuckle joint and stepped arm clear switchcubes and master cylinders across full steering lock.'
          ],
          verification: 'Steering lock-to-lock packaging sweep & cold-impact testing',
          fieldNote: 'Modeled directly from production Enduro Handguard Kit A9638994.'
        }
      ]
    },



    // ── 3. Marine Robotics: Autosub Long Range 6000 ("Boaty McBoatface") ──
    {
      id: 'noc-auv',
      domain: 'MARINE ROBOTICS',
      title: 'Autosub LongRange 6000 Propulsion & Servo-Actuator System',
      shortTitle: 'Autosub Long Range 6000 AUV',
      org: 'National Oceanography Centre (MARS)',
      period: 'Nov 2025 – Nov 2026',
      location: 'Southampton, UK · 6,000 m Qualification',
      camera: { pos: [4.6, 2.5, 4.9], target: [0, 0, 0] },
      media: [
        {
          type: 'build',
          badge: 'DEPLOYED AUV',
          src: 'assets/noc/boaty.jpg',
          title: 'Autosub Long Range 6000 on Deck',
          caption: 'Boaty McBoatface staged on the RRS Sir David Attenborough ahead of Greenland polar glacier deployments.'
        }
      ],
      summary:
        'End-to-end mechanical delivery, dynamometer bench testing, and 6,000 m hydrostatic & helium leak qualification for Autosub Long Range ("Boaty McBoatface") stern magnetic-coupling propulsion and rear control-fin actuators.',
      deliverables: [
        'Owned mechanical delivery, dynamometer torque/RPM bench testing, and 600 bar hydrostatic pressure & helium leak qualification.',
        'Engineered stern propulsion housing interfaces and oil-filled pressure-compensated fin actuator blocks located at the rear tail section.',
        'Note: Geometry shown is an IP-safe architectural representation of the vehicle and stern subsystems.'
      ],
      standards: ['600 bar Hydrostatic Test', 'Helium Leak Qualification', 'Dynamometer Bench', 'ASME Y14.5 GD&T'],
      rationale:
        'Locating both the hermetically coupled stern propulsion unit and pressure-compensated fin actuators at the rear tail cone keeps the main mid-body payload bay unobstructed while eliminating dynamic high-pressure rotary shaft seals.',
      parts: [
        {
          id: 'noc-hull',
          tag: 'HYDRODYNAMIC FAIRING',
          pinLabel: 'ALR 6000 HULL',
          name: 'Low-Drag AUV Hull, Dorsal Tower & Nose Sensor Pods',
          color: '#eab308',
          material: 'Composite/Syntactic Fairing · Dorsal Recovery Mast · Forward Acoustic Pods',
          explode: [0, 1.15, 0],
          xrayTarget: true,
          pinLocal: [0.35, 0.55, 0],
          role: 'Houses forward acoustic Doppler/science sensors, mid-body syntactic buoyancy, and recovery telemetry mast.',
          engineering: [
            'Low-drag axisymmetric profile maximizes range under ice shelves and across abyssal ocean basins.',
            'Free-flooding outer panels surround internal 6,000 m rated pressure vessels.'
          ],
          verification: 'Full-vehicle pre-deployment deck & wet-check commissioning',
          fieldNote: 'Toggle Cutaway / X-Ray or Explode to inspect the stern propulsion and actuator modules.'
        },
        {
          id: 'noc-mag',
          tag: 'STERN TORQUE TRANSFER',
          pinLabel: 'MAGNETIC COUPLING',
          name: 'Rear Titanium Propulsion Housing & Magnetic Coupling',
          color: '#e0b462',
          material: 'Ti-6Al-4V Pressure Housing · Radial Magnetic Torque Coupling',
          explode: [-1.15, 0, 0],
          xrayTarget: false,
          pinLocal: [-1.45, 0.25, 0],
          role: 'Transmits motor drive torque across a solid 6,000 m pressure barrier at the stern without dynamic shaft seals.',
          engineering: [
            'Dynamometer bench testing mapped coupling efficiency and peak pull-out torque margin across operating RPM.',
            'Dual O-ring titanium end-caps qualified under 600 bar hyperbaric cycling and helium leak checks.'
          ],
          verification: '600 bar hydrostatic chamber & helium mass-spectrometer leak test',
          fieldNote: 'IP-safe architectural model; proprietary internal details omitted.'
        },
        {
          id: 'noc-prop',
          tag: 'STERN THRUSTER',
          pinLabel: 'REAR PROPULSOR',
          name: 'Stern-Mounted High-Efficiency AUV Propeller',
          color: '#38bdf8',
          material: 'Composite/Anodized Hub · Low-RPM High-Aspect Blades',
          explode: [-2.15, 0, 0],
          xrayTarget: false,
          pinLocal: [-2.35, 0.22, 0],
          role: 'Converts coupled stern shaft power into sustained cruise thrust at the tail cone.',
          engineering: [
            'Positioned aft of the cruciform tail stabilizers in clean axial inflow.',
            'Wet-running ceramic hybrid bearings support thrust loads in seawater.'
          ],
          verification: 'Dynamometer thrust-torque calibration',
          fieldNote: 'Rotates continuously at the stern when Motion is active.'
        },
        {
          id: 'noc-fins',
          tag: 'STERN CONTROL SURFACES',
          pinLabel: 'REAR FIN ACTUATORS',
          name: 'Rear Cruciform Tail Fins & Oil-Filled Servo Actuators',
          color: '#34d399',
          material: 'Pressure-Compensated Oil-Filled Actuator Block · Cruciform Control Planes',
          explode: [-1.35, -0.55, 0],
          xrayTarget: false,
          pinLocal: [-1.75, 0.72, 0],
          role: 'Controls vehicle pitch and heading via rear-mounted vertical and horizontal control surfaces.',
          engineering: [
            'Actuator manifold is oil-filled and pressure-compensated to ambient depth pressure (600 bar).',
            'Integrated directly into the stern tail section ahead of the rear propulsor.'
          ],
          verification: '600 bar actuation cycling & helium leak qualification',
          fieldNote: 'Rear control planes oscillate smoothly when Motion is active.'
        }
      ]
    },

    // ── 4. Aerospace / UAV: Modular Tilt-Tail Tricopter UAV ──
    {
      id: 'tricopter',
      domain: 'AEROSPACE // UAV',
      title: 'Modular Tilt-Tail Tricopter UAV Platform',
      shortTitle: 'Modular Tricopter UAV',
      org: 'Aerospace Systems Design · Sheffield',
      period: '2021 – 2022',
      location: 'Sheffield, UK · Flight Prototype',
      camera: { pos: [4.2, 2.8, 4.4], target: [0, 0, 0] },
      media: [
        {
          type: 'cad',
          badge: 'CAD RENDER',
          src: 'assets/tricopter/cad.png',
          title: 'Tricopter Airframe & Tilt-Tail CAD',
          caption: 'Foldable carbon-boom Y3 airframe with servo-actuated rear yaw tilt mechanism.'
        },
        {
          type: 'build',
          badge: 'HARDWARE BUILD',
          src: 'assets/tricopter/build.jpg',
          title: 'Assembled Flight Prototype',
          caption: 'Completed airframe with ESCs, flight controller stack, and rear tilt-rotor linkage.'
        }
      ],
      summary:
        'Designed and built a modular Y3 tricopter UAV featuring foldable carbon-fibre arms, a central avionics sandwich plate, and a servo-driven rear motor tilt mechanism for positive yaw authority.',
      deliverables: [
        'Engineered low-slop rear tilt-rotor pivot assembly to eliminate yaw deadband during hover and forward transition.',
        'Packaged flight controller, power distribution, and battery bay inside a vibration-damped central plate stack.',
        'Built and flight-tested the full physical airframe.'
      ],
      standards: ['Y3 Flight Dynamics', 'Tilt-Tail Yaw Mechanism', 'Carbon-Fibre Booms', 'Flight Test Validation'],
      rationale:
        'Unlike quadcopters that rely on differential motor torque for yaw, a tricopter vectors rear thrust directly via a tilt servo—delivering crisp yaw authority and a wide unobstructed forward camera field of view.',
      parts: [
        {
          id: 'tri-hub',
          tag: 'CENTRAL AIRFRAME',
          pinLabel: 'AVIONICS DECK',
          name: 'Central Avionics & Battery Sandwich Frame',
          color: '#334155',
          material: 'CNC Carbon-Fibre Plates · Aluminum Standoffs · Anti-Vibration Damper',
          explode: [0, 0.75, 0],
          xrayTarget: false,
          pinLocal: [0.22, 0.25, 0],
          role: 'Houses flight controller, telemetry RX, and LiPo battery in a double-deck carbon-fibre sandwich with green 3D-printed landing skids.',
          engineering: [
            'Double-deck carbon plate geometry with 6 aluminum standoffs isolates the IMU from motor harmonics.',
            'Underslung battery cradle and 4 vertical landing legs clear the belly-mounted yaw servo.'
          ],
          verification: 'Hover vibration spectrum log & bench structural load test',
          fieldNote: 'Built and flown as a complete multi-rotor testbed.'
        },
        {
          id: 'tri-front',
          tag: 'LIFT PROPULSION',
          pinLabel: 'CARBON BOOMS',
          name: 'Forward Swept Carbon Booms & Brushless Pods',
          color: '#38bdf8',
          material: 'Square Carbon-Fibre Booms · BE1806 Brushless Motors · 2-Blade CF Props',
          explode: [0, 0.4, 1.15],
          xrayTarget: false,
          pinLocal: [1.18, 0.24, 1.10],
          role: 'Carries counter-rotating forward lift rotors on swept square carbon booms.',
          engineering: [
            'Boom length and ~52° sweep angle balance propeller tip clearance with roll/pitch inertia.',
            'Two-blade carbon propellers driven by BE1806-class brushless motors.'
          ],
          verification: 'Static thrust-stand current/RPM sweep',
          fieldNote: 'Counter-rotating front rotors cancel roll-coupled yaw bias.'
        },
        {
          id: 'tri-tail',
          tag: 'YAW VECTORING',
          pinLabel: 'TILT-TAIL SERVO',
          name: 'Pushrod-Driven Rear Tilt-Rotor Mechanism',
          color: '#e0b462',
          material: 'Side-Mounted Yaw Servo · Pushrod Linkage · Orange/Green Tilt Yoke',
          explode: [-1.25, 0.3, 0],
          xrayTarget: false,
          pinLocal: [-1.72, 0.28, 0],
          role: 'Vectors the rear motor ±35° via a side-mounted servo and pushrod to generate direct yaw moments.',
          engineering: [
            'Orange pivot yoke and green motor cradle carry motor thrust without side-loading the servo spline.',
            'Pushrod linkage translates along the square tail boom for linear yaw response around hover trim.'
          ],
          verification: 'Servo slew-rate bench test & hover yaw step response',
          fieldNote: 'Tail rotor and pushrod actuate dynamically when Motion is active.'
        },
        {
          id: 'tri-payload',
          tag: 'UNDERSLUNG RELEASE',
          pinLabel: 'PAYLOAD DROP',
          name: 'Servo-Actuated Bottom Payload Release Mechanism',
          color: '#22a35a',
          material: '3D-Printed Spine & Servo Mount · Micro Servo · Yellow Cam · Carbon Latch Bar',
          explode: [0, -0.95, 0],
          xrayTarget: false,
          pinLocal: [-0.08, -0.24, 0.14],
          role: 'Retains an underslung payload via a hinged carbon-fibre latch bar locked by a rotary servo cam horn.',
          engineering: [
            'Hinged carbon-fibre strip pivots from a twin-lug clevis and latches against a yellow rotary cam horn.',
            'Underslung spine integrates with front/rear 3D-printed skid blocks for ground clearance.'
          ],
          verification: 'Bench load-retention & PWM release-cycle validation',
          fieldNote: 'Yellow servo cam and carbon latch bar cycle open/closed when Motion is active.'
        }
      ]
    },

    // ── 5. Composite Aero: FSAE Carbon-Fibre Side Pods ──
    {
      id: 'fsae-sidepods',
      domain: 'COMPOSITE AERO',
      title: 'FSAE Carbon-Fibre Aerodynamic Side Pods',
      shortTitle: 'FSAE Carbon Side Pods',
      org: 'Formula Student · VIT',
      period: '2018 – 2019',
      location: 'Vellore, India · Composite Layup',
      camera: { pos: [4.1, 2.3, 4.4], target: [0, 0, 0] },
      media: [
        {
          type: 'build',
          badge: 'COMPOSITE LAYUP',
          src: 'assets/fsae/layup.jpg',
          title: 'Fabricated Carbon-Fibre Side Pod',
          caption: 'Wet-layup / vacuum-bagged carbon-fibre shell trimmed and mounted to the spaceframe.'
        }
      ],
      summary:
        'Surfaced, CFD-validated in STAR-CCM+, and fabricated lightweight carbon-fibre aerodynamic side pods for a Formula Student race car—featuring a flared intake bellmouth, waisted Venturi ducting, and upward-kicked rear exit.',
      deliverables: [
        'Modeled continuous-curvature aerodynamic outer skin with a flared intake deck, sharp waisted inboard taper, and kicked-up trailing edge.',
        'Validated internal mass flow and Venturi acceleration streamlines in STAR-CCM+ polyhedral CFD.',
        'Manufactured master plugs and laid up carbon-fibre composite shells with independent inboard chassis mounting tabs.'
      ],
      standards: ['STAR-CCM+ CFD', 'Venturi Ducting', 'Carbon-Fibre Layup', 'FSAE Rules Compliance'],
      rationale:
        'The side pods are shaped purely to channel clean airflow around the cockpit and accelerate it through a waisted Venturi profile before exhausting upward clear of the rear suspension wishbones.',
      parts: [
        {
          id: 'fsae-shell',
          tag: 'COMPOSITE SKIN',
          pinLabel: 'CARBON SHELL',
          name: 'Lofted Carbon-Fibre Outer Aerodynamic Skin',
          color: '#334155',
          material: '2×2 Twill Carbon-Fibre / Epoxy Composite · Inboard Chassis Tabs',
          explode: [0, 0.9, 0.95],
          xrayTarget: true,
          pinLocal: [0.65, 0.42, 0.98],
          role: 'Shapes external airflow around the cockpit with a flared intake lip, sharp waisted taper, and kicked-up rear exit.',
          engineering: [
            'Filleted intake bellmouth prevents flow separation across yawed cornering conditions.',
            'Independent inboard chassis mounting tabs bolt directly to the spaceframe without cross-car rods.'
          ],
          verification: 'STAR-CCM+ CFD streamline check & trackside endurance running',
          fieldNote: 'Toggle Cutaway / X-Ray to inspect the internal Venturi ducting and airflow streamlines.'
        },
        {
          id: 'fsae-duct',
          tag: 'VENTURI DUCTING',
          pinLabel: 'VENTURI THROAT',
          name: 'Converging–Diverging Airflow Channel',
          color: '#38bdf8',
          material: 'Carbon-Fibre Inner Venturi Liner',
          explode: [0, 0.25, 0],
          xrayTarget: false,
          pinLocal: [0.45, 0.14, 0.72],
          role: 'Channels intake air smoothly through a narrowed Venturi throat to accelerate flow before exhausting upward at the rear.',
          engineering: [
            'Smooth internal converging–diverging profile avoids stagnation or blockage (no internal radiator core).',
            'Upward-kicked trailing edge directs energized flow clear of the rear suspension wishbones.'
          ],
          verification: 'Mass-flow & pressure-recovery validation',
          fieldNote: 'Pure airflow-channeling duct with no internal heat exchanger.'
        },
        {
          id: 'fsae-flow',
          tag: 'VENTURI AERODYNAMICS',
          pinLabel: 'VENTURI AIRFLOW',
          name: 'Converging–Diverging Venturi Airflow Streamlines',
          color: '#facc15',
          material: 'STAR-CCM+ Velocity Streamline Visualization (Intake → Throat → Diffuser)',
          explode: [0, 0, 0],
          xrayTarget: false,
          pinLocal: [-0.08, 0.18, 0.68],
          role: 'Visualizes airflow entering the wide intake, accelerating through the narrowed Venturi throat, and exiting at the rear.',
          engineering: [
            'Cross-sectional area contraction accelerates flow through the waist (cyan → green → yellow velocity ramp).',
            'Diverging rear exit recovers static pressure cleanly into the rear wake.'
          ],
          verification: 'STAR-CCM+ polyhedral mesh velocity magnitude & mass-flow reports',
          fieldNote: 'Toggle Motion or Cutaway / X-Ray to watch particles accelerate through the Venturi throat.'
        }
      ]
    },

    // ── 6. Gas Turbine: Trent XWB-84EP High-Bypass 3-Shaft Turbofan Cutaway ──
    {
      id: 'trent-xwb',
      domain: 'GAS TURBINE',
      title: 'Rolls-Royce Trent XWB-84EP High-Bypass Turbofan',
      shortTitle: 'Rolls-Royce Trent XWB-84EP',
      org: 'Rolls-Royce (Development Engineer)',
      period: '2022 – 2023',
      location: 'Derby, UK · Aero-Engine Programme',
      camera: { pos: [4.8, 2.4, 5.2], target: [0.1, 0, 0] },
      summary:
        'High-level architectural cutaway of a 3-shaft high-bypass turbofan—tracing cold intake and bypass airflow through the swept titanium fan, multi-stage axial compressor, tiled annular combustor, and bright-red hot-section turbine expansion.',
      deliverables: [
        'Supported hot-end hardware development across combustor tiles/studs, HPT abradable tip seals, and secondary cooling airflow.',
        'Evaluated transient thermal growth, dynamic rotor/casing motion, and tip-clearance interfaces.',
        'Note: Overview presented at a general architectural level without proprietary operational or investigation details.'
      ],
      standards: ['3-Shaft Turbofan', 'Combustor Tiles & Studs', 'HPT Tip Seals', 'Cold-to-Hot Gas Path'],
      rationale:
        'In a high-bypass 3-shaft turbofan, the majority of thrust comes from cool bypass air accelerated by the wide-chord fan, while the core compresses, ignites, and expands hot gas through the combustor and flaring multi-stage turbine.',
      parts: [
        {
          id: 'xwb-fan',
          tag: 'COLD INTAKE & BYPASS',
          pinLabel: 'SWEPT FAN & NACELLE',
          name: 'Spiral Nose Spinner, Swept Titanium Fan & Cutaway Nacelle',
          color: '#94a3b8',
          material: 'Conical Spinner · Wide-Chord Swept Titanium Blades · Outlet Guide Vanes',
          explode: [-1.25, 0, 0],
          xrayTarget: true,
          pinLocal: [-1.62, 0.95, 0],
          role: 'Draws in ambient air, splitting high-mass-flow bypass thrust around the core while feeding the LP/IP compressor.',
          engineering: [
            'Swept wide-chord titanium blades maximize aerodynamic efficiency across high subsonic cruise.',
            'Cutaway nacelle exposes the acoustic liner, outlet guide vanes (OGVs), and lower radial drive strut.'
          ],
          verification: 'Full-fan bird-strike, FOD & acoustic intake qualification',
          fieldNote: 'Black conical spinner with white spiral stripes spins continuously when Motion is active.'
        },
        {
          id: 'xwb-compressor',
          tag: 'CORE COMPRESSION',
          pinLabel: 'AXIAL COMPRESSOR',
          name: 'Multi-Stage Tapering IP/HP Axial Compressor',
          color: '#cbd5e1',
          material: '8-Stage Tapering Rotor Discs & Blades · Cutaway Stator Casing',
          explode: [-0.45, 0.65, 0],
          xrayTarget: false,
          pinLocal: [-0.60, 0.68, 0],
          role: 'Progressively compresses core air into a high-pressure, high-density stream ahead of the combustor.',
          engineering: [
            'Converging annulus maintains axial flow velocity as air density rises across successive stages.',
            'Independent IP and HP spools allow each compressor section to operate near peak surge margin.'
          ],
          verification: 'Rig surge-margin mapping & transient acceleration checks',
          fieldNote: 'Core airflow remains cool cyan/blue through the compression stages.'
        },
        {
          id: 'xwb-combustor',
          tag: 'COMBUSTOR LINER',
          pinLabel: 'COMBUSTOR TILES & STUDS',
          name: 'Annular Combustor, Heat-Shield Tiles & Mounting Studs',
          color: '#f97316',
          material: 'Thermal-Barrier-Coated Cast Tiles · Threaded Retention Studs & Nuts',
          explode: [0.1, -0.75, 0],
          xrayTarget: false,
          pinLocal: [0.36, 0.56, 0],
          role: 'Ignites fuel-air mixture inside a cooled annular chamber protected by floating heat-shield tiles.',
          engineering: [
            'Segmented tile architecture accommodates severe thermal gradients without inducing hoop buckling.',
            'Retention studs and effusion cooling air films keep tile metal temperatures within creep limits.'
          ],
          verification: 'Thermal-paint endurance inspection & cyclic rig validation',
          fieldNote: 'Airflow transitions from cool cyan to glowing orange-red inside the combustor.'
        },
        {
          id: 'xwb-turbine',
          tag: 'HOT-SECTION EXPANSION',
          pinLabel: 'HPT SEALS & FLARING LPT',
          name: 'HPT Abradable Seals & Flaring Multi-Stage LPT',
          color: '#e0b462',
          material: 'HPT Abradable Tip-Seal Shroud · Flaring Multi-Stage LPT · Exhaust Plug',
          explode: [1.25, 0, 0],
          xrayTarget: false,
          pinLocal: [1.45, 0.92, 0],
          role: 'Extracts work from bright-red combustion gas across high-pressure and flaring low-pressure turbine stages.',
          engineering: [
            'Sacrificial abradable HPT tip seals control radial blade-tip leakage during transient thermal expansion.',
            'Flaring LPT annulus expands hot gas efficiently to drive the large front fan.'
          ],
          verification: 'Rotordynamic & thermal tip-clearance envelope verification',
          fieldNote: 'Post-combustor core gas glows bright red through the flaring LPT exhaust.'
        },
        {
          id: 'xwb-flow',
          tag: 'THERMAL GAS PATH',
          pinLabel: 'COLD → HOT AIRFLOW',
          name: 'Cold Bypass & Hot-Core Airflow Streamlines',
          color: '#ff1e1e',
          material: 'Cold Cyan Intake/Bypass Streamlines · Bright Red Post-Combustor Core Gas',
          explode: [0, 0, 0],
          xrayTarget: false,
          pinLocal: [1.05, 0.52, 0.45],
          role: 'Visualizes cold intake/bypass air (cyan) alongside core gas heating to bright red after the combustion chamber.',
          engineering: [
            'Bypass streamlines stay cool cyan from intake to fan nozzle exit.',
            'Core particles enter cold cyan, ignite orange in the combustor, and accelerate bright red through the turbine.'
          ],
          verification: 'Cycle deck station temperature & pressure profile',
          fieldNote: 'Keep Motion active to watch cold cyan intake air turn bright red aft of the combustor.'
        }
      ]
    },

    // ── 7. Subsea R&D: Benchtop Mini-ROV Systems Architecture ──
    {
      id: 'mini-rov',
      domain: 'SUBSEA R&D',
      title: 'Benchtop Mini-ROV Systems Architecture',
      shortTitle: 'Mini-ROV',
      org: 'Personal R&D · Workbench Concept',
      period: '2026 · Architecture & CAD',
      location: 'Bengaluru, India · Concept Stage',
      camera: { pos: [3.8, 2.3, 4.1], target: [0, 0, 0] },
      systemsDiagramSvg:
        '<svg viewBox="0 0 340 215" xmlns="http://www.w3.org/2000/svg" font-family="JetBrains Mono, monospace">' +
          '<rect x="6" y="6" width="102" height="44" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2"/>' +
          '<text x="57" y="24" fill="#38bdf8" font-size="8.5" text-anchor="middle" font-weight="600">TOPSIDE PILOTING</text>' +
          '<text x="57" y="38" fill="#9ca3af" font-size="7.5" text-anchor="middle">Gamepad + Telemetry UI</text>' +

          '<line x1="108" y1="28" x2="152" y2="28" stroke="#e0b462" stroke-width="1.4" stroke-dasharray="3,2"/>' +
          '<text x="130" y="21" fill="#e0b462" font-size="7" text-anchor="middle">Tether</text>' +

          '<rect x="152" y="6" width="182" height="54" rx="6" fill="#0f172a" stroke="#e0b462" stroke-width="1.2"/>' +
          '<text x="243" y="23" fill="#e0b462" font-size="8.5" text-anchor="middle" font-weight="600">DRY ELECTRONICS POD</text>' +
          '<text x="243" y="36" fill="#f1f5f9" font-size="7.5" text-anchor="middle">Companion SBC + Flight Controller</text>' +
          '<text x="243" y="49" fill="#9ca3af" font-size="7" text-anchor="middle">IMU · Baro Depth · Leak Sensor</text>' +

          '<line x1="195" y1="60" x2="195" y2="94" stroke="#34d399" stroke-width="1.2"/>' +
          '<line x1="285" y1="60" x2="285" y2="94" stroke="#38bdf8" stroke-width="1.2"/>' +
          '<line x1="80" y1="60" x2="80" y2="94" stroke="#f87171" stroke-width="1.2"/>' +
          '<line x1="80" y1="60" x2="180" y2="60" stroke="#f87171" stroke-width="1.2"/>' +

          '<rect x="12" y="94" width="124" height="52" rx="6" fill="#0f172a" stroke="#f87171" stroke-width="1.2"/>' +
          '<text x="74" y="112" fill="#f87171" font-size="8.5" text-anchor="middle" font-weight="600">POWER BUS (14.8V)</text>' +
          '<text x="74" y="125" fill="#f1f5f9" font-size="7.5" text-anchor="middle">4S LiPo + 5V/12V BEC</text>' +
          '<text x="74" y="137" fill="#9ca3af" font-size="7" text-anchor="middle">Fused ESC Distribution</text>' +

          '<rect x="148" y="94" width="94" height="52" rx="6" fill="#0f172a" stroke="#34d399" stroke-width="1.2"/>' +
          '<text x="195" y="112" fill="#34d399" font-size="8.5" text-anchor="middle" font-weight="600">4× THRUSTERS</text>' +
          '<text x="195" y="125" fill="#f1f5f9" font-size="7.5" text-anchor="middle">2× Vectored Horiz</text>' +
          '<text x="195" y="137" fill="#9ca3af" font-size="7" text-anchor="middle">2× Vertical Heave</text>' +

          '<rect x="252" y="94" width="82" height="52" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2"/>' +
          '<text x="293" y="112" fill="#38bdf8" font-size="8.5" text-anchor="middle" font-weight="600">VISION POD</text>' +
          '<text x="293" y="125" fill="#f1f5f9" font-size="7.5" text-anchor="middle">Low-Lux Cam</text>' +
          '<text x="293" y="137" fill="#9ca3af" font-size="7" text-anchor="middle">2× Subsea LED</text>' +

          '<rect x="12" y="160" width="322" height="46" rx="6" fill="#090d16" stroke="#64748b" stroke-width="1"/>' +
          '<text x="173" y="178" fill="#cbd5e1" font-size="8.5" text-anchor="middle" font-weight="600">OPEN-FRAME HDPE SKID &amp; SYNTACTIC BUOYANCY</text>' +
          '<text x="173" y="193" fill="#9ca3af" font-size="7.2" text-anchor="middle">Positive BG Metacentric Stability · Modular Payload Rail</text>' +
        '</svg>',
      summary:
        'Concept-stage systems architecture for a compact 4-thruster observation-class mini-ROV. No physical hardware built yet—use the block diagram above to trace power, tether telemetry, and thruster control buses.',
      deliverables: [
        'Defined 4-thruster vectored/heave propulsion layout, 14.8V power distribution, and dry acrylic electronics enclosure.',
        'Established positive buoyancy-gravity (BG) metacentric separation for passive roll/pitch stability.',
        'Ready for future bench prototyping and wet-tank trimming.'
      ],
      standards: ['4-DOF Thruster Matrix', 'O-Ring Acrylic Enclosure', 'Tethered Telemetry', 'Systems Block Architecture'],
      rationale:
        'Keeping the mini-ROV at the systems-architecture stage establishes clean electrical, buoyancy, and penetrator budgets before committing to machined end-caps and potted thrusters.',
      parts: [
        {
          id: 'rov-frame',
          tag: 'BUOYANCY & SKID',
          pinLabel: 'HDPE FRAME & FOAM',
          name: 'Open-Frame Side Plates & Buoyancy Foam Block',
          color: '#38bdf8',
          material: 'CNC HDPE Side Frames · Upper Closed-Cell Buoyancy Block',
          explode: [0, 0.9, 0],
          xrayTarget: false,
          pinLocal: [0, 0.72, 0],
          role: 'Separates center of buoyancy above center of gravity for passive roll and pitch stability.',
          engineering: [
            'Upper foam block offsets lower battery and frame weight.',
            'Slotted frame rails allow fore-aft trim adjustment.'
          ],
          verification: 'Archimedes buoyancy/mass spreadsheet budget',
          fieldNote: 'Concept architecture—no physical hardware fabricated yet.'
        },
        {
          id: 'rov-enclosure',
          tag: 'AVIONICS HOUSING',
          pinLabel: 'DRY ELECTRONICS POD',
          name: 'Dry Acrylic Electronics & Camera Tube',
          color: '#94a3b8',
          material: 'Cast Acrylic Cylinder · O-Ring Flange · Optical Dome',
          explode: [0, 0, 1.05],
          xrayTarget: true,
          pinLocal: [0, 0.15, 0.85],
          role: 'Houses flight controller, ESCs, and forward camera behind potted cable penetrators.',
          engineering: [
            'Central longitudinal placement keeps dry mass aligned with vehicle center of volume.',
            'Front dome accommodates wide-angle low-lux camera.'
          ],
          verification: 'Enclosure wall-thickness & O-ring compression sizing',
          fieldNote: 'Connected via tether to topside telemetry.'
        },
        {
          id: 'rov-thrusters',
          tag: '4-DOF PROPULSION',
          pinLabel: '4× THRUSTERS',
          name: '4× Brushless Vectored & Heave Thrusters',
          color: '#e0b462',
          material: '4× Shrouded Brushless Thrusters (2× Horizontal, 2× Vertical)',
          explode: [1.1, -0.35, 0],
          xrayTarget: false,
          pinLocal: [0.85, 0.05, 0.55],
          role: 'Provides surge, yaw, and depth heave control.',
          engineering: [
            'Twin vertical thrusters control depth and roll trim.',
            'Twin horizontal thrusters provide forward thrust and differential yaw.'
          ],
          verification: 'Control allocation matrix verification',
          fieldNote: 'Propellers spin when Motion is enabled.'
        }
      ]
    }
  ]
};
