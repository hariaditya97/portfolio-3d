(function () {
  var DATA = window.PORTFOLIO_DATA;
  var BUILDERS = window.BUILDERS;

  if (typeof THREE === 'undefined' || !THREE.OrbitControls) {
    var fb = document.getElementById('webgl-fallback');
    if (fb) fb.classList.remove('hidden');
    return;
  }

  var state = {
    assyIndex: 0,
    selectedPartId: null,
    hoveredPartId: null,
    explodeTarget: 0,
    explodeCurrent: 0,
    viewMode: 'shaded',
    animateMotion: true,
    showPins: true,
    autoRotate: true,
    heroOpen: true,
    rpTab: 'overview',
    panelCollapsed: false
  };

  // ── Scene Setup (Jet-Black CAD Studio) ──
  var canvas = document.getElementById('cad-canvas');
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
  } catch (e) {
    document.getElementById('webgl-fallback').classList.remove('hidden');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050608);
  scene.fog = new THREE.FogExp2(0x050608, 0.028);

  var camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(4.5, 2.7, 5.1);

  var controls = new THREE.OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 1.6;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI * 0.88;

  (function setupStudioEnv() {
    if (!THREE.PMREMGenerator) return;
    var pmrem = new THREE.PMREMGenerator(renderer);
    var envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0a0c10);
    var panel1 = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 6),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide })
    );
    panel1.position.set(0, 7, 4);
    panel1.rotation.x = Math.PI / 2.6;
    envScene.add(panel1);
    var panel2 = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 5),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7, side: THREE.DoubleSide })
    );
    panel2.position.set(-6, 3, -4);
    panel2.rotation.y = Math.PI / 3;
    envScene.add(panel2);
    var rt = pmrem.fromScene(envScene, 0.04);
    scene.environment = rt.texture;
    pmrem.dispose();
  })();

  scene.add(new THREE.HemisphereLight(0xf1f5f9, 0x090a0f, 0.9));
  var keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(5.5, 7.5, 5.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 5;
  keyLight.shadow.camera.bottom = -5;
  scene.add(keyLight);

  var rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
  rimLight.position.set(-6, 3, -5);
  scene.add(rimLight);

  var fillLight = new THREE.DirectionalLight(0xe0b462, 0.5);
  fillLight.position.set(3, -3, -4);
  scene.add(fillLight);

  var grid = new THREE.GridHelper(18, 36, 0x262b36, 0x101318);
  grid.position.y = -1.65;
  scene.add(grid);

  var triad = new THREE.AxesHelper(0.65);
  triad.position.set(0, -1.64, 0);
  scene.add(triad);

  var assemblyRoot = new THREE.Group();
  scene.add(assemblyRoot);
  var activeBuilt = null;
  var pinElements = {};

  var camTween = {
    active: false,
    pos: new THREE.Vector3(),
    target: new THREE.Vector3()
  };
  var heroCamRadius = null;
  var heroCamTarget = new THREE.Vector3();
  var heroCamOffset = new THREE.Vector3();

  controls.addEventListener('start', function () {
    camTween.active = false;
  });

  function getActiveAssy() {
    return DATA.assemblies[state.assyIndex];
  }

  function tweenCameraTo(posArr, targetArr) {
    camTween.pos.set(posArr[0], posArr[1], posArr[2]);
    camTween.target.set(targetArr[0], targetArr[1], targetArr[2]);
    camTween.active = true;
  }

  function loadAssembly(index) {
    state.assyIndex = index;
    state.selectedPartId = null;
    state.hoveredPartId = null;
    state.explodeTarget = 0;
    state.explodeCurrent = 0;
    document.getElementById('explode-slider').value = '0';
    document.getElementById('explode-val').textContent = '0%';

    while (assemblyRoot.children.length > 0) {
      assemblyRoot.remove(assemblyRoot.children[0]);
    }

    var assy = getActiveAssy();
    var builderFn = BUILDERS[assy.id] || BUILDERS['rad-glider'];
    activeBuilt = builderFn(assy);
    assemblyRoot.add(activeBuilt.group);
    if (state.heroOpen) {
      assemblyRoot.scale.set(0.02, 0.02, 0.02);
    } else {
      assemblyRoot.scale.set(1, 1, 1);
    }

    state.rpTab = 'overview';
    updateRpTabButtons();
    var projIndexEl = document.getElementById('projects-index');
    if (projIndexEl) projIndexEl.textContent = '0' + (index + 1) + ' OF 0' + DATA.assemblies.length;
    var projCurrentEl = document.getElementById('projects-current');
    if (projCurrentEl) projCurrentEl.textContent = assy.shortTitle;
    var rpDomainEl = document.getElementById('rp-domain');
    if (rpDomainEl) rpDomainEl.textContent = assy.domain + ' // SYSTEM OVERVIEW';
    var rpProjEl = document.getElementById('rp-project-name');
    if (rpProjEl) rpProjEl.textContent = assy.title;
    var rpOrgEl = document.getElementById('rp-org');
    if (rpOrgEl) rpOrgEl.textContent = assy.org;
    var mediaTabEl = document.querySelector('[data-rp-tab="media"]');
    if (mediaTabEl) {
      if (assy.systemsDiagramSvg) mediaTabEl.textContent = 'Architecture';
      else if (assy.media && assy.media.length) mediaTabEl.textContent = 'CAD & Gallery (' + assy.media.length + ')';
      else mediaTabEl.textContent = 'CAD & Gallery';
    }
    var partsTabEl = document.querySelector('[data-rp-tab="parts"]');
    if (partsTabEl) partsTabEl.textContent = 'Subassemblies (' + assy.parts.length + ')';
    var assyCountEl = document.getElementById('assy-count');
    if (assyCountEl) assyCountEl.textContent = String(DATA.assemblies.length);

    if (state.heroOpen) {
      var p = assy.camera.pos;
      var t = assy.camera.target;
      heroCamRadius = Math.hypot(p[0] - t[0], p[1] - t[1], p[2] - t[2]);
      heroCamTarget.set(t[0] - 1.15, t[1], t[2]);
      camTween.active = false;
    } else {
      heroCamRadius = null;
      tweenCameraTo(assy.camera.pos, assy.camera.target);
    }

    buildPins(assy);
    applyMaterialModes();
    renderAssemblyList();
    renderPartTree();
    renderInspector();
  }

  // ── 3D Callout Pins ──
  var pinsLayer = document.getElementById('pins-layer');
  function buildPins(assy) {
    pinsLayer.innerHTML = '';
    pinElements = {};
    assy.parts.forEach(function (part) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pin-callout';
      btn.innerHTML = '<span class="pin-dot"></span><span>' + part.pinLabel + '</span>';
      btn.title = part.name;
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        selectPart(part.id);
      });
      pinsLayer.appendChild(btn);
      pinElements[part.id] = btn;
    });
  }

  var projVec = new THREE.Vector3();
  function updatePins() {
    if (!activeBuilt) return;
    var mobileOverlayOpen = window.innerWidth <= 860 && (document.body.classList.contains('mobile-tab-systems') || document.body.classList.contains('mobile-tab-details'));
    var visible = state.showPins && !state.heroOpen && !mobileOverlayOpen;
    pinsLayer.style.display = visible ? 'block' : 'none';
    if (!visible) return;

    var assy = getActiveAssy();
    var w = window.innerWidth;
    var h = window.innerHeight;

    assy.parts.forEach(function (part) {
      var el = pinElements[part.id];
      var partGroup = activeBuilt.partsMap[part.id];
      if (!el || !partGroup) return;

      projVec.set(part.pinLocal[0], part.pinLocal[1], part.pinLocal[2]);
      projVec.add(partGroup.position);
      projVec.project(camera);

      if (projVec.z > 1 || projVec.z < -1) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }

      var sx = (projVec.x * 0.5 + 0.5) * w;
      var sy = (-projVec.y * 0.5 + 0.5) * h;
      el.style.left = sx.toFixed(1) + 'px';
      el.style.top = sy.toFixed(1) + 'px';
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.classList.toggle('active', state.selectedPartId === part.id);
    });
  }

  // ── Material Modes & Highlighting ──
  function applyMaterialModes() {
    if (!activeBuilt) return;
    var assy = getActiveAssy();

    assy.parts.forEach(function (partMeta) {
      var partGroup = activeBuilt.partsMap[partMeta.id];
      if (!partGroup) return;
      var isSelected = state.selectedPartId === partMeta.id;
      var isHovered = state.hoveredPartId === partMeta.id;
      var dimOthers = state.selectedPartId && !isSelected;

      partGroup.traverse(function (obj) {
        if (obj.userData.isEdgeOverlay && obj.material) {
          obj.material.color.setHex(isSelected ? 0xe0b462 : 0x94a3b8);
          obj.material.opacity = isSelected ? 0.7 : (state.viewMode === 'wireframe' ? 0.14 : 0.24);
          return;
        }
        if (!obj.isMesh || !obj.material || !obj.userData.origMaterial) return;
        var orig = obj.userData.origMaterial;

        obj.material.wireframe = state.viewMode === 'wireframe';

        if (state.viewMode === 'xray' && partMeta.xrayTarget && !isSelected) {
          obj.material.transparent = true;
          obj.material.opacity = 0.12;
          obj.material.depthWrite = false;
        } else if (dimOthers) {
          obj.material.transparent = true;
          obj.material.opacity = Math.min(orig.opacity, 0.3);
          obj.material.depthWrite = orig.opacity >= 0.99 ? false : orig.depthWrite;
        } else {
          obj.material.transparent = orig.transparent;
          obj.material.opacity = orig.opacity;
          obj.material.depthWrite = orig.depthWrite;
        }

        if (obj.material.emissive) {
          if (isSelected) {
            obj.material.emissive.setHex(0xe0b462);
            obj.material.emissiveIntensity = 0.28;
          } else if (isHovered) {
            obj.material.emissive.setHex(0x38bdf8);
            obj.material.emissiveIntensity = 0.22;
          } else {
            obj.material.emissive.copy(orig.emissive);
            obj.material.emissiveIntensity = orig.emissiveIntensity;
          }
        }
        obj.material.needsUpdate = true;
      });
    });
  }

  function selectPart(partId) {
    state.selectedPartId = (state.selectedPartId === partId) ? null : partId;
    applyMaterialModes();
    renderPartTree();
    renderInspector();

    if (state.selectedPartId && activeBuilt) {
      var grp = activeBuilt.partsMap[state.selectedPartId];
      if (grp) {
        var box = new THREE.Box3().setFromObject(grp);
        var center = box.getCenter(new THREE.Vector3());
        var offset = camera.position.clone().sub(controls.target).normalize().multiplyScalar(3.5);
        tweenCameraTo(
          [center.x + offset.x, Math.max(center.y + offset.y, 0.5), center.z + offset.z],
          [center.x, center.y, center.z]
        );
      }
    } else {
      var assy = getActiveAssy();
      tweenCameraTo(assy.camera.pos, assy.camera.target);
    }
  }

  // ── Raycasting ──
  var raycaster = new THREE.Raycaster();
  var pointer = new THREE.Vector2();
  var pointerDownPos = { x: 0, y: 0 };
  var tooltip = document.getElementById('hover-tooltip');

  function hitTest(clientX, clientY) {
    if (!activeBuilt) return null;
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    var hits = raycaster.intersectObjects(activeBuilt.group.children, true);
    for (var i = 0; i < hits.length; i++) {
      var pid = hits[i].object.userData.partId;
      if (pid && !hits[i].object.userData.isEdgeOverlay) {
        return pid;
      }
    }
    return null;
  }

  canvas.addEventListener('pointerdown', function (e) {
    pointerDownPos.x = e.clientX;
    pointerDownPos.y = e.clientY;
  });

  canvas.addEventListener('pointerup', function (e) {
    if (state.heroOpen) return;
    var dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (dist > 5) return;
    var pid = hitTest(e.clientX, e.clientY);
    if (pid) {
      selectPart(pid);
    } else if (state.selectedPartId) {
      state.selectedPartId = null;
      applyMaterialModes();
      renderPartTree();
      renderInspector();
    }
  });

  canvas.addEventListener('pointermove', function (e) {
    var pid = hitTest(e.clientX, e.clientY);
    if (state.heroOpen) {
      if (state.hoveredPartId) {
        state.hoveredPartId = null;
        applyMaterialModes();
      }
      if (pid) {
        var assy = getActiveAssy();
        canvas.style.cursor = 'pointer';
        tooltip.innerHTML =
          '<span class="tt-name">' + assy.shortTitle + '</span>' +
          '<span class="tt-sub">' + (assy.heroTagline || assy.domain) + '</span>';
        tooltip.style.left = (e.clientX + 14) + 'px';
        tooltip.style.top = (e.clientY + 14) + 'px';
        tooltip.classList.remove('hidden');
      } else {
        canvas.style.cursor = 'grab';
        tooltip.classList.add('hidden');
      }
      return;
    }

    if (pid !== state.hoveredPartId) {
      state.hoveredPartId = pid;
      applyMaterialModes();
    }
    if (pid) {
      var part = getActiveAssy().parts.find(function (p) { return p.id === pid; });
      if (part) {
        canvas.style.cursor = 'pointer';
        tooltip.innerHTML = '<span class="tt-code">' + part.tag + '</span><span class="tt-name">' + part.name + '</span>';
        tooltip.style.left = (e.clientX + 14) + 'px';
        tooltip.style.top = (e.clientY + 14) + 'px';
        tooltip.classList.remove('hidden');
      }
    } else {
      canvas.style.cursor = 'grab';
      tooltip.classList.add('hidden');
    }
  });

  canvas.addEventListener('pointerleave', function () {
    tooltip.classList.add('hidden');
    if (state.hoveredPartId) {
      state.hoveredPartId = null;
      applyMaterialModes();
    }
  });

  // ── Media Lightbox ──
  var lightbox = document.getElementById('media-lightbox');
  function openLightbox(item) {
    document.getElementById('lb-tag').textContent = item.badge + ' // VERIFICATION REFERENCE';
    document.getElementById('lb-title').textContent = item.title;
    document.getElementById('lb-img').src = item.src;
    document.getElementById('lb-img').alt = item.title;
    document.getElementById('lb-caption').textContent = item.caption;
    lightbox.classList.remove('hidden');
  }
  document.getElementById('btn-close-lightbox').addEventListener('click', function () {
    lightbox.classList.add('hidden');
  });
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) lightbox.classList.add('hidden');
  });

  // ── UI Rendering ──
  var assemblyListEl = document.getElementById('assembly-list');
  var assemblyScrollTimer = null;
  if (assemblyListEl) {
    assemblyListEl.addEventListener('scroll', function () {
      assemblyListEl.classList.add('is-scrolling');
      if (assemblyScrollTimer) clearTimeout(assemblyScrollTimer);
      assemblyScrollTimer = setTimeout(function () {
        assemblyListEl.classList.remove('is-scrolling');
      }, 700);
    }, { passive: true });
  }

  function renderAssemblyList() {
    var container = document.getElementById('assembly-list');
    if (!container) return;
    container.innerHTML = '';
    DATA.assemblies.forEach(function (assy, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'assy-card' + (idx === state.assyIndex ? ' active' : '');
      btn.innerHTML =
        '<div class="assy-meta"><span>' + assy.domain + '</span></div>' +
        '<div class="assy-title">' + assy.shortTitle + '</div>';
      btn.addEventListener('click', function () {
        if (idx !== state.assyIndex) loadAssembly(idx);
        setProjectsOpen(false);
        if (window.innerWidth <= 860) setMobileTab('3d');
      });
      container.appendChild(btn);
    });
  }

  function renderPartTree() {
    var assy = getActiveAssy();
    var tree = document.getElementById('part-tree');
    if (!tree) return;
    tree.innerHTML = '';
    assy.parts.forEach(function (part) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'part-item' + (state.selectedPartId === part.id ? ' active' : '');
      btn.innerHTML =
        '<span class="part-swatch" style="background:' + part.color + '"></span>' +
        '<span class="part-info"><span class="part-code">' + part.tag + '</span>' +
        '<span class="part-name">' + part.name + '</span></span>';
      btn.addEventListener('click', function () { selectPart(part.id); });
      tree.appendChild(btn);
    });
  }

  function buildMediaHtml(assy) {
    if (assy.systemsDiagramSvg) {
      return (
        '<div class="insp-block">' +
          '<h3>Systems Architecture &amp; Signal Bus</h3>' +
          '<div class="sys-diagram-box">' + assy.systemsDiagramSvg + '</div>' +
        '</div>'
      );
    }
    if (!assy.media || !assy.media.length) {
      return '<div class="insp-block"><h3>CAD &amp; Hardware Proof</h3><p>Architectural cutaway — no external photos attached for this programme.</p></div>';
    }
    return (
      '<div class="insp-block">' +
        '<h3>CAD &amp; Hardware Proof (Click to Enlarge)</h3>' +
        '<div class="media-grid">' +
          assy.media.map(function (m, i) {
            var badgeClass = m.type === 'build' ? 'media-badge build' : 'media-badge';
            var featuredClass = (assy.media.length === 3 && i === 0) ? ' featured' : '';
            return (
              '<button type="button" class="media-card' + featuredClass + '" data-media-idx="' + i + '">' +
                '<div class="media-thumb">' +
                  '<span class="' + badgeClass + '">' + m.badge + '</span>' +
                  '<img src="' + m.src + '" alt="' + m.title + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';" />' +
                  '<div class="media-placeholder" style="display:none;">Drop file:<br>' + m.src + '</div>' +
                '</div>' +
                '<div class="media-cap">' + m.title + '</div>' +
              '</button>'
            );
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  function renderInspector() {
    var assy = getActiveAssy();
    var el = document.getElementById('inspector-content');
    var part = state.selectedPartId
      ? assy.parts.find(function (p) { return p.id === state.selectedPartId; })
      : null;

    if (!part) {
      if (state.rpTab === 'media') {
        el.innerHTML =
          '<div class="insp-kicker overview">' + assy.domain + ' // VERIFICATION</div>' +
          '<h2 class="insp-title">' + assy.title + '</h2>' +
          '<div class="insp-sub">' + assy.org + ' · ' + assy.period + ' · ' + assy.location + '</div>' +
          buildMediaHtml(assy) +
          '<div class="insp-nav-row"><button type="button" id="insp-back-overview">← Overview &amp; Specs</button><button type="button" id="insp-first-part">Subassemblies →</button></div>';

        document.querySelectorAll('[data-media-idx]').forEach(function (card) {
          card.addEventListener('click', function () {
            var idx = Number(card.getAttribute('data-media-idx'));
            if (assy.media && assy.media[idx]) openLightbox(assy.media[idx]);
          });
        });
        document.getElementById('insp-back-overview').addEventListener('click', function () { setRpTab('overview'); });
        document.getElementById('insp-first-part').addEventListener('click', function () { setRpTab('parts'); });
        return;
      }

      if (state.rpTab === 'parts') {
        el.innerHTML =
          '<div class="insp-kicker overview">' + assy.domain + ' // SUBASSEMBLIES</div>' +
          '<h2 class="insp-title">' + assy.shortTitle + '</h2>' +
          '<div class="insp-sub">Click a subsystem below or click directly on the 3D model / pins.</div>' +
          '<div class="part-tree" id="part-tree"></div>' +
          '<div class="insp-nav-row"><button type="button" id="insp-explode-btn">Explode Assembly (100%)</button><button type="button" id="insp-back-overview">Overview &amp; Specs</button></div>';
        renderPartTree();
        document.getElementById('insp-explode-btn').addEventListener('click', function () { setExplode(100); });
        document.getElementById('insp-back-overview').addEventListener('click', function () { setRpTab('overview'); });
        return;
      }

      el.innerHTML =
        '<div class="insp-kicker overview">' + assy.domain + ' // SYSTEM OVERVIEW</div>' +
        '<h2 class="insp-title">' + assy.title + '</h2>' +
        '<div class="insp-sub">' + assy.org + ' · ' + assy.period + ' · ' + assy.location + '</div>' +
        '<div class="insp-block"><h3>System Scope</h3><p>' + assy.summary + '</p></div>' +
        (assy.specs && assy.specs.length
          ? '<div class="spec-grid">' + assy.specs.map(function (sp) {
              return '<div class="spec-box' + (sp.full ? ' full' : '') + '"><div class="spec-label">' + sp.label + '</div><div class="spec-val">' + sp.value + '</div></div>';
            }).join('') + '</div>'
          : '') +
        '<div class="insp-block"><h3>Design Rationale</h3><div class="talk-box"><p>' + assy.rationale + '</p></div></div>' +
        '<div class="insp-block"><h3>Engineering Deliverables</h3><ul class="insp-list">' +
          assy.deliverables.map(function (d) { return '<li>' + d + '</li>'; }).join('') +
        '</ul></div>' +
        '<div class="insp-block"><h3>Tags &amp; Methods</h3><div class="tag-row">' +
          assy.standards.map(function (s) { return '<span class="chip">' + s + '</span>'; }).join('') +
        '</div></div>' +
        '<div class="insp-nav-row"><button type="button" id="insp-explode-btn">Explode Assembly (100%)</button><button type="button" id="insp-view-proof">CAD &amp; Proof →</button></div>';

      document.getElementById('insp-explode-btn').addEventListener('click', function () { setExplode(100); });
      document.getElementById('insp-view-proof').addEventListener('click', function () { setRpTab('media'); });
      return;
    }

    if (state.panelCollapsed) setPanelCollapsed(false);
    var idx = assy.parts.findIndex(function (p) { return p.id === part.id; });
    el.innerHTML =
      '<div class="insp-kicker">' + assy.domain + ' // ' + part.tag + '</div>' +
      '<h2 class="insp-title">' + part.name + '</h2>' +
      '<div class="insp-sub">' + assy.org + '</div>' +
      '<div class="spec-grid">' +
        '<div class="spec-box full"><div class="spec-label">Material &amp; Process</div><div class="spec-val">' + part.material + '</div></div>' +
        '<div class="spec-box full"><div class="spec-label">Verification Protocol</div><div class="spec-val">' + part.verification + '</div></div>' +
      '</div>' +
      '<div class="insp-block"><h3>Functional Role</h3><p>' + part.role + '</p></div>' +
      '<div class="insp-block"><h3>Design &amp; Analysis Notes</h3><ul class="insp-list">' +
        part.engineering.map(function (e) { return '<li>' + e + '</li>'; }).join('') +
      '</ul></div>' +
      '<div class="insp-block"><h3>Build &amp; Test Note</h3><div class="talk-box"><p>' + part.fieldNote + '</p></div></div>' +
      '<div class="insp-nav-row">' +
        '<button type="button" id="insp-prev">← Prev Part</button>' +
        '<button type="button" id="insp-overview">Overview</button>' +
        '<button type="button" id="insp-next">Next Part →</button>' +
      '</div>';

    document.getElementById('insp-prev').addEventListener('click', function () {
      var prev = assy.parts[(idx - 1 + assy.parts.length) % assy.parts.length];
      selectPart(prev.id);
    });
    document.getElementById('insp-overview').addEventListener('click', function () {
      state.selectedPartId = null;
      applyMaterialModes();
      renderPartTree();
      renderInspector();
      tweenCameraTo(assy.camera.pos, assy.camera.target);
    });
    document.getElementById('insp-next').addEventListener('click', function () {
      var next = assy.parts[(idx + 1) % assy.parts.length];
      selectPart(next.id);
    });
  }

  // ── Controls Wiring ──
  function setExplode(pct) {
    state.explodeTarget = Math.max(0, Math.min(1, pct / 100));
    document.getElementById('explode-slider').value = String(Math.round(pct));
    document.getElementById('explode-val').textContent = Math.round(pct) + '%';
  }

  document.getElementById('explode-slider').addEventListener('input', function (e) {
    setExplode(Number(e.target.value));
  });
  document.getElementById('btn-assemble').addEventListener('click', function () { setExplode(0); });
  document.getElementById('btn-explode-full').addEventListener('click', function () { setExplode(100); });

  document.querySelectorAll('[data-viewmode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.viewMode = btn.getAttribute('data-viewmode');
      document.querySelectorAll('[data-viewmode]').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      applyMaterialModes();
    });
  });

  document.getElementById('btn-animate').addEventListener('click', function (e) {
    state.animateMotion = !state.animateMotion;
    e.currentTarget.classList.toggle('active', state.animateMotion);
  });

  document.getElementById('btn-pins').addEventListener('click', function (e) {
    state.showPins = !state.showPins;
    e.currentTarget.classList.toggle('active', state.showPins);
  });

  document.getElementById('btn-autorotate').addEventListener('click', function (e) {
    state.autoRotate = !state.autoRotate;
    controls.autoRotate = state.autoRotate;
    controls.autoRotateSpeed = 1.2;
    e.currentTarget.classList.toggle('active', state.autoRotate);
  });

  document.querySelectorAll('[data-cam]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mode = btn.getAttribute('data-cam');
      var assy = getActiveAssy();
      if (mode === 'iso') tweenCameraTo(assy.camera.pos, assy.camera.target);
      else if (mode === 'front') tweenCameraTo([0, 0.25, 6.2], [0, 0, 0]);
      else if (mode === 'top') tweenCameraTo([0, 6.6, 0.01], [0, 0, 0]);
      else if (mode === 'side') tweenCameraTo([6.4, 0.35, 0], [0, 0, 0]);
    });
  });

  var projectsWrap = document.getElementById('projects-wrap');
  var btnProjects = document.getElementById('btn-projects');
  var projectsPopover = document.getElementById('projects-popover');

  function setProjectsOpen(open) {
    if (!projectsPopover || !btnProjects) return;
    projectsPopover.classList.toggle('hidden', !open);
    btnProjects.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (btnProjects && projectsPopover) {
    btnProjects.addEventListener('click', function (e) {
      e.stopPropagation();
      setProjectsOpen(projectsPopover.classList.contains('hidden'));
    });
  }

  function updateRpTabButtons() {
    document.querySelectorAll('[data-rp-tab]').forEach(function (btn) {
      btn.classList.toggle('active', !state.selectedPartId && btn.getAttribute('data-rp-tab') === state.rpTab);
    });
  }

  function setRpTab(tab) {
    state.rpTab = tab;
    if (state.selectedPartId) {
      state.selectedPartId = null;
      applyMaterialModes();
    }
    updateRpTabButtons();
    renderInspector();
  }

  document.querySelectorAll('[data-rp-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setRpTab(btn.getAttribute('data-rp-tab'));
    });
  });

  var btnProjPrev = document.getElementById('btn-proj-prev');
  var btnProjNext = document.getElementById('btn-proj-next');
  if (btnProjPrev) {
    btnProjPrev.addEventListener('click', function () {
      var nextIdx = (state.assyIndex - 1 + DATA.assemblies.length) % DATA.assemblies.length;
      loadAssembly(nextIdx);
    });
  }
  if (btnProjNext) {
    btnProjNext.addEventListener('click', function () {
      var nextIdx = (state.assyIndex + 1) % DATA.assemblies.length;
      loadAssembly(nextIdx);
    });
  }

  function setFocusMode(enabled) {
    document.body.classList.toggle('focus-mode', enabled);
    document.getElementById('btn-exit-focus').classList.toggle('hidden', !enabled);
    updateCameraProjection();
  }
  document.getElementById('btn-focus-mode').addEventListener('click', function () { setFocusMode(true); });
  document.getElementById('btn-exit-focus').addEventListener('click', function () { setFocusMode(false); });

  var contactWrap = document.getElementById('contact-wrap');
  var btnContact = document.getElementById('btn-contact');
  var contactPopover = document.getElementById('contact-popover');
  var heroContactWrap = document.getElementById('hero-contact-wrap');
  var btnHeroContact = document.getElementById('btn-hero-contact');
  var heroContactPopover = document.getElementById('hero-contact-popover');

  function setContactOpen(open) {
    contactPopover.classList.toggle('hidden', !open);
    btnContact.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function setHeroContactOpen(open) {
    if (!heroContactPopover || !btnHeroContact) return;
    heroContactPopover.classList.toggle('hidden', !open);
    btnHeroContact.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btnContact.addEventListener('click', function (e) {
    e.stopPropagation();
    setContactOpen(contactPopover.classList.contains('hidden'));
  });
  if (btnHeroContact && heroContactPopover) {
    btnHeroContact.addEventListener('click', function (e) {
      e.stopPropagation();
      setHeroContactOpen(heroContactPopover.classList.contains('hidden'));
    });
  }
  document.addEventListener('click', function (e) {
    if (!contactWrap.contains(e.target)) setContactOpen(false);
    if (heroContactWrap && !heroContactWrap.contains(e.target)) setHeroContactOpen(false);
    if (projectsWrap && !projectsWrap.contains(e.target)) setProjectsOpen(false);
  });
  document.querySelectorAll('.btn-copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val);
      }
      btn.textContent = 'Copied';
      btn.classList.add('copied');
      setTimeout(function () {
        btn.textContent = 'Copy';
        btn.classList.remove('copied');
      }, 1400);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      lightbox.classList.add('hidden');
      setContactOpen(false);
      setHeroContactOpen(false);
      setProjectsOpen(false);
      setFocusMode(false);
    }
  });

  function setMobileTab(tab) {
    document.body.classList.toggle('mobile-tab-systems', tab === 'systems');
    document.body.classList.toggle('mobile-tab-details', tab === 'details');
    document.querySelectorAll('[data-mobile-tab]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-mobile-tab') === tab);
    });
  }
  document.querySelectorAll('[data-mobile-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setMobileTab(btn.getAttribute('data-mobile-tab'));
    });
  });

  function updateCameraProjection() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var aspect = w / h;
    camera.aspect = aspect;
    camera.fov = aspect < 0.78 ? 58 : 42;
    if (!state.heroOpen && !document.body.classList.contains('focus-mode') && w > 860) {
      var rp = document.getElementById('right-panel');
      var panelW = rp ? rp.offsetWidth : 540;
      camera.setViewOffset(w, h, Math.round(panelW * 0.46), 0, w, h);
    } else {
      camera.clearViewOffset();
    }
    camera.updateProjectionMatrix();
  }
  updateCameraProjection();

  window.addEventListener('resize', function () {
    updateCameraProjection();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (window.innerWidth > 860) setMobileTab('3d');
  });

  // ── Render Loop ──
  var clock = new THREE.Clock();
  var elapsed = 0;
  var targetScaleVec = new THREE.Vector3(1, 1, 1);
  var outScaleVec = new THREE.Vector3(0.01, 0.01, 0.01);
  var heroTransition = { active: false, phase: 'idle', nextIndex: 0 };

  function animate() {
    requestAnimationFrame(animate);
    var dt = Math.min(clock.getDelta(), 0.05);

    if (activeBuilt) {
      if (heroTransition.active && heroTransition.phase === 'out') {
        assemblyRoot.scale.lerp(outScaleVec, 0.14);
        if (assemblyRoot.scale.x < 0.06) {
          heroTransition.phase = 'in';
          heroTransition.active = false;
          loadAssembly(heroTransition.nextIndex);
        }
      } else {
        assemblyRoot.scale.lerp(targetScaleVec, 0.075);
      }

      state.explodeCurrent += (state.explodeTarget - state.explodeCurrent) * 0.12;
      var parts = getActiveAssy().parts;
      for (var i = 0; i < parts.length; i++) {
        var grp = activeBuilt.partsMap[parts[i].id];
        if (grp && grp.userData.basePos && grp.userData.explodeVec) {
          grp.position.copy(grp.userData.basePos).addScaledVector(grp.userData.explodeVec, state.explodeCurrent);
        }
      }

      if (state.animateMotion) {
        elapsed += dt;
        for (var j = 0; j < activeBuilt.animators.length; j++) {
          activeBuilt.animators[j](elapsed, dt);
        }
      }
    }

    if (state.heroOpen && heroCamRadius !== null) {
      controls.autoRotate = state.autoRotate;
      controls.target.lerp(heroCamTarget, 0.06);
      heroCamOffset.subVectors(camera.position, controls.target);
      var curDist = heroCamOffset.length();
      if (curDist > 0.01) {
        var nextDist = curDist + (heroCamRadius - curDist) * 0.06;
        heroCamOffset.multiplyScalar(nextDist / curDist);
        camera.position.copy(controls.target).add(heroCamOffset);
      }
    } else if (camTween.active) {
      controls.autoRotate = false;
      camera.position.lerp(camTween.pos, 0.08);
      controls.target.lerp(camTween.target, 0.08);
      if (camera.position.distanceTo(camTween.pos) < 0.025 && controls.target.distanceTo(camTween.target) < 0.025) {
        camera.position.copy(camTween.pos);
        controls.target.copy(camTween.target);
        camTween.active = false;
        controls.autoRotate = state.autoRotate;
      }
    } else {
      controls.autoRotate = state.autoRotate;
    }

    controls.update();
    renderer.render(scene, camera);
    updatePins();
  }

  // ── Hero Showcase & Entrance Swoop ──
  var heroOverlay = document.getElementById('hero-overlay');
  var heroTimer = null;

  function cycleHeroModel(dir) {
    if (!state.heroOpen || heroTransition.active) return;
    heroTransition.nextIndex = (state.assyIndex + dir + DATA.assemblies.length) % DATA.assemblies.length;
    heroTransition.phase = 'out';
    heroTransition.active = true;
  }

  function resetHeroTimer() {
    if (heroTimer) clearInterval(heroTimer);
    if (!state.heroOpen) return;
    heroTimer = setInterval(function () {
      cycleHeroModel(1);
    }, 6000);
  }

  function dismissHero() {
    if (!state.heroOpen) return;
    state.heroOpen = false;
    triad.visible = true;
    heroTransition.active = false;
    if (heroTimer) { clearInterval(heroTimer); heroTimer = null; }
    document.body.classList.remove('hero-open');
    if (heroOverlay) heroOverlay.classList.add('is-dismissed');
    updateCameraProjection();
    controls.autoRotateSpeed = 1.2;
    var assy = getActiveAssy();
    tweenCameraTo(assy.camera.pos, assy.camera.target);
  }
  var btnEnterPortfolio = document.getElementById('btn-enter-portfolio');
  if (btnEnterPortfolio) {
    btnEnterPortfolio.addEventListener('click', dismissHero);
  }

  // ── Subtle Radiohead-Inspired Generative Ambient Synth (Web Audio API) ──
  var audioCtx = null;
  var audioMaster = null;
  var audioTimer = null;
  var audioPlaying = true;
  var audioStarted = false;
  var chordStep = 0;
  // Warm Rhodes-like voicings inspired by Kid A / In Rainbows (Fm9 -> DbMaj7 -> Eb6/9 -> Cm9)
  var CHORDS = [
    [174.61, 207.65, 261.63, 311.13, 392.00],
    [138.59, 174.61, 207.65, 261.63, 349.23],
    [155.56, 196.00, 233.08, 293.66, 349.23],
    [130.81, 155.56, 196.00, 233.08, 293.66]
  ];

  function playAmbientChord(freqs) {
    if (!audioCtx || !audioMaster || !audioPlaying || audioCtx.state !== 'running') return;
    var now = audioCtx.currentTime;
    var bloom = Math.min(1, chordStep * 0.22);
    freqs.forEach(function (f, i) {
      var osc = audioCtx.createOscillator();
      var sub = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      var filter = audioCtx.createBiquadFilter();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      sub.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      sub.frequency.setValueAtTime(f * 1.003, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420 + bloom * 220 + i * 85, now);
      filter.frequency.exponentialRampToValueAtTime(260 + bloom * 100, now + 4.4);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.024 / (1 + i * 0.15), now + 1.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(audioMaster);
      osc.start(now + i * 0.06);
      sub.start(now + i * 0.06);
      osc.stop(now + 4.9);
      sub.stop(now + 4.9);
    });
  }

  function updateAudioButtons() {
    var btns = [document.getElementById('btn-audio-hero'), document.getElementById('btn-audio-top')];
    btns.forEach(function (btn) {
      if (!btn) return;
      btn.classList.toggle('is-playing', audioPlaying);
      var lbl = btn.querySelector('.audio-label');
      if (lbl) {
        lbl.textContent = btn.id === 'btn-audio-hero'
          ? (audioPlaying ? '♪ Playing' : '♪ Muted')
          : (audioPlaying ? '♪ On' : 'Muted');
      }
    });
  }

  function startAmbientLoop(fadeIn) {
    if (!audioCtx || !audioMaster || audioStarted) return;
    if (audioCtx.state !== 'running') return;
    audioStarted = true;
    var now = audioCtx.currentTime;
    audioMaster.gain.cancelScheduledValues(now);
    if (fadeIn) {
      audioMaster.gain.setValueAtTime(0.0001, now);
      audioMaster.gain.setValueAtTime(0.0001, now + 1.0);
      audioMaster.gain.linearRampToValueAtTime(0.85, now + 7.5);
    } else {
      audioMaster.gain.setValueAtTime(0.85, now);
    }
    playAmbientChord(CHORDS[chordStep % CHORDS.length]);
    chordStep += 1;
    audioTimer = setInterval(function () {
      playAmbientChord(CHORDS[chordStep % CHORDS.length]);
      chordStep += 1;
    }, 4200);
  }

  function initAudioEngine(fadeIn) {
    var AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return;
    if (!audioCtx) {
      audioCtx = new AudioContextCtor();
      audioMaster = audioCtx.createGain();
      audioMaster.gain.value = 0.0001;
      audioMaster.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().then(function () {
        if (audioPlaying) startAmbientLoop(fadeIn);
      }).catch(function () {});
    } else if (audioPlaying) {
      startAmbientLoop(fadeIn);
    }
  }

  function toggleAudio() {
    audioPlaying = !audioPlaying;
    if (audioPlaying) {
      initAudioEngine(false);
      if (audioCtx && audioMaster && audioCtx.state === 'running') {
        var now = audioCtx.currentTime;
        audioMaster.gain.cancelScheduledValues(now);
        audioMaster.gain.linearRampToValueAtTime(0.85, now + 0.6);
        if (!audioStarted) startAmbientLoop(false);
      }
    } else {
      if (audioTimer) { clearInterval(audioTimer); audioTimer = null; }
      audioStarted = false;
      if (audioCtx && audioMaster) {
        var t = audioCtx.currentTime;
        audioMaster.gain.cancelScheduledValues(t);
        audioMaster.gain.linearRampToValueAtTime(0.0001, t + 0.35);
      }
    }
    updateAudioButtons();
  }

  var btnAudioHero = document.getElementById('btn-audio-hero');
  var btnAudioTop = document.getElementById('btn-audio-top');
  if (btnAudioHero) btnAudioHero.addEventListener('click', toggleAudio);
  if (btnAudioTop) btnAudioTop.addEventListener('click', toggleAudio);

  // Attempt immediate ambient start; if browser autoplay blocks it, unlock on first gesture
  initAudioEngine(true);
  function unlockAmbientOnGesture() {
    if (audioPlaying && (!audioCtx || audioCtx.state !== 'running' || !audioStarted)) {
      initAudioEngine(true);
    }
  }
  window.addEventListener('pointerdown', unlockAmbientOnGesture, { once: true });
  window.addEventListener('keydown', unlockAmbientOnGesture, { once: true });
  updateAudioButtons();

  // Start with gentle live orbit & vehicle showcase behind the hero overlay
  controls.autoRotate = state.autoRotate;
  controls.autoRotateSpeed = 0.95;

  loadAssembly(0);
  resetHeroTimer();
  animate();
})();
