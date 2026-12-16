window.PORTFOLIO_DATA = {
  assemblies: [
    // ── 1. Marine Robotics: Autonomous Underwater Glider ──
    {
      id: 'rad-glider',
      domain: 'MARINE ROBOTICS',
      title: 'Nuclear Radiation-Mapping Underwater Glider',
      shortTitle: 'Autonomous Underwater Glider',
      heroTagline: 'Oceanic radiation-mapping glider',
      org: 'MSc Dissertation – University of Sheffield',
      period: 'Jul 2021 – Sep 2022',
      location: 'Sheffield, UK · Distinction',
      camera: { pos: [4.5, 2.7, 5.1], target: [0.0, 0.0, 0.0] },
      media: [
        {
          type: 'cad',
          badge: 'ONSHAPE CAD',
          src: 'assets/glider/onshape-drawings.png',
          title: 'OnShape CAD Model & Assembly Drawings',
          caption: 'Full OnShape assembly and component-level drawings: 4″ cast acrylic tube, Al O-ring flange, SLA syringe plates, buoyancy engine, CoM shifter, and hydrofoils.'
        },
        {
          type: 'build',
          badge: 'FULL ASSEMBLY',
          src: 'assets/glider/full-assembly.jpg',
          title: 'Full Glider Internal Assembly',
          caption: 'Full assembly — dual-syringe buoyancy engine (left) and NEMA-17 CoM shifter (right) both visible on 6 mm carbon fibre rails.'
        },
        {
          type: 'build',
          badge: 'BENCH TEST',
          src: 'assets/glider/buoyancy-bench.jpg',
          title: 'Buoyancy Engine Bench Test',
          caption: 'Buoyancy engine bench test — Arduino Uno, NI ELVIS III, and dual-syringe prototype.'
        },
        {
          type: 'build',
          badge: 'WATER TEST',
          src: 'assets/glider/water-test.jpg',
          title: 'Glider in Water Enclosure Test',
          caption: 'Water enclosure test — buoyancy and sealing validation with dive/ascent cycling (no hydrofoils fitted).'
        },
        {
          type: 'build',
          badge: 'BUOYANCY ENGINE',
          src: 'assets/glider/buoyancy-engine.png',
          title: 'Dual-Syringe Buoyancy Engine',
          caption: 'NEMA-17 stepper + T8 stainless leadscrew driving BD Plastipak syringes through SLA-printed support plates on 6 mm carbon rails.'
        },
        {
          type: 'build',
          badge: 'COM SHIFTER',
          src: 'assets/glider/com-shifter.png',
          title: 'Centre-of-Mass Pitch Shifter',
          caption: 'Second NEMA-17 + T8 leadscrew translating the 12 V 550 mAh LiPo pack longitudinally to trim pitch attitude.'
        },
        {
          type: 'cad',
          badge: 'RADIATION MAP',
          src: 'assets/glider/radiation-map.png',
          title: 'Depth-Resolved Radiation Mapping',
          caption: 'Survey track concept combining NaI scintillator gamma counts with GPS fix and pressure-derived depth.'
        },
        {
          type: 'build',
          badge: 'PROTOTYPE',
          src: 'assets/glider/build.jpg',
          title: 'Assembled Glider with Hydrofoils',
          caption: 'Clear 4″ acrylic pressure hull with central split-clamp saddle and hydrofoils fitted.'
        }
      ],
      specs: [
        { label: 'Enclosure', value: 'Cast acrylic tube, 4″ (Ø114.3 mm)' },
        { label: 'End Caps', value: 'Aluminium 6061-T6, Type III anodised' },
        { label: 'Hydrofoils', value: 'Laser-cut acrylic, Al + SLA mounts' },
        { label: 'Electronics', value: 'Arduino Uno + stepper motor drivers' },
        { label: 'Power', value: '12 V LiPo 550 mAh' },
        { label: 'Payload', value: 'NaI scintillator + NanoPi' },
        { label: 'CAD', value: 'OnShape — full assembly drawings', full: true }
      ],
      summary:
        'Fully deployable buoyancy-driven glider platform fitted with a NaI nuclear scintillator for oceanic radiation mapping. Designed end-to-end in OnShape — watertight acrylic enclosure, NEMA-17 leadscrew buoyancy engine, centre-of-mass shifter — fabricated, assembled, and tested in a small water enclosure.',
      deliverables: [
        'Engineered a NEMA-17 + T8 stainless leadscrew buoyancy engine driving BD Plastipak syringes on 6 mm carbon fibre rails with SLA-printed support plates, bench-tested on Arduino Uno and NI ELVIS III.',
        'Built a second NEMA-17 + leadscrew centre-of-mass shifter translating the 12 V LiPo battery pack to trim pitch attitude for sawtooth glide trajectories without external control surfaces.',
        'Integrated a NaI gamma scintillator with a NanoPi onboard computer (timestamped against GPS fix and depth) and validated hull sealing and dive/ascent buoyancy cycling in a small water enclosure.'
      ],
      standards: ['Buoyancy Engine', 'NaI Scintillator', 'Hydrodynamics', 'OnShape CAD', 'SLA / FDM Print', 'Arduino', 'Radiation Mapping'],
      rationale:
        'Gliders offer far greater endurance-to-cost than propeller-driven AUVs. Gamma rays attenuate rapidly in seawater — peak contamination concentrations occur in the upper water column, making a shallow-survey glider the right platform for radiation mapping. The design minimised acoustic signature to protect scintillator SNR, and prioritised deployability without specialist equipment.',
      parts: [
        {
          id: 'gld-hull',
          tag: 'PRESSURE BOUNDARY',
          pinLabel: 'ACRYLIC HULL',
          name: '4″ Cast Acrylic Hull & 6061-T6 Anodised End-Caps',
          color: '#94a3b8',
          material: 'Cast Acrylic Tube, 4″ (Ø114.3 mm) · Aluminium 6061-T6 Type III Anodised End Caps',
          explode: [0, 1.15, 0],
          xrayTarget: true,
          pinLocal: [-1.55, 0.46, 0],
          role: 'Provides dry watertight pressure boundary with multi-O-ring axial sealing and clear visual inspection of internal actuators.',
          engineering: [
            '4″ (Ø114.3 mm) cast acrylic hull allows immediate visual verification of syringe stroke and CoM sled travel during wet testing.',
            'Aluminium 6061-T6 Type III anodised end-caps with axial O-ring grooves held pressure cleanly during water enclosure trials.'
          ],
          verification: 'Water enclosure pressure & dive/ascent buoyancy validation',
          fieldNote: 'Use Explode (100%) to lift the acrylic hull clear of the internal carbon-rail chassis.'
        },
        {
          id: 'gld-wings',
          tag: 'HYDRODYNAMICS',
          pinLabel: 'HYDROFOILS',
          name: 'Fixed Laser-Cut Acrylic Hydrofoils & Al/SLA Mounts',
          color: '#dc2626',
          material: 'Laser-Cut Acrylic Hydrofoils · Aluminium + SLA-Printed Saddle Mounts',
          explode: [0, 1.55, 0],
          xrayTarget: false,
          pinLocal: [0.0, 0.35, 1.45],
          role: 'Converts vertical buoyancy motion into forward sawtooth glide without external control surfaces or their associated drag.',
          engineering: [
            'Fixed hydrofoil planform paired with internal CoM pitch trim eliminates external rudder/elevator linkages and hull penetrations.',
            'Split-clamp aluminium + SLA saddle collar permits longitudinal trim adjustment along the 4″ acrylic tube.'
          ],
          verification: 'OnShape CAD assembly & glide-slope sizing',
          fieldNote: 'Water enclosure buoyancy trials were run prior to fitting the hydrofoils.'
        },
        {
          id: 'gld-vbe',
          tag: 'BUOYANCY ENGINE',
          pinLabel: 'BUOYANCY ENGINE',
          name: 'NEMA-17 Leadscrew Dual-Syringe Buoyancy Engine',
          color: '#b86246',
          material: 'NEMA-17 Stepper · T8 Stainless Leadscrew · BD Plastipak Syringes · SLA Plates',
          explode: [-1.25, -0.45, 0],
          xrayTarget: false,
          pinLocal: [-1.45, 0.25, 0],
          role: 'Modulates displaced volume by driving BD Plastipak syringe plungers to command dive and ascent buoyancy states.',
          engineering: [
            'SLA-printed support plates constrain the syringe bodies on 6 mm carbon fibre rails.',
            'Arduino control loop reads depth/pressure target, steps the NEMA-17 motor to the required syringe position, and holds; pressure sensor feedback is a planned next step.'
          ],
          verification: 'Arduino Uno + NI ELVIS III bench test & water enclosure cycling',
          fieldNote: 'Validated through dive and ascent commands in the water enclosure test.'
        },
        {
          id: 'gld-mass',
          tag: 'CENTRE-OF-MASS SHIFTER',
          pinLabel: 'COM SHIFTER',
          name: 'NEMA-17 Leadscrew & 12 V LiPo CoM Pitch Shifter',
          color: '#e0b462',
          material: 'NEMA-17 Stepper · T8 Leadscrew · Brass Nut · 12 V LiPo 550 mAh Sled',
          explode: [0.55, -0.65, 0],
          xrayTarget: false,
          pinLocal: [0.95, 0.25, 0],
          role: 'Translates the 12 V LiPo battery pack longitudinally within the hull to trim pitch attitude for sawtooth dive/climb trajectories.',
          engineering: [
            'Eliminates external control surfaces by shifting internal battery mass fore and aft along 6 mm carbon fibre rails.',
            'Coordinated with the buoyancy engine: buoyancy sets depth rate while CoM position sets pitch angle.'
          ],
          verification: 'Bench travel calibration & integrated dual-leadscrew testing',
          fieldNote: 'Translates the 12 V 550 mAh LiPo sled smoothly along the T8 leadscrew.'
        },
        {
          id: 'gld-chassis',
          tag: 'AVIONICS & PAYLOAD',
          pinLabel: 'NAI + ARDUINO BAY',
          name: '6 mm Carbon Rails, Arduino Control & NaI Scintillator Payload',
          color: '#6285a8',
          material: '6 mm Carbon Fibre Rails · Arduino Uno + Stepper Drivers · NaI Scintillator + NanoPi',
          explode: [1.35, 0, 0],
          xrayTarget: false,
          pinLocal: [2.12, 0.35, 0],
          role: 'Supports the structural rail frame, stepper drive electronics, and NaI gamma scintillator + NanoPi data-logging payload.',
          engineering: [
            'NaI scintillator feeds gamma counts to a NanoPi onboard computer, timestamped against GPS fix and pressure-derived depth.',
            'Low acoustic signature protects scintillator SNR while keeping deployment free of specialist equipment.'
          ],
          verification: 'Bench electronics integration & full-hull water enclosure test',
          fieldNote: 'Built on 6 mm carbon fibre rails for rapid dry bench assembly.'
        }
      ]
    },

    // ── 2. Automotive / Motorcycle: Triumph Tiger 900 Upper Engine Protection Bars ──
    {
      id: 'triumph-tiger',
      domain: 'AUTOMOTIVE // MOTO',
      title: 'Triumph Tiger Upper Engine Protection Bars',
      shortTitle: 'Triumph Tiger Pro Bars',
      heroTagline: 'Tubular crash-protection hardware',
      org: 'Triumph Motorcycles',
      period: '2023 – Oct 2025',
      location: 'Hinckley, UK · Production Hardware',
      camera: { pos: [2.7, 1.5, 2.9], target: [0.15, 0.02, 0] },
      media: [
        {
          type: 'build',
          badge: 'OEM PART · A9788193',
          src: 'assets/triumph/upper-bars.png',
          title: 'Upper Engine Bars (A9788193)',
          caption: 'CNC mandrel-bent tubular upper protection bars with central black stamped-steel front bridge bracket.'
        },
        {
          type: 'build',
          badge: 'VEHICLE HIGHLIGHTS',
          src: 'assets/triumph/vehicle-highlights.jpg',
          title: 'Tiger Installed Kit Highlights',
          caption: 'Installed Upper Engine Bars (A9788193) framing the radiator cowls and trellis frame.'
        }
      ],
      summary:
        'Concept-to-production mechanical design of CNC mandrel-bent tubular upper engine protection bars (A9788193) for the Triumph Tiger Rally Pro & GT Adventure platform.',
      deliverables: [
        'Delivered production 3D CAD, BS 8888 engineering drawings, tolerance stack-ups, and Windchill PDMLink release packages.',
        'Validated tip-over impact load paths via nonlinear structural FEA and custom cyclic vibration durability test rigs.',
        'Verified ergonomic clearance and weldment tolerance absorption across SLS prototypes and pre-production bikes.'
      ],
      standards: ['SolidWorks & Creo', 'Windchill PDMLink', 'BS 8888 Drawings', 'Nonlinear FEA', 'Cyclic Durability Rig'],
      rationale:
        'Splitting the left and right protection loops at a bolted front bridge clamp isolates impact shock from primary cast housings while absorbing frame and weldment tolerances.',
      parts: [
        {
          id: 'trm-loops',
          tag: 'PART NO. A9788193',
          pinLabel: 'LH / RH TUBULAR LOOPS',
          name: 'CNC Mandrel-Bent Left & Right Protection Loops',
          color: '#a68048',
          material: 'CNC Mandrel-Bent Steel Tube · Slotted Lower Tabs · 2-Bolt Split Clamps',
          explode: [0, 0.15, 0.85],
          xrayTarget: false,
          pinLocal: [0.44, 0.34, 0.78],
          role: 'Frames the upper radiator shrouds and side fairings with a swept radiator-hugging outer loop and lower frame-tie leg.',
          engineering: [
            'Sweeps from bottom-front flat mounting tabs around the radiator cowls up to the high shoulder corner and back to the lower engine cradle.',
            'Terminates in a slotted flat mounting tab and 2-bolt split clamp at the lower frame rail.'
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
          material: 'Stamped & Formed HSLA Steel · Bolted Bottom Plate · Hex Hardware',
          explode: [0.95, 0, 0],
          xrayTarget: false,
          pinLocal: [0.68, 0.10, 0],
          role: 'Joins the left and right lower-front tube tabs at the front centerline and anchors the bridge upward into the front subframe.',
          engineering: [
            'Flat stamped bottom bridge plate bolts directly to the LH/RH lower tube mounting tabs across the front centerline.',
            'Waisted vertical gusset terminates in a twin-ear clevis with horizontal cross-bolts.'
          ],
          verification: 'Custom cyclic vibration durability rig & BS 8888 GD&T audit',
          fieldNote: 'Transfers lateral tip-over loads symmetrically across both sides of the cage.'
        },
        {
          id: 'trm-struts',
          tag: 'UPPER CHASSIS MOUNT',
          pinLabel: 'UPPER FRAME STRUTS',
          name: 'Upper Trellis-Frame Mounting Struts & Eye Bosses',
          color: '#38bdf8',
          material: 'Welded Steel Mounting Tubes · Machined Cylindrical Eye Bosses',
          explode: [-0.75, 0.35, 0],
          xrayTarget: false,
          pinLocal: [-0.18, 0.38, 0.42],
          role: 'Anchors the upper shoulder apex of each protection loop back into the steel trellis frame bosses.',
          engineering: [
            'Welded directly to the inboard face of the upper radiator-corner bend to triangulate vertical and lateral drop loads.',
            'Terminates in machined cylindrical eye bosses bolted straight to the trellis frame.'
          ],
          verification: 'Tolerance stack-up & cyclic engine-order fatigue qualification',
          fieldNote: 'Triangulates the high shoulder corner back into the main trellis frame.'
        }
      ]
    },

    // ── 3. Automotive / Motorcycle: Triumph Tiger Enduro Handguards (A9638994) ──
    {
      id: 'triumph-handguards',
      domain: 'AUTOMOTIVE // MOTO',
      title: 'Triumph Tiger Enduro Handguards (A9638994)',
      shortTitle: 'Triumph Enduro Handguards',
      heroTagline: 'Dual-point wrap-around lever protection',
      org: 'Triumph Motorcycles',
      period: '2023 – Oct 2025',
      location: 'Hinckley, UK · Production Hardware',
      camera: { pos: [1.55, 0.95, 1.75], target: [-0.04, 0.0, 0] },
      media: [
        {
          type: 'build',
          badge: 'OEM PART · A9638994',
          src: 'assets/triumph/handguards.png',
          title: 'Enduro Handguards — Black (A9638994)',
          caption: 'Dual-point wrap-around PP deflectors with aluminium backbone, bar-end spacer, vertical Y-clip, and 2-bolt C-clamp.'
        },
        {
          type: 'build',
          badge: 'VEHICLE HIGHLIGHTS',
          src: 'assets/triumph/vehicle-highlights.jpg',
          title: 'Tiger Installed Kit Highlights',
          caption: 'Installed Enduro Handguards (A9638994) paired with upper engine protection bars.'
        }
      ],
      summary:
        'Production mechanical design of dual-point Enduro handguards (A9638994) featuring a faceted dark polypropylene deflector shield, bead-blasted aluminium backbone, stepped bar-end mount, and coaxial vertical Y-clip with split C-clamp.',
      deliverables: [
        'Engineered dual-point handlebar load path anchoring coaxially at the bar-end insert and inboard handlebar clamp.',
        'Validated steering lock-to-lock packaging, brake/clutch lever clearance, and cold-impact durability.',
        'Released production injection-moulded PP shield and forged/CNC aluminium bracketry via Windchill PDMLink.'
      ],
      standards: ['SolidWorks & Creo', 'Windchill PDMLink', 'Injection-Moulded PP', 'Cold-Impact Test', 'Ergonomic Packaging'],
      rationale:
        'Separating the handguard assembly into a compliant polymer deflector, structural aluminium backbone, stepped bar-end spacer, and coaxial vertical Y-clip/C-clamp isolates lever impacts while accommodating handlebar sweep tolerances.',
      parts: [
        {
          id: 'hg-shield',
          tag: 'DEFLECTOR SHELL',
          pinLabel: 'PP DEFLECTOR SHIELD',
          name: 'Faceted Polypropylene Deflector Shield',
          color: '#475569',
          material: 'Matte Near-Black Textured Polypropylene · Recessed Socket Screws',
          explode: [0.32, 0.06, 0],
          xrayTarget: false,
          pinLocal: [0.14, 0.06, 0.65],
          role: 'Deflects wind, roost, and brush impacts cleanly ahead of the aluminium backbone and hydraulic levers.',
          engineering: [
            'Textured dark polymer shell bolts flush to the aluminium spine via two recessed socket-head fasteners.',
            'Faceted upper/lower crease geometry stiffens the thin-wall moulding without adding weight.'
          ],
          verification: 'Cold-impact drop testing & UV/weathering qualification',
          fieldNote: 'Use Explode (100%) to slide the polymer shields forward off the aluminium backbones.'
        },
        {
          id: 'hg-backbone',
          tag: 'PRIMARY STRUCTURE',
          pinLabel: 'ALUMINIUM BACKBONE',
          name: 'Bead-Blasted Aluminium Spine & Inboard Boss',
          color: '#8c96a4',
          material: 'Rectangular-Section Bead-Blasted Aluminium · Solid Inboard Tip',
          explode: [0, 0, 0],
          xrayTarget: false,
          pinLocal: [0.08, -0.02, 0.56],
          role: 'Carries primary impact loads between the outboard bar-end insert and inboard handlebar Y-clip.',
          engineering: [
            'Rectangular-section swept spine resists bending under drop impacts while tucking cleanly behind the shield.',
            'Terminates inboard in a solid cylindrical boss with a rear-facing tapped/through-bolt interface.'
          ],
          verification: 'Nonlinear impact FEA & physical drop-rig testing',
          fieldNote: 'Acts as the central structural datum during assembly explosion.'
        },
        {
          id: 'hg-barend',
          tag: 'OUTBOARD ANCHOR',
          pinLabel: 'BAR-END BOSS & SPACER',
          name: 'Bar-End Boss, Stepped Spacer & Outside-In Bolt',
          color: '#38bdf8',
          material: 'Machined Aluminium Boss · Stepped Inboard Spacer · Socket-Head Bolt',
          explode: [-0.18, 0.08, 0],
          xrayTarget: false,
          pinLocal: [-0.12, 0.02, 0.85],
          role: 'Anchors the outboard end of the backbone coaxially into the handlebar tube.',
          engineering: [
            'Stepped inboard spacer seats cleanly into the handlebar end while isolating grip clearance.',
            'Single socket-head bolt enters from the outside in, sitting flush inside the machined boss.'
          ],
          verification: 'Torque-retention & cyclic vibration rig validation',
          fieldNote: 'Single outside-in fastener clamps the bar-end stack coaxially.'
        },
        {
          id: 'hg-yclip',
          tag: 'INBOARD LINKAGE',
          pinLabel: 'VERTICAL Y-CLIP',
          name: 'Vertical Forged Y-Clip & Coaxial Rear-Face Bolt',
          color: '#e0b462',
          material: 'Forged Bead-Blasted Aluminium · Spacer Collar · Coaxial Socket Bolt',
          explode: [-0.22, 0, 0],
          xrayTarget: false,
          pinLocal: [-0.08, 0.02, 0.34],
          role: 'Connects the rear face of the aluminium backbone perpendicularly to the handlebar clamp axis.',
          engineering: [
            'Stem seats flush against a machined spacer collar on the rear face of the bar tip, clamped by a coaxial socket-head bolt.',
            'Vertical top/bottom ears form the forward half of the 22 mm / 28.6 mm handlebar saddle.'
          ],
          verification: 'Steering lock-to-lock clearance sweep & clamp-slip torque test',
          fieldNote: 'Explodes straight rearward along the coaxial fixing bolt axis.'
        },
        {
          id: 'hg-cclamp',
          tag: 'HANDLEBAR CLAMP',
          pinLabel: '2-BOLT C-CLAMP CAP',
          name: 'Separated 2-Bolt Split C-Clamp Cap & Fasteners',
          color: '#34d399',
          material: 'Bead-Blasted Aluminium Cap · 2× Socket-Head Bolts & Locknuts',
          explode: [-0.42, 0, 0],
          xrayTarget: false,
          pinLocal: [-0.16, 0.02, 0.34],
          role: 'Completes the split handlebar clamp around the bar with a controlled pinch gap and dual fasteners.',
          engineering: [
            'Maintains a 7 mm split-clamp air gap against the Y-clip ears for positive clamping preload.',
            'Two horizontal socket-head cap screws pass through both clamp halves into inboard locknuts.'
          ],
          verification: 'Clamp-slip torque & fatigue qualification',
          fieldNote: 'Separates cleanly rearward from the Y-clip when Explode is active.'
        }
      ]
    },



    // ── 3. Marine Robotics: Autosub Long Range 6000 ("Boaty McBoatface") ──
    {
      id: 'noc-auv',
      domain: 'MARINE ROBOTICS',
      title: 'Autosub LongRange 6000 Propulsion & Servo-Actuator System',
      shortTitle: 'Autosub Long Range 6000 AUV',
      heroTagline: '6,000 m polar research AUV',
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
      heroTagline: 'Tilt-tail Y3 flight prototype',
      org: 'Aerospace Systems Design – University of Sheffield',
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
      heroTagline: 'Venturi composite aero ducting',
      org: 'Formula Student – VIT',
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
          fieldNote: 'Toggle Cutaway / X-Ray to inspect the hollow Venturi ducting and airflow streamlines.'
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
      heroTagline: '3-shaft high-bypass turbofan',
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
      heroTagline: '4-thruster subsea observation concept',
      org: 'Personal R&D – Concept Architecture',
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
