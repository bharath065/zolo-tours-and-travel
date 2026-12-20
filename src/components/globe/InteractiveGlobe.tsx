import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Globe2,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Search,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { MOCK_DESTINATIONS } from '@/services/mock/destinations';
import type { Destination } from '@/types';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/Feedback';
import { Badge } from '@/components/ui/Badge';

// Real Earth destinations from the existing catalog (includes Chennai origin + Kerala, Singapore, London, Dubai, etc.)
const GLOBE_SLUGS = [
  'kerala',
  'ladakh',
  'singapore',
  'dubai',
  'japan',
  'bali',
  'switzerland',
  'france',
  'united-kingdom',
  'kenya',
  'united-states',
  'peru',
  'australia',
  'new-zealand',
];

const CHENNAI_COORDS: [number, number] = [13.0827, 80.2707];
const NASA_MODEL_URL = `${import.meta.env.BASE_URL}models/earth-nasa-2393/earth.glb`;
const NASA_MODEL_SIZE_MB = 12.32;

const BASE_CAMERA_Z = 3.05;
const WIDE_CAMERA_Z = 3.85;
const MIN_ZOOM = 0.78;
const MAX_ZOOM = 1.65;
const TRANSITION_DURATION_MS = 2150;
const IDLE_RESUME_MS = 3500;

interface CachedEarthAsset {
  template: THREE.Group;
  scaleFactor: number;
  centerOffset: THREE.Vector3;
  oblateYRatio: number;
}

// Module-level singleton cache so the 12.32 MB NASA Earth GLB is downloaded once per session.
let cachedEarthPromise: Promise<CachedEarthAsset> | null = null;
let cachedEarthAsset: CachedEarthAsset | null = null;

function loadNasaEarthAsset(onProgress?: (pct: number) => void): Promise<CachedEarthAsset> {
  if (cachedEarthAsset) {
    onProgress?.(100);
    return Promise.resolve(cachedEarthAsset);
  }
  if (cachedEarthPromise) {
    return cachedEarthPromise;
  }

  const loader = new GLTFLoader();
  cachedEarthPromise = new Promise<CachedEarthAsset>((resolve, reject) => {
    loader.load(
      NASA_MODEL_URL,
      (gltf: GLTF) => {
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const equatorialDiameter = Math.max(size.x, size.z, 0.0001);
        const scaleFactor = 2 / equatorialDiameter; // Normalized equatorial radius = 1.0
        const oblateYRatio = Math.min(1.02, Math.max(0.95, size.y / equatorialDiameter));

        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            materials.forEach((mat) => {
              if (mat instanceof THREE.MeshStandardMaterial) {
                if (mat.map) {
                  mat.map.colorSpace = THREE.SRGBColorSpace;
                  mat.map.needsUpdate = true;
                }
                if (mat.normalMap) {
                  mat.normalMap.colorSpace = THREE.NoColorSpace;
                }
                mat.needsUpdate = true;
              }
            });
          }
        });

        const asset: CachedEarthAsset = {
          template: root,
          scaleFactor,
          centerOffset: center.negate().multiplyScalar(scaleFactor),
          oblateYRatio,
        };
        cachedEarthAsset = asset;
        onProgress?.(100);
        resolve(asset);
      },
      (event) => {
        if (event.lengthComputable && event.total > 0) {
          onProgress?.(Math.min(99, Math.round((event.loaded / event.total) * 100)));
        } else if (event.loaded > 0) {
          const approx = Math.round((event.loaded / (NASA_MODEL_SIZE_MB * 1024 * 1024)) * 100);
          onProgress?.(Math.min(95, approx));
        }
      },
      (err) => {
        cachedEarthPromise = null;
        reject(err instanceof Error ? err : new Error('Failed to load NASA Earth 3D model.'));
      },
    );
  });

  return cachedEarthPromise;
}

/**
 * Converts geographic lat/lng (degrees) into the calibrated local coordinate space
 * of the NASA Earth Resource 2393 GLB model (verified by ray-testing earth_diff pixels:
 * Prime Meridian 0° -> -Z, 90°E -> -X, 180° -> +Z, 90°W -> +X, North Pole -> +Y).
 */
function latLngToEarthVector(
  lat: number,
  lng: number,
  radius: number,
  oblateYRatio: number,
): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(lat);
  const lam = THREE.MathUtils.degToRad(lng);
  const cosPhi = Math.cos(phi);
  return new THREE.Vector3(
    -cosPhi * Math.sin(lam) * radius,
    Math.sin(phi) * radius * oblateYRatio,
    -cosPhi * Math.cos(lam) * radius,
  );
}

/**
 * Returns the exact unit quaternion that rotates the NASA Earth model so (lat, lng)
 * faces directly toward the camera along +Z with North remaining upright along +Y.
 */
function getFocusQuaternion(lat: number, lng: number): THREE.Quaternion {
  const qYaw = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    Math.PI - THREE.MathUtils.degToRad(lng),
  );
  const qPitch = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0, 0),
    THREE.MathUtils.degToRad(lat),
  );
  return qPitch.multiply(qYaw).normalize();
}

/**
 * Builds a spherical great-circle curve elevated cleanly above the Earth surface
 * so route paths follow globe curvature and never intersect the planet.
 */
function buildGreatCirclePoints(
  fromCoords: [number, number],
  toCoords: [number, number],
  oblateYRatio: number,
  segments = 64,
): { points: THREE.Vector3[]; curve: THREE.CatmullRomCurve3 } {
  const startUnit = latLngToEarthVector(fromCoords[0], fromCoords[1], 1, 1).normalize();
  const endUnit = latLngToEarthVector(toCoords[0], toCoords[1], 1, 1).normalize();
  const angle = Math.max(0.001, startUnit.angleTo(endUnit));
  const sinAngle = Math.sin(angle);
  const peakLift = 0.06 + Math.min(0.32, angle * 0.19);

  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let dir: THREE.Vector3;
    if (sinAngle < 0.001) {
      dir = startUnit.clone().lerp(endUnit, t).normalize();
    } else {
      const a = Math.sin((1 - t) * angle) / sinAngle;
      const b = Math.sin(t * angle) / sinAngle;
      dir = startUnit.clone().multiplyScalar(a).add(endUnit.clone().multiplyScalar(b)).normalize();
    }
    const radius = 1.012 + Math.sin(Math.PI * t) * peakLift;
    pts.push(new THREE.Vector3(dir.x * radius, dir.y * radius * oblateYRatio, dir.z * radius));
  }

  return { points: pts, curve: new THREE.CatmullRomCurve3(pts) };
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function hasValidCoords(dest: Destination | null | undefined): dest is Destination {
  if (!dest || !Array.isArray(dest.coordinates) || dest.coordinates.length !== 2) return false;
  const [lat, lng] = dest.coordinates;
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

interface TransitionState {
  startTime: number;
  duration: number;
  fromQuat: THREE.Quaternion;
  toQuat: THREE.Quaternion;
  fromZ: number;
  wideZ: number;
  endZ: number;
  fromSlug: string;
  toSlug: string;
  resumeAutoRotate: boolean;
}

interface ProjectedLabel {
  name: string;
  country: string;
  x: number;
  y: number;
  kind: 'selected' | 'hovered' | 'hub';
}

type LoadState = 'idle' | 'loading' | 'ready' | 'error';

export const InteractiveGlobe: React.FC = () => {
  const destinations = useMemo(
    () =>
      GLOBE_SLUGS.map((slug) => MOCK_DESTINATIONS.find((d) => d.slug === slug)).filter(
        (d): d is Destination => hasValidCoords(d),
      ),
    [],
  );

  const [selectedDest, setSelectedDest] = useState<Destination>(destinations[0]);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [manualPaused, setManualPaused] = useState(false);
  const [transitionRoute, setTransitionRoute] = useState<{ from: string; to: string } | null>(null);
  const [coordError, setCoordError] = useState<string | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('idle');
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [shouldLoadModel, setShouldLoadModel] = useState(false);
  const [webglSupported] = useState(() =>
    typeof window !== 'undefined' ? isWebGLAvailable() : false,
  );
  const [zoomLevel, setZoomLevel] = useState(1);
  const [projectedLabel, setProjectedLabel] = useState<ProjectedLabel | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const sectionRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const manualPausedRef = useRef(manualPaused);
  const isHoveredCanvasRef = useRef(false);
  const idleUntilRef = useRef(0);
  const zoomRef = useRef(zoomLevel);
  const activeSlugRef = useRef(selectedDest.slug);
  const hoveredSlugRef = useRef<string | null>(null);
  const transitionRef = useRef<TransitionState | null>(null);
  const reducedMotionRef = useRef(false);
  const isVisibleRef = useRef(true);
  const isDocVisibleRef = useRef(true);
  const oblateRatioRef = useRef(0.99665);

  const globeGroupRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const triggerTransferArcRef = useRef<((from: Destination, to: Destination) => void) | null>(null);
  const clearTransferArcRef = useRef<(() => void) | null>(null);
  const updateVisualEmphasisRef = useRef<((active: string, hovered: string | null) => void) | null>(null);
  const pulseSlugRef = useRef<{ slug: string; until: number } | null>(null);
  const lastLabelKeyRef = useRef('');

  useEffect(() => {
    manualPausedRef.current = manualPaused;
  }, [manualPaused]);

  useEffect(() => {
    zoomRef.current = zoomLevel;
  }, [zoomLevel]);

  useEffect(() => {
    hoveredSlugRef.current = hoveredSlug;
    updateVisualEmphasisRef.current?.(activeSlugRef.current, hoveredSlug);
  }, [hoveredSlug]);

  useEffect(() => {
    activeSlugRef.current = selectedDest.slug;
    updateVisualEmphasisRef.current?.(selectedDest.slug, hoveredSlugRef.current);
  }, [selectedDest]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Lazy-load the 12.32 MB GLB only when the globe section approaches the viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !webglSupported) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoadModel(true);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          setShouldLoadModel(true);
        }
      },
      { rootMargin: '420px 0px' },
    );
    obs.observe(el);

    const onVisibility = () => {
      isDocVisibleRef.current = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      obs.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [webglSupported]);

  /**
   * Shared focus transition called identically by 3D markers, destination chips, and search selection.
   * Sequence: validate -> pause & cancel in-flight -> pulse departure -> zoom out ->
   * shortest-path quaternion slerp + curved cue -> zoom in -> sync UI & announce.
   */
  const focusDestination = useCallback(
    (dest: Destination, options?: { force?: boolean }) => {
      if (!hasValidCoords(dest)) {
        setCoordError('Selected destination does not have valid geographic coordinates.');
        return;
      }
      setCoordError(null);

      if (!options?.force && dest.slug === activeSlugRef.current) {
        return;
      }

      const prevDest =
        destinations.find((d) => d.slug === activeSlugRef.current) || destinations[0];

      activeSlugRef.current = dest.slug;
      setSelectedDest(dest);
      setAnnouncement(
        `Focused Earth on ${dest.name}, ${dest.country}. Origin route from Chennai.`,
      );
      updateVisualEmphasisRef.current?.(dest.slug, hoveredSlugRef.current);

      const group = globeGroupRef.current;
      const cam = cameraRef.current;
      const targetQuat = getFocusQuaternion(dest.coordinates[0], dest.coordinates[1]);

      if (!group || !cam || reducedMotionRef.current) {
        transitionRef.current = null;
        clearTransferArcRef.current?.();
        setTransitionRoute(null);
        if (group) {
          group.quaternion.copy(targetQuat);
        }
        return;
      }

      // Safely cancel any previous transition and pause auto-rotation
      transitionRef.current = null;
      idleUntilRef.current = performance.now() + TRANSITION_DURATION_MS + IDLE_RESUME_MS;
      pulseSlugRef.current = { slug: prevDest.slug, until: performance.now() + 420 };

      const endZ = BASE_CAMERA_Z / zoomRef.current;
      const wideZ = Math.max(cam.position.z + 0.35, WIDE_CAMERA_Z / zoomRef.current);

      setTransitionRoute({ from: prevDest.name, to: dest.name });
      triggerTransferArcRef.current?.(prevDest, dest);

      transitionRef.current = {
        startTime: performance.now(),
        duration: TRANSITION_DURATION_MS,
        fromQuat: group.quaternion.clone(),
        toQuat: targetQuat,
        fromZ: cam.position.z,
        wideZ,
        endZ,
        fromSlug: prevDest.slug,
        toSlug: dest.slug,
        resumeAutoRotate: !manualPausedRef.current,
      };
    },
    [destinations],
  );

  // Main Three.js scene lifecycle — loads actual NASA Earth 2393 GLB model via GLTFLoader
  useEffect(() => {
    if (!webglSupported || !shouldLoadModel || !mountRef.current) return;
    let cancelled = false;
    const container = mountRef.current;
    const initialWidth = container.clientWidth || 560;
    const initialHeight = container.clientHeight || 500;

    setLoadState('loading');
    setLoadError(null);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, initialWidth / initialHeight, 0.1, 100);
    camera.position.z = BASE_CAMERA_Z;
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setLoadState('error');
      setLoadError('Unable to initialise WebGL context in this browser.');
      return;
    }

    renderer.setSize(initialWidth, initialHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Subtle PBR environment for the source GLB's metallicFactor (0.25) so oceans reflect softly, not pure black
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.28;
    roomEnv.dispose();
    pmrem.dispose();

    // Balanced daylight illumination preserving natural NASA continent/ocean colours
    const hemiLight = new THREE.HemisphereLight(0xdfebf5, 0x263842, 1.05);
    scene.add(hemiLight);

    const ambient = new THREE.AmbientLight(0xf2efe7, 0.48);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xfff5e4, 2.25);
    sunLight.position.set(4.2, 2.6, 5.2);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x78b5d4, 0.65);
    rimLight.position.set(-5.0, -1.2, -3.6);
    scene.add(rimLight);

    const globeGroup = new THREE.Group();
    globeGroup.quaternion.copy(getFocusQuaternion(CHENNAI_COORDS[0], CHENNAI_COORDS[1]));
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    // Subtle Fresnel atmospheric rim — restrained so NASA's original surface stays primary
    const atmosGeo = new THREE.SphereGeometry(1.045, 56, 56);
    const atmosMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(max(0.0, 0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.8);
          gl_FragColor = vec4(0.45, 0.72, 0.90, 0.48) * intensity;
        }
      `,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    scene.add(atmosMesh);

    const disposableGeometries: THREE.BufferGeometry[] = [atmosGeo];
    const disposableMaterials: THREE.Material[] = [atmosMat];

    const overlayGroup = new THREE.Group();
    globeGroup.add(overlayGroup);

    let hitTargets: THREE.Mesh[] = [];
    const markerVisuals = new Map<
      string,
      {
        dot: THREE.Mesh;
        ring: THREE.Mesh;
        dotMat: THREE.MeshBasicMaterial;
        ringMat: THREE.MeshBasicMaterial;
        localPos: THREE.Vector3;
        dest: Destination;
        targetDotScale: number;
        targetRingOpacity: number;
      }
    >();
    const routeLines = new Map<
      string,
      {
        line: THREE.Line;
        mat: THREE.LineBasicMaterial;
        curve: THREE.CatmullRomCurve3;
        targetOpacity: number;
      }
    >();
    const activeRouteDotGeo = new THREE.SphereGeometry(0.015, 10, 10);
    const activeRouteDotMat = new THREE.MeshBasicMaterial({ color: 0xfaf8f2 });
    const activeRouteDot = new THREE.Mesh(activeRouteDotGeo, activeRouteDotMat);
    activeRouteDot.visible = false;
    overlayGroup.add(activeRouteDot);
    disposableGeometries.push(activeRouteDotGeo);
    disposableMaterials.push(activeRouteDotMat);

    let hubPos = new THREE.Vector3();

    // Transfer cue line (previous -> next) animated during focusDestination
    let transferLine: THREE.Line | null = null;
    let transferGeo: THREE.BufferGeometry | null = null;
    let transferMat: THREE.LineBasicMaterial | null = null;
    const TRANSFER_SEGMENTS = 64;

    const clearTransferArc = () => {
      if (transferLine) {
        overlayGroup.remove(transferLine);
        transferLine = null;
      }
      transferGeo?.dispose();
      transferMat?.dispose();
      transferGeo = null;
      transferMat = null;
    };
    clearTransferArcRef.current = clearTransferArc;

    triggerTransferArcRef.current = (from, to) => {
      clearTransferArc();
      const { points } = buildGreatCirclePoints(
        from.coordinates,
        to.coordinates,
        oblateRatioRef.current,
        TRANSFER_SEGMENTS,
      );
      transferGeo = new THREE.BufferGeometry().setFromPoints(points);
      transferGeo.setDrawRange(0, 0);
      transferMat = new THREE.LineBasicMaterial({
        color: 0xe6a17e,
        transparent: true,
        opacity: 0.92,
      });
      transferLine = new THREE.Line(transferGeo, transferMat);
      overlayGroup.add(transferLine);
    };

    const updateVisualEmphasis = (activeSlug: string, hovered: string | null) => {
      markerVisuals.forEach((vis, slug) => {
        const isActive = slug === activeSlug;
        const isHovered = slug === hovered;
        vis.dotMat.color.setHex(isActive ? 0xe6b64f : isHovered ? 0xf0ca73 : 0xf8fafc);
        vis.ringMat.color.setHex(isActive ? 0xe6b64f : 0xd4a13a);
        vis.targetRingOpacity = isActive ? 0.95 : isHovered ? 0.85 : 0.4;
        vis.targetDotScale = isActive ? 1.4 : isHovered ? 1.22 : 1;
      });

      routeLines.forEach((entry, slug) => {
        const isActive = slug === activeSlug;
        const isHovered = slug === hovered;
        entry.mat.color.setHex(isActive ? 0xe6b64f : 0xd4a13a);
        entry.targetOpacity = isActive ? 0.92 : isHovered ? 0.58 : 0.16;
      });
    };
    updateVisualEmphasisRef.current = updateVisualEmphasis;

    const buildOverlays = (oblateYRatio: number) => {
      // Clear any previous overlay children safely
      hitTargets = [];
      markerVisuals.clear();
      routeLines.clear();

      const dotGeo = new THREE.SphereGeometry(0.018, 16, 16);
      const hitGeo = new THREE.SphereGeometry(0.064, 10, 10);
      const ringGeo = new THREE.RingGeometry(0.025, 0.036, 28);
      disposableGeometries.push(dotGeo, hitGeo, ringGeo);

      // Chennai origin hub marker
      hubPos = latLngToEarthVector(CHENNAI_COORDS[0], CHENNAI_COORDS[1], 1.012, oblateYRatio);
      const hubDotMat = new THREE.MeshBasicMaterial({ color: 0xc7ae7d });
      const hubDot = new THREE.Mesh(new THREE.SphereGeometry(0.021, 14, 14), hubDotMat);
      hubDot.position.copy(hubPos);
      overlayGroup.add(hubDot);

      const hubRingMat = new THREE.MeshBasicMaterial({
        color: 0xc7ae7d,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
      });
      const hubRing = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.042, 28), hubRingMat);
      hubRing.position.copy(hubPos.clone().multiplyScalar(1.002));
      hubRing.lookAt(hubPos.clone().multiplyScalar(2));
      overlayGroup.add(hubRing);
      disposableGeometries.push(hubDot.geometry, hubRing.geometry);
      disposableMaterials.push(hubDotMat, hubRingMat);

      // Destination markers + Chennai-origin great-circle route arcs
      destinations.forEach((dest) => {
        const pos = latLngToEarthVector(dest.coordinates[0], dest.coordinates[1], 1.012, oblateYRatio);
        const isInitial = dest.slug === activeSlugRef.current;

        const dotMat = new THREE.MeshBasicMaterial({
          color: isInitial ? 0xe08660 : 0xf2efe7,
        });
        const dot = new THREE.Mesh(dotGeo, dotMat);
        dot.position.copy(pos);
        overlayGroup.add(dot);

        const ringMat = new THREE.MeshBasicMaterial({
          color: isInitial ? 0xe08660 : 0xc7ae7d,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: isInitial ? 0.95 : 0.42,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.copy(pos.clone().multiplyScalar(1.002));
        ring.lookAt(pos.clone().multiplyScalar(2));
        overlayGroup.add(ring);

        const hitMat = new THREE.MeshBasicMaterial({ visible: false });
        const hit = new THREE.Mesh(hitGeo, hitMat);
        hit.position.copy(pos);
        hit.userData = { slug: dest.slug };
        overlayGroup.add(hit);
        hitTargets.push(hit);

        disposableMaterials.push(dotMat, ringMat, hitMat);
        markerVisuals.set(dest.slug, {
          dot,
          ring,
          dotMat,
          ringMat,
          localPos: pos,
          dest,
          targetDotScale: isInitial ? 1.4 : 1,
          targetRingOpacity: isInitial ? 0.95 : 0.4,
        });

        // Curved great-circle route arc from Chennai to destination
        const { points, curve } = buildGreatCirclePoints(
          CHENNAI_COORDS,
          dest.coordinates,
          oblateYRatio,
          56,
        );
        const arcGeo = new THREE.BufferGeometry().setFromPoints(points);
        const arcMat = new THREE.LineBasicMaterial({
          color: isInitial ? 0xe6b64f : 0xd4a13a,
          transparent: true,
          opacity: isInitial ? 0.92 : 0.16,
        });
        const line = new THREE.Line(arcGeo, arcMat);
        overlayGroup.add(line);
        disposableGeometries.push(arcGeo);
        disposableMaterials.push(arcMat);
        routeLines.set(dest.slug, {
          line,
          mat: arcMat,
          curve,
          targetOpacity: isInitial ? 0.92 : 0.16,
        });
      });

      updateVisualEmphasis(activeSlugRef.current, hoveredSlugRef.current);
    };

    // Load cached or fresh NASA Earth 2393 glTF asset
    loadNasaEarthAsset((pct) => {
      if (!cancelled) setLoadProgress(pct);
    })
      .then((asset) => {
        if (cancelled) return;
        const earthClone = asset.template.clone(true);
        earthClone.scale.setScalar(asset.scaleFactor);
        earthClone.position.copy(asset.centerOffset);

        const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        earthClone.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((mat) => {
              if (mat instanceof THREE.MeshStandardMaterial) {
                if (mat.map) mat.map.anisotropy = maxAniso;
                if (mat.normalMap) mat.normalMap.anisotropy = maxAniso;
              }
            });
          }
        });

        oblateRatioRef.current = asset.oblateYRatio;
        globeGroup.add(earthClone);
        buildOverlays(asset.oblateYRatio);

        // Start framed on the active destination (Kerala / India with Chennai origin clearly visible)
        const startDest =
          destinations.find((d) => d.slug === activeSlugRef.current) || destinations[0];
        globeGroup.quaternion.copy(
          getFocusQuaternion(startDest.coordinates[0], startDest.coordinates[1]),
        );
        setLoadState('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadState('error');
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load the NASA Earth 3D model.',
        );
      });

    // Interaction: mouse drag, touch drag, pinch zoom, scoped wheel zoom, and marker raycast click
    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.style.touchAction = 'none';

    const activePointers = new Map<number, { x: number; y: number }>();
    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let prevPointer = { x: 0, y: 0 };
    let lastPinchDist: number | null = null;
    let dragVelX = 0;
    let dragVelY = 0;
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const qDeltaY = new THREE.Quaternion();
    const qDeltaX = new THREE.Quaternion();
    const axisY = new THREE.Vector3(0, 1, 0);
    const axisX = new THREE.Vector3(1, 0, 0);
    const worldNormalCheck = new THREE.Vector3();

    const applyDragDelta = (dx: number, dy: number) => {
      const yawSpeed = 0.0052;
      const pitchSpeed = 0.0048;
      qDeltaY.setFromAxisAngle(axisY, dx * yawSpeed);
      qDeltaX.setFromAxisAngle(axisX, dy * pitchSpeed);
      globeGroup.quaternion.premultiply(qDeltaY).premultiply(qDeltaX).normalize();
    };

    const pickMarkerSlug = (clientX: number, clientY: number): string | null => {
      if (hitTargets.length === 0) return null;
      const rect = dom.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      for (const hit of hits) {
        // Ignore markers on the far back hemisphere of Earth
        hit.object.getWorldPosition(worldNormalCheck).normalize();
        if (worldNormalCheck.z > 0.08) {
          return (hit.object.userData.slug as string) || null;
        }
      }
      return null;
    };

    const onPointerEnter = () => {
      isHoveredCanvasRef.current = true;
    };

    const onPointerLeave = () => {
      isHoveredCanvasRef.current = false;
      if (hoveredSlugRef.current !== null) setHoveredSlug(null);
      idleUntilRef.current = performance.now() + IDLE_RESUME_MS;
    };

    const onPointerDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dom.setPointerCapture?.(e.pointerId);
      transitionRef.current = null;
      setTransitionRoute(null);
      clearTransferArc();
      idleUntilRef.current = performance.now() + IDLE_RESUME_MS;

      if (activePointers.size === 1) {
        isDragging = true;
        pointerDownPos = { x: e.clientX, y: e.clientY };
        prevPointer = { x: e.clientX, y: e.clientY };
        dom.style.cursor = 'grabbing';
      } else if (activePointers.size === 2) {
        isDragging = false;
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist !== null && Math.abs(dist - lastPinchDist) > 1) {
          const factor = dist / lastPinchDist;
          setZoomLevel((z) =>
            Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, +(z * factor).toFixed(3))),
          );
          idleUntilRef.current = performance.now() + IDLE_RESUME_MS;
        }
        lastPinchDist = dist;
        return;
      }

      if (isDragging) {
        const dx = e.clientX - prevPointer.x;
        const dy = e.clientY - prevPointer.y;
        applyDragDelta(dx, dy);
        // Smooth velocity capture for physical inertia release
        dragVelX = dragVelX * 0.4 + dx * 0.6;
        dragVelY = dragVelY * 0.4 + dy * 0.6;
        prevPointer = { x: e.clientX, y: e.clientY };
        idleUntilRef.current = performance.now() + IDLE_RESUME_MS;
        return;
      }

      const slug = pickMarkerSlug(e.clientX, e.clientY);
      if (slug !== hoveredSlugRef.current) setHoveredSlug(slug);
      dom.style.cursor = slug ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasSingle = activePointers.size === 1;
      activePointers.delete(e.pointerId);
      dom.releasePointerCapture?.(e.pointerId);
      if (activePointers.size < 2) lastPinchDist = null;

      if (wasSingle && isDragging) {
        const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        isDragging = false;
        dom.style.cursor = 'grab';
        idleUntilRef.current = performance.now() + IDLE_RESUME_MS;
        if (moved < 6) {
          const slug = pickMarkerSlug(e.clientX, e.clientY);
          if (slug) {
            const match = destinations.find((d) => d.slug === slug);
            if (match) focusDestination(match);
          }
        }
      }
    };

    // Only intercept wheel zoom while pointer is directly over the globe canvas
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = -e.deltaY * 0.0012;
      setZoomLevel((z) =>
        Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, +(z + delta).toFixed(3))),
      );
      idleUntilRef.current = performance.now() + IDLE_RESUME_MS;
    };

    dom.addEventListener('pointerenter', onPointerEnter);
    dom.addEventListener('pointerleave', onPointerLeave);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const spinQuat = new THREE.Quaternion();
    const projVec = new THREE.Vector3();
    let elapsed = 0;
    let autoRotateBlend = 1;
    let routeDotProgress = 0;

    const updateProjectedLabel = () => {
      const slugToShow = hoveredSlugRef.current || activeSlugRef.current;
      const vis = markerVisuals.get(slugToShow);
      if (!vis) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 500;
      projVec.copy(vis.localPos).applyMatrix4(globeGroup.matrixWorld);
      // Only show label when marker sits on the front-facing hemisphere
      if (projVec.z < 0.14) {
        if (lastLabelKeyRef.current !== 'none') {
          lastLabelKeyRef.current = 'none';
          setProjectedLabel(null);
        }
        return;
      }
      projVec.project(camera);
      const rawX = (projVec.x * 0.5 + 0.5) * w;
      const rawY = (-projVec.y * 0.5 + 0.5) * h;
      // Clamp label cleanly inside container bounds so it never clips
      const x = Math.round(Math.max(82, Math.min(w - 82, rawX)));
      const y = Math.round(Math.max(46, Math.min(h - 68, rawY - 18)));
      const kind: ProjectedLabel['kind'] =
        hoveredSlugRef.current && hoveredSlugRef.current !== activeSlugRef.current
          ? 'hovered'
          : 'selected';
      const key = `${slugToShow}:${x}:${y}:${kind}`;
      if (key !== lastLabelKeyRef.current) {
        lastLabelKeyRef.current = key;
        setProjectedLabel({
          name: vis.dest.name,
          country: vis.dest.country,
          x,
          y,
          kind,
        });
      }
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!isVisibleRef.current || !isDocVisibleRef.current) return;

      elapsed += dt;
      const now = performance.now();
      const tr = transitionRef.current;

      if (tr) {
        dragVelX = 0;
        dragVelY = 0;
        autoRotateBlend = 0;
        const p = Math.min(1, (now - tr.startTime) / tr.duration);

        // Camera zoom curve: pull out -> hold wide Earth view -> ease back in
        if (p < 0.25) {
          camera.position.z = THREE.MathUtils.lerp(tr.fromZ, tr.wideZ, easeInOutCubic(p / 0.25));
        } else if (p < 0.68) {
          camera.position.z = tr.wideZ;
        } else {
          camera.position.z = THREE.MathUtils.lerp(
            tr.wideZ,
            tr.endZ,
            easeInOutCubic((p - 0.68) / 0.32),
          );
        }

        // Smooth shortest-path quaternion interpolation across Earth
        const rotPhase = Math.max(0, Math.min(1, (p - 0.14) / 0.66));
        globeGroup.quaternion.slerpQuaternions(tr.fromQuat, tr.toQuat, easeInOutCubic(rotPhase));

        // Progressive transfer cue line
        if (transferGeo && transferMat) {
          const drawPhase = Math.max(0, Math.min(1, (p - 0.14) / 0.56));
          transferGeo.setDrawRange(0, Math.floor(drawPhase * (TRANSFER_SEGMENTS + 1)));
          transferMat.opacity = p > 0.78 ? Math.max(0, (1 - p) / 0.22) * 0.92 : 0.92;
        }

        if (p >= 1) {
          transitionRef.current = null;
          clearTransferArc();
          setTransitionRoute(null);
          pulseSlugRef.current = { slug: tr.toSlug, until: now + 620 };
          idleUntilRef.current = now + IDLE_RESUME_MS;
        }
      } else {
        // Apply smooth drag inertia decay after releasing pointer
        if (!isDragging && (Math.abs(dragVelX) > 0.02 || Math.abs(dragVelY) > 0.02)) {
          const decay = Math.exp(-dt * 5.2);
          dragVelX *= decay;
          dragVelY *= decay;
          applyDragDelta(dragVelX * dt * 60, dragVelY * dt * 60);
        }

        const shouldAutoRotate =
          !manualPausedRef.current &&
          !isHoveredCanvasRef.current &&
          !isDragging &&
          !reducedMotionRef.current &&
          now > idleUntilRef.current;

        // Smoothly ramp auto-rotation back in after user interaction
        autoRotateBlend = THREE.MathUtils.damp(
          autoRotateBlend,
          shouldAutoRotate ? 1 : 0,
          shouldAutoRotate ? 1.8 : 6.0,
          dt,
        );

        if (autoRotateBlend > 0.002) {
          spinQuat.setFromAxisAngle(axisY, 0.082 * dt * autoRotateBlend);
          globeGroup.quaternion.premultiply(spinQuat).normalize();
        }

        // Frame-rate-independent zoom damping
        const targetZ = BASE_CAMERA_Z / zoomRef.current;
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 7.5, dt);
      }

      // Smoothly damp marker scale/opacity and subtle active pulse
      markerVisuals.forEach((vis, slug) => {
        const isActive = slug === activeSlugRef.current;
        const isPulsing =
          pulseSlugRef.current &&
          pulseSlugRef.current.slug === slug &&
          now < pulseSlugRef.current.until;

        const nextDotScale = THREE.MathUtils.damp(vis.dot.scale.x, vis.targetDotScale, 9, dt);
        vis.dot.scale.setScalar(nextDotScale);
        vis.ringMat.opacity = THREE.MathUtils.damp(
          vis.ringMat.opacity,
          vis.targetRingOpacity,
          8,
          dt,
        );

        const targetRingScale = isPulsing
          ? 1.24 + Math.sin(elapsed * 12) * 0.26
          : isActive && !reducedMotionRef.current
            ? 1.12 + Math.sin(elapsed * 2.8) * 0.14
            : 1;
        vis.ring.scale.setScalar(THREE.MathUtils.damp(vis.ring.scale.x, targetRingScale, 8, dt));
      });

      // Smoothly damp route arc opacities
      routeLines.forEach((entry) => {
        entry.mat.opacity = THREE.MathUtils.damp(entry.mat.opacity, entry.targetOpacity, 7, dt);
      });

      // Delta-time directional flight indicator along active Chennai -> selected route arc
      const activeRoute = routeLines.get(activeSlugRef.current);
      if (activeRoute && !reducedMotionRef.current) {
        activeRouteDot.visible = true;
        routeDotProgress = (routeDotProgress + dt * 0.2) % 1;
        // Soft ease near endpoints so indicator takes off and lands naturally
        const eased =
          routeDotProgress < 0.5
            ? 2 * routeDotProgress * routeDotProgress
            : 1 - Math.pow(-2 * routeDotProgress + 2, 2) / 2;
        activeRouteDot.position.copy(activeRoute.curve.getPoint(eased));
      } else {
        activeRouteDot.visible = false;
      }

      globeGroup.updateMatrixWorld();
      updateProjectedLabel();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerenter', onPointerEnter);
      dom.removeEventListener('pointerleave', onPointerLeave);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      clearTransferArc();
      // Dispose only per-mount resources (do not dispose cached NASA template geometries/textures).
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      globeGroupRef.current = null;
      cameraRef.current = null;
      triggerTransferArcRef.current = null;
      clearTransferArcRef.current = null;
      updateVisualEmphasisRef.current = null;
    };
  }, [webglSupported, shouldLoadModel, destinations, focusDestination]);

  const filteredDestinations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return destinations;
    return destinations.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.continent.toLowerCase().includes(q),
    );
  }, [destinations, searchTerm]);

  const handleReset = () => {
    setZoomLevel(1);
    setManualPaused(false);
    focusDestination(destinations[0], { force: true });
  };

  return (
    <div ref={sectionRef} className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Polite screen reader announcement for destination switches */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Left: NASA Earth 3D Model Canvas & Accessible Destination Controls */}
      <div className="lg:col-span-7">
        <div className="relative h-[380px] w-full overflow-hidden rounded-[2rem] border border-hairline bg-[radial-gradient(circle_at_50%_42%,#132736_0%,#0B161E_62%,#080F14_100%)] shadow-editorial-lg sm:h-[490px] lg:h-[520px]">
          {webglSupported && loadState !== 'error' ? (
            <>
              <div
                ref={mountRef}
                className="h-full w-full"
                role="img"
                aria-label={`Interactive NASA 3D Earth globe currently focused on ${selectedDest.name}, ${selectedDest.country}, with route arc from Chennai.`}
              />

              {/* Single dynamic projected label (hover or selected — never clutters the whole globe) */}
              {loadState === 'ready' && projectedLabel && (
                <div
                  style={{
                    transform: `translate3d(${projectedLabel.x}px, ${projectedLabel.y}px, 0) translate(-50%, -100%)`,
                  }}
                  className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-sm border border-ivory/25 bg-obsidian/82 px-2.5 py-1 text-[11px] font-medium text-ivory shadow-sm backdrop-blur-sm"
                >
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-terracotta mr-1.5 align-middle" />
                  <span>{projectedLabel.name}</span>
                  <span className="ml-1.5 font-mono text-[9px] uppercase tracking-wider text-ivory/65">
                    {projectedLabel.country}
                  </span>
                </div>
              )}

              {/* Loading overlay while NASA Earth GLB streams */}
              {(loadState === 'idle' || loadState === 'loading') && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0B161E]/92 p-6 text-center backdrop-blur-sm">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-ivory/20 bg-obsidian/80">
                    <Globe2 className="h-6 w-6 animate-pulse text-brass-light" />
                  </div>
                  <p className="mt-4 font-serif text-xl text-ivory">Loading NASA Earth 3D Model</p>
                  <p className="mt-1 font-mono text-[11px] text-ivory/75 tabular-nums">
                    {loadProgress > 0 ? `${loadProgress}% · ` : ''}
                    {NASA_MODEL_SIZE_MB.toFixed(2)} MB glTF asset
                  </p>
                  <div className="mt-4 h-1 w-48 overflow-hidden rounded-full bg-ivory/15">
                    <div
                      className="h-full bg-terracotta transition-[width] duration-200 ease-out"
                      style={{ width: `${Math.max(8, loadProgress)}%` }}
                    />
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-brass/40 bg-obsidian/70 text-brass-light">
                {loadState === 'error' ? (
                  <AlertTriangle className="h-9 w-9" />
                ) : (
                  <Globe2 className="h-9 w-9" />
                )}
              </div>
              <p className="mt-5 font-serif text-2xl text-ivory">
                {loadState === 'error' ? 'NASA Earth 3D Model Unavailable' : 'WebGL Not Supported'}
              </p>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-ivory/75">
                {loadError ||
                  'Your browser could not start WebGL for the interactive NASA Earth 3D model. All destinations remain fully accessible using the selector below.'}
              </p>
            </div>
          )}

          {/* Top status pill */}
          <div className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full border border-ivory/18 bg-obsidian/78 px-3.5 py-1.5 backdrop-blur-md">
            <span
              className={`h-2 w-2 rounded-full ${
                transitionRoute ? 'bg-terracotta' : 'bg-brass-light'
              }`}
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ivory/90">
              {transitionRoute
                ? `${transitionRoute.from} → ${transitionRoute.to}`
                : `Chennai → ${selectedDest.name}`}
            </span>
          </div>

          {/* Bottom-right coordinates readout */}
          <div className="pointer-events-none absolute bottom-4 right-4 z-10 hidden rounded-sm border border-ivory/14 bg-obsidian/72 px-2.5 py-1 font-mono text-[10px] text-ivory/75 tabular-nums backdrop-blur-sm sm:block">
            {Math.abs(selectedDest.coordinates[0]).toFixed(2)}°
            {selectedDest.coordinates[0] >= 0 ? 'N' : 'S'} ·{' '}
            {Math.abs(selectedDest.coordinates[1]).toFixed(2)}°
            {selectedDest.coordinates[1] >= 0 ? 'E' : 'W'}
          </div>

          {/* Bottom-left Earth Controls */}
          <div className="absolute bottom-4 left-4 z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setManualPaused((v) => !v)}
              aria-label={manualPaused ? 'Resume globe rotation' : 'Pause globe rotation'}
              aria-pressed={manualPaused}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ivory/22 bg-obsidian/80 px-3 text-xs text-ivory backdrop-blur-md transition-colors hover:border-ivory/55 hover:text-brass-light"
            >
              {manualPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{manualPaused ? 'Paused' : 'Rotate'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setZoomLevel((z) => Math.min(MAX_ZOOM, +(z + 0.16).toFixed(2)))
              }
              aria-label="Zoom in Earth globe"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/22 bg-obsidian/80 text-ivory backdrop-blur-md transition-colors hover:border-ivory/55 hover:text-brass-light"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setZoomLevel((z) => Math.max(MIN_ZOOM, +(z - 0.16).toFixed(2)))
              }
              aria-label="Zoom out Earth globe"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/22 bg-obsidian/80 text-ivory backdrop-blur-md transition-colors hover:border-ivory/55 hover:text-brass-light"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset globe view to Kerala"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/22 bg-obsidian/80 text-ivory backdrop-blur-md transition-colors hover:border-ivory/55 hover:text-brass-light"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Validation notice if coords ever fail */}
        {coordError && (
          <p className="mt-2 text-xs text-[#E7B198]" role="alert">
            {coordError}
          </p>
        )}

        {/* Filter + Keyboard-accessible Destination Selector */}
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Filter globe destinations"
                placeholder="Filter destinations..."
                className="w-full rounded-full border border-hairline bg-white py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-stone transition-colors focus:border-gold-dark focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-stone">
              Drag to rotate · Scroll / pinch to zoom · Click markers or select below
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Select destination on NASA Earth globe"
          >
            {filteredDestinations.map((dest) => {
              const active = dest.slug === selectedDest.slug;
              return (
                <button
                  key={dest.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => focusDestination(dest)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                    active
                      ? 'border border-terracotta-dark bg-terracotta-dark text-white shadow-sm'
                      : 'border border-hairline bg-white text-ink-secondary hover:border-gold hover:bg-surface hover:text-ink'
                  }`}
                >
                  <MapPin className="h-3 w-3 opacity-80" aria-hidden="true" />
                  <span>{dest.name}</span>
                </button>
              );
            })}
          </div>

          {/* Required NASA source attribution */}
          <p className="pt-1 text-[11px] leading-relaxed text-stone">
            3D Earth model credit:{' '}
            <a
              href="https://solarsystem.nasa.gov/resources/2393/earth-3d-model/"
              target="_blank"
              rel="noreferrer"
              className="text-ink-secondary underline underline-offset-2 transition-colors hover:text-ink"
            >
              NASA Solar System Exploration — Earth 3D Model (Resource 2393)
            </a>
            . Used solely for geographic destination navigation; NASA does not endorse Zolo tours &amp; travels.
          </p>
        </div>
      </div>

      {/* Right: Synchronized Destination Dossier */}
      <div className="lg:col-span-5">
        <div className="overflow-hidden rounded-xl border border-hairline bg-white shadow-editorial">
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <SafeImage
              src={selectedDest.heroImage}
              alt={`${selectedDest.name}, ${selectedDest.country}`}
              className="h-full w-full object-cover transition-transform duration-700 ease-out-editorial hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-transparent" />
            <div className="absolute left-5 top-5">
              <Badge variant="gold" tone="dark">
                {selectedDest.continent}
              </Badge>
            </div>
            <div className="absolute bottom-4 left-5 right-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-brass-light">
                {selectedDest.country} · Origin hub: Chennai
              </p>
              <h3 className="mt-1 font-serif text-3xl font-medium tracking-tight text-ivory">
                {selectedDest.name}
              </h3>
            </div>
          </div>

          <div className="space-y-5 p-6">
            <p className="text-sm leading-relaxed text-ink-secondary">{selectedDest.description}</p>

            <dl className="grid grid-cols-2 gap-4 border-y border-hairline py-4 text-xs">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
                  Best Season
                </dt>
                <dd className="mt-1 font-medium text-ink">{selectedDest.bestTime}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
                  Sample Tours
                </dt>
                <dd className="mt-1 font-mono font-medium text-gold-deep tabular-nums">
                  {selectedDest.packageCount} itineraries
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3">
              <Link to={`/destinations/${selectedDest.slug}`} className="flex-1">
                <Button
                  className="w-full"
                  icon={<ArrowRight className="h-4 w-4" />}
                  iconPosition="right"
                >
                  Explore {selectedDest.name}
                </Button>
              </Link>
              <Link to={`/enquiry?destination=${encodeURIComponent(selectedDest.name)}`}>
                <Button variant="outline" tone="light" icon={<Compass className="h-4 w-4" />}>
                  Plan Trip
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
