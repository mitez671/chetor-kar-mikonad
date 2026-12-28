import {createRenderer} from '../../scene-renderer.js';
import {attachViewportGestures} from '../../scene-gestures.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _color = new THREE.Color();

function detectSoftwareGl() {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createAirfoilShape(chord = 3.2, thickness = 0.42, camber = 0.14) {
  const shape = new THREE.Shape();
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = (0.5 - t) * chord; // +chord/2 leading edge, -chord/2 trailing edge
    const yt =
      5 *
      thickness *
      (0.2969 * Math.sqrt(t) -
        0.126 * t -
        0.3516 * t * t +
        0.2843 * t * t * t -
        0.1015 * t * t * t * t);
    const yc = camber * 4 * t * (1 - t);
    const y = yc + yt * 0.5;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const x = (0.5 - t) * chord;
    const yt =
      5 *
      thickness *
      (0.2969 * Math.sqrt(t) -
        0.126 * t -
        0.3516 * t * t +
        0.2843 * t * t * t -
        0.1015 * t * t * t * t);
    const yc = camber * 4 * t * (1 - t);
    const y = yc - yt * 0.5;
    shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createAirfoilShellGeometry(chord, thickness, camber, span, isUpper) {
  const shape = new THREE.Shape();
  const steps = 26;
  const skinT = 0.055;
  if (isUpper) {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = (0.5 - t) * chord;
      const yt =
        5 *
        thickness *
        (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t * t * t - 0.1015 * t * t * t * t);
      const yc = camber * 4 * t * (1 - t);
      const y = yc + yt * 0.5 + skinT * 0.4;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      const x = (0.5 - t) * chord;
      const yt =
        5 *
        thickness *
        (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t * t * t - 0.1015 * t * t * t * t);
      const yc = camber * 4 * t * (1 - t);
      const y = yc + yt * 0.5 - skinT;
      shape.lineTo(x, y);
    }
  } else {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = (0.5 - t) * chord;
      const yt =
        5 *
        thickness *
        (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t * t * t - 0.1015 * t * t * t * t);
      const yc = camber * 4 * t * (1 - t);
      const y = yc - yt * 0.5 + skinT;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      const x = (0.5 - t) * chord;
      const yt =
        5 *
        thickness *
        (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t * t * t - 0.1015 * t * t * t * t);
      const yc = camber * 4 * t * (1 - t);
      const y = yc - yt * 0.5 - skinT * 0.4;
      shape.lineTo(x, y);
    }
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: span,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  // Align rounded leading edge along +Z (nose) and center span on X
  geo.rotateY(-Math.PI / 2);
  geo.translate(span / 2, 0, 0);
  return geo;
}

function createRunwayTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#18202c';
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle asphalt grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 1024;
    const alpha = 0.04 + Math.random() * 0.07;
    const bright = Math.random() > 0.5 ? 180 : 12;
    ctx.fillStyle = `rgba(${bright},${bright + 8},${bright + 18},${alpha})`;
    ctx.fillRect(x, y, 2, 3);
  }

  // Edge solid white lines
  ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
  ctx.fillRect(28, 0, 10, 1024);
  ctx.fillRect(474, 0, 10, 1024);

  // Center dashed line
  ctx.fillStyle = 'rgba(241, 245, 249, 0.9)';
  for (let y = 24; y < 1024; y += 128) {
    ctx.fillRect(249, y, 14, 68);
  }

  // Subtle touchdown tire streaks
  ctx.fillStyle = 'rgba(5, 9, 15, 0.28)';
  ctx.fillRect(195, 0, 28, 1024);
  ctx.fillRect(289, 0, 28, 1024);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  return tex;
}

function createFuselageTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#f1f5f9');
  grad.addColorStop(0.55, '#dce6f2');
  grad.addColorStop(0.62, '#1e3a5f');
  grad.addColorStop(0.68, '#0ea5e9');
  grad.addColorStop(0.72, '#334155');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle panel seams
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  return tex;
}

function createForceArrow(colorHex, length = 3) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.2,
  });
  const shaftGeo = new THREE.CylinderGeometry(0.085, 0.085, 1, 14);
  shaftGeo.translate(0, 0.5, 0);
  const shaft = new THREE.Mesh(shaftGeo, mat);
  shaft.scale.y = Math.max(0.4, length - 0.55);
  group.add(shaft);

  const headGeo = new THREE.ConeGeometry(0.24, 0.62, 16);
  headGeo.translate(0, 0.31, 0);
  const head = new THREE.Mesh(headGeo, mat);
  head.position.y = Math.max(0.4, length - 0.55);
  group.add(head);

  group.userData = { shaft, head, mat };
  return group;
}

function setArrowLength(arrow, len) {
  const safe = Math.max(0.25, len);
  const shaftLen = Math.max(0.1, safe - 0.58);
  arrow.userData.shaft.scale.y = shaftLen;
  arrow.userData.head.position.y = shaftLen;
  arrow.visible = len > 0.28;
}

export function createAirplaneScene(container, callbacks = {}) {
  let isSoftwareGl = detectSoftwareGl();

  const width = Math.max(300, container.clientWidth || 800);
  const height = Math.max(260, container.clientHeight || 460);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070d16');
  scene.fog = new THREE.FogExp2('#070d16', 0.0085);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 260);
  camera.position.set(16, 7.2, 17);

  let renderer;
  try {
    renderer = createRenderer(THREE,{
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    callbacks.onError?.(err);
    return null;
  }

  isSoftwareGl ||= !!renderer.software;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // Procedural studio reflection map
  let envRT;
  if(!renderer.software){
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();
  }

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Warm/Cool Studio 3-Point Lighting Rig
  const hemiLight = new THREE.HemisphereLight('#93c5fd', '#1e293b', 0.95);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#fff2df', 2.2);
  keyLight.position.set(18, 26, 20);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 90;
    const d = 18;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight('#38bdf8', 0.9);
  fillLight.position.set(-20, 10, -14);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight('#f59e0b', 0.75);
  rimLight.position.set(6, 8, -24);
  scene.add(rimLight);

  // OrbitControls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 4.2;
  controls.maxDistance = 42;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.target.set(0, 2.2, 0.5);

  let userControlling = false;
  let cameraTransitionActive = true;
  controls.disconnect();
  renderer.domElement.setAttribute('aria-label','مدل سه‌بعدی هواپیما');
  const detach=attachViewportGestures(renderer.domElement,{
    orbit(dx,dy){
      cameraTransitionActive=false;
      controls.rotateLeft(dx*.006);
      controls.rotateUp(dy*.005);
    },
    zoom(factor){
      cameraTransitionActive=false;
      if(factor<1) controls.dollyIn(factor); else controls.dollyOut(1/factor);
    },
    reset:()=>resetCamera(),
  });

  // WebGL context safety
  const onContextLost = (e) => {
    e.preventDefault();
    callbacks.onContextLost?.();
  };
  const onContextRestored = () => {
    callbacks.onContextRestored?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  // Ground plane + Horizon Runway
  const groundMat = new THREE.MeshStandardMaterial({
    color: '#0a121f',
    roughness: 0.95,
    metalness: 0.04,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  ground.receiveShadow = !isSoftwareGl;
  scene.add(ground);

  const runwayTex = createRunwayTexture(maxAniso);
  const runwayMat = new THREE.MeshStandardMaterial({
    map: runwayTex,
    roughness: 0.86,
    metalness: 0.08,
  });
  const runway = new THREE.Mesh(new THREE.PlaneGeometry(24, 240), runwayMat);
  runway.rotation.x = -Math.PI / 2;
  runway.position.y = 0;
  runway.receiveShadow = !isSoftwareGl;
  scene.add(runway);

  // Subtle shoulder markings
  const shoulderGeo = new THREE.BoxGeometry(0.45, 0.06, 240);
  const shoulderMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.9 });
  const shoulderL = new THREE.Mesh(shoulderGeo, shoulderMat);
  shoulderL.position.set(12.2, 0.01, 0);
  const shoulderR = shoulderL.clone();
  shoulderR.position.x = -12.2;
  scene.add(shoulderL, shoulderR);

  // Runway Edge Lights (InstancedMesh)
  const edgeLightCount = 60;
  const edgeBulbGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.34, 8);
  const edgeBulbMat = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    emissive: '#38bdf8',
    emissiveIntensity: 1.5,
    roughness: 0.3,
  });
  const edgeLights = new THREE.InstancedMesh(edgeBulbGeo, edgeBulbMat, edgeLightCount);
  edgeLights.frustumCulled = false;
  scene.add(edgeLights);

  // Centerline glowing studs (InstancedMesh)
  const centerCount = 32;
  const centerGeo = new THREE.BoxGeometry(0.28, 0.05, 0.9);
  const centerMat = new THREE.MeshStandardMaterial({
    color: '#fef3c7',
    emissive: '#f59e0b',
    emissiveIntensity: 1.25,
    roughness: 0.4,
  });
  const centerLights = new THREE.InstancedMesh(centerGeo, centerMat, centerCount);
  centerLights.frustumCulled = false;
  scene.add(centerLights);

  // Distant hangar / airport terminal silhouettes for depth
  const terminalMat = new THREE.MeshStandardMaterial({
    color: '#111c2d',
    roughness: 0.78,
    metalness: 0.25,
  });
  const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.2, 11, 10), terminalMat);
  towerBase.position.set(-28, 5.5, -18);
  const towerCab = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.35, 2.2, 12),
    new THREE.MeshStandardMaterial({
      color: '#1e3a5f',
      emissive: '#38bdf8',
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.7,
    })
  );
  towerCab.position.set(-28, 11.8, -18);
  scene.add(towerBase, towerCab);

  // AIRCRAFT ASSEMBLY
  const airplane = new THREE.Group();
  airplane.position.set(0, 1.95, 0);
  scene.add(airplane);

  // Materials
  const fuselageTex = createFuselageTexture(maxAniso);
  const fuselageMat = new THREE.MeshPhysicalMaterial({
    map: fuselageTex,
    roughness: 0.36,
    metalness: 0.22,
    clearcoat: 0.5,
    clearcoatRoughness: 0.22,
  });

  const alloyMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.38,
    metalness: 0.72,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#334155',
    roughness: 0.52,
    metalness: 0.65,
  });

  const rubberMat = new THREE.MeshStandardMaterial({
    color: '#111827',
    roughness: 0.9,
    metalness: 0.05,
  });

  const wingMainMat = new THREE.MeshStandardMaterial({
    color: '#cfd9e6',
    roughness: 0.42,
    metalness: 0.32,
  });

  const blueAccentMat = new THREE.MeshStandardMaterial({
    color: '#0284c7',
    roughness: 0.38,
    metalness: 0.28,
  });

  // Fuselage using LatheGeometry (axis Y -> rotateX(PI/2) so nose faces +Z)
  const lathePts = [
    new THREE.Vector2(0.0, -7.2),
    new THREE.Vector2(0.22, -6.7),
    new THREE.Vector2(0.62, -5.6),
    new THREE.Vector2(1.06, -3.8),
    new THREE.Vector2(1.22, -2.5),
    new THREE.Vector2(1.24, 3.8),
    new THREE.Vector2(1.16, 4.9),
    new THREE.Vector2(0.92, 5.9),
    new THREE.Vector2(0.55, 6.75),
    new THREE.Vector2(0.22, 7.15),
    new THREE.Vector2(0.0, 7.3),
  ];
  const fuselageGeo = new THREE.LatheGeometry(lathePts, 32);
  fuselageGeo.rotateX(Math.PI / 2);
  const fuselage = new THREE.Mesh(fuselageGeo, fuselageMat);
  fuselage.castShadow = !isSoftwareGl;
  fuselage.receiveShadow = !isSoftwareGl;
  airplane.add(fuselage);

  // Cockpit windshield visor
  const windshieldGeo = new THREE.SphereGeometry(1.16, 20, 12, 0, Math.PI * 2, 0.32, 0.42);
  windshieldGeo.rotateX(Math.PI / 2);
  windshieldGeo.scale(0.96, 0.72, 1.15);
  const windshield = new THREE.Mesh(
    windshieldGeo,
    new THREE.MeshPhysicalMaterial({
      color: '#0b192c',
      roughness: 0.12,
      metalness: 0.85,
      clearcoat: 1.0,
    })
  );
  windshield.position.set(0, 0.38, 4.95);
  airplane.add(windshield);

  // Cabin windows (InstancedMesh)
  const winCount = 44;
  const winGeo = new THREE.BoxGeometry(0.08, 0.24, 0.17);
  const winMat = new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    emissive: '#38bdf8',
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const cabinWindows = new THREE.InstancedMesh(winGeo, winMat, winCount);
  let wIdx = 0;
  for (let side of [-1, 1]) {
    for (let i = 0; i < 22; i++) {
      _vec3A.set(side * 1.19, 0.24, -3.1 + i * 0.34);
      _euler.set(0, 0, side * -0.14);
      _quat.setFromEuler(_euler);
      _scale.set(1, 1, 1);
      _mat4.compose(_vec3A, _quat, _scale);
      cabinWindows.setMatrixAt(wIdx++, _mat4);
    }
  }
  cabinWindows.instanceMatrix.needsUpdate = true;
  cabinWindows.computeBoundingSphere();
  airplane.add(cabinWindows);

  // Tail Fin (Vertical Stabilizer)
  const vTailShape = new THREE.Shape();
  vTailShape.moveTo(0, 0);
  vTailShape.lineTo(-2.7, 0);
  vTailShape.lineTo(-3.9, 3.3);
  vTailShape.lineTo(-2.85, 3.3);
  vTailShape.closePath();
  const vTailGeo = new THREE.ExtrudeGeometry(vTailShape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  vTailGeo.rotateY(-Math.PI / 2);
  vTailGeo.translate(0.1, 0.72, -3.55);
  const vTail = new THREE.Mesh(vTailGeo, blueAccentMat);
  vTail.castShadow = !isSoftwareGl;
  airplane.add(vTail);

  // Horizontal Stabilizers + Elevator pivot
  const hTailGroup = new THREE.Group();
  hTailGroup.position.set(0, 0.32, -5.85);
  const stabGeo = new THREE.ExtrudeGeometry(createAirfoilShape(1.5, 0.16, -0.02), {
    depth: 5.4,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  stabGeo.rotateY(-Math.PI / 2);
  stabGeo.translate(2.7, 0, 0);
  const stabMesh = new THREE.Mesh(stabGeo, wingMainMat);
  hTailGroup.add(stabMesh);
  airplane.add(hTailGroup);

  // Solid Left Wing (+X side, carries the Stage 2 cutaway Turbofan engine)
  const solidWingShape = createAirfoilShape(3.0, 0.42, 0.14);
  const leftWingGeo = new THREE.ExtrudeGeometry(solidWingShape, {
    depth: 6.8,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  leftWingGeo.rotateY(-Math.PI / 2);
  leftWingGeo.translate(7.75, -0.25, 0.6);
  const leftWing = new THREE.Mesh(leftWingGeo, wingMainMat);
  leftWing.rotation.y = 0.2;
  leftWing.rotation.z = 0.06;
  leftWing.castShadow = !isSoftwareGl;
  airplane.add(leftWing);

  // Winglet Left (attached to left wing tip)
  const wingletGeo = new THREE.BoxGeometry(0.1, 1.15, 0.72);
  const leftWinglet = new THREE.Mesh(wingletGeo, blueAccentMat);
  leftWinglet.position.set(7.72, 0.34, 0.32);
  leftWinglet.rotation.z = -0.26;
  leftWing.add(leftWinglet);

  // RIGHT WING (-X side): 6-LAYER CUTAWAY INTERACTIVE ASSEMBLY
  const wingCutaway = new THREE.Group();
  wingCutaway.position.set(-4.35, -0.05, -0.28);
  wingCutaway.rotation.y = -0.18;
  wingCutaway.rotation.z = -0.04;
  airplane.add(wingCutaway);

  const wingChord = 3.15;
  const wingThick = 0.5;
  const wingCamber = 0.18;
  const wingSpan = 6.2;

  const layerGroups = [];
  const layerMaterials = [];
  const layerClickables = [];

  function registerLayer(layerId, group, mat) {
    group.userData.layerId = layerId;
    group.traverse((child) => {
      if (child.isMesh) {
        child.userData.layerId = layerId;
        layerClickables.push(child);
      }
    });
    layerGroups[layerId] = group;
    layerMaterials[layerId] = mat;
    wingCutaway.add(group);
  }

  // Layer 0: Upper Wing Skin
  const upperGroup = new THREE.Group();
  const upperMat = new THREE.MeshPhysicalMaterial({
    color: '#dbeafe',
    emissive: '#38bdf8',
    emissiveIntensity: 0.06,
    roughness: 0.34,
    metalness: 0.25,
    clearcoat: 0.45,
  });
  const upperMesh = new THREE.Mesh(
    createAirfoilShellGeometry(wingChord, wingThick, wingCamber, wingSpan, true),
    upperMat
  );
  upperMesh.castShadow = !isSoftwareGl;
  upperGroup.add(upperMesh);
  registerLayer(0, upperGroup, upperMat);

  // Layer 1: Spars & Structural Ribs (InstancedMesh)
  const frameGroup = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    emissive: '#64748b',
    emissiveIntensity: 0.08,
    roughness: 0.32,
    metalness: 0.85,
  });
  const sparGeo = new THREE.BoxGeometry(wingSpan * 0.96, 0.22, 0.14);
  const frontSpar = new THREE.Mesh(sparGeo, frameMat);
  frontSpar.position.set(0, 0.08, 0.72);
  const rearSpar = new THREE.Mesh(sparGeo, frameMat);
  rearSpar.position.set(0, 0.02, -0.58);
  frameGroup.add(frontSpar, rearSpar);

  const ribShape = createAirfoilShape(wingChord * 0.9, wingThick * 0.72, wingCamber * 0.85);
  const ribGeo = new THREE.ExtrudeGeometry(ribShape, { depth: 0.06, bevelEnabled: false });
  ribGeo.rotateY(-Math.PI / 2);
  ribGeo.translate(0.03, 0, 0);
  const ribCount = 12;
  const ribsInst = new THREE.InstancedMesh(ribGeo, frameMat, ribCount);
  for (let i = 0; i < ribCount; i++) {
    const x = -wingSpan * 0.44 + (i / (ribCount - 1)) * wingSpan * 0.88;
    _vec3A.set(x, 0, 0);
    _quat.identity();
    _scale.set(1, 1, 1);
    _mat4.compose(_vec3A, _quat, _scale);
    ribsInst.setMatrixAt(i, _mat4);
  }
  ribsInst.instanceMatrix.needsUpdate = true;
  ribsInst.computeBoundingSphere();
  frameGroup.add(ribsInst);
  registerLayer(1, frameGroup, frameMat);

  // Layer 2: Fuel Tank & Hydraulic Lines
  const fuelGroup = new THREE.Group();
  const fuelMat = new THREE.MeshStandardMaterial({
    color: '#f59e0b',
    emissive: '#d97706',
    emissiveIntensity: 0.25,
    roughness: 0.3,
    metalness: 0.18,
    transparent: true,
    opacity: 0.88,
  });
  const tankGeo = new THREE.BoxGeometry(wingSpan * 0.78, 0.16, 1.05);
  const tankMesh = new THREE.Mesh(tankGeo, fuelMat);
  tankMesh.position.set(0, 0.03, 0.08);
  fuelGroup.add(tankMesh);

  const pipeGeo = new THREE.CylinderGeometry(0.035, 0.035, wingSpan * 0.88, 10);
  pipeGeo.rotateZ(Math.PI / 2);
  const pipeMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.25, metalness: 0.8 });
  const pipe1 = new THREE.Mesh(pipeGeo, pipeMat);
  pipe1.position.set(0, 0.04, 0.65);
  const pipe2 = new THREE.Mesh(pipeGeo, pipeMat);
  pipe2.position.set(0, -0.02, -0.5);
  fuelGroup.add(pipe1, pipe2);
  registerLayer(2, fuelGroup, fuelMat);

  // Layer 3: Leading-Edge Slats (movable)
  const slatGroup = new THREE.Group();
  const slatPivot = new THREE.Group();
  const slatMat = new THREE.MeshStandardMaterial({
    color: '#22d3ee',
    emissive: '#06b6d4',
    emissiveIntensity: 0.18,
    roughness: 0.36,
    metalness: 0.45,
  });
  const slatGeo = new THREE.BoxGeometry(wingSpan * 0.92, 0.14, 0.42);
  const slatMesh = new THREE.Mesh(slatGeo, slatMat);
  slatMesh.position.set(0, 0.02, wingChord * 0.52);
  slatMesh.rotation.x = 0.22;
  slatPivot.add(slatMesh);
  slatGroup.add(slatPivot);
  registerLayer(3, slatGroup, slatMat);

  // Layer 4: Trailing-Edge Flaps (movable)
  const flapGroup = new THREE.Group();
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, 0.02, -wingChord * 0.36);
  const flapMat = new THREE.MeshStandardMaterial({
    color: '#fb923c',
    emissive: '#ea580c',
    emissiveIntensity: 0.16,
    roughness: 0.4,
    metalness: 0.38,
  });
  const flapGeo = new THREE.BoxGeometry(wingSpan * 0.88, 0.11, 0.72);
  const flapMesh = new THREE.Mesh(flapGeo, flapMat);
  flapMesh.position.set(0, 0, -0.34);
  flapPivot.add(flapMesh);
  flapGroup.add(flapPivot);
  registerLayer(4, flapGroup, flapMat);

  // Layer 5: Lower Wing Skin
  const lowerGroup = new THREE.Group();
  const lowerMat = new THREE.MeshPhysicalMaterial({
    color: '#93c5fd',
    emissive: '#2563eb',
    emissiveIntensity: 0.08,
    roughness: 0.42,
    metalness: 0.28,
  });
  const lowerMesh = new THREE.Mesh(
    createAirfoilShellGeometry(wingChord, wingThick, wingCamber, wingSpan, false),
    lowerMat
  );
  lowerGroup.add(lowerMesh);
  registerLayer(5, lowerGroup, lowerMat);

  // Right Winglet
  const rightWinglet = new THREE.Mesh(wingletGeo, blueAccentMat);
  rightWinglet.position.set(-wingSpan * 0.5 - 0.02, 0.58, -0.25);
  rightWinglet.rotation.z = 0.24;
  wingCutaway.add(rightWinglet);

  // TWIN TURBOFAN ENGINES
  function createTurbofan(isDetailedCutaway) {
    const engine = new THREE.Group();

    // Pylon
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.75, 1.45), darkMetalMat);
    pylon.position.set(0, 0.72, 0.05);
    engine.add(pylon);

    // Outer nacelle (top/bottom halves so cutaway slides cleanly in Stage 2)
    const nacelleOuterMat = new THREE.MeshPhysicalMaterial({
      color: '#e2e8f0',
      roughness: 0.28,
      metalness: 0.45,
      clearcoat: 0.65,
      side: THREE.DoubleSide,
    });
    const backHalfGeo = new THREE.CylinderGeometry(0.76, 0.64, 2.3, 28, 1, true, Math.PI * 0.95, Math.PI * 1.15);
    backHalfGeo.rotateX(Math.PI / 2);
    const backHalf = new THREE.Mesh(backHalfGeo, nacelleOuterMat);
    engine.add(backHalf);

    const coverHalfGeo = new THREE.CylinderGeometry(0.76, 0.64, 2.3, 28, 1, true, Math.PI * 0.1, Math.PI * 0.85);
    coverHalfGeo.rotateX(Math.PI / 2);
    const coverMat = nacelleOuterMat.clone();
    coverMat.transparent = true;
    coverMat.opacity = 1;
    const coverHalf = new THREE.Mesh(coverHalfGeo, coverMat);
    engine.add(coverHalf);

    // Intake aluminum lip ring
    const lipGeo = new THREE.TorusGeometry(0.72, 0.08, 12, 32);
    const lip = new THREE.Mesh(lipGeo, alloyMat);
    lip.position.z = 1.12;
    engine.add(lip);

    // Core casing
    const coreMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.42, metalness: 0.82 });
    const coreShell = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 1.85, 22), coreMat);
    coreShell.rotation.x = Math.PI / 2;
    coreShell.position.z = -0.1;
    engine.add(coreShell);

    // Combustion chamber glowing ring
    const combMat = new THREE.MeshStandardMaterial({
      color: '#f97316',
      emissive: '#f59e0b',
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });
    const combRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.095, 12, 24), combMat);
    combRing.position.z = -0.3;
    engine.add(combRing);

    // Exhaust nozzle cone
    const nozzle = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.9, 20),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.9 })
    );
    nozzle.rotation.x = -Math.PI / 2;
    nozzle.position.z = -1.42;
    engine.add(nozzle);

    // Spinner cone
    const spinner = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.46, 18),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.65 })
    );
    spinner.rotation.x = Math.PI / 2;
    spinner.position.z = 1.05;
    engine.add(spinner);

    // Fan Blades (InstancedMesh)
    const fanGroup = new THREE.Group();
    fanGroup.position.z = 0.92;
    const fanBladeCount = 22;
    const fanBladeGeo = new THREE.BoxGeometry(0.06, 0.56, 0.19);
    fanBladeGeo.translate(0, 0.34, 0);
    const fanBladeMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.25,
      metalness: 0.88,
    });
    const fanBlades = new THREE.InstancedMesh(fanBladeGeo, fanBladeMat, fanBladeCount);
    for (let i = 0; i < fanBladeCount; i++) {
      const a = (i / fanBladeCount) * Math.PI * 2;
      _quat.setFromEuler(_euler.set(0.38, 0.22, a));
      _vec3A.set(0, 0, 0);
      _scale.set(1, 1, 1);
      _mat4.compose(_vec3A, _quat, _scale);
      fanBlades.setMatrixAt(i, _mat4);
    }
    fanBlades.instanceMatrix.needsUpdate = true;
    fanBlades.computeBoundingSphere();
    fanGroup.add(fanBlades);
    engine.add(fanGroup);

    // Compressor Blades (InstancedMesh) for cutaway engine
    let compGroup = null;
    if (isDetailedCutaway) {
      compGroup = new THREE.Group();
      compGroup.position.z = 0.3;
      const compCount = 36;
      const compGeo = new THREE.BoxGeometry(0.035, 0.36, 0.09);
      compGeo.translate(0, 0.22, 0);
      const compMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.22, metalness: 0.92 });
      const compInst = new THREE.InstancedMesh(compGeo, compMat, compCount);
      for (let i = 0; i < compCount; i++) {
        const ring = i < 18 ? 0 : 1;
        const idx = i % 18;
        const a = (idx / 18) * Math.PI * 2;
        _quat.setFromEuler(_euler.set(0.45, 0, a));
        _vec3A.set(0, 0, ring * -0.26);
        _scale.set(1, ring === 0 ? 1 : 0.82, 1);
        _mat4.compose(_vec3A, _quat, _scale);
        compInst.setMatrixAt(i, _mat4);
      }
      compInst.instanceMatrix.needsUpdate = true;
      compInst.computeBoundingSphere();
      compGroup.add(compInst);
      engine.add(compGroup);
    }

    // Soft exhaust glow plume
    const plumeMat = new THREE.MeshBasicMaterial({
      color: '#f59e0b',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const plumeGeo = new THREE.ConeGeometry(0.48, 2.8, 16, 1, true);
    plumeGeo.rotateX(Math.PI / 2);
    plumeGeo.translate(0, 0, -2.5);
    const plume = new THREE.Mesh(plumeGeo, plumeMat);
    engine.add(plume);

    return { engine, fanGroup, compGroup, coverHalf, coverMat, combMat, plume, plumeMat };
  }

  const leftEngine = createTurbofan(true); // Stage 2 zoom target on +X side
  leftEngine.engine.position.set(2.95, -0.92, 1.38);
  airplane.add(leftEngine.engine);

  const rightEngine = createTurbofan(false);
  rightEngine.engine.position.set(-2.95, -0.92, 1.38);
  airplane.add(rightEngine.engine);

  // Tricycle Landing Gear (grounded so bottom of wheels touch y = 0 when airplane.position.y = 1.95)
  const gearGroup = new THREE.Group();
  function addGearLeg(x, z, wheelScale = 1) {
    const leg = new THREE.Group();
    leg.position.set(x, -1.05, z);
    const tireR = 0.29 * wheelScale;
    const wheelCenterY = -0.9 + tireR; // seats bottom flush at local y = -1.95 (world y = 0)
    const strutLen = Math.abs(wheelCenterY) + 0.06;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, strutLen, 10), alloyMat);
    strut.position.y = wheelCenterY * 0.5;
    leg.add(strut);
    const tireGeo = new THREE.CylinderGeometry(tireR, tireR, 0.14 * wheelScale, 16);
    tireGeo.rotateZ(Math.PI / 2);
    const tireL = new THREE.Mesh(tireGeo, rubberMat);
    tireL.position.set(-0.14 * wheelScale, wheelCenterY, 0);
    const tireRMesh = tireL.clone();
    tireRMesh.position.x = 0.14 * wheelScale;
    leg.add(tireL, tireRMesh);
    gearGroup.add(leg);
  }
  addGearLeg(0, 4.45, 0.76);
  addGearLeg(1.55, -0.3, 1.0);
  addGearLeg(-1.55, -0.3, 1.0);
  airplane.add(gearGroup);

  // 3D Force Vector Arrows attached to airplane
  const liftArrow = createForceArrow('#38bdf8', 3.4);
  liftArrow.position.set(0, 0.65, 0.2);
  airplane.add(liftArrow);

  const weightArrow = createForceArrow('#f87171', 2.6);
  weightArrow.rotation.z = Math.PI;
  weightArrow.position.set(0, -0.35, 0.2);
  airplane.add(weightArrow);

  const thrustArrow = createForceArrow('#f59e0b', 3.1);
  thrustArrow.rotation.x = Math.PI / 2;
  thrustArrow.position.set(0, -0.2, 6.2);
  airplane.add(thrustArrow);

  const dragArrow = createForceArrow('#94a3b8', 1.8);
  dragArrow.rotation.x = -Math.PI / 2;
  dragArrow.position.set(0, 0.4, -5.8);
  airplane.add(dragArrow);

  // AIRFLOW STREAMLINES over Right Cutaway Wing (InstancedMesh)
  const flowCount = 120;
  const flowGeo = new THREE.BoxGeometry(0.065, 0.045, 0.68);
  const flowMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  const airflowMesh = new THREE.InstancedMesh(flowGeo, flowMat, flowCount);
  airflowMesh.frustumCulled = false;
  wingCutaway.add(airflowMesh);

  const flowData = [];
  for (let i = 0; i < flowCount; i++) {
    const lane = i % 6;
    const isUpper = i % 2 === 0;
    flowData.push({
      x: -wingSpan * 0.44 + (lane / 5) * wingSpan * 0.88 + (Math.random() - 0.5) * 0.35,
      phase: Math.random(),
      isUpper,
      speedBias: 0.85 + Math.random() * 0.3,
      layerOffset: isUpper ? 0.38 + (i % 3) * 0.16 : -0.36 - (i % 3) * 0.14,
    });
  }

  // EXHAUST JET PARTICLES behind Left Cutaway Turbofan (InstancedMesh)
  const jetCount = 72;
  const jetGeo = new THREE.BoxGeometry(0.075, 0.075, 0.45);
  const jetMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const jetParticles = new THREE.InstancedMesh(jetGeo, jetMat, jetCount);
  jetParticles.frustumCulled = false;
  leftEngine.engine.add(jetParticles);
  const jetData = [];
  for (let i = 0; i < jetCount; i++) {
    jetData.push({
      phase: Math.random(),
      angle: Math.random() * Math.PI * 2,
      radius: 0.14 + Math.random() * 0.36,
      isBypass: i % 2 === 0,
    });
  }

  // Pre-warm shaders on real GPUs
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Interactive Layer Raycasting (Stage 3)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownX = 0;
  let pointerDownY = 0;

  const onPointerDown = (e) => {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  };
  const onPointerUp = (e) => {
    const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (moved > 8) return; // drag, not click
    if (appState.stage !== 2) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(layerClickables, false);
    if (hits.length > 0 && typeof hits[0].object.userData.layerId === 'number') {
      callbacks.onSelectLayer?.(hits[0].object.userData.layerId);
    }
  };
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  // Scene State
  let appState = {
    stage: 0,
    timeline: 0, // 0..1 across all 4 stages
    throttle: 92,
    flaps: 15,
    pitch: 10,
    headwind: 10,
    explosion: 1.0, // Stage 3 layer spread
    selectedLayer: 0,
    physics: {
      liftKN: 700,
      weightKN: 667,
      thrustKN: 220,
      dragKN: 75,
      airspeedKt: 162,
      stalled: false,
      liftToWeight: 1.05,
    },
  };

  // Smoothed animation values
  const anim = {
    explode: 0,
    nacelleOpen: 0,
    pitchRad: 0,
    altitude: 1.95,
    flapRad: 0.2,
    slatOut: 0.08,
    runwayScroll: 0,
    fanAngle: 0,
    camTargetPos: new THREE.Vector3(16, 7.2, 17),
    camTargetLook: new THREE.Vector3(0, 2.2, 0.5),
  };

  const layerRestY = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0];
  // Exaggerated vertical separation order in Stage 3 (top to bottom)
  const layerExplodeOffsets = [
    { y: 1.85, z: 0.0 }, // 0 upper skin
    { y: 1.05, z: 0.0 }, // 1 spars & ribs
    { y: 0.25, z: 0.0 }, // 2 fuel & hydraulic lines
    { y: -0.35, z: 1.05 }, // 3 leading edge slats
    { y: -0.55, z: -1.1 }, // 4 trailing edge flaps
    { y: -1.45, z: 0.0 }, // 5 lower skin
  ];

  function computeCameraPreset(stage) {
    const aspect = Math.max(0.45, camera.aspect || 1);
    const mobilePull = aspect < 1 ? Math.min(1.85, 1.24 / Math.pow(aspect, 0.58)) : aspect < 1.3 ? 1.15 : 1.0;

    if (stage === 0) {
      // Overview 3/4 view with smooth subtle drift
      anim.camTargetPos.set(14.5 * mobilePull, 6.2 * Math.max(1, mobilePull * 0.85), 14.2 * mobilePull);
      anim.camTargetLook.set(0, 2.35, 0.2);
    } else if (stage === 1) {
      // Tight zoom onto left cutaway turbofan engine (+X side)
      anim.camTargetPos.set(7.6 * mobilePull, 1.65, 5.4 * mobilePull);
      anim.camTargetLook.set(2.95, 1.08, 1.1);
    } else if (stage === 2) {
      // Cutaway 6-layer right wing (-X side) framed completely inside viewport
      anim.camTargetPos.set(-10.8 * mobilePull, 3.35 * Math.max(1, mobilePull * 0.85), 9.6 * mobilePull);
      anim.camTargetLook.set(-4.35, 1.85, 0.0);
    } else {
      // Lab interactive 3/4 front-side view showing flaps, pitch, forces & airflow
      anim.camTargetPos.set(-13.8 * mobilePull, 5.6 * Math.max(1, mobilePull * 0.85), 13.6 * mobilePull);
      anim.camTargetLook.set(-0.4, 2.6, 0.2);
    }
  }

  function applyState(nextState, forceSnapCamera = false) {
    const stageChanged = nextState.stage !== appState.stage;
    appState = { ...appState, ...nextState };
    if (stageChanged || forceSnapCamera) {
      computeCameraPreset(appState.stage);
      cameraTransitionActive = true;
    }
  }

  function resetCamera() {
    computeCameraPreset(appState.stage);
    cameraTransitionActive = true;
  }

  // Handle container resize cleanly
  const onResize = () => {
    const w = Math.max(280, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || 360);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    computeCameraPreset(appState.stage);
    cameraTransitionActive = true;
  };
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(container);
  window.addEventListener('resize', onResize);

  // Initial preset fit
  computeCameraPreset(0);
  camera.position.copy(anim.camTargetPos);
  controls.target.copy(anim.camTargetLook);
  controls.update();

  // Frame loop (respects software WebGL pacing via afterDraw)
  let frameId = 0;
  let disposed = false;
  let lastTime = performance.now();
  let elapsed = 0;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min(0.06, Math.max(0.008, (now - lastTime) / 1000));
    lastTime = now;
    if(appState.playing!==false)elapsed += dt;

    const stage = appState.stage;
    const localProgress = Math.max(0, Math.min(1, appState.timeline * 4 - stage));
    const throttleNorm = appState.throttle / 100;
    const phys = appState.physics;

    // 1. Target mechanical states by stage
    let targetExplode = 0;
    let targetNacelleOpen = 0;
    let targetPitchDeg = 0;
    let targetAlt = 1.95;
    let targetFlapsDeg = appState.flaps;
    let scrollSpeed = 0;

    if (stage === 0) {
      // Dynamic takeoff roll -> VR rotate -> V2 liftoff
      const accel = THREE.MathUtils.smoothstep(localProgress, 0, 0.85);
      const liftPhase = THREE.MathUtils.smoothstep(localProgress, 0.48, 1.0);
      targetPitchDeg = THREE.MathUtils.lerp(0, 12.5, liftPhase);
      targetAlt = 1.95 + liftPhase * 3.1;
      targetFlapsDeg = 15;
      scrollSpeed = 4 + accel * 28;
    } else if (stage === 1) {
      // Engine cutaway open, stationary nose on runway
      targetNacelleOpen = 1;
      targetPitchDeg = 0;
      targetAlt = 1.95;
      scrollSpeed = 2 + throttleNorm * 10;
    } else if (stage === 2) {
      // Wing 6-layer exploded cutaway
      targetExplode = appState.explosion;
      targetPitchDeg = 6;
      targetAlt = 2.65;
      targetFlapsDeg = Math.max(15, appState.flaps);
      scrollSpeed = 6;
    } else {
      // Interactive lab
      targetPitchDeg = appState.pitch;
      const canLift = !phys.stalled && phys.liftToWeight >= 1.0;
      targetAlt = canLift ? 1.95 + Math.min(3.4, (phys.liftToWeight - 0.92) * 5.2) : 1.95;
      scrollSpeed = 4 + (phys.airspeedKt / 180) * 24;
    }

    // Smooth exponential damping
    const damp = 4.6;
    anim.explode = THREE.MathUtils.damp(anim.explode, targetExplode, damp, dt);
    anim.nacelleOpen = THREE.MathUtils.damp(anim.nacelleOpen, targetNacelleOpen, damp, dt);
    anim.pitchRad = THREE.MathUtils.damp(anim.pitchRad, -THREE.MathUtils.degToRad(targetPitchDeg), damp, dt);
    anim.altitude = THREE.MathUtils.damp(anim.altitude, targetAlt, 3.4, dt);
    anim.flapRad = THREE.MathUtils.damp(anim.flapRad, THREE.MathUtils.degToRad(targetFlapsDeg * 1.1), damp, dt);
    anim.slatOut = THREE.MathUtils.damp(anim.slatOut, targetFlapsDeg > 2 ? (targetFlapsDeg / 30) * 0.42 : 0, damp, dt);

    // Apply aircraft pose
    airplane.position.y = anim.altitude;
    airplane.rotation.x = anim.pitchRad;
    if (stage === 3 && phys.stalled) {
      airplane.rotation.z = Math.sin(elapsed * 9) * 0.032; // subtle stall buffet vibration
    } else {
      airplane.rotation.z = THREE.MathUtils.damp(airplane.rotation.z, 0, 5, dt);
    }

    // Flap & slat motion
    flapPivot.rotation.x = -anim.flapRad;
    slatPivot.position.set(0, -anim.slatOut * 0.35, anim.slatOut * 0.68);
    hTailGroup.rotation.x = anim.pitchRad * 0.65;

    // 6-layer wing explosion separation
    for (let i = 0; i < 6; i++) {
      const targetOff = layerExplodeOffsets[i];
      layerGroups[i].position.y = layerRestY[i] + targetOff.y * anim.explode;
      layerGroups[i].position.z = targetOff.z * anim.explode;
      const isSelected = stage === 2 && appState.selectedLayer === i;
      if (layerMaterials[i] && layerMaterials[i].emissiveIntensity !== undefined) {
        const baseE = i === 2 ? 0.24 : i === 3 || i === 4 ? 0.16 : 0.06;
        layerMaterials[i].emissiveIntensity = isSelected ? 0.58 : baseE;
      }
    }

    // Runway scroll & instanced lights
    anim.runwayScroll = (anim.runwayScroll + scrollSpeed * dt) % 240;
    runwayTex.offset.y = -anim.runwayScroll / 48;

    let eIdx = 0;
    for (let i = 0; i < 30; i++) {
      const z = ((i * 8 - anim.runwayScroll * 1.4 + 2400) % 240) - 120;
      for (const side of [-1, 1]) {
        _vec3A.set(side * 11.4, 0.16, z);
        _quat.identity();
        _scale.set(1, 1, 1);
        _mat4.compose(_vec3A, _quat, _scale);
        edgeLights.setMatrixAt(eIdx++, _mat4);
      }
    }
    edgeLights.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < centerCount; i++) {
      const z = ((i * 7.5 - anim.runwayScroll * 1.4 + 2400) % 240) - 120;
      _vec3A.set(0, 0.025, z);
      _quat.identity();
      _scale.set(1, 1, 1);
      _mat4.compose(_vec3A, _quat, _scale);
      centerLights.setMatrixAt(i, _mat4);
    }
    centerLights.instanceMatrix.needsUpdate = true;

    // Engines animation
    const fanSpeed = 2.5 + throttleNorm * 18;
    anim.fanAngle += fanSpeed * dt;
    leftEngine.fanGroup.rotation.z = anim.fanAngle;
    rightEngine.fanGroup.rotation.z = -anim.fanAngle;
    if (leftEngine.compGroup) leftEngine.compGroup.rotation.z = anim.fanAngle * 1.45;

    // Slide & fade cutaway cowling on left turbofan
    leftEngine.coverHalf.position.x = anim.nacelleOpen * 0.9;
    leftEngine.coverHalf.position.y = anim.nacelleOpen * 0.65;
    leftEngine.coverMat.opacity = Math.max(0.08, 1 - anim.nacelleOpen * 0.88);
    leftEngine.combMat.emissiveIntensity = 0.6 + throttleNorm * 2.4;
    leftEngine.plume.scale.set(0.7 + throttleNorm * 0.55, 0.7 + throttleNorm * 0.55, 0.6 + throttleNorm * 1.15);
    leftEngine.plumeMat.opacity = 0.1 + throttleNorm * 0.28;
    rightEngine.plume.scale.copy(leftEngine.plume.scale);
    rightEngine.plumeMat.opacity = leftEngine.plumeMat.opacity;

    // Exhaust jet tracer particles
    const showJet = stage === 1 || stage === 0 || stage === 3;
    jetParticles.visible = showJet;
    if (showJet) {
      for (let i = 0; i < jetCount; i++) {
        const d = jetData[i];
        d.phase = (d.phase + dt * (0.9 + throttleNorm * 1.9)) % 1;
        const z = 0.75 - d.phase * (4.2 + throttleNorm * 2.8);
        const r = d.isBypass ? d.radius + 0.18 + d.phase * 0.16 : d.radius * 0.65 + d.phase * 0.25;
        _vec3A.set(Math.cos(d.angle) * r, Math.sin(d.angle) * r, z);
        _quat.identity();
        const stretch = 0.6 + throttleNorm * 1.2;
        _scale.set(1, 1, stretch * (1 - d.phase * 0.5));
        _mat4.compose(_vec3A, _quat, _scale);
        jetParticles.setMatrixAt(i, _mat4);
        if (d.isBypass) {
          _color.set('#38bdf8');
        } else {
          _color.set('#f59e0b').lerp(new THREE.Color('#ef4444'), d.phase * 0.5);
        }
        jetParticles.setColorAt(i, _color);
      }
      jetParticles.instanceMatrix.needsUpdate = true;
      if (jetParticles.instanceColor) jetParticles.instanceColor.needsUpdate = true;
    }

    // Airflow Streamlines around Right Cutaway Wing
    const showFlow = stage === 0 || stage === 2 || stage === 3;
    airflowMesh.visible = showFlow;
    if (showFlow) {
      const flowSpeedBase = 0.45 + (phys.airspeedKt / 180) * 1.1;
      for (let i = 0; i < flowCount; i++) {
        const f = flowData[i];
        const speedMult = f.isUpper ? 1.38 : 0.88;
        f.phase = (f.phase + dt * flowSpeedBase * speedMult * f.speedBias) % 1;
        // Move from leading edge (+Z) to trailing edge (-Z)
        const z = 3.2 - f.phase * 6.8;
        const chordNorm = THREE.MathUtils.clamp((1.8 - z) / 3.6, 0, 1);
        let y = f.layerOffset + (f.isUpper ? anim.explode * 1.65 : -anim.explode * 1.25);

        if (f.isUpper) {
          // Smooth curve over cambered airfoil, or turbulent separation if stalled
          y += Math.sin(chordNorm * Math.PI) * (0.42 + anim.flapRad * 0.35);
          if (stage === 3 && phys.stalled && chordNorm > 0.3) {
            y += 0.35 + Math.sin(elapsed * 12 + i * 1.7) * 0.36;
          } else if (z < -0.5) {
            // Downwash behind trailing edge flap
            y -= (Math.abs(z + 0.5) / 3.2) * (0.6 + anim.flapRad * 1.2);
          }
        } else {
          if (z < -0.5) {
            y -= (Math.abs(z + 0.5) / 3.2) * (0.45 + anim.flapRad * 0.9);
          }
        }

        _vec3A.set(f.x, y, z);
        _euler.set(z < -0.5 && !(stage === 3 && phys.stalled && f.isUpper) ? -0.22 - anim.flapRad * 0.35 : 0, 0, 0);
        _quat.setFromEuler(_euler);
        _scale.set(1, 1, f.isUpper ? 1.25 : 0.85);
        _mat4.compose(_vec3A, _quat, _scale);
        airflowMesh.setMatrixAt(i, _mat4);

        if (stage === 3 && phys.stalled && f.isUpper && chordNorm > 0.35) {
          _color.set('#f87171');
        } else if (f.isUpper) {
          _color.set('#38bdf8');
        } else {
          _color.set('#f59e0b');
        }
        airflowMesh.setColorAt(i, _color);
      }
      airflowMesh.instanceMatrix.needsUpdate = true;
      if (airflowMesh.instanceColor) airflowMesh.instanceColor.needsUpdate = true;
    }

    // Force Vector Arrows scaling
    const showArrows = stage === 0 || stage === 3;
    liftArrow.visible = showArrows;
    weightArrow.visible = showArrows;
    thrustArrow.visible = showArrows;
    dragArrow.visible = showArrows;
    if (showArrows) {
      const liftRatio = Math.max(0.25, phys.liftKN / 667);
      const liftLen = stage === 0 ? 1.2 + localProgress * 2.8 : 1.0 + liftRatio * 2.6;
      setArrowLength(liftArrow, liftLen);
      liftArrow.userData.mat.color.set(phys.stalled && stage === 3 ? '#f87171' : '#38bdf8');
      liftArrow.userData.mat.emissive.set(phys.stalled && stage === 3 ? '#ef4444' : '#38bdf8');
      setArrowLength(weightArrow, 2.35);
      setArrowLength(thrustArrow, 1.0 + (phys.thrustKN / 240) * 2.5);
      setArrowLength(dragArrow, 0.7 + (phys.dragKN / 220) * 1.9);
    }

    // Dynamic lighting warmth shift per stage
    fillLight.intensity = stage === 2 ? 1.35 : stage === 1 ? 1.15 : 0.9;
    rimLight.intensity = stage === 1 ? 1.4 : 0.75;

    // Gentle orbital breathing in Stage 0 if user isn't dragging
    if (stage === 0 && cameraTransitionActive && !userControlling) {
      const aspect = Math.max(0.45, camera.aspect || 1);
      const mobilePull = aspect < 1 ? Math.min(1.85, 1.24 / Math.pow(aspect, 0.58)) : aspect < 1.3 ? 1.15 : 1.0;
      const sway = Math.sin(elapsed * 0.25) * 0.35 + localProgress * 0.25;
      const radius = 19.8 * mobilePull;
      anim.camTargetPos.set(Math.sin(0.82 + sway) * radius, 5.8 * Math.max(1, mobilePull * 0.85), Math.cos(0.82 + sway) * radius);
      anim.camTargetLook.set(0, anim.altitude + 0.35, 0.2);
    }

    // Smooth camera transition (never fights user!)
    if (cameraTransitionActive && !userControlling) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, anim.camTargetPos.x, 3.8, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, anim.camTargetPos.y, 3.8, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, anim.camTargetPos.z, 3.8, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, anim.camTargetLook.x, 4.2, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, anim.camTargetLook.y, 4.2, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, anim.camTargetLook.z, 4.2, dt);
      if (
        stage !== 0 &&
        camera.position.distanceTo(anim.camTargetPos) < 0.08 &&
        controls.target.distanceTo(anim.camTargetLook) < 0.08
      ) {
        cameraTransitionActive = false;
      }
    }

    // Safety clamps so camera never passes underground or inside the closed fuselage
    controls.update();
    if (camera.position.y < 0.52) camera.position.y = 0.52;
    _vec3B.set(0, anim.altitude, 0);
    const localCamX = camera.position.x;
    const localCamY = camera.position.y - anim.altitude;
    const localCamZ = camera.position.z;
    if (Math.abs(localCamX) < 1.65 && Math.abs(localCamY) < 1.65 && localCamZ > -7.2 && localCamZ < 7.5) {
      const sign = localCamX >= 0 ? 1 : -1;
      camera.position.x = sign * 1.95;
    }

    renderer.render(scene, camera);

    if(callbacks.externalLoop) return;
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  if(!callbacks.externalLoop)tick();

  function dispose() {
    disposed = true;
    cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    resizeObserver.disconnect();
    window.removeEventListener('resize', onResize);
    renderer.domElement.removeEventListener('pointerdown', onPointerDown);
    renderer.domElement.removeEventListener('pointerup', onPointerUp);
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
    detach();
    controls.dispose();
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    runwayTex.dispose();
    fuselageTex.dispose();
    envRT?.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  }

  return { applyState, resetCamera, dispose, renderFrame:tick };
}
