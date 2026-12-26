import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Expand,
  Flame,
  RotateCcw,
  Wind,
} from 'lucide-react';
import {
  type CoolingMode,
  RACK_EQUIPMENT,
  type RackUnitId,
  type SimulatorOutputs,
} from '../data/simulatorModel';
import {
  createBezelTexture,
  createContactShadowTexture,
  createFloorGridTexture,
  createURulerTexture,
} from '../three/rackTextures';

export type CameraPreset = 'iso' | 'front' | 'rear' | 'top';

interface Rack3DViewportProps {
  selectedUnitId: RackUnitId;
  onSelectUnit: (id: RackUnitId) => void;
  fanRpm: number;
  inletTempC: number;
  coolingMode: CoolingMode;
  outputs: SimulatorOutputs;
  fiberFault: boolean;
  g5Fault: boolean;
  satFault: boolean;
}

// Pre-allocated GC-free math scratch objects at module scope
const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _color = new THREE.Color();
const _coldColor = new THREE.Color('#22D3EE');
const _warmColor = new THREE.Color('#F59E0B');
const _hotColor = new THREE.Color('#EF4444');

const RACK_W = 0.92;
const RACK_D = 1.06;
const RACK_INNER_W = 0.74;
const PLINTH_H = 0.1;
const UNIT_H = 0.0445; // standard 1U scale (42 * 0.0445 = 1.869 m)
const RACK_STACK_H = 42 * UNIT_H;
const RACK_TOP_Y = PLINTH_H + RACK_STACK_H + 0.06;

const PRESET_VIEWS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [2.15, 1.55, 2.55], target: [0, 1.06, 0] },
  front: { pos: [0, 1.12, 3.05], target: [0, 1.05, 0] },
  rear: { pos: [-0.85, 1.25, -2.85], target: [0, 1.05, 0] },
  top: { pos: [0.3, 3.65, 1.65], target: [0, 0.95, 0] },
};

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function unitCenterY(uStart: number, uEnd: number): number {
  const midU = (uStart + uEnd) / 2 - 0.5;
  return PLINTH_H + midU * UNIT_H;
}

function unitHeight(uStart: number, uEnd: number): number {
  return (uEnd - uStart + 1) * UNIT_H - 0.004;
}

function tempToColor(tempC: number): THREE.Color {
  const t = Math.max(0, Math.min(1, (tempC - 22) / 55));
  if (t < 0.5) {
    return _color.copy(_coldColor).lerp(_warmColor, t * 2);
  }
  return _color.copy(_warmColor).lerp(_hotColor, (t - 0.5) * 2);
}

interface UnitSceneEntry {
  id: RackUnitId;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  selectFrame: THREE.LineSegments;
  ledBarMat: THREE.MeshStandardMaterial;
  thermalTintMat: THREE.MeshStandardMaterial;
  thermalOverlayMesh: THREE.Mesh;
  baseZ: number;
  currentZ: number;
  moduleId: string;
}

interface AirflowParticle {
  x: number;
  y: number;
  z: number;
  speedScale: number;
  phase: number;
}

export function Rack3DViewport({
  selectedUnitId,
  onSelectUnit,
  fanRpm,
  inletTempC,
  coolingMode,
  outputs,
  fiberFault,
  g5Fault,
  satFault,
}: Rack3DViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [explodeView, setExplodeView] = useState(false);
  const [showAirflow, setShowAirflow] = useState(true);
  const [showThermalOverlay, setShowThermalOverlay] = useState(false);
  const [hoveredUnit, setHoveredUnit] = useState<RackUnitId | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPreset>('iso');

  // Mutable refs read inside the WebGL render loop so React state never rebuilds the scene
  const stateRef = useRef({
    selectedUnitId,
    onSelectUnit,
    fanRpm,
    inletTempC,
    coolingMode,
    outputs,
    fiberFault,
    g5Fault,
    satFault,
    explodeView,
    showAirflow,
    showThermalOverlay,
    hoveredUnit: null as RackUnitId | null,
  });

  stateRef.current = {
    selectedUnitId,
    onSelectUnit,
    fanRpm,
    inletTempC,
    coolingMode,
    outputs,
    fiberFault,
    g5Fault,
    satFault,
    explodeView,
    showAirflow,
    showThermalOverlay,
    hoveredUnit,
  };

  // Trigger camera transition via ref callback
  const cameraRequestRef = useRef<{ preset: CameraPreset; seq: number } | null>(null);
  const triggerCamera = (preset: CameraPreset) => {
    setActivePreset(preset);
    cameraRequestRef.current = { preset, seq: (cameraRequestRef.current?.seq ?? 0) + 1 };
  };

  // Keyboard shortcut 'H' toggles bottom dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea, select, button')) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser. Switch to the 2D PCB Schematic view.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initW = Math.max(container.clientWidth, 320);
    const initH = Math.max(container.clientHeight, 360);
    renderer.setSize(initW, initH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const bgHex = '#061511';
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.085);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 40);
    camera.position.set(...PRESET_VIEWS.iso.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...PRESET_VIEWS.iso.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.25;
    controls.maxDistance = 6.5;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.update();

    let transitioning = false;
    let lastCameraSeq = 0;

    // Cancel any scripted camera transition immediately when the user interacts
    const onControlStart = () => {
      transitioning = false;
    };
    controls.addEventListener('start', onControlStart);

    // 3-Point Warm/Cool Lighting Rig
    const hemiLight = new THREE.HemisphereLight('#A8E0D4', '#081814', 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFEAD0', 2.4);
    keyLight.position.set(3.2, 4.6, 3.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 14;
    const d = 2.4;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#5EEAD4', 0.95);
    rimLight.position.set(-2.8, 2.5, -2.6);
    scene.add(rimLight);

    // Track disposable resources
    const disposables: { dispose: () => void }[] = [envTex];
    const track = <T extends { dispose: () => void }>(res: T): T => {
      disposables.push(res);
      return res;
    };

    // Raised Data Center Floor & Contact Shadow
    const floorTex = track(createFloorGridTexture(maxAnisotropy));
    const floorGeo = track(new THREE.PlaneGeometry(24, 24));
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.85,
        metalness: 0.12,
      }),
    );
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    const shadowTex = track(createContactShadowTexture());
    const shadowGeo = track(new THREE.PlaneGeometry(RACK_W * 2.2, RACK_D * 2.1));
    const shadowMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.004;
    scene.add(contactShadow);

    // Main 42U Cabinet Root (grounded bottom-center at y = 0)
    const rackRoot = new THREE.Group();
    scene.add(rackRoot);

    const frameSteelMat = track(
      new THREE.MeshStandardMaterial({
        color: '#192421',
        metalness: 0.72,
        roughness: 0.42,
      }),
    );
    const darkTrimMat = track(
      new THREE.MeshStandardMaterial({
        color: '#0D1513',
        metalness: 0.35,
        roughness: 0.72,
      }),
    );
    const chromeMat = track(
      new THREE.MeshStandardMaterial({
        color: '#B8CEC6',
        metalness: 0.9,
        roughness: 0.24,
      }),
    );
    const copperMat = track(
      new THREE.MeshStandardMaterial({
        color: '#D9824A',
        metalness: 0.88,
        roughness: 0.28,
      }),
    );
    const coolantTealMat = track(
      new THREE.MeshStandardMaterial({
        color: '#14B8A6',
        emissive: '#0B5A52',
        emissiveIntensity: 0.35,
        metalness: 0.45,
        roughness: 0.35,
      }),
    );
    const sideGlassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#0F2A24',
        transparent: true,
        opacity: 0.28,
        roughness: 0.16,
        metalness: 0.1,
        depthWrite: false,
      }),
    );

    // 4 Leveling Feet + Base Plinth
    const footGeo = track(new THREE.CylinderGeometry(0.036, 0.044, 0.035, 16));
    const footOffsets: [number, number][] = [
      [-RACK_W / 2 + 0.07, -RACK_D / 2 + 0.07],
      [RACK_W / 2 - 0.07, -RACK_D / 2 + 0.07],
      [-RACK_W / 2 + 0.07, RACK_D / 2 - 0.07],
      [RACK_W / 2 - 0.07, RACK_D / 2 - 0.07],
    ];
    footOffsets.forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(footGeo, chromeMat);
      foot.position.set(fx, 0.0175, fz);
      foot.castShadow = true;
      rackRoot.add(foot);
    });

    const plinthGeo = track(new THREE.BoxGeometry(RACK_W, PLINTH_H - 0.035, RACK_D));
    const plinth = new THREE.Mesh(plinthGeo, frameSteelMat);
    plinth.position.set(0, 0.035 + (PLINTH_H - 0.035) / 2, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    rackRoot.add(plinth);

    // 4 Vertical Corner Posts
    const postH = RACK_TOP_Y - PLINTH_H;
    const postGeo = track(new THREE.BoxGeometry(0.048, postH, 0.048));
    const postPositions: [number, number][] = [
      [-RACK_W / 2 + 0.024, -RACK_D / 2 + 0.024],
      [RACK_W / 2 - 0.024, -RACK_D / 2 + 0.024],
      [-RACK_W / 2 + 0.024, RACK_D / 2 - 0.024],
      [RACK_W / 2 - 0.024, RACK_D / 2 - 0.024],
    ];
    postPositions.forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, frameSteelMat);
      post.position.set(px, PLINTH_H + postH / 2, pz);
      post.castShadow = true;
      post.receiveShadow = true;
      rackRoot.add(post);
    });

    // Horizontal Cross-Braces (top + mid + bottom sides)
    const sideBraceGeo = track(new THREE.BoxGeometry(0.028, 0.032, RACK_D - 0.08));
    [-RACK_W / 2 + 0.02, RACK_W / 2 - 0.02].forEach((sx) => {
      [PLINTH_H + 0.02, PLINTH_H + postH / 2, RACK_TOP_Y - 0.02].forEach((sy) => {
        const brace = new THREE.Mesh(sideBraceGeo, darkTrimMat);
        brace.position.set(sx, sy, 0);
        rackRoot.add(brace);
      });
    });

    // Roof Cap + Cable Entry Tray
    const roofGeo = track(new THREE.BoxGeometry(RACK_W + 0.02, 0.06, RACK_D + 0.02));
    const roof = new THREE.Mesh(roofGeo, frameSteelMat);
    roof.position.set(0, RACK_TOP_Y + 0.03, 0);
    roof.castShadow = true;
    roof.receiveShadow = true;
    rackRoot.add(roof);

    // Top-of-Rack Conduit Pipes (reflecting OFC, 5G, and Satellite paths!)
    const conduitGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 16));
    const makeConduitMat = (hex: string) =>
      track(
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 0.25,
          roughness: 0.35,
          metalness: 0.5,
        }),
      );
    const ofcConduitMat = makeConduitMat('#3B82F6');
    const g5ConduitMat = makeConduitMat('#06B6D4');
    const satConduitMat = makeConduitMat('#F59E0B');

    const ofcPipe = new THREE.Mesh(conduitGeo, ofcConduitMat);
    ofcPipe.position.set(-0.22, RACK_TOP_Y + 0.26, -0.18);
    rackRoot.add(ofcPipe);

    const g5Pipe = new THREE.Mesh(conduitGeo, g5ConduitMat);
    g5Pipe.position.set(0, RACK_TOP_Y + 0.26, -0.18);
    rackRoot.add(g5Pipe);

    const satPipe = new THREE.Mesh(conduitGeo, satConduitMat);
    satPipe.position.set(0.22, RACK_TOP_Y + 0.26, -0.18);
    rackRoot.add(satPipe);

    // Overhead tray frame collar
    const trayGeo = track(new THREE.BoxGeometry(0.68, 0.028, 0.24));
    const tray = new THREE.Mesh(trayGeo, darkTrimMat);
    tray.position.set(0, RACK_TOP_Y + 0.14, -0.18);
    rackRoot.add(tray);

    // Front Vertical U-Ruler Rails (Left & Right)
    const uRulerTex = track(createURulerTexture(maxAnisotropy));
    const railGeo = track(new THREE.BoxGeometry(0.044, RACK_STACK_H, 0.018));
    const railMat = track(
      new THREE.MeshStandardMaterial({
        map: uRulerTex,
        roughness: 0.45,
        metalness: 0.4,
      }),
    );
    [-RACK_INNER_W / 2 - 0.024, RACK_INNER_W / 2 + 0.024].forEach((rx) => {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(rx, PLINTH_H + RACK_STACK_H / 2, RACK_D / 2 - 0.036);
      rackRoot.add(rail);
    });

    // Instanced Cage-Nut Mounting Screws (42 * 2 = 84 tiny steel bolts!)
    const screwGeo = track(new THREE.CylinderGeometry(0.0045, 0.0045, 0.008, 6));
    screwGeo.rotateX(Math.PI / 2);
    const screwInst = new THREE.InstancedMesh(screwGeo, chromeMat, 84);
    let screwIdx = 0;
    for (let u = 1; u <= 42; u++) {
      const y = PLINTH_H + (u - 0.5) * UNIT_H;
      [-RACK_INNER_W / 2 - 0.024, RACK_INNER_W / 2 + 0.024].forEach((sx) => {
        _mat4.makeTranslation(sx + (sx < 0 ? 0.012 : -0.012), y, RACK_D / 2 - 0.026);
        screwInst.setMatrixAt(screwIdx++, _mat4);
      });
    }
    screwInst.instanceMatrix.needsUpdate = true;
    screwInst.computeBoundingSphere();
    rackRoot.add(screwInst);

    // Rear Vertical 0U Power Busbars & Liquid Cooling Manifolds
    const pduStripGeo = track(new THREE.BoxGeometry(0.038, RACK_STACK_H - 0.08, 0.042));
    const pduLeft = new THREE.Mesh(pduStripGeo, copperMat);
    pduLeft.position.set(-RACK_INNER_W / 2 - 0.028, PLINTH_H + RACK_STACK_H / 2, -RACK_D / 2 + 0.11);
    rackRoot.add(pduLeft);

    const manifoldGeo = track(new THREE.CylinderGeometry(0.016, 0.016, 1.38, 12));
    const cduSupply = new THREE.Mesh(manifoldGeo, coolantTealMat);
    cduSupply.position.set(RACK_INNER_W / 2 + 0.026, PLINTH_H + 1.05, -RACK_D / 2 + 0.14);
    rackRoot.add(cduSupply);

    const cduReturnMat = track(
      new THREE.MeshStandardMaterial({
        color: '#0E7490',
        emissive: '#083344',
        emissiveIntensity: 0.35,
        metalness: 0.45,
        roughness: 0.38,
      }),
    );
    const cduReturn = new THREE.Mesh(manifoldGeo, cduReturnMat);
    cduReturn.position.set(RACK_INNER_W / 2 + 0.026, PLINTH_H + 1.05, -RACK_D / 2 + 0.09);
    rackRoot.add(cduReturn);

    // Side Glass Panels (slide gently outward when Explode View is active)
    const sidePanelGeo = track(new THREE.BoxGeometry(0.012, postH - 0.08, RACK_D - 0.1));
    const leftSidePanel = new THREE.Mesh(sidePanelGeo, sideGlassMat);
    leftSidePanel.position.set(-RACK_W / 2 + 0.008, PLINTH_H + postH / 2, 0);
    leftSidePanel.renderOrder = 2;
    rackRoot.add(leftSidePanel);

    const rightSidePanel = new THREE.Mesh(sidePanelGeo, sideGlassMat);
    rightSidePanel.position.set(RACK_W / 2 - 0.008, PLINTH_H + postH / 2, 0);
    rightSidePanel.renderOrder = 2;
    rackRoot.add(rightSidePanel);

    // Build all 10 Interactive Multi-Part Rack Equipment Groups (U1–U42)
    const unitEntries: UnitSceneEntry[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const pcbMat = track(
      new THREE.MeshStandardMaterial({
        color: '#0B3A2E',
        roughness: 0.62,
        metalness: 0.15,
      }),
    );
    const heatsinkMat = track(
      new THREE.MeshStandardMaterial({
        color: '#9BA8A3',
        metalness: 0.85,
        roughness: 0.32,
      }),
    );
    const handleGeo = track(new THREE.BoxGeometry(0.014, 0.032, 0.028));

    RACK_EQUIPMENT.forEach((eq) => {
      const h = unitHeight(eq.uStart, eq.uEnd);
      const dUnit = RACK_D * eq.depthRatio;
      const baseZ = RACK_D / 2 - 0.055 - dUnit / 2;
      const group = new THREE.Group();
      group.position.set(0, unitCenterY(eq.uStart, eq.uEnd), baseZ);

      // Primary chassis body (metallic satin finish)
      const bodyGeo = track(new THREE.BoxGeometry(RACK_INNER_W - 0.008, h, dUnit));
      const bodyMat = track(
        new THREE.MeshStandardMaterial({
          color: eq.chassisColor,
          metalness: 0.58,
          roughness: 0.48,
        }),
      );
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      group.add(bodyMesh);

      // Textured Front Bezel Plate
      const bezelTex = track(createBezelTexture(eq, maxAnisotropy));
      const bezelGeo = track(new THREE.PlaneGeometry(RACK_INNER_W - 0.012, h - 0.002));
      const bezelMat = track(
        new THREE.MeshStandardMaterial({
          map: bezelTex,
          roughness: 0.42,
          metalness: 0.25,
        }),
      );
      const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
      bezelMesh.position.z = dUnit / 2 + 0.002;
      group.add(bezelMesh);

      // Front Machined Pull Handles (left & right)
      [-RACK_INNER_W / 2 + 0.022, RACK_INNER_W / 2 - 0.022].forEach((hx) => {
        const handle = new THREE.Mesh(handleGeo, chromeMat);
        handle.scale.y = Math.min(2.6, Math.max(0.7, h / 0.07));
        handle.position.set(hx, 0, dUnit / 2 + 0.016);
        group.add(handle);
      });

      // Subtle Horizontal Accent / Status LED Strip (static, never pulsing)
      const ledGeo = track(new THREE.BoxGeometry(RACK_INNER_W * 0.22, 0.0055, 0.006));
      const ledBarMat = track(
        new THREE.MeshStandardMaterial({
          color: eq.accentColor,
          emissive: eq.accentColor,
          emissiveIntensity: 0.55,
          roughness: 0.3,
          metalness: 0.1,
        }),
      );
      const ledBar = new THREE.Mesh(ledGeo, ledBarMat);
      ledBar.position.set(0, h / 2 - 0.007, dUnit / 2 + 0.004);
      group.add(ledBar);

      // Internal Cutaway Components (visible atop chassis when slid forward!)
      const internalPlateGeo = track(new THREE.BoxGeometry(RACK_INNER_W - 0.06, 0.006, dUnit - 0.09));
      const internalPcb = new THREE.Mesh(internalPlateGeo, pcbMat);
      internalPcb.position.set(0, h / 2 + 0.003, -0.01);
      group.add(internalPcb);

      const chipGeo = track(new THREE.BoxGeometry(0.11, 0.018, 0.11));
      const chipMat =
        eq.category === 'cooling'
          ? coolantTealMat
          : eq.category === 'compute'
            ? heatsinkMat
            : copperMat;
      const numChips = eq.category === 'compute' ? 4 : 2;
      for (let c = 0; c < numChips; c++) {
        const cx = ((c % 2) - 0.5) * 0.24;
        const cz = numChips === 4 ? (Math.floor(c / 2) - 0.5) * 0.22 : 0;
        const chip = new THREE.Mesh(chipGeo, chipMat);
        chip.position.set(cx, h / 2 + 0.012, cz);
        group.add(chip);
        // Teal cold-plate cap on compute units
        if (eq.category === 'compute') {
          const capGeo = track(new THREE.BoxGeometry(0.085, 0.006, 0.085));
          const cap = new THREE.Mesh(capGeo, coolantTealMat);
          cap.position.set(cx, h / 2 + 0.023, cz);
          group.add(cap);
        }
      }

      // Thermal Zone Overlay Shell (toggled by user)
      const thermalGeo = track(new THREE.BoxGeometry(RACK_INNER_W + 0.008, h + 0.004, dUnit + 0.008));
      const thermalTintMat = track(
        new THREE.MeshStandardMaterial({
          color: '#22D3EE',
          emissive: '#22D3EE',
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
          roughness: 0.4,
        }),
      );
      const thermalOverlayMesh = new THREE.Mesh(thermalGeo, thermalTintMat);
      thermalOverlayMesh.visible = false;
      thermalOverlayMesh.renderOrder = 3;
      group.add(thermalOverlayMesh);

      // Selection / Hover Wireframe Highlight Box
      const edgesGeo = track(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(RACK_INNER_W + 0.014, h + 0.008, dUnit + 0.014)),
      );
      const edgesMat = track(
        new THREE.LineBasicMaterial({
          color: '#E8C477',
          transparent: true,
          opacity: 0.95,
        }),
      );
      const selectFrame = new THREE.LineSegments(edgesGeo, edgesMat);
      selectFrame.visible = eq.id === stateRef.current.selectedUnitId;
      group.add(selectFrame);

      // Dedicated Invisible Raycast Hit Box
      const hitGeo = track(new THREE.BoxGeometry(RACK_INNER_W + 0.01, h, dUnit + 0.01));
      const hitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData.unitId = eq.id;
      group.add(hitMesh);
      hitMeshes.push(hitMesh);

      rackRoot.add(group);
      unitEntries.push({
        id: eq.id,
        group,
        hitMesh,
        selectFrame,
        ledBarMat,
        thermalTintMat,
        thermalOverlayMesh,
        baseZ,
        currentZ: baseZ,
        moduleId: eq.moduleId,
      });
    });

    // Animated Front-to-Back Airflow Particles (InstancedMesh, zero GC in loop)
    const PARTICLE_COUNT = 220;
    const particleGeo = track(new THREE.BoxGeometry(0.012, 0.012, 0.088));
    const particleMat = track(
      new THREE.MeshBasicMaterial({
        color: '#FFFFFF',
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    const airflowMesh = new THREE.InstancedMesh(particleGeo, particleMat, PARTICLE_COUNT);
    airflowMesh.frustumCulled = false;

    const particles: AirflowParticle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: (Math.random() - 0.5) * (RACK_INNER_W - 0.08),
        y: PLINTH_H + 0.08 + Math.random() * (RACK_STACK_H - 0.16),
        z: 0.95 - Math.random() * 1.9,
        speedScale: 0.65 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
      });
    }
    scene.add(airflowMesh);

    // Raycasting (click vs drag detection + throttled hover)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverTs = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerUp = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (dist > 6) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const unitId = hits[0].object.userData.unitId as RackUnitId;
        stateRef.current.onSelectUnit(unitId);
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTs < 45) return;
      lastHoverTs = now;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const nextHover = hits.length > 0 ? (hits[0].object.userData.unitId as RackUnitId) : null;
      if (nextHover !== stateRef.current.hoveredUnit) {
        stateRef.current.hoveredUnit = nextHover;
        setHoveredUnit(nextHover);
        renderer.domElement.style.cursor = nextHover ? 'pointer' : 'grab';
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // Pre-warm shaders once on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 280);
      const h = Math.max(entry.contentRect.height, 300);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Render loop (rAF on GPU, afterDraw fenceSync + 80ms pause on software WebGL)
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 90);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const s = stateRef.current;

      // Camera preset damping (stops on arrival or manual OrbitControls start)
      if (cameraRequestRef.current && cameraRequestRef.current.seq !== lastCameraSeq) {
        lastCameraSeq = cameraRequestRef.current.seq;
        const p = PRESET_VIEWS[cameraRequestRef.current.preset];
        _targetPos.set(...p.pos);
        _targetLook.set(...p.target);
        transitioning = true;
      }
      if (transitioning) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 5.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 5.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 5.5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 5.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 5.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 5.5, delta);
        if (
          camera.position.distanceTo(_targetPos) < 0.01 &&
          controls.target.distanceTo(_targetLook) < 0.01
        ) {
          transitioning = false;
        }
      }
      controls.update();

      // Side panel smooth slide-out & glass opacity in Explode View
      const targetSideX = s.explodeView ? RACK_W / 2 + 0.34 : RACK_W / 2 - 0.008;
      leftSidePanel.position.x = THREE.MathUtils.damp(leftSidePanel.position.x, -targetSideX, 5.5, delta);
      rightSidePanel.position.x = THREE.MathUtils.damp(rightSidePanel.position.x, targetSideX, 5.5, delta);
      sideGlassMat.opacity = THREE.MathUtils.damp(sideGlassMat.opacity, s.explodeView ? 0.14 : 0.28, 5, delta);

      // Update conduit emissive states reflecting simultaneous network faults
      ofcConduitMat.color.set(s.fiberFault ? '#EF4444' : '#3B82F6');
      ofcConduitMat.emissive.set(s.fiberFault ? '#7F1D1D' : '#1D4ED8');
      ofcConduitMat.emissiveIntensity = s.outputs.network.activeRoute === 'ofc' ? 0.65 : 0.15;

      g5ConduitMat.color.set(s.g5Fault ? '#EF4444' : '#06B6D4');
      g5ConduitMat.emissive.set(s.g5Fault ? '#7F1D1D' : '#0E7490');
      g5ConduitMat.emissiveIntensity = s.outputs.network.activeRoute === '5g' ? 0.72 : 0.15;

      satConduitMat.color.set(s.satFault ? '#EF4444' : '#F59E0B');
      satConduitMat.emissive.set(s.satFault ? '#7F1D1D' : '#92400E');
      satConduitMat.emissiveIntensity = s.outputs.network.activeRoute === 'sat' ? 0.78 : 0.15;

      // Liquid cooling manifold brightness reflects cooling mode
      coolantTealMat.emissiveIntensity =
        s.coolingMode === 'liquid' ? 0.75 : s.coolingMode === 'hybrid' ? 0.4 : 0.08;

      // Update each rack equipment group (slide-out, selection frame, thermal overlay)
      const { cpuGpuTempC, opticalTempC, powerZoneTempC, outletTempC } = s.outputs.thermal;
      for (let i = 0; i < unitEntries.length; i++) {
        const entry = unitEntries[i];
        const isSelected = entry.id === s.selectedUnitId;
        const isHovered = entry.id === s.hoveredUnit;
        const pullOut = s.explodeView ? (isSelected ? 0.48 : 0.12) : isSelected ? 0.11 : isHovered ? 0.04 : 0;
        entry.currentZ = THREE.MathUtils.damp(entry.currentZ, entry.baseZ + pullOut, 6.2, delta);
        entry.group.position.z = entry.currentZ;
        entry.selectFrame.visible = isSelected || isHovered;
        (entry.selectFrame.material as THREE.LineBasicMaterial).color.set(
          isSelected ? '#E8C477' : '#6EE7B7',
        );
        entry.ledBarMat.emissiveIntensity = isSelected ? 1.05 : 0.45;

        entry.thermalOverlayMesh.visible = s.showThermalOverlay;
        if (s.showThermalOverlay) {
          let zoneTemp = outletTempC;
          if (entry.id === 'gpu-nodes' || entry.id === 'cpu-nodes') zoneTemp = cpuGpuTempC;
          else if (entry.id === 'tor-optical' || entry.id === 'edge-handoff') zoneTemp = opticalTempC;
          else if (entry.id === 'ups' || entry.id === 'battery' || entry.id === 'pdu') zoneTemp = powerZoneTempC;
          else if (entry.id === 'cdu') zoneTemp = s.inletTempC + 6;
          const tCol = tempToColor(zoneTemp);
          entry.thermalTintMat.color.copy(tCol);
          entry.thermalTintMat.emissive.copy(tCol);
        }
      }

      // Animate front-to-back airflow particles
      airflowMesh.visible = s.showAirflow;
      if (s.showAirflow) {
        const flowSpeed = 0.25 + (s.fanRpm / 10000) * 1.45;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const p = particles[i];
          p.z -= flowSpeed * p.speedScale * delta;
          if (p.z < -0.95) {
            p.z = 0.95;
            p.x = (Math.random() - 0.5) * (RACK_INNER_W - 0.08);
            p.y = PLINTH_H + 0.08 + Math.random() * (RACK_STACK_H - 0.16);
          }
          const progress = THREE.MathUtils.clamp((0.95 - p.z) / 1.9, 0, 1);
          const localTemp = THREE.MathUtils.lerp(s.inletTempC, outletTempC, progress);
          // Height bias near GPU/CPU nodes
          const heatBias = p.y > 1.0 && p.y < 1.75 ? progress * 10 : 0;
          const pColor = tempToColor(localTemp + heatBias);

          _vec3.set(p.x, p.y + Math.sin(now * 0.002 + p.phase) * 0.008, p.z);
          _scale.set(1, 1, 0.7 + flowSpeed * 0.45);
          _mat4.compose(_vec3, _quat, _scale);
          airflowMesh.setMatrixAt(i, _mat4);
          airflowMesh.setColorAt(i, pColor);
        }
        airflowMesh.instanceMatrix.needsUpdate = true;
        if (airflowMesh.instanceColor) airflowMesh.instanceColor.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const hoveredInfo = hoveredUnit ? RACK_EQUIPMENT.find((e) => e.id === hoveredUnit) : null;
  const selectedInfo = RACK_EQUIPMENT.find((e) => e.id === selectedUnitId) ?? RACK_EQUIPMENT[6];

  return (
    <section
      aria-label="Interactive 3D 42U Server Rack Explorer"
      className="relative rounded-xl bg-[#061511] border border-[#1E4A3D] overflow-hidden flex flex-col min-h-[460px] h-[560px] lg:h-[640px]"
    >
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="relative flex-1 w-full h-full min-h-[420px]" />

      {/* Minimal Top-Left Corner Label (no mid-side occlusion) */}
      <div className="pointer-events-none absolute top-3.5 left-4 flex items-center gap-2.5 bg-[#071A16]/90 border border-[#1E4A3D] rounded-lg px-3 py-1.5">
        <span className="w-2 h-2 rounded-full bg-[#E8C477]" aria-hidden="true" />
        <div className="flex flex-col">
          <span className="font-headline text-xs font-semibold text-white leading-tight">
            42U Digital Twin Rack
          </span>
          <span className="font-mono text-[10px] text-[#A3BFB4] leading-tight">
            {hoveredInfo
              ? `U${hoveredInfo.uStart}–${hoveredInfo.uEnd} · ${hoveredInfo.name}`
              : `Selected: U${selectedInfo.uStart}–${selectedInfo.uEnd} ${selectedInfo.shortName}`}
          </span>
        </div>
      </div>

      {/* WebGL Error Fallback */}
      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-[#071A16] text-center">
          <div className="max-w-sm flex flex-col gap-2">
            <p className="font-headline text-sm font-semibold text-white">3D Viewport Unavailable</p>
            <p className="text-xs text-[#A3BFB4]">{webglError}</p>
          </div>
        </div>
      )}

      {/* Collapsible Bottom-Center Control Dock (solid rgba, NO backdrop-blur) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center max-w-[96%] z-10">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          aria-expanded={dockOpen}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg border border-b-0 border-[#1E4A3D] bg-[#0A251E]/95 text-[11px] font-medium text-[#E8C477] hover:text-white transition-colors"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Show Controls</span>
            </>
          )}
        </button>

        {dockOpen && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#1E4A3D] bg-[#0A251E]/95 shadow-lg">
            {/* Camera Presets */}
            <div className="flex items-center gap-1 pr-2 border-r border-[#1E4A3D]" role="group" aria-label="Camera views">
              {(['iso', 'front', 'rear', 'top'] as CameraPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={activePreset === preset}
                  onClick={() => triggerCamera(preset)}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium capitalize transition-colors ${
                    activePreset === preset
                      ? 'bg-[#E8C477] text-[#221704] font-semibold'
                      : 'text-[#A3BFB4] hover:text-white hover:bg-[#11352C]'
                  }`}
                >
                  {preset}
                </button>
              ))}
              <button
                type="button"
                aria-label="Reset camera view"
                onClick={() => triggerCamera('iso')}
                className="p-1 rounded-md text-[#A3BFB4] hover:text-white hover:bg-[#11352C]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Scene Inspection Toggles */}
            <button
              type="button"
              aria-pressed={explodeView}
              onClick={() => setExplodeView((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                explodeView
                  ? 'bg-[#17443A] border-[#E8C477] text-[#E8C477]'
                  : 'border-[#1E4A3D] text-[#A3BFB4] hover:text-white'
              }`}
            >
              <Expand className="w-3 h-3" aria-hidden="true" />
              <span>Open Chassis</span>
            </button>

            <button
              type="button"
              aria-pressed={showAirflow}
              onClick={() => setShowAirflow((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                showAirflow
                  ? 'bg-[#17443A] border-[#22D3EE] text-[#67E8F9]'
                  : 'border-[#1E4A3D] text-[#A3BFB4] hover:text-white'
              }`}
            >
              <Wind className="w-3 h-3" aria-hidden="true" />
              <span>Airflow</span>
            </button>

            <button
              type="button"
              aria-pressed={showThermalOverlay}
              onClick={() => setShowThermalOverlay((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                showThermalOverlay
                  ? 'bg-[#17443A] border-[#F59E0B] text-[#FCD34D]'
                  : 'border-[#1E4A3D] text-[#A3BFB4] hover:text-white'
              }`}
            >
              <Flame className="w-3 h-3" aria-hidden="true" />
              <span>Heat Zones</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
