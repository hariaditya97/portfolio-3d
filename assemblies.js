window.BUILDERS = (function () {
  function mat(opts) {
    return new THREE.MeshStandardMaterial(Object.assign({
      roughness: 0.4,
      metalness: 0.5
    }, opts));
  }

  function acrylicMat(colorHex, opacity) {
    return new THREE.MeshPhysicalMaterial({
      color: colorHex || 0xdbeafe,
      transparent: true,
      opacity: opacity || 0.24,
      roughness: 0.12,
      metalness: 0.05,
      transmission: 0.25,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  function addCadEdges(mesh, thresholdAngle, colorHex, opacity) {
    var edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle || 28);
    var line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({
        color: colorHex || 0x94a3b8,
        transparent: true,
        opacity: opacity || 0.24
      })
    );
    line.userData.isEdgeOverlay = true;
    mesh.add(line);
  }

  function addBoltRing(parent, radius, count, axisPos, boltR, boltL, axis) {
    var boltMat = mat({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.22 });
    for (var i = 0; i < count; i++) {
      var ang = (i / count) * Math.PI * 2;
      var geo = new THREE.CylinderGeometry(boltR, boltR, boltL, 8);
      if (axis === 'x') geo.rotateZ(Math.PI / 2);
      var b = new THREE.Mesh(geo, boltMat);
      if (axis === 'x') {
        b.position.set(axisPos, Math.cos(ang) * radius, Math.sin(ang) * radius);
      } else {
        b.position.set(Math.cos(ang) * radius, axisPos, Math.sin(ang) * radius);
      }
      parent.add(b);
    }
  }

  // Straight-segment, constant-radius CNC mandrel-bent tube builder
  function buildMandrelTube(points, cornerRadius, tubeRadius, tubularSegments, radialSegments, material) {
    var path = new THREE.CurvePath();
    var pts = points.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); });
    var cursor = pts[0].clone();

    for (var i = 1; i < pts.length - 1; i++) {
      var prev = pts[i - 1];
      var curr = pts[i];
      var next = pts[i + 1];

      var vIn = prev.clone().sub(curr);
      var vOut = next.clone().sub(curr);
      var lenIn = vIn.length();
      var lenOut = vOut.length();
      var r = Math.min(cornerRadius, lenIn * 0.44, lenOut * 0.44);

      var tIn = curr.clone().add(vIn.normalize().multiplyScalar(r));
      var tOut = curr.clone().add(vOut.normalize().multiplyScalar(r));

      if (cursor.distanceTo(tIn) > 0.0005) {
        path.add(new THREE.LineCurve3(cursor.clone(), tIn));
      }
      path.add(new THREE.QuadraticBezierCurve3(tIn, curr.clone(), tOut));
      cursor.copy(tOut);
    }

    if (cursor.distanceTo(pts[pts.length - 1]) > 0.0005) {
      path.add(new THREE.LineCurve3(cursor, pts[pts.length - 1]));
    }

    var geo = new THREE.TubeGeometry(path, tubularSegments || 96, tubeRadius || 0.034, radialSegments || 16, false);
    return new THREE.Mesh(geo, material);
  }

  function registerPart(root, group, partMeta) {
    group.userData.basePos = group.position.clone();
    group.userData.explodeVec = new THREE.Vector3(
      partMeta.explode[0],
      partMeta.explode[1],
      partMeta.explode[2]
    );
    group.traverse(function (obj) {
      obj.userData.partId = partMeta.id;
      if (obj.isMesh && obj.material && !obj.userData.isEdgeOverlay) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.userData.origMaterial = {
          transparent: obj.material.transparent,
          opacity: obj.material.opacity,
          depthWrite: obj.material.depthWrite,
          emissive: obj.material.emissive ? obj.material.emissive.clone() : new THREE.Color(0x000000),
          emissiveIntensity: obj.material.emissiveIntensity || 0
        };
      }
    });
    root.add(group);
    return group;
  }

  // ── 1. Autonomous Underwater Glider (Geometry & Stations calibrated from Onshape GLB) ──
  function buildRadGlider(assyMeta) {
    var root = new THREE.Group();
    var partsMap = {};
    var animators = [];
    var byId = {};
    assyMeta.parts.forEach(function (p) { byId[p.id] = p; });

    var railOffsets = [
      [0.256, 0.0],
      [-0.128, 0.221],
      [-0.128, -0.221]
    ];
    var syringeOffsets = [
      [-0.179, 0.0],
      [0.089, 0.155],
      [0.089, -0.155]
    ];

    function makeBulkhead(xPos, radius, hasCenterHub) {
      var bhGrp = new THREE.Group();
      bhGrp.position.x = xPos;
      var discMat = mat({ color: 0x8aaed6, metalness: 0.25, roughness: 0.42 });
      var disc = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, 0.055, 36).rotateZ(Math.PI / 2),
        discMat
      );
      addCadEdges(disc, 30);
      bhGrp.add(disc);

      if (hasCenterHub) {
        var hub = new THREE.Mesh(
          new THREE.CylinderGeometry(0.095, 0.095, 0.09, 24).rotateZ(Math.PI / 2),
          discMat
        );
        addCadEdges(hub, 28);
        bhGrp.add(hub);
      }

      railOffsets.forEach(function (yz) {
        var block = new THREE.Mesh(
          new THREE.CylinderGeometry(0.052, 0.052, 0.085, 16).rotateZ(Math.PI / 2),
          mat({ color: 0x769cc6, metalness: 0.25, roughness: 0.42 })
        );
        block.position.set(0, yz[0], yz[1]);
        addCadEdges(block, 25);
        bhGrp.add(block);
      });
      return bhGrp;
    }

    // 1. Pressure Hull & Anodised / Acrylic End Caps
    var gHull = new THREE.Group();
    var tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.411, 0.411, 4.75, 48, 1, true).rotateZ(Math.PI / 2),
      acrylicMat(0x9dcfed, 0.18)
    );
    addCadEdges(tube, 38, 0x94a3b8, 0.28);
    gHull.add(tube);

    var blackPlugMat = mat({ color: 0x2a2d34, metalness: 0.55, roughness: 0.42 });
    var oringMat = mat({ color: 0x090a0d, metalness: 0.1, roughness: 0.9 });

    // Front Aluminium O-Ring Flange & End Cap
    var fwdPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.410, 0.410, 0.198, 36).rotateZ(Math.PI / 2), blackPlugMat);
    fwdPlug.position.x = -2.324;
    gHull.add(fwdPlug);
    for (var r1 = 0; r1 < 4; r1++) {
      var ringF = new THREE.Mesh(new THREE.TorusGeometry(0.412, 0.010, 10, 40).rotateY(Math.PI / 2), oringMat);
      ringF.position.x = -2.25 - r1 * 0.042;
      gHull.add(ringF);
    }
    var fwdCap = new THREE.Mesh(new THREE.CylinderGeometry(0.433, 0.433, 0.044, 36).rotateZ(Math.PI / 2), blackPlugMat);
    fwdCap.position.x = -2.441;
    addCadEdges(fwdCap, 30);
    gHull.add(fwdCap);
    addBoltRing(gHull, 0.34, 8, -2.45, 0.016, 0.07, 'x');
    // 3 thru-holes on front end cap for buoyancy engine water ingress/egress
    var boreMat = mat({ color: 0x050608, metalness: 0.1, roughness: 0.95 });
    var chamferMat = mat({ color: 0x64748b, metalness: 0.75, roughness: 0.32 });
    syringeOffsets.forEach(function (yz) {
      var bore = new THREE.Mesh(new THREE.CircleGeometry(0.055, 20).rotateY(-Math.PI / 2), boreMat);
      bore.position.set(-2.464, yz[0], yz[1]);
      gHull.add(bore);
      var chamfer = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.068, 20).rotateY(-Math.PI / 2), chamferMat);
      chamfer.position.set(-2.4645, yz[0], yz[1]);
      gHull.add(chamfer);
    });

    // Rear Aluminium O-Ring Flange & Clear Acrylic End Cap
    var aftPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.410, 0.410, 0.198, 36).rotateZ(Math.PI / 2), blackPlugMat);
    aftPlug.position.x = 2.324;
    gHull.add(aftPlug);
    for (var r2 = 0; r2 < 4; r2++) {
      var ringA = new THREE.Mesh(new THREE.TorusGeometry(0.412, 0.010, 10, 40).rotateY(Math.PI / 2), oringMat);
      ringA.position.x = 2.25 + r2 * 0.042;
      gHull.add(ringA);
    }
    var aftClearCap = new THREE.Mesh(new THREE.CylinderGeometry(0.433, 0.433, 0.091, 36).rotateZ(Math.PI / 2), acrylicMat(0xc2d6ec, 0.42));
    aftClearCap.position.x = 2.464;
    addCadEdges(aftClearCap, 30);
    gHull.add(aftClearCap);
    addBoltRing(gHull, 0.34, 8, 2.47, 0.016, 0.08, 'x');
    partsMap['gld-hull'] = registerPart(root, gHull, byId['gld-hull']);

    // 2. Central Clamp Collar, Blue Hydrofoil Mounts & Laser-Cut Acrylic Hydrofoils
    var gWings = new THREE.Group();
    var collarMat = mat({ color: 0x262930, metalness: 0.48, roughness: 0.42 });
    var collarRing = new THREE.Mesh(new THREE.CylinderGeometry(0.448, 0.448, 0.216, 40, 1, true).rotateZ(Math.PI / 2), collarMat);
    collarRing.material.side = THREE.DoubleSide;
    addCadEdges(collarRing, 32);
    gWings.add(collarRing);
    [-0.46, 0.46].forEach(function (cy) {
      var lug = new THREE.Mesh(new THREE.BoxGeometry(0.216, 0.08, 0.14), collarMat);
      lug.position.set(0, cy, 0);
      gWings.add(lug);
    });
    var mountMat = mat({ color: 0x5387c0, metalness: 0.3, roughness: 0.42 });
    var wingMat = mat({ color: 0xdc2626, metalness: 0.18, roughness: 0.28 });
    [1, -1].forEach(function (dir) {
      var saddle = new THREE.Mesh(new THREE.BoxGeometry(0.216, 0.14, 0.10), collarMat);
      saddle.position.set(0, 0, dir * 0.455);
      gWings.add(saddle);
      [-0.093, 0.093].forEach(function (my) {
        var hMount = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.09, 0.11), mountMat);
        hMount.position.set(0, my, dir * 0.52);
        addCadEdges(hMount, 28);
        gWings.add(hMount);
      });
      var wing = new THREE.Mesh(new THREE.BoxGeometry(0.432, 0.022, 1.95), wingMat);
      wing.position.set(0, 0, dir * 1.445);
      addCadEdges(wing, 28, 0xf87171, 0.35);
      gWings.add(wing);
    });
    partsMap['gld-wings'] = registerPart(root, gWings, byId['gld-wings']);

    function makeCouplerAssembly(xPos, shaftSign) {
      var grp = new THREE.Group();
      grp.position.set(xPos, 0, 0);
      var bodyMat = mat({ color: 0xb6c2cc, metalness: 0.85, roughness: 0.22 });
      var grooveMat = mat({ color: 0x475569, metalness: 0.72, roughness: 0.36 });
      var body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.068, 0.180, 20).rotateZ(Math.PI / 2),
        bodyMat
      );
      addCadEdges(body, 28);
      grp.add(body);
      // Balanced CNC helical relief groove around the flexible coupler
      var helixPts = [];
      for (var hi = 0; hi <= 36; hi++) {
        var hf = hi / 36;
        var hx = -0.052 + hf * 0.104;
        var hang = hf * Math.PI * 5.0;
        helixPts.push(new THREE.Vector3(hx, Math.cos(hang) * 0.0672, Math.sin(hang) * 0.0672));
      }
      var helixMesh = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 40, 0.0032, 6, false),
        grooveMat
      );
      grp.add(helixMesh);
      // Split-clamp collar seams near each end
      [-0.068, 0.068].forEach(function (cx) {
        var seam = new THREE.Mesh(
          new THREE.TorusGeometry(0.0674, 0.0026, 6, 24).rotateY(Math.PI / 2),
          grooveMat
        );
        seam.position.x = cx;
        grp.add(seam);
      });
      // Exposed motor shaft connecting stepper faceplate to coupler
      var shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.14, 12).rotateZ(Math.PI / 2),
        mat({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 })
      );
      shaft.position.set(shaftSign * 0.11, 0, 0);
      grp.add(shaft);
      return grp;
    }

    function makeStepperFaceplate(xPos, dirSign) {
      var grp = new THREE.Group();
      grp.position.set(xPos, 0, 0);
      var body = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.305, 0.305),
        mat({ color: 0x3b424c, metalness: 0.65, roughness: 0.35 })
      );
      addCadEdges(body, 25);
      grp.add(body);
      var boss = new THREE.Mesh(
        new THREE.CylinderGeometry(0.088, 0.088, 0.024, 24).rotateZ(Math.PI / 2),
        mat({ color: 0x94a3b8, metalness: 0.8, roughness: 0.28 })
      );
      boss.position.x = dirSign * 0.175;
      grp.add(boss);
      return grp;
    }

    // 3. Tri-Syringe Buoyancy Engine (120-deg Triad + Moving Plunger Plate + NEMA-17)
    var gVbe = new THREE.Group();
    var barrelMat = acrylicMat(0xc4e2f3, 0.30);
    var plungerMat = mat({ color: 0xba401b, metalness: 0.25, roughness: 0.45 });
    var plungerRefs = [];
    syringeOffsets.forEach(function (yz) {
      var cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.136, 0.86, 24).rotateZ(Math.PI / 2), barrelMat);
      cyl.position.set(-1.74, yz[0], yz[1]);
      addCadEdges(cyl, 30, 0x94a3b8, 0.35);
      gVbe.add(cyl);

      var plunger = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 1.066, 24).rotateZ(Math.PI / 2), plungerMat);
      plunger.position.set(-1.035, yz[0], yz[1]);
      addCadEdges(plunger, 30);
      gVbe.add(plunger);
      plungerRefs.push(plunger);
    });

    var vbeLeadscrew = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 1.138, 16).rotateZ(Math.PI / 2), mat({ color: 0x807c70, metalness: 0.85, roughness: 0.24 }));
    vbeLeadscrew.position.set(-0.713, 0, 0);
    gVbe.add(vbeLeadscrew);

    var plungerCarriage = new THREE.Group();
    plungerCarriage.position.set(-0.481, 0, 0);
    plungerCarriage.add(makeBulkhead(0, 0.324, false));
    var vbeBrassNut = new THREE.Mesh(new THREE.CylinderGeometry(0.079, 0.079, 0.108, 16).rotateZ(Math.PI / 2), mat({ color: 0xfab601, metalness: 0.82, roughness: 0.26 }));
    vbeBrassNut.position.x = 0.018;
    plungerCarriage.add(vbeBrassNut);
    railOffsets.forEach(function (yz) {
      var lm6 = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.137, 14).rotateZ(Math.PI / 2), mat({ color: 0x43484d, metalness: 0.78, roughness: 0.28 }));
      lm6.position.set(0, yz[0], yz[1]);
      plungerCarriage.add(lm6);
    });
    gVbe.add(plungerCarriage);

    var vbeCoupler = makeCouplerAssembly(-0.117, 1);
    gVbe.add(vbeCoupler);

    var vbeStepper = makeStepperFaceplate(0.091, -1);
    gVbe.add(vbeStepper);
    partsMap['gld-vbe'] = registerPart(root, gVbe, byId['gld-vbe']);

    // 4. Centre-of-Mass (CoM) Shifter & Battery Tram
    var gMass = new THREE.Group();
    var pitchStepper = makeStepperFaceplate(1.550, -1);
    gMass.add(pitchStepper);

    var comCoupler = makeCouplerAssembly(1.335, 1);
    gMass.add(comCoupler);

    var leadscrew = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.706, 16).rotateZ(Math.PI / 2), mat({ color: 0x807c70, metalness: 0.85, roughness: 0.24 }));
    leadscrew.position.set(0.953, 0, 0);
    gMass.add(leadscrew);

    var carriage = new THREE.Group();
    carriage.position.set(0.91, 0, 0);
    var tramMat = mat({ color: 0xba401b, metalness: 0.25, roughness: 0.45 });
    // Vertical front leg rising to top carbon rail (y = +0.256)
    var tramFrontLeg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.37, 0.13), tramMat);
    tramFrontLeg.position.set(-0.13, 0.07, 0);
    addCadEdges(tramFrontLeg, 25);
    carriage.add(tramFrontLeg);
    // Top rail slider boss + LM6UU bearing
    var comLm6 = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.050, 0.11, 16).rotateZ(Math.PI / 2), tramMat);
    comLm6.position.set(-0.13, railOffsets[0][0], railOffsets[0][1]);
    addCadEdges(comLm6, 28);
    carriage.add(comLm6);
    // Horizontal bottom tray below leadscrew
    var tramTray = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.18), tramMat);
    tramTray.position.set(0.01, -0.105, 0);
    addCadEdges(tramTray, 25);
    carriage.add(tramTray);
    // Rear vertical flange holding 8mm brass nut
    var tramRearFlange = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.18, 0.15), tramMat);
    tramRearFlange.position.set(0.15, -0.02, 0);
    addCadEdges(tramRearFlange, 25);
    carriage.add(tramRearFlange);
    // Yellow/gold 8mm brass nut concentric with leadscrew
    var comBrassNut = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.085, 16).rotateZ(Math.PI / 2), mat({ color: 0xfab601, metalness: 0.82, roughness: 0.26 }));
    comBrassNut.position.set(0.17, 0, 0);
    addCadEdges(comBrassNut, 28);
    carriage.add(comBrassNut);
    // Green 3S LiPo battery slung beneath the tray
    var greenMass = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.135, 0.155), mat({ color: 0x83bc68, metalness: 0.2, roughness: 0.48 }));
    greenMass.position.set(0.01, -0.195, 0);
    addCadEdges(greenMass, 25);
    carriage.add(greenMass);
    gMass.add(carriage);
    partsMap['gld-mass'] = registerPart(root, gMass, byId['gld-mass']);

    // 5. 6mm Carbon Rail Frame, SLA Support Plates & Electronics Bay
    var gChassis = new THREE.Group();
    var rodMat = mat({ color: 0x262424, metalness: 0.65, roughness: 0.32 });
    railOffsets.forEach(function (yz) {
      var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 4.40, 14).rotateZ(Math.PI / 2), rodMat);
      rod.position.set(0, yz[0], yz[1]);
      gChassis.add(rod);
    });
    [-2.198, -1.361, 0.179, 0.593, 1.637, 2.198].forEach(function (bx, idx) {
      gChassis.add(makeBulkhead(bx, 0.360, idx === 3));
    });
    var arduinoStack = new THREE.Mesh(new THREE.BoxGeometry(0.490, 0.382, 0.173), mat({ color: 0x0b3767, metalness: 0.35, roughness: 0.40 }));
    arduinoStack.position.set(2.128, 0, 0.072);
    addCadEdges(arduinoStack, 25, 0x38bdf8, 0.3);
    gChassis.add(arduinoStack);
    var auxBattery = new THREE.Mesh(new THREE.BoxGeometry(0.194, 0.353, 0.130), mat({ color: 0x4b2e8f, metalness: 0.25, roughness: 0.45 }));
    auxBattery.position.set(2.253, 0, -0.151);
    addCadEdges(auxBattery, 25);
    gChassis.add(auxBattery);
    partsMap['gld-chassis'] = registerPart(root, gChassis, byId['gld-chassis']);

    animators.push(function (t) {
      var phase = Math.sin(t * 1.15);
      var spinAngle = phase * 10.0;
      carriage.position.x = 0.91 + phase * 0.08;
      comCoupler.rotation.x = spinAngle;
      leadscrew.rotation.x = spinAngle;
      vbeCoupler.rotation.x = -spinAngle;
      vbeLeadscrew.rotation.x = -spinAngle;
      var vbeX = -0.73 - phase * 0.37;
      plungerCarriage.position.x = vbeX;
      for (var p = 0; p < plungerRefs.length; p++) {
        plungerRefs[p].position.x = vbeX - 0.533;
      }
    });

    return { group: root, partsMap: partsMap, animators: animators };
  }

  // ── 2. Triumph Tiger 900 Upper Engine Bars (A9788193) & Enduro Handguards (A9638994) ──
  function buildTriumphTiger(assyMeta) {
    var root = new THREE.Group();
    var partsMap = {};
    var byId = {};
    assyMeta.parts.forEach(function (p) { byId[p.id] = p; });

    var brushedTubeMat = mat({ color: 0xd8dee9, metalness: 0.84, roughness: 0.24 });
    var beadBlastMat = mat({ color: 0xdbe2ea, metalness: 0.72, roughness: 0.38 });
    var machinedSilverMat = mat({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
    var blackSteelMat = mat({ color: 0x161920, metalness: 0.68, roughness: 0.34 });
    var polyDarkMat = mat({ color: 0x242830, metalness: 0.12, roughness: 0.62 });

    // Helper: rectangular-section swept bar (for A9638994 aluminium backbone)
    function buildRectBar(points, width, height, matRef) {
      var curve = new THREE.CatmullRomCurve3(points.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
      var shape = new THREE.Shape();
      var hw = width * 0.5;
      var hh = height * 0.5;
      shape.moveTo(-hw, -hh);
      shape.lineTo( hw, -hh);
      shape.lineTo( hw,  hh);
      shape.lineTo(-hw,  hh);
      shape.closePath();
      var geo = new THREE.ExtrudeGeometry(shape, { steps: 48, bevelEnabled: false, extrudePath: curve });
      return new THREE.Mesh(geo, matRef);
    }

    // 1. Left & Right CNC Mandrel-Bent Tubular Protection Loops (A9788193)
    // Calibrated from front view, Rally Pro side view, clay buck & microfiche:
    // Bottom-front flat tabs -> sweeps outward/upward hugging radiator -> upper corner ->
    // rearward along TIGER cowl -> rear-lower tie with slotted tab + 2-bolt clamp
    var gLoops = new THREE.Group();
    [-1, 1].forEach(function (side) {
      var loopPoints = [
        [ 0.86, -0.32, side * 0.11], // Flat tab interface at bottom-front bridge (part 2)
        [ 0.78, -0.34, side * 0.34], // Sweeps outward under radiator
        [ 0.58, -0.30, side * 0.56], // Outer-lower radiator corner
        [ 0.44,  0.34, side * 0.78], // Outer-upper corner beside white tank cowl (above fog light)
        [-0.04,  0.22, side * 0.74], // Rear-upper bend along TIGER side panel
        [ 0.08, -0.22, side * 0.58], // Drops down along rear edge of radiator shroud
        [-0.56, -0.26, side * 0.32]  // Rearward-inboard lower tie leg
      ];

      var mainTube = buildMandrelTube(loopPoints, 0.10, 0.032, 128, 16, brushedTubeMat);
      gLoops.add(mainTube);

      // Flat stamped mounting tab at bottom-front end (bolts onto part 2 bridge)
      var frontTab = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.016, 0.085), brushedTubeMat);
      frontTab.position.set(0.88, -0.32, side * 0.085);
      addCadEdges(frontTab, 25);
      gLoops.add(frontTab);

      // Slotted flat tab + 2-bolt split clamp (part 3) at rear-lower frame tie (no rubber boot)
      var rearTab = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.055), machinedSilverMat);
      rearTab.position.set(-0.60, -0.26, side * 0.32);
      addCadEdges(rearTab, 25);
      gLoops.add(rearTab);

      var splitClamp = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.068, 16).rotateX(Math.PI / 2),
        machinedSilverMat
      );
      splitClamp.position.set(-0.67, -0.26, side * 0.32);
      addCadEdges(splitClamp, 25);
      gLoops.add(splitClamp);

      [-0.022, 0.022].forEach(function (dz) {
        var cBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.09, 8), machinedSilverMat);
        cBolt.position.set(-0.67, -0.26, side * 0.32 + dz);
        gLoops.add(cBolt);
      });
    });
    partsMap['trm-loops'] = registerPart(root, gLoops, byId['trm-loops']);

    // 2. Central Front Bridge Bracket (Part 2 in microfiche)
    var gBridge = new THREE.Group();
    var bridgeBase = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.022, 0.24), blackSteelMat);
    bridgeBase.position.set(0.88, -0.305, 0);
    addCadEdges(bridgeBase, 24);
    gBridge.add(bridgeBase);

    [-1, 1].forEach(function (side) {
      var bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.042, 8), machinedSilverMat);
      bolt.position.set(0.88, -0.315, side * 0.085);
      gBridge.add(bolt);
    });

    var gussetShape = new THREE.Shape();
    gussetShape.moveTo(-0.11, 0.0);
    gussetShape.lineTo( 0.11, 0.0);
    gussetShape.lineTo( 0.065, 0.20);
    gussetShape.lineTo( 0.058, 0.40);
    gussetShape.lineTo(-0.058, 0.40);
    gussetShape.lineTo(-0.065, 0.20);
    gussetShape.closePath();

    var gussetGeo = new THREE.ExtrudeGeometry(gussetShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2
    });
    gussetGeo.rotateY(Math.PI / 2);
    var gusset = new THREE.Mesh(gussetGeo, blackSteelMat);
    gusset.position.set(0.85, -0.30, 0);
    gusset.rotation.z = 0.32;
    addCadEdges(gusset, 24);
    gBridge.add(gusset);

    [-1, 1].forEach(function (side) {
      var ear = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.095, 0.016), blackSteelMat);
      ear.position.set(0.65, 0.10, side * 0.055);
      ear.rotation.z = 0.18;
      addCadEdges(ear, 24);
      gBridge.add(ear);
    });

    [
      [0.69, 0.075],
      [0.60, 0.13]
    ].forEach(function (xy) {
      var crossBolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.14, 10).rotateX(Math.PI / 2),
        machinedSilverMat
      );
      crossBolt.position.set(xy[0], xy[1], 0);
      gBridge.add(crossBolt);
    });
    partsMap['trm-bridge'] = registerPart(root, gBridge, byId['trm-bridge']);

    // 3. Upper Trellis Frame Mounting Struts & Machined Eye Bosses (Part 8)
    var gStruts = new THREE.Group();
    [-1, 1].forEach(function (side) {
      var strutPoints = [
        [ 0.42, 0.34, side * 0.76],
        [ 0.08, 0.36, side * 0.48],
        [-0.44, 0.40, side * 0.28]
      ];
      var strutTube = buildMandrelTube(strutPoints, 0.09, 0.026, 48, 14, brushedTubeMat);
      gStruts.add(strutTube);

      // Machined cylindrical eye boss at trellis frame mount (from Hinckley fitment photo)
      var boss = new THREE.Mesh(
        new THREE.CylinderGeometry(0.046, 0.046, 0.068, 20).rotateX(Math.PI / 2),
        machinedSilverMat
      );
      boss.position.set(-0.46, 0.40, side * 0.28);
      addCadEdges(boss, 26);
      gStruts.add(boss);

      var bossBolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.098, 10).rotateX(Math.PI / 2),
        machinedSilverMat
      );
      bossBolt.position.set(-0.46, 0.40, side * 0.29);
      gStruts.add(bossBolt);
    });
    partsMap['trm-struts'] = registerPart(root, gStruts, byId['trm-struts']);

    // 4. Enduro Handguards — Black (A9638994)
    // Calibrated to approved assembled handguard render (7C437388-58F5-40B0-B863-4DBDAFD8BD76.png):
    // Textured dark polymer shield sitting cleanly in front of the rectangular bead-blasted aluminium
    // backbone (zero mesh clash), stepped bar-end spacer with single outside-in bolt, clean solid
    // bolted inboard tip, and symmetric CNC-forged Y-clip with crisp semicircular U-saddle.
    var shieldPolyMat = mat({ color: 0x323740, metalness: 0.08, roughness: 0.72 });

    function buildFacetedShieldGeo(side) {
      // Positioned cleanly in front (+X) of the aluminium backbone bar along the entire span
      var stations = [
        { z: 0.00, x: 0.060, yBot: -0.044, yMid: -0.018, yCrease: 0.006, yTop: 0.044 },
        { z: 0.11, x: 0.094, yBot: -0.056, yMid: -0.022, yCrease: 0.014, yTop: 0.058 },
        { z: 0.19, x: 0.112, yBot: -0.068, yMid: -0.026, yCrease: 0.022, yTop: 0.106 },
        { z: 0.32, x: 0.110, yBot: -0.074, yMid: -0.028, yCrease: 0.026, yTop: 0.114 },
        { z: 0.41, x: 0.076, yBot: -0.062, yMid: -0.022, yCrease: 0.020, yTop: 0.096 },
        { z: 0.45, x: 0.038, yBot: -0.036, yMid: -0.012, yCrease: 0.010, yTop: 0.060 }
      ];

      var thick = 0.009;
      var frontGrid = [];
      var backGrid = [];

      stations.forEach(function (st) {
        var sz = side * st.z;
        var fRow = [
          [st.x - 0.022, st.yBot,    sz],
          [st.x - 0.002, st.yMid,    sz],
          [st.x + 0.018, st.yCrease, sz],
          [st.x - 0.028, st.yTop,    sz]
        ];
        var bRow = fRow.map(function (pt, rIdx) {
          var zInset = (st.z === 0) ? 0 : (st.z >= 0.44 ? -side * 0.005 : 0);
          var xOff = (rIdx === 3) ? -0.007 : -thick;
          return [pt[0] + xOff, pt[1], pt[2] + zInset];
        });
        frontGrid.push(fRow);
        backGrid.push(bRow);
      });

      var positions = [];
      function pushTri(a, b, c) {
        if (side > 0) {
          positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
        } else {
          positions.push(a[0], a[1], a[2], c[0], c[1], c[2], b[0], b[1], b[2]);
        }
      }
      function pushQuad(p00, p10, p11, p01) {
        pushTri(p00, p10, p11);
        pushTri(p00, p11, p01);
      }

      var nS = stations.length;
      var nR = 4;
      for (var i = 0; i < nS - 1; i++) {
        for (var j = 0; j < nR - 1; j++) {
          pushQuad(frontGrid[i][j], frontGrid[i + 1][j], frontGrid[i + 1][j + 1], frontGrid[i][j + 1]);
          pushQuad(backGrid[i][j], backGrid[i][j + 1], backGrid[i + 1][j + 1], backGrid[i + 1][j]);
        }
        pushQuad(frontGrid[i][3], frontGrid[i + 1][3], backGrid[i + 1][3], backGrid[i][3]);
        pushQuad(backGrid[i][0], backGrid[i + 1][0], frontGrid[i + 1][0], frontGrid[i][0]);
      }
      for (var k = 0; k < nR - 1; k++) {
        pushQuad(backGrid[0][k], backGrid[0][k + 1], frontGrid[0][k + 1], frontGrid[0][k]);
        pushQuad(frontGrid[nS - 1][k], frontGrid[nS - 1][k + 1], backGrid[nS - 1][k + 1], backGrid[nS - 1][k]);
      }

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.computeVertexNormals();
      return geo;
    }

    function buildYClipGeo(len) {
      // Vertical forged Y-clip in local (u -> +X, v -> +Y, depth -> Z):
      // u = 0 is the rounded bolted tip; u = len is the center of the semicircular handlebar U-saddle
      var rTip = 0.013;
      var rBar = 0.021;
      var rEar = 0.036;
      var uFace = len - 0.002; // leaves clean air gap before C-clamp
      var s = new THREE.Shape();
      s.absarc(0, 0, rTip, Math.PI * 0.5, Math.PI * 1.5, false); // rounded bolted tip (-u)
      s.quadraticCurveTo(len * 0.45, -0.010, len - 0.034, -rEar);
      s.lineTo(uFace, -rEar);
      s.lineTo(uFace, -rBar);
      s.absarc(len, 0, rBar, -Math.PI * 0.5, Math.PI * 0.5, true); // crisp semicircular U-cutout
      s.lineTo(uFace, rEar);
      s.lineTo(len - 0.034, rEar);
      s.quadraticCurveTo(len * 0.45, 0.010, 0, rTip);
      s.closePath();

      var geo = new THREE.ExtrudeGeometry(s, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.002,
        bevelSize: 0.002,
        bevelSegments: 2
      });
      // Keep (u, v) vertical in X-Y plane, centered along Z
      geo.translate(0, 0, -0.008);
      return geo;
    }

    function buildCClampGeo(len) {
      // Matching vertical 2-bolt split C-clamp cap separated by a visible air gap from the Y-clip
      var u0 = len + 0.009;
      var rBar = 0.021;
      var rEar = 0.036;
      var s = new THREE.Shape();
      s.moveTo(u0, -rEar);
      s.lineTo(len + 0.021, -rEar);
      s.lineTo(len + 0.027, -0.024);
      s.quadraticCurveTo(len + 0.038, 0, len + 0.027, 0.024);
      s.lineTo(len + 0.021, rEar);
      s.lineTo(u0, rEar);
      s.lineTo(u0, rBar);
      s.absarc(len, 0, rBar, Math.PI * 0.5, -Math.PI * 0.5, true);
      s.closePath();

      var geo = new THREE.ExtrudeGeometry(s, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.002,
        bevelSize: 0.002,
        bevelSegments: 2
      });
      geo.translate(0, 0, -0.008);
      return geo;
    }

    var gHandguards = new THREE.Group();
    [-1, 1].forEach(function (side) {
      var unit = new THREE.Group();
      unit.position.set(0.05, 0.92, side * 0.42);
      unit.rotation.y = side * -0.20;

      // A. Textured dark polymer deflector shield + recessed socket screws + subtle triangle emblem
      var shieldGeo = buildFacetedShieldGeo(side);
      var shieldMesh = new THREE.Mesh(shieldGeo, shieldPolyMat);
      addCadEdges(shieldMesh, 22, 0x475569, 0.24);
      unit.add(shieldMesh);

      var emblemGeo = new THREE.RingGeometry(0.014, 0.018, 3);
      var emblem = new THREE.Mesh(emblemGeo, mat({ color: 0x1e222a, metalness: 0.1, roughness: 0.85 }));
      emblem.position.set(0.104, 0.048, side * 0.28);
      emblem.rotation.y = Math.PI / 2;
      emblem.rotation.z = Math.PI / 6;
      unit.add(emblem);

      [
        [0.094, 0.13],
        [0.108, 0.30]
      ].forEach(function (xz) {
        var pocket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.012, 0.004, 14).rotateZ(Math.PI / 2),
          mat({ color: 0x1a1d24, metalness: 0.1, roughness: 0.85 })
        );
        pocket.position.set(xz[0] - 0.001, -0.024, side * xz[1]);
        unit.add(pocket);

        var screw = new THREE.Mesh(
          new THREE.CylinderGeometry(0.008, 0.008, 0.006, 10).rotateZ(Math.PI / 2),
          machinedSilverMat
        );
        screw.position.set(xz[0] + 0.001, -0.024, side * xz[1]);
        unit.add(screw);
      });

      // B. Rectangular-section bead-blasted aluminium backbone bar (cleanly behind shield, solid inboard tip)
      var backbonePts = [
        [ 0.006, -0.022, side * -0.085],
        [ 0.044, -0.022, side *  0.14 ],
        [ 0.052, -0.020, side *  0.34 ],
        [ 0.006, -0.006, side *  0.462],
        [-0.108,  0.008, side *  0.458],
        [-0.195,  0.014, side *  0.425]
      ];
      var backbone = buildRectBar(backbonePts, 0.022, 0.018, beadBlastMat);
      addCadEdges(backbone, 28, 0x94a3b8, 0.22);
      unit.add(backbone);

      var solidTip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 0.018, 16),
        beadBlastMat
      );
      solidTip.position.set(0.006, -0.022, side * -0.085);
      unit.add(solidTip);

      // Machined cylindrical bar-end boss + stepped inboard spacer + single outside-in bolt
      var barEndBoss = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.026, 0.036, 20).rotateX(Math.PI / 2),
        beadBlastMat
      );
      barEndBoss.position.set(-0.195, 0.014, side * 0.425);
      addCadEdges(barEndBoss, 26);
      unit.add(barEndBoss);

      var spacerOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.016, 18).rotateX(Math.PI / 2),
        machinedSilverMat
      );
      spacerOuter.position.set(-0.195, 0.014, side * 0.398);
      addCadEdges(spacerOuter, 26);
      unit.add(spacerOuter);

      var spacerInner = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.014, 16).rotateX(Math.PI / 2),
        machinedSilverMat
      );
      spacerInner.position.set(-0.195, 0.014, side * 0.384);
      unit.add(spacerInner);

      // Single socket-head bolt entering from the outside in (flush on outer face of boss)
      var barEndBoltHead = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.008, 12).rotateX(Math.PI / 2),
        machinedSilverMat
      );
      barEndBoltHead.position.set(-0.195, 0.014, side * 0.443);
      unit.add(barEndBoltHead);

      // C. Compact vertical forged Y-clip bolted to the rear face of the solid inboard bar tip + separated 2-bolt C-clamp
      var pTipClip = new THREE.Vector3(-0.024, -0.022, side * -0.085);
      var pBar = new THREE.Vector3(-0.125, -0.002, side * -0.175);
      var dirVec = pBar.clone().sub(pTipClip);
      var yClipLen = dirVec.length();

      var xAxis = dirVec.clone().normalize();
      var zAxis = new THREE.Vector3().crossVectors(xAxis, new THREE.Vector3(0, 1, 0)).normalize();
      var yAxis = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();
      var clipBasis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);

      var clipAssembly = new THREE.Group();
      clipAssembly.position.copy(pTipClip);
      clipAssembly.quaternion.setFromRotationMatrix(clipBasis);

      var yClip = new THREE.Mesh(buildYClipGeo(yClipLen), beadBlastMat);
      addCadEdges(yClip, 26, 0x94a3b8, 0.22);
      clipAssembly.add(yClip);

      var cClamp = new THREE.Mesh(buildCClampGeo(yClipLen), beadBlastMat);
      addCadEdges(cClamp, 26, 0x94a3b8, 0.22);
      clipAssembly.add(cClamp);

      [-0.0285, 0.0285].forEach(function (vy) {
        var boltShank = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0045, 0.0045, 0.052, 10).rotateZ(Math.PI / 2),
          machinedSilverMat
        );
        boltShank.position.set(yClipLen + 0.003, vy, 0);
        clipAssembly.add(boltShank);

        var boltCap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0085, 0.0085, 0.007, 12).rotateZ(Math.PI / 2),
          machinedSilverMat
        );
        boltCap.position.set(yClipLen + 0.027, vy, 0);
        clipAssembly.add(boltCap);

        var hexSocket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0042, 0.0042, 0.002, 6).rotateZ(Math.PI / 2),
          mat({ color: 0x1a1d24, metalness: 0.2, roughness: 0.85 })
        );
        hexSocket.position.set(yClipLen + 0.0308, vy, 0);
        clipAssembly.add(hexSocket);

        var clampNut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0075, 0.0075, 0.006, 6).rotateZ(Math.PI / 2),
          machinedSilverMat
        );
        clampNut.position.set(yClipLen - 0.024, vy, 0);
        clipAssembly.add(clampNut);
      });

      unit.add(clipAssembly);

      // D. Horizontal rear-face fixing attaching the Y-clip to the rear (-X) face of the main bar
      var tipSpacer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.006, 16).rotateZ(Math.PI / 2),
        machinedSilverMat
      );
      tipSpacer.position.set(-0.009, -0.022, side * -0.085);
      addCadEdges(tipSpacer, 26);
      unit.add(tipSpacer);

      var fixingShank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 0.056, 12).rotateZ(Math.PI / 2),
        machinedSilverMat
      );
      fixingShank.position.set(-0.008, -0.022, side * -0.085);
      unit.add(fixingShank);

      var fixingCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.006, 14).rotateZ(Math.PI / 2),
        machinedSilverMat
      );
      fixingCap.position.set(0.021, -0.022, side * -0.085);
      addCadEdges(fixingCap, 26);
      unit.add(fixingCap);

      var fixingHex = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0052, 0.0052, 0.002, 6).rotateZ(Math.PI / 2),
        mat({ color: 0x1a1d24, metalness: 0.2, roughness: 0.85 })
      );
      fixingHex.position.set(0.0242, -0.022, side * -0.085);
      unit.add(fixingHex);

      var fixingNut = new THREE.Mesh(
        new THREE.CylinderGeometry(0.010, 0.010, 0.006, 6).rotateZ(Math.PI / 2),
        machinedSilverMat
      );
      fixingNut.position.set(-0.038, -0.022, side * -0.085);
      unit.add(fixingNut);

      gHandguards.add(unit);
    });
    partsMap['trm-handguards'] = registerPart(root, gHandguards, byId['trm-handguards']);

    return { group: root, partsMap: partsMap, animators: [] };
  }



  // ── 3. Autosub Long Range 6000 ("Boaty McBoatface") — Stern Drive & Actuators ──
  function buildNocAuv(assyMeta) {
    var root = new THREE.Group();
    var partsMap = {};
    var animators = [];
    var byId = {};
    assyMeta.parts.forEach(function (p) { byId[p.id] = p; });

    // 1. Yellow ALR 6000 Hull + Dorsal Tower + Nose Sensor Fairings (+X = Bow, -X = Stern)
    var gHull = new THREE.Group();
    var yellowMat = mat({ color: 0xeab308, metalness: 0.25, roughness: 0.34 });
    var darkTrimMat = mat({ color: 0x181b22, metalness: 0.45, roughness: 0.42 });

    // Main cylindrical mid-body
    var midBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 2.35, 40).rotateZ(Math.PI / 2),
      yellowMat
    );
    midBody.position.x = 0.25;
    addCadEdges(midBody, 32, 0xfef08a, 0.22);
    gHull.add(midBody);

    // Streamlined nose dome (+X)
    var nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.5).rotateZ(-Math.PI / 2),
      yellowMat
    );
    nose.scale.set(1.45, 1.0, 1.0);
    nose.position.x = 1.42;
    gHull.add(nose);

    // Forward acoustic/sensor cheek pods on bow
    [-1, 1].forEach(function (side) {
      var cheek = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), yellowMat);
      cheek.scale.set(1.5, 0.85, 0.85);
      cheek.position.set(1.58, -0.05, side * 0.44);
      gHull.add(cheek);
    });

    // Tapered tail cone (-X)
    var tailCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.48, 1.05, 36).rotateZ(Math.PI / 2),
      yellowMat
    );
    tailCone.position.x = -1.45;
    addCadEdges(tailCone, 32, 0xfef08a, 0.2);
    gHull.add(tailCone);

    // Dorsal comms/recovery tower
    var tower = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.11), yellowMat);
    tower.position.set(-0.65, 0.62, 0);
    addCadEdges(tower, 25);
    gHull.add(tower);

    var towerCap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.12), darkTrimMat);
    towerCap.position.set(-0.65, 0.86, 0);
    gHull.add(towerCap);

    partsMap['noc-hull'] = registerPart(root, gHull, byId['noc-hull']);

    // 2. Rear Titanium Propulsion Housing & Magnetic Coupling (at stern: x = -1.52)
    var gMag = new THREE.Group();
    gMag.position.x = -1.52;
    var tiHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.68, 32).rotateZ(Math.PI / 2),
      mat({ color: 0x94a3b8, metalness: 0.86, roughness: 0.24 })
    );
    addCadEdges(tiHousing, 28);
    gMag.add(tiHousing);

    var magRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.18, 28).rotateZ(Math.PI / 2),
      mat({ color: 0xe0b462, metalness: 0.84, roughness: 0.22 })
    );
    magRing.position.x = -0.36;
    addCadEdges(magRing, 28);
    gMag.add(magRing);
    partsMap['noc-mag'] = registerPart(root, gMag, byId['noc-mag']);

    // 3. Stern-Mounted High-Efficiency AUV Propeller (at tail tip: x = -2.18)
    var gProp = new THREE.Group();
    gProp.position.x = -2.18;
    var propHub = new THREE.Group();
    var spinner = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.28, 24).rotateZ(Math.PI / 2),
      mat({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.2 })
    );
    spinner.position.x = -0.12;
    propHub.add(spinner);

    for (var b = 0; b < 3; b++) {
      var blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 0.44, 0.09),
        mat({ color: 0x38bdf8, metalness: 0.72, roughness: 0.25 })
      );
      blade.position.y = 0.24;
      blade.rotation.y = 0.45;
      var piv = new THREE.Group();
      piv.rotation.x = (b / 3) * Math.PI * 2;
      piv.add(blade);
      propHub.add(piv);
    }
    gProp.add(propHub);
    partsMap['noc-prop'] = registerPart(root, gProp, byId['noc-prop']);

    // 4. Rear Cruciform Tail Fins & Oil-Filled Servo Actuators (at stern: x = -1.72)
    var gFins = new THREE.Group();
    gFins.position.x = -1.72;
    var actuatorManifold = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.34, 0.34),
      mat({ color: 0x1e293b, metalness: 0.78, roughness: 0.28 })
    );
    addCadEdges(actuatorManifold, 25);
    gFins.add(actuatorManifold);

    var finPivots = [];
    // Upper vertical, lower vertical, port horizontal, starboard horizontal
    [
      { rotX: 0, h: 0.56, yOff: 0.46, color: 0x181b22 },
      { rotX: Math.PI, h: 0.44, yOff: 0.40, color: 0x181b22 },
      { rotX: Math.PI / 2, h: 0.48, yOff: 0.42, color: 0x34d399 },
      { rotX: -Math.PI / 2, h: 0.48, yOff: 0.42, color: 0x34d399 }
    ].forEach(function (cfg) {
      var fp = new THREE.Group();
      fp.rotation.x = cfg.rotX;
      var fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, cfg.h, 0.032),
        mat({ color: cfg.color, metalness: 0.38, roughness: 0.36 })
      );
      fin.position.y = cfg.yOff;
      addCadEdges(fin, 25);
      fp.add(fin);
      gFins.add(fp);
      finPivots.push(fp);
    });
    partsMap['noc-fins'] = registerPart(root, gFins, byId['noc-fins']);

    animators.push(function (t) {
      magRing.rotation.x = t * 4.5;
      propHub.rotation.x = t * 4.5;
      var sweep = Math.sin(t * 1.4) * 0.24;
      finPivots.forEach(function (fp) { fp.rotation.y = sweep; });
    });

    return { group: root, partsMap: partsMap, animators: animators };
  }

  // ── 4. Modular Tilt-Tail Tricopter UAV (CAD, Benchtop & Underslung Payload Release) ──
  function buildTricopter(assyMeta) {
    var root = new THREE.Group();
    var partsMap = {};
    var animators = [];
    var byId = {};
    assyMeta.parts.forEach(function (p) { byId[p.id] = p; });

    var cfMat = mat({ color: 0x1a1e26, metalness: 0.42, roughness: 0.36 });
    var cfArmMat = mat({ color: 0x222834, metalness: 0.46, roughness: 0.34 });
    var silverMat = mat({ color: 0xdbe2ea, metalness: 0.88, roughness: 0.22 });
    var greenPrintMat = mat({ color: 0x22a35a, metalness: 0.18, roughness: 0.46 });
    var orangePrintMat = mat({ color: 0xd96b27, metalness: 0.2, roughness: 0.44 });
    var goldMotorMat = mat({ color: 0xe0b462, metalness: 0.85, roughness: 0.24 });
    var bladeMat = mat({ color: 0x14171d, metalness: 0.35, roughness: 0.32 });

    // 1. Central Avionics Sandwich Frame, Standoffs, Battery & Landing Skids
    var gHub = new THREE.Group();
    [0.10, -0.08].forEach(function (py) {
      var plate = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.026, 0.50), cfMat);
      plate.position.y = py;
      addCadEdges(plate, 25);
      gHub.add(plate);
    });

    [-0.50, 0.0, 0.50].forEach(function (sx) {
      [-0.21, 0.21].forEach(function (sz) {
        var standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.18, 10), silverMat);
        standoff.position.set(sx, 0.01, sz);
        gHub.add(standoff);
      });
    });

    var batt = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.28), mat({ color: 0xcbd5e1, metalness: 0.25, roughness: 0.42 }));
    batt.position.set(-0.04, 0.01, 0);
    addCadEdges(batt, 26);
    gHub.add(batt);

    var xt60 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.07), mat({ color: 0xeab308, metalness: 0.2, roughness: 0.45 }));
    xt60.position.set(-0.62, 0.02, 0.06);
    gHub.add(xt60);

    var fcBoard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.28), mat({ color: 0x0f172a, metalness: 0.4, roughness: 0.35 }));
    fcBoard.position.set(0.22, 0.14, 0);
    addCadEdges(fcBoard, 24, 0x38bdf8, 0.35);
    gHub.add(fcBoard);

    var fcLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.02, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    fcLed.position.set(0.22, 0.168, 0);
    gHub.add(fcLed);

    var rxBoard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.18), mat({ color: 0x1e293b, metalness: 0.4, roughness: 0.4 }));
    rxBoard.position.set(-0.22, 0.135, -0.06);
    addCadEdges(rxBoard, 24);
    gHub.add(rxBoard);

    // Underslung green 3D-printed base tray + front/rear skid blocks
    var cradle = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.035, 0.46), greenPrintMat);
    cradle.position.set(0, -0.105, 0);
    gHub.add(cradle);

    [-0.54, 0.54].forEach(function (lx) {
      var skidBlock = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.18), greenPrintMat);
      skidBlock.position.set(lx, -0.17, 0);
      addCadEdges(skidBlock, 25);
      gHub.add(skidBlock);
    });

    partsMap['tri-hub'] = registerPart(root, gHub, byId['tri-hub']);

    // 2. Forward Swept Square Carbon Booms & Counter-Rotating Propulsion Pods
    var gFront = new THREE.Group();
    var rotorDiscs = [];
    [-1, 1].forEach(function (side) {
      var boom = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.055, 0.055), cfArmMat);
      boom.position.set(0.68, -0.02, side * 0.62);
      boom.rotation.y = side * -0.76;
      addCadEdges(boom, 25);
      gFront.add(boom);

      // Green 3D-printed angled arm-root gusset on underside
      var armSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.065, 0.10), greenPrintMat);
      armSleeve.position.set(0.28, -0.085, side * 0.26);
      armSleeve.rotation.y = side * -0.76;
      gFront.add(armSleeve);

      var tipX = 1.18;
      var tipZ = side * 1.10;

      var mountPad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 20), cfMat);
      mountPad.position.set(tipX, 0.015, tipZ);
      gFront.add(mountPad);

      var motorBase = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.045, 22), mat({ color: 0x111318, metalness: 0.75, roughness: 0.28 }));
      motorBase.position.set(tipX, 0.055, tipZ);
      gFront.add(motorBase);

      var motorBell = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.075, 22), goldMotorMat);
      motorBell.position.set(tipX, 0.11, tipZ);
      gFront.add(motorBell);

      var propGrp = new THREE.Group();
      propGrp.position.set(tipX, 0.16, tipZ);
      var propHub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.035, 14), silverMat);
      propGrp.add(propHub);
      [-1, 1].forEach(function (bDir) {
        var blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.010, 0.075), bladeMat);
        blade.position.set(bDir * 0.24, 0, 0);
        blade.rotation.x = bDir * 0.18;
        addCadEdges(blade, 25, 0x475569, 0.3);
        propGrp.add(blade);
      });
      gFront.add(propGrp);
      rotorDiscs.push(propGrp);
    });
    partsMap['tri-front'] = registerPart(root, gFront, byId['tri-front']);

    // 3. Rear Carbon Tail Boom, Pushrod Linkage & Orange/Green Tilt-Rotor Yoke
    var gTail = new THREE.Group();
    var tailBoom = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.055, 0.055), cfArmMat);
    tailBoom.position.set(-0.98, -0.02, 0);
    addCadEdges(tailBoom, 25);
    gTail.add(tailBoom);

    var yawServo = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.08), mat({ color: 0x1e293b, metalness: 0.45, roughness: 0.4 }));
    yawServo.position.set(-0.34, -0.06, 0.18);
    gTail.add(yawServo);

    var pushrod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.32, 8).rotateZ(Math.PI / 2), silverMat);
    pushrod.position.set(-1.02, -0.03, 0.13);
    gTail.add(pushrod);

    var orangeYoke = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.16), orangePrintMat);
    orangeYoke.position.set(-1.72, -0.01, 0);
    addCadEdges(orangeYoke, 25);
    gTail.add(orangeYoke);

    var tiltPivot = new THREE.Group();
    tiltPivot.position.set(-1.72, 0.05, 0);

    var greenCradle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.13), greenPrintMat);
    greenCradle.position.y = 0.02;
    addCadEdges(greenCradle, 25);
    tiltPivot.add(greenCradle);

    var tailMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.10, 22), goldMotorMat);
    tailMotor.position.y = 0.11;
    tiltPivot.add(tailMotor);

    var tailPropGrp = new THREE.Group();
    tailPropGrp.position.y = 0.18;
    var tailPropHub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.035, 14), silverMat);
    tailPropGrp.add(tailPropHub);
    [-1, 1].forEach(function (bDir) {
      var blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.010, 0.075), bladeMat);
      blade.position.set(bDir * 0.24, 0, 0);
      blade.rotation.x = bDir * 0.18;
      addCadEdges(blade, 25, 0x475569, 0.3);
      tailPropGrp.add(blade);
    });
    tiltPivot.add(tailPropGrp);

    gTail.add(tiltPivot);
    partsMap['tri-tail'] = registerPart(root, gTail, byId['tri-tail']);

    // 4. Underslung Servo-Actuated Payload Release Mechanism (from bottom build photo)
    var gPayload = new THREE.Group();
    var spine = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 0.14), greenPrintMat);
    spine.position.set(-0.02, -0.145, 0);
    addCadEdges(spine, 25);
    gPayload.add(spine);

    [-0.045, 0.045].forEach(function (lz) {
      var lug = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 0.022), greenPrintMat);
      lug.position.set(0.18, -0.195, lz);
      gPayload.add(lug);
    });

    var servoMount = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.085, 0.12), greenPrintMat);
    servoMount.position.set(-0.22, -0.155, 0.155);
    addCadEdges(servoMount, 24);
    gPayload.add(servoMount);

    var dropServo = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.065, 0.085), mat({ color: 0x111318, metalness: 0.35, roughness: 0.45 }));
    dropServo.position.set(-0.22, -0.165, 0.14);
    gPayload.add(dropServo);

    var camHorn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.014, 18).rotateX(Math.PI / 2),
      mat({ color: 0xfacc15, metalness: 0.25, roughness: 0.38 })
    );
    camHorn.position.set(-0.24, -0.195, 0.065);
    gPayload.add(camHorn);

    var latchPivot = new THREE.Group();
    latchPivot.position.set(0.18, -0.20, 0);
    var latchBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.020, 0.055), cfMat);
    latchBar.position.set(-0.22, 0, 0);
    addCadEdges(latchBar, 24, 0x94a3b8, 0.3);
    latchPivot.add(latchBar);
    gPayload.add(latchPivot);

    partsMap['tri-payload'] = registerPart(root, gPayload, byId['tri-payload']);

    animators.push(function (t) {
      rotorDiscs[0].rotation.y = t * 18;
      rotorDiscs[1].rotation.y = -t * 18;
      tailPropGrp.rotation.y = t * 18;
      var tiltAngle = Math.sin(t * 1.8) * 0.38;
      tiltPivot.rotation.x = tiltAngle;
      pushrod.position.x = -1.02 + tiltAngle * 0.06;

      var dropCycle = Math.max(0, Math.sin(t * 0.95) - 0.35) / 0.65;
      camHorn.rotation.z = dropCycle * 1.35;
      latchPivot.rotation.z = -dropCycle * 0.48;
    });

    return { group: root, partsMap: partsMap, animators: animators };
  }

  // ── 5. FSAE Carbon-Fibre Side Pods (Faithful CAD/CFD Profile + Venturi Airflow, No Cross-Rods) ──
  function buildFsaeSidepods(assyMeta) {
    var root = new THREE.Group();
    var partsMap = {};
    var animators = [];
    var byId = {};
    assyMeta.parts.forEach(function (p) { byId[p.id] = p; });

    var cfShellMat = mat({ color: 0x1c212b, metalness: 0.48, roughness: 0.32 });
    var bracketMat = mat({ color: 0xe0b462, metalness: 0.86, roughness: 0.24 });

    function buildSculptedPodGeo(side) {
      var stations = [
        { x:  1.16, zIn: 0.44, zOut: 1.08, yBot: -0.25, yTop: 0.42 },
        { x:  0.84, zIn: 0.44, zOut: 1.08, yBot: -0.25, yTop: 0.41 },
        { x:  0.42, zIn: 0.44, zOut: 1.03, yBot: -0.24, yTop: 0.33 },
        { x: -0.06, zIn: 0.44, zOut: 0.84, yBot: -0.22, yTop: 0.23 },
        { x: -0.56, zIn: 0.44, zOut: 0.80, yBot: -0.19, yTop: 0.22 },
        { x: -1.10, zIn: 0.44, zOut: 0.78, yBot: -0.13, yTop: 0.29 }
      ];

      var wall = 0.032;
      var outerGrid = [];
      var innerGrid = [];

      stations.forEach(function (st) {
        var zi = side * st.zIn;
        var zo = side * st.zOut;
        var ym = (st.yBot + st.yTop) * 0.5;
        var oRow = [
          [st.x, st.yBot, zi],
          [st.x, st.yBot + 0.03, zo - side * 0.04],
          [st.x, ym, zo + side * 0.025],
          [st.x, st.yTop - 0.04, zo - side * 0.04],
          [st.x, st.yTop, zi]
        ];
        var iRow = [
          [st.x, st.yBot + wall, zi + side * wall],
          [st.x, st.yBot + 0.03 + wall, zo - side * (0.04 + wall)],
          [st.x, ym, zo + side * (0.025 - wall)],
          [st.x, st.yTop - 0.04 - wall, zo - side * (0.04 + wall)],
          [st.x, st.yTop - wall, zi + side * wall]
        ];
        outerGrid.push(oRow);
        innerGrid.push(iRow);
      });

      var positions = [];
      function pushTri(a, b, c) {
        if (side > 0) {
          positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
        } else {
          positions.push(a[0], a[1], a[2], c[0], c[1], c[2], b[0], b[1], b[2]);
        }
      }
      function pushQuad(p00, p10, p11, p01) {
        pushTri(p00, p10, p11);
        pushTri(p00, p11, p01);
      }

      var nS = stations.length;
      var nR = 5;
      for (var i = 0; i < nS - 1; i++) {
        for (var j = 0; j < nR - 1; j++) {
          pushQuad(outerGrid[i][j], outerGrid[i + 1][j], outerGrid[i + 1][j + 1], outerGrid[i][j + 1]);
          pushQuad(innerGrid[i][j], innerGrid[i][j + 1], innerGrid[i + 1][j + 1], innerGrid[i + 1][j]);
        }
        pushQuad(outerGrid[i][4], outerGrid[i + 1][4], outerGrid[i + 1][0], outerGrid[i][0]);
      }

      for (var k = 0; k < nR - 1; k++) {
        pushQuad(outerGrid[0][k], outerGrid[0][k + 1], innerGrid[0][k + 1], innerGrid[0][k]);
        pushQuad(innerGrid[nS - 1][k], innerGrid[nS - 1][k + 1], outerGrid[nS - 1][k + 1], outerGrid[nS - 1][k]);
      }

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.computeVertexNormals();
      return geo;
    }

    // 1. Carbon-Fibre Outer Aerodynamic Shell + Hollow Venturi Channel + Short Inboard Mounting Tabs
    var gShell = new THREE.Group();
    [-1, 1].forEach(function (side) {
      var podMesh = new THREE.Mesh(buildSculptedPodGeo(side), cfShellMat);
      addCadEdges(podMesh, 22, 0x94a3b8, 0.28);
      gShell.add(podMesh);

      [-0.62, 0.62].forEach(function (bx) {
        var tab = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.05), bracketMat);
        tab.position.set(bx, -0.14, side * 0.42);
        addCadEdges(tab, 24);
        gShell.add(tab);
      });
    });
    partsMap['fsae-shell'] = registerPart(root, gShell, byId['fsae-shell']);

    // 3. Venturi Airflow Streamlines & Velocity-Accelerated Particles
    var gFlow = new THREE.Group();
    var flowParticles = [];
    [-1, 1].forEach(function (side) {
      [-0.08, 0.04, 0.16].forEach(function (yOff, idx) {
        var curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3( 1.55, yOff + 0.02, side * (0.72 + idx * 0.06)),
          new THREE.Vector3( 0.85, yOff,        side * (0.70 + idx * 0.04)),
          new THREE.Vector3(-0.08, yOff - 0.04, side * (0.58 + idx * 0.02)),
          new THREE.Vector3(-0.62, yOff - 0.01, side * (0.58 + idx * 0.02)),
          new THREE.Vector3(-1.45, yOff + 0.10, side * (0.60 + idx * 0.03))
        ]);

        var streamTube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 36, 0.009, 6, false),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
        );
        gFlow.add(streamTube);

        for (var p = 0; p < 4; p++) {
          var pMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
          var tracer = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), pMat);
          gFlow.add(tracer);
          flowParticles.push({
            mesh: tracer,
            mat: pMat,
            curve: curve,
            offset: (p / 4) + idx * 0.08
          });
        }
      });
    });
    partsMap['fsae-flow'] = registerPart(root, gFlow, byId['fsae-flow']);

    animators.push(function (t) {
      for (var i = 0; i < flowParticles.length; i++) {
        var fp = flowParticles[i];
        var raw = (t * 0.42 + fp.offset) % 1.0;
        // Monotonic Venturi velocity warp: particles visibly accelerate through the narrowed throat (raw ~ 0.5)
        var u = raw - 0.08 * Math.sin(raw * Math.PI * 2);
        var pos = fp.curve.getPointAt(u);
        fp.mesh.position.copy(pos);

        var throatFactor = Math.exp(-Math.pow((u - 0.52) / 0.22, 2));
        fp.mesh.scale.set(1.0 + throatFactor * 1.8, 1.0 - throatFactor * 0.25, 1.0 - throatFactor * 0.25);
        if (throatFactor > 0.72) {
          fp.mat.color.setHex(0xfacc15);
        } else if (throatFactor > 0.35) {
          fp.mat.color.setHex(0x34d399);
        } else {
          fp.mat.color.setHex(0x38bdf8);
        }
      }
    });

    return { group: root, partsMap: partsMap, animators: animators };
  }

  // ── 6. Trent XWB-84EP High-Bypass 3-Shaft Turbofan Cutaway & Cold-to-Hot Airflow ──
  function buildTrentXwb(assyMeta) {
    var root = new THREE.Group();
    var partsMap = {};
    var animators = [];
    var byId = {};
    assyMeta.parts.forEach(function (p) { byId[p.id] = p; });

    var nacelleSilverMat = mat({ color: 0x94a3b8, metalness: 0.78, roughness: 0.28, side: THREE.DoubleSide });
    var darkLinerMat = mat({ color: 0x1e2430, metalness: 0.45, roughness: 0.52, side: THREE.DoubleSide });
    var titaniumMat = mat({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.22 });
    var steelMat = mat({ color: 0x64748b, metalness: 0.82, roughness: 0.28, side: THREE.DoubleSide });
    var darkAlloyMat = mat({ color: 0x334155, metalness: 0.84, roughness: 0.26 });
    var goldSealMat = mat({ color: 0xe0b462, metalness: 0.80, roughness: 0.24 });

    // Cutaway arc: leave front-facing quadrant (+Z / +Y) open so internals are clearly visible
    var cutStart = Math.PI * 0.52;
    var cutLen = Math.PI * 1.42;

    // 1. Nose Spinner, Wide-Chord Swept Fan, OGVs & Cutaway Nacelle Fan Case (-X = Front)
    var gFan = new THREE.Group();
    var fanRotor = new THREE.Group();
    fanRotor.position.x = -1.62;

    // Black conical spinner with white spiral stripes
    var spinnerCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.36, 0.72, 32).rotateZ(Math.PI / 2),
      mat({ color: 0x0f1218, metalness: 0.35, roughness: 0.38 })
    );
    spinnerCone.position.x = -0.36;
    fanRotor.add(spinnerCone);

    for (var sp = 0; sp < 2; sp++) {
      var stripePts = [];
      for (var k = 0; k <= 16; k++) {
        var frac = k / 16;
        var sx = -0.66 + frac * 0.58;
        var sr = 0.03 + frac * 0.31;
        var sang = frac * Math.PI * 2.2 + sp * Math.PI;
        stripePts.push(new THREE.Vector3(sx, Math.cos(sang) * sr, Math.sin(sang) * sr));
      }
      var stripeCurve = new THREE.CatmullRomCurve3(stripePts);
      var stripeMesh = new THREE.Mesh(
        new THREE.TubeGeometry(stripeCurve, 20, 0.014, 6, false),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      fanRotor.add(stripeMesh);
    }

    var fanHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.36, 0.36, 32).rotateZ(Math.PI / 2),
      darkAlloyMat
    );
    fanHub.position.x = 0.14;
    fanRotor.add(fanHub);

    // 20 wide-chord swept titanium fan blades
    for (var fb = 0; fb < 20; fb++) {
      var bladePiv = new THREE.Group();
      bladePiv.rotation.x = (fb / 20) * Math.PI * 2;
      var blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.88, 0.024),
        titaniumMat
      );
      blade.position.set(0.10, 0.80, 0);
      blade.rotation.y = 0.54;
      blade.rotation.z = -0.10;
      addCadEdges(blade, 28, 0xe2e8f0, 0.25);
      bladePiv.add(blade);
      fanRotor.add(bladePiv);
    }
    gFan.add(fanRotor);

    // Cutaway outer nacelle & acoustic barrel
    var nacelleOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.36, 1.44, 1.56, 48, 1, true, cutStart, cutLen).rotateZ(Math.PI / 2),
      nacelleSilverMat
    );
    nacelleOuter.position.x = -1.32;
    addCadEdges(nacelleOuter, 30, 0xcbd5e1, 0.25);
    gFan.add(nacelleOuter);

    var nacelleInner = new THREE.Mesh(
      new THREE.CylinderGeometry(1.28, 1.32, 1.52, 48, 1, true, cutStart, cutLen).rotateZ(Math.PI / 2),
      darkLinerMat
    );
    nacelleInner.position.x = -1.32;
    gFan.add(nacelleInner);

    // Intake lip torus (cutaway arc)
    var intakeLip = new THREE.Mesh(
      new THREE.TorusGeometry(1.36, 0.055, 14, 48, cutLen).rotateY(Math.PI / 2),
      nacelleSilverMat
    );
    intakeLip.rotation.x = cutStart;
    intakeLip.position.x = -2.10;
    gFan.add(intakeLip);

    // Outlet Guide Vanes (OGVs) behind fan
    for (var ogv = 0; ogv < 24; ogv++) {
      var oAng = (ogv / 24) * Math.PI * 2;
      if (oAng > 0.15 && oAng < Math.PI * 0.55) continue; // keep cutaway window open
      var vane = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.72, 0.022),
        mat({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.32 })
      );
      vane.position.set(-0.96, Math.cos(oAng) * 0.90, Math.sin(oAng) * 0.90);
      vane.rotation.x = -oAng;
      vane.rotation.y = -0.18;
      gFan.add(vane);
    }

    // Lower radial drive strut & accessory gearbox hint
    var radialStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.92, 14), steelMat);
    radialStrut.position.set(-0.58, -0.92, 0);
    gFan.add(radialStrut);
    var gearbox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.34), darkAlloyMat);
    gearbox.position.set(-0.62, -1.42, 0);
    addCadEdges(gearbox, 25);
    gFan.add(gearbox);

    partsMap['xwb-fan'] = registerPart(root, gFan, byId['xwb-fan']);

    // 2. Multi-Stage Tapering IP/HP Axial Compressor (x = -1.18 to -0.05)
    var gComp = new THREE.Group();
    var compRotor = new THREE.Group();
    var compStages = 8;
    for (var st = 0; st < compStages; st++) {
      var sxPos = -1.10 + st * 0.14;
      var rHub = 0.38 - st * 0.015;
      var rTip = 0.62 - st * 0.025;
      var disc = new THREE.Mesh(
        new THREE.CylinderGeometry(rHub, rHub, 0.075, 28).rotateZ(Math.PI / 2),
        darkAlloyMat
      );
      disc.position.x = sxPos;
      compRotor.add(disc);

      var bCount = 22;
      var bLen = rTip - rHub;
      for (var cb = 0; cb < bCount; cb++) {
        var cAng = (cb / bCount) * Math.PI * 2;
        var cBlade = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, bLen, 0.014),
          titaniumMat
        );
        cBlade.position.set(sxPos, Math.cos(cAng) * (rHub + bLen * 0.5), Math.sin(cAng) * (rHub + bLen * 0.5));
        cBlade.rotation.x = -cAng;
        cBlade.rotation.y = 0.36;
        compRotor.add(cBlade);
      }
    }
    gComp.add(compRotor);

    // Cutaway tapering compressor casing
    var compCasing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.68, 1.18, 40, 1, true, cutStart, cutLen).rotateZ(Math.PI / 2),
      steelMat
    );
    compCasing.position.x = -0.60;
    addCadEdges(compCasing, 30);
    gComp.add(compCasing);
    partsMap['xwb-compressor'] = registerPart(root, gComp, byId['xwb-compressor']);

    // 3. Annular Combustor, Heat-Shield Tiles & Retention Studs (x = 0.05 to 0.68)
    var gCombustor = new THREE.Group();
    gCombustor.position.x = 0.36;

    var combOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.52, 0.62, 40, 1, true, cutStart, cutLen).rotateZ(Math.PI / 2),
      steelMat
    );
    addCadEdges(combOuter, 28);
    gCombustor.add(combOuter);

    // Glowing annular flame core ring
    var flameRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.39, 0.065, 14, 40).rotateY(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xff5500, transparent: true, opacity: 0.72 })
    );
    gCombustor.add(flameRing);

    for (var tIdx = 0; tIdx < 12; tIdx++) {
      var tAng = (tIdx / 12) * Math.PI * 2;
      if (tAng > 0.1 && tAng < Math.PI * 0.45) continue; // cutaway view into flame zone
      var tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.036, 0.18),
        mat({ color: 0xf97316, metalness: 0.42, roughness: 0.36, emissive: 0x7c2d12, emissiveIntensity: 0.5 })
      );
      tile.position.set(0, Math.cos(tAng) * 0.47, Math.sin(tAng) * 0.47);
      tile.rotation.x = -tAng;
      addCadEdges(tile, 25);
      gCombustor.add(tile);

      var stud = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 0.10, 8),
        titaniumMat
      );
      stud.position.set(0, Math.cos(tAng) * 0.54, Math.sin(tAng) * 0.54);
      stud.rotation.x = -tAng;
      gCombustor.add(stud);
    }
    partsMap['xwb-combustor'] = registerPart(root, gCombustor, byId['xwb-combustor']);

    // 4. HPT Abradable Tip Seals & Flaring Multi-Stage LPT Section (x = 0.72 to 2.15)
    var gTurbine = new THREE.Group();
    var turbRotor = new THREE.Group();

    // HPT stage + 6 flaring LPT stages
    var turbStages = [
      { x: 0.82, rHub: 0.30, rTip: 0.52, color: 0xf97316 },
      { x: 1.04, rHub: 0.34, rTip: 0.62, color: 0xef4444 },
      { x: 1.24, rHub: 0.36, rTip: 0.72, color: 0xe2e8f0 },
      { x: 1.44, rHub: 0.38, rTip: 0.82, color: 0xcbd5e1 },
      { x: 1.64, rHub: 0.40, rTip: 0.90, color: 0xcbd5e1 },
      { x: 1.84, rHub: 0.42, rTip: 0.96, color: 0x94a3b8 }
    ];

    turbStages.forEach(function (ts) {
      var tDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(ts.rHub, ts.rHub, 0.09, 28).rotateZ(Math.PI / 2),
        darkAlloyMat
      );
      tDisc.position.x = ts.x;
      turbRotor.add(tDisc);

      var tbLen = ts.rTip - ts.rHub;
      var tBladeMat = mat({ color: ts.color, metalness: 0.80, roughness: 0.26 });
      for (var tb = 0; tb < 24; tb++) {
        var tbAng = (tb / 24) * Math.PI * 2;
        var tBlade = new THREE.Mesh(
          new THREE.BoxGeometry(0.065, tbLen, 0.016),
          tBladeMat
        );
        tBlade.position.set(ts.x, Math.cos(tbAng) * (ts.rHub + tbLen * 0.5), Math.sin(tbAng) * (ts.rHub + tbLen * 0.5));
        tBlade.rotation.x = -tbAng;
        tBlade.rotation.y = -0.42;
        turbRotor.add(tBlade);
      }
    });
    gTurbine.add(turbRotor);

    // Gold HPT abradable tip-seal shroud segments
    for (var hs = 0; hs < 12; hs++) {
      var hAng = (hs / 12) * Math.PI * 2;
      if (hAng > 0.1 && hAng < Math.PI * 0.48) continue;
      var seg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.22), goldSealMat);
      seg.position.set(0.82, Math.cos(hAng) * 0.56, Math.sin(hAng) * 0.56);
      seg.rotation.x = -hAng;
      gTurbine.add(seg);
    }

    // Flaring cutaway LPT outer casing & rear exhaust frame
    var lptCone = new THREE.Mesh(
      new THREE.CylinderGeometry(1.04, 0.58, 1.24, 44, 1, true, cutStart, cutLen).rotateZ(Math.PI / 2),
      steelMat
    );
    lptCone.position.x = 1.38;
    addCadEdges(lptCone, 28, 0xcbd5e1, 0.28);
    gTurbine.add(lptCone);

    var aftFlange = new THREE.Mesh(
      new THREE.TorusGeometry(1.04, 0.045, 12, 44, cutLen).rotateY(Math.PI / 2),
      nacelleSilverMat
    );
    aftFlange.rotation.x = cutStart;
    aftFlange.position.x = 2.00;
    gTurbine.add(aftFlange);

    // Exhaust center plug cone
    var exhaustPlug = new THREE.Mesh(
      new THREE.ConeGeometry(0.40, 0.76, 28).rotateZ(-Math.PI / 2),
      darkAlloyMat
    );
    exhaustPlug.position.x = 2.26;
    gTurbine.add(exhaustPlug);

    partsMap['xwb-turbine'] = registerPart(root, gTurbine, byId['xwb-turbine']);

    // 5. Cold-to-Hot Airflow Streamlines (Cold Cyan Intake/Bypass -> Bright Red Post-Combustor)
    var gFlow = new THREE.Group();
    var flowParticles = [];

    // Bypass streamlines (stay cold cyan)
    [0.98, 0.22, -0.55, -2.4].forEach(function (ang, idx) {
      var rIn = 1.02;
      var rMid = 1.08;
      var byCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.55, Math.cos(ang) * rIn, Math.sin(ang) * rIn),
        new THREE.Vector3(-1.55, Math.cos(ang) * rMid, Math.sin(ang) * rMid),
        new THREE.Vector3(-0.55, Math.cos(ang) * rMid, Math.sin(ang) * rMid),
        new THREE.Vector3( 0.35, Math.cos(ang) * 1.12, Math.sin(ang) * 1.12)
      ]);

      var byTube = new THREE.Mesh(
        new THREE.TubeGeometry(byCurve, 32, 0.011, 6, false),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32 })
      );
      gFlow.add(byTube);

      for (var bp = 0; bp < 4; bp++) {
        var bMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        var bOrb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), bMat);
        gFlow.add(bOrb);
        flowParticles.push({
          mesh: bOrb,
          mat: bMat,
          curve: byCurve,
          offset: (bp / 4) + idx * 0.09,
          isCore: false,
          speed: 0.42
        });
      }
    });

    // Core streamlines: Cold Cyan (-2.55 to -0.05) -> Orange at Combustor (0.05..0.68) -> Bright Red (0.68..2.65)
    [0.85, 0.28, -0.35, -1.8].forEach(function (ang, idx) {
      var corePts = [
        new THREE.Vector3(-2.55, Math.cos(ang) * 0.56, Math.sin(ang) * 0.56),
        new THREE.Vector3(-1.55, Math.cos(ang) * 0.52, Math.sin(ang) * 0.52),
        new THREE.Vector3(-0.60, Math.cos(ang) * 0.48, Math.sin(ang) * 0.48),
        new THREE.Vector3( 0.36, Math.cos(ang) * 0.40, Math.sin(ang) * 0.40),
        new THREE.Vector3( 1.25, Math.cos(ang) * 0.54, Math.sin(ang) * 0.54),
        new THREE.Vector3( 2.05, Math.cos(ang) * 0.68, Math.sin(ang) * 0.68),
        new THREE.Vector3( 2.75, Math.cos(ang) * 0.62, Math.sin(ang) * 0.62)
      ];
      var coreCurve = new THREE.CatmullRomCurve3(corePts);

      // Build vertex-colored streamline tube (cold cyan -> orange -> bright red)
      var cGeo = new THREE.TubeGeometry(coreCurve, 56, 0.013, 6, false);
      var posAttr = cGeo.attributes.position;
      var colors = new Float32Array(posAttr.count * 3);
      var tmpColor = new THREE.Color();
      for (var vi = 0; vi < posAttr.count; vi++) {
        var vx = posAttr.getX(vi);
        if (vx < 0.0) {
          tmpColor.setHex(0x38bdf8); // Cold intake & compressor
        } else if (vx < 0.62) {
          var fHeat = vx / 0.62;
          tmpColor.setHex(0xf97316).lerp(new THREE.Color(0xff1e1e), fHeat); // Ignition in combustor
        } else {
          tmpColor.setHex(0xff1e1e); // Bright red hot-section & exhaust
        }
        colors[vi * 3] = tmpColor.r;
        colors[vi * 3 + 1] = tmpColor.g;
        colors[vi * 3 + 2] = tmpColor.b;
      }
      cGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      var coreTube = new THREE.Mesh(
        cGeo,
        new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.46 })
      );
      gFlow.add(coreTube);

      for (var cp = 0; cp < 6; cp++) {
        var cMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        var cOrb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), cMat);
        gFlow.add(cOrb);
        flowParticles.push({
          mesh: cOrb,
          mat: cMat,
          curve: coreCurve,
          offset: (cp / 6) + idx * 0.07,
          isCore: true,
          speed: 0.48
        });
      }
    });

    partsMap['xwb-flow'] = registerPart(root, gFlow, byId['xwb-flow']);

    animators.push(function (t) {
      fanRotor.rotation.x = t * 2.4;
      compRotor.rotation.x = t * 4.2;
      turbRotor.rotation.x = t * 4.8;
      flameRing.material.opacity = 0.62 + Math.sin(t * 9.0) * 0.14;

      for (var i = 0; i < flowParticles.length; i++) {
        var fp = flowParticles[i];
        var u = (t * fp.speed + fp.offset) % 1.0;
        var pos = fp.curve.getPointAt(u);
        fp.mesh.position.copy(pos);

        if (fp.isCore) {
          if (pos.x < 0.0) {
            fp.mat.color.setHex(0x38bdf8); // Cold cyan
            fp.mesh.scale.set(1.0, 1.0, 1.0);
          } else if (pos.x < 0.55) {
            fp.mat.color.setHex(0xf97316); // Combustor ignition orange
            fp.mesh.scale.set(1.35, 1.05, 1.05);
          } else {
            fp.mat.color.setHex(0xff1e1e); // Bright red post-combustor & exhaust
            fp.mesh.scale.set(2.1, 0.9, 0.9);
          }
        } else {
          fp.mat.color.setHex(0x38bdf8);
        }
      }
    });

    return { group: root, partsMap: partsMap, animators: animators };
  }

  // ── 7. Mini-ROV Systems Architecture ──
  function buildMiniRov(assyMeta) {
    var root = new THREE.Group();
    var partsMap = {};
    var animators = [];
    var byId = {};
    assyMeta.parts.forEach(function (p) { byId[p.id] = p; });

    var gFrame = new THREE.Group();
    [-1, 1].forEach(function (side) {
      var sidePlate = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.82, 0.05), mat({ color: 0x1e293b, metalness: 0.4, roughness: 0.45 }));
      sidePlate.position.set(0, 0, side * 0.52);
      addCadEdges(sidePlate, 25);
      gFrame.add(sidePlate);
    });
    var floatBlock = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.26, 0.96), mat({ color: 0x38bdf8, metalness: 0.2, roughness: 0.45 }));
    floatBlock.position.y = 0.42;
    addCadEdges(floatBlock, 25);
    gFrame.add(floatBlock);
    partsMap['rov-frame'] = registerPart(root, gFrame, byId['rov-frame']);

    var gEnc = new THREE.Group();
    var tube = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.15, 32).rotateZ(Math.PI / 2), acrylicMat(0xdbeafe, 0.32));
    addCadEdges(tube, 30);
    gEnc.add(tube);
    var dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI), acrylicMat(0xdbeafe, 0.36));
    dome.rotation.y = Math.PI / 2;
    dome.position.x = 0.58;
    gEnc.add(dome);
    partsMap['rov-enclosure'] = registerPart(root, gEnc, byId['rov-enclosure']);

    var gThr = new THREE.Group();
    var props = [];
    [
      [-0.45, -0.05, 0.62, 'x'],
      [-0.45, -0.05, -0.62, 'x'],
      [0.15, 0.12, 0.62, 'y'],
      [0.15, 0.12, -0.62, 'y']
    ].forEach(function (cfg) {
      var duct = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 24), mat({ color: 0xe0b462, metalness: 0.75, roughness: 0.28 }));
      if (cfg[3] === 'x') duct.rotation.z = Math.PI / 2;
      duct.position.set(cfg[0], cfg[1], cfg[2]);
      gThr.add(duct);

      var p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.015, 0.04), mat({ color: 0xf8fafc, metalness: 0.8, roughness: 0.2 }));
      p.position.set(cfg[0], cfg[1], cfg[2]);
      gThr.add(p);
      props.push({ mesh: p, axis: cfg[3] });
    });
    partsMap['rov-thrusters'] = registerPart(root, gThr, byId['rov-thrusters']);

    animators.push(function (t) {
      props.forEach(function (pr) {
        if (pr.axis === 'x') pr.mesh.rotation.x = t * 14;
        else pr.mesh.rotation.y = t * 14;
      });
    });

    return { group: root, partsMap: partsMap, animators: animators };
  }

  return {
    'rad-glider': buildRadGlider,
    'triumph-tiger': buildTriumphTiger,
    'noc-auv': buildNocAuv,
    'tricopter': buildTricopter,
    'fsae-sidepods': buildFsaeSidepods,
    'trent-xwb': buildTrentXwb,
    'mini-rov': buildMiniRov
  };
})();
