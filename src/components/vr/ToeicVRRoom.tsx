import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  RotateCcw,
  Target,
  BookmarkPlus,
  Check,
  X,
} from 'lucide-react';
import { TOEIC_LAB_WORDS, ToeicLabWord, VR_ROOMS, VRRoomId } from '../../data/toeicVocabLabData';
import { buildToeicRoom, BuiltRoom, disposeBuiltRoom } from './buildToeicRooms';
import { AudioButton } from '../AudioButton';

interface ToeicVRRoomProps {
  audioRate: number;
  savedWordTexts: Set<string>;
  onSaveWordToBank: (word: ToeicLabWord) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

const _projVec = new THREE.Vector3();
const _targetCam = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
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

export function ToeicVRRoom({ audioRate, savedWordTexts, onSaveWordToBank, onNotify }: ToeicVRRoomProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelsContainerRef = useRef<HTMLDivElement | null>(null);
  const labelElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [roomId, setRoomId] = useState<VRRoomId>('office');
  const [selectedWord, setSelectedWord] = useState<ToeicLabWord | null>(null);
  const [showLabels, setShowLabels] = useState(true);
  const [labelLang, setLabelLang] = useState<'both' | 'en' | 'zh'>('both');
  const [dockOpen, setDockOpen] = useState(true);
  const [huntMode, setHuntMode] = useState(false);
  const [huntTarget, setHuntTarget] = useState<ToeicLabWord | null>(null);
  const [huntScore, setHuntScore] = useState(0);
  const [webglError, setWebglError] = useState<string | null>(null);

  const roomWords = useMemo(
    () => TOEIC_LAB_WORDS.filter((w) => w.roomId === roomId),
    [roomId]
  );

  // Refs synced for the stable WebGL listener closure
  const roomWordsRef = useRef(roomWords);
  roomWordsRef.current = roomWords;
  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;
  const huntModeRef = useRef(huntMode);
  huntModeRef.current = huntMode;
  const huntTargetRef = useRef(huntTarget);
  huntTargetRef.current = huntTarget;
  const selectedKeyRef = useRef<string | null>(null);
  selectedKeyRef.current = selectedWord?.objectKey ?? null;

  const sceneRef = useRef<THREE.Scene | null>(null);
  const builtRoomRef = useRef<BuiltRoom | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const transitionActiveRef = useRef(false);
  const maxAnisoRef = useRef(1);
  const hoveredKeyRef = useRef<string | null>(null);

  const pickNextHuntTarget = (words: ToeicLabWord[], currentId?: string) => {
    const candidates = words.filter((w) => w.id !== currentId);
    const pool = candidates.length > 0 ? candidates : words;
    return pool[Math.floor(Math.random() * pool.length)] || null;
  };

  const handleObjectActivated = useRef((objectKey: string) => {
    const word = roomWordsRef.current.find((w) => w.objectKey === objectKey);
    if (!word) return;

    if (huntModeRef.current && huntTargetRef.current) {
      if (word.id === huntTargetRef.current.id) {
        setHuntScore((s) => s + 1);
        setSelectedWord(word);
        onNotify('success', `Chuẩn xác! "${word.word}" = ${word.meaningVi}`);
        const next = pickNextHuntTarget(roomWordsRef.current, word.id);
        setHuntTarget(next);
      } else {
        onNotify('info', `Đó là "${word.objectLabelVi}" (${word.word}). Thử tìm "${huntTargetRef.current.meaningVi}" nhé!`);
      }
    } else {
      setSelectedWord(word);
    }

    // Smooth camera focus
    const prop = builtRoomRef.current?.props.find((p) => p.objectKey === objectKey);
    if (prop) {
      _targetLook.copy(prop.worldAnchor).add(new THREE.Vector3(0, -0.35, 0));
      _targetCam.copy(prop.worldAnchor).add(prop.focusOffset);
      transitionActiveRef.current = true;
      requestRenderRef.current?.();
    }
  });

  useEffect(() => {
    handleObjectActivated.current = (objectKey: string) => {
      const word = roomWordsRef.current.find((w) => w.objectKey === objectKey);
      if (!word) return;

      if (huntModeRef.current && huntTargetRef.current) {
        if (word.id === huntTargetRef.current.id) {
          setHuntScore((s) => s + 1);
          setSelectedWord(word);
          onNotify('success', `Chuẩn xác! "${word.word}" = ${word.meaningVi}`);
          const next = pickNextHuntTarget(roomWordsRef.current, word.id);
          setHuntTarget(next);
        } else {
          onNotify('info', `Đó là "${word.objectLabelVi}" (${word.word}). Hãy tìm: "${huntTargetRef.current.meaningVi}".`);
        }
      } else {
        setSelectedWord(word);
      }

      const prop = builtRoomRef.current?.props.find((p) => p.objectKey === objectKey);
      if (prop) {
        _targetLook.copy(prop.worldAnchor).add(new THREE.Vector3(0, -0.35, 0));
        _targetCam.copy(prop.worldAnchor).add(prop.focusOffset);
        transitionActiveRef.current = true;
        requestRenderRef.current?.();
      }
    };
  }, [onNotify]);

  // Initialize Three.js WebGL once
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
      setWebglError('Thiết bị hoặc trình duyệt hiện không khởi tạo được WebGL 3D. Bạn vẫn có thể học từ vựng ở chế độ Trực quan, Nghe chép và Ghép thẻ.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    maxAnisoRef.current = renderer.capabilities.getMaxAnisotropy();

    const rect = container.getBoundingClientRect();
    const width = Math.max(320, rect.width || 800);
    const height = Math.max(320, rect.height || 520);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbe6f3);
    scene.fog = new THREE.Fog(0xdbe6f3, 14, 30);
    sceneRef.current = scene;

    // Studio PBR environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Warm key + cool sky/ground fill + rim light
    const hemi = new THREE.HemisphereLight(0xe0eeff, 0x7c8da6, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    keyLight.position.set(6, 9, 7);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 8;
      keyLight.shadow.camera.bottom = -8;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 28;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa5c4ff, 0.65);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 60);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.minDistance = 1.6;
    controls.maxDistance = 12.5;
    controls.target.set(-0.6, 1.1, -1.4);
    controlsRef.current = controls;

    // Initial room
    const initialBuilt = buildToeicRoom('office', maxAnisoRef.current);
    builtRoomRef.current = initialBuilt;
    scene.add(initialBuilt.group);
    camera.position.copy(initialBuilt.defaultCamPos);
    controls.target.copy(initialBuilt.defaultTarget);
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function updateProjectedLabels() {
      const built = builtRoomRef.current;
      const w = container?.clientWidth || width;
      const h = container?.clientHeight || height;
      if (!built) return;
      for (const prop of built.props) {
        const el = labelElsRef.current.get(prop.objectKey);
        if (!el) continue;
        if (!showLabelsRef.current || huntModeRef.current) {
          el.style.display = 'none';
          continue;
        }
        _projVec.copy(prop.worldAnchor).project(camera);
        if (_projVec.z > 1 || _projVec.z < -1) {
          el.style.display = 'none';
          continue;
        }
        const x = (_projVec.x * 0.5 + 0.5) * w;
        const y = (-_projVec.y * 0.5 + 0.5) * h;
        if (x < 24 || x > w - 24 || y < 24 || y > h - 84) {
          el.style.display = 'none';
        } else {
          el.style.display = 'inline-flex';
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
        }
      }
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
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

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        let keepAnimating = false;
        if (transitionActiveRef.current) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, 6.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, 6.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, 6.5, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 6.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 6.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 6.5, dt);
          const dist =
            camera.position.distanceTo(_targetCam) + controls.target.distanceTo(_targetLook);
          if (dist < 0.035) {
            transitionActiveRef.current = false;
          } else {
            keepAnimating = true;
          }
        }

        // Update emissive hover/selection highlight
        const built = builtRoomRef.current;
        if (built) {
          for (const prop of built.props) {
            const active =
              prop.objectKey === selectedKeyRef.current || prop.objectKey === hoveredKeyRef.current;
            for (const mesh of prop.highlightMeshes) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if (mat && 'emissive' in mat) {
                mat.emissive.setHex(active ? 0x2563eb : 0x000000);
                mat.emissiveIntensity = active ? 0.28 : 0;
              }
            }
          }
        }

        controls.update();
        renderer.render(scene, camera);
        updateProjectedLabels();

        const done = () => {
          renderBusy = false;
          if (renderDirty || keepAnimating) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      transitionActiveRef.current = false;
    });

    // Raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };
    let lastMove = 0;

    const getHitKey = (clientX: number, clientY: number): string | null => {
      const built = builtRoomRef.current;
      if (!built) return null;
      const r = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.group.children, true);
      for (const hit of hits) {
        const key = hit.object.userData?.objectKey;
        if (typeof key === 'string') return key;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (moved > 6) return; // was orbit drag
      const key = getHitKey(e.clientX, e.clientY);
      if (key) {
        handleObjectActivated.current(key);
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMove < 50) return;
      lastMove = now;
      const key = getHitKey(e.clientX, e.clientY);
      if (key !== hoveredKeyRef.current) {
        hoveredKeyRef.current = key;
        renderer.domElement.style.cursor = key ? 'pointer' : 'grab';
        requestRender();
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const resizeObserver = new ResizeObserver(() => {
      const nextRect = container.getBoundingClientRect();
      const w = Math.max(320, nextRect.width);
      const h = Math.max(320, nextRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      if (builtRoomRef.current) {
        disposeBuiltRoom(builtRoomRef.current);
      }
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  // Swap 3D room when user switches roomId
  useEffect(() => {
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!scene || !camera || !controls) return;

    if (builtRoomRef.current) {
      scene.remove(builtRoomRef.current.group);
      disposeBuiltRoom(builtRoomRef.current);
    }

    const nextBuilt = buildToeicRoom(roomId, maxAnisoRef.current);
    builtRoomRef.current = nextBuilt;
    scene.add(nextBuilt.group);

    // Match background & fog slightly to room mood
    const bgHex =
      roomId === 'conference'
        ? 0x162238
        : roomId === 'cafe_zh' || roomId === 'market_zh'
          ? 0x071a30
          : roomId === 'airport'
            ? 0xd8e4f0
            : 0xdbe6f3;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 14, 30);

    _targetCam.copy(nextBuilt.defaultCamPos);
    _targetLook.copy(nextBuilt.defaultTarget);
    camera.position.copy(nextBuilt.defaultCamPos);
    controls.target.copy(nextBuilt.defaultTarget);
    controls.update();
    transitionActiveRef.current = false;

    setSelectedWord(null);
    if (huntMode) {
      const nextWords = TOEIC_LAB_WORDS.filter((w) => w.roomId === roomId);
      setHuntTarget(pickNextHuntTarget(nextWords));
    }
    requestRenderRef.current?.();
  }, [roomId, huntMode]);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [showLabels, selectedWord, huntMode]);

  const moveCameraPreset = (preset: 'overview' | 'fpv') => {
    const built = builtRoomRef.current;
    if (!built) return;
    if (preset === 'overview') {
      _targetCam.copy(built.defaultCamPos);
      _targetLook.copy(built.defaultTarget);
    } else {
      _targetCam.copy(built.fpvCamPos);
      _targetLook.copy(built.fpvTarget);
    }
    transitionActiveRef.current = true;
    requestRenderRef.current?.();
  };

  const toggleHuntMode = () => {
    setHuntMode((prev) => {
      const next = !prev;
      if (next) {
        setHuntScore(0);
        setHuntTarget(pickNextHuntTarget(roomWords));
        setSelectedWord(null);
      } else {
        setHuntTarget(null);
      }
      return next;
    });
  };

  const activeRoomMeta = VR_ROOMS.find((r) => r.id === roomId) || VR_ROOMS[0];

  if (webglError) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#101C2E]">
        <p className="text-sm text-slate-600 dark:text-slate-300">{webglError}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative h-[560px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#DBE6F3] dark:border-slate-800">
        {/* Isolated WebGL canvas mount */}
        <div ref={mountRef} className="h-full w-full" />

        {/* Projected 3D HTML labels */}
        <div ref={labelsContainerRef} className="pointer-events-none absolute inset-0 overflow-hidden">
          {roomWords.map((w) => {
            const active = selectedWord?.id === w.id;
            return (
              <button
                key={w.id}
                ref={(el) => {
                  if (el) labelElsRef.current.set(w.objectKey, el);
                  else labelElsRef.current.delete(w.objectKey);
                }}
                type="button"
                onClick={() => handleObjectActivated.current(w.objectKey)}
                style={{ display: 'none', willChange: 'transform' }}
                className={`pointer-events-auto absolute left-0 top-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold shadow-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#2563EB] bg-[#2563EB] text-white'
                    : 'border-slate-300/90 bg-white/95 text-[#0F1E36] hover:bg-blue-50'
                }`}
              >
                <span className="font-zh">
                  {labelLang === 'zh' && w.zh
                    ? `${w.zh}`
                    : labelLang === 'both' && w.zh
                      ? `${w.zh} · ${w.word}`
                      : w.word}
                </span>
              </button>
            );
          })}
        </div>

        {/* Minimal Top-Left Room Spec */}
        <div className="pointer-events-none absolute left-4 top-4 rounded-xl border border-slate-200/80 bg-white/95 px-3.5 py-2 shadow-xs">
          <p className="text-xs font-semibold text-[#0F1E36]">{activeRoomMeta.titleVi}</p>
          <p className="text-[11px] text-slate-500">
            Kéo để xoay 360° · Cuộn để phóng to · Nhấn đồ vật để học
          </p>
        </div>

        {/* Hunt mode target banner */}
        {huntMode && huntTarget && (
          <div className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-[#2563EB] bg-[#0F1E36]/95 px-4 py-2.5 text-white shadow-md">
            <Target className="h-4 w-4 shrink-0 text-cyan-400" />
            <div className="text-xs">
              <span className="text-slate-300">Tìm vật thể: </span>
              <strong className="text-sm font-semibold">{huntTarget.meaningVi}</strong>
            </div>
            <span className="font-mono text-xs text-cyan-300 tabular-nums">
              {huntScore} đúng
            </span>
          </div>
        )}

        {/* Unified Collapsible Bottom Control Dock */}
        <div className="absolute bottom-4 left-1/2 z-20 flex w-[min(940px,94%)] -translate-x-1/2 flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="mb-1 inline-flex items-center gap-1 rounded-t-lg border border-b-0 border-slate-200 bg-white/95 px-3 py-1 text-[11px] font-medium text-slate-700 shadow-xs hover:bg-slate-50"
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {dockOpen ? 'Ẩn thanh điều khiển' : 'Mở thanh điều khiển'}
          </button>

          {dockOpen && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white/95 px-3 py-2 shadow-lg">
              <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
                {VR_ROOMS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRoomId(r.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                      roomId === r.id
                        ? 'bg-[#0F1E36] text-white'
                        : 'text-slate-600 hover:text-[#0F1E36]'
                    }`}
                  >
                    {r.titleVi}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveCameraPreset('overview')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Toàn cảnh
                </button>
                <button
                  type="button"
                  onClick={() => moveCameraPreset('fpv')}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Góc nhìn VR
                </button>
                <button
                  type="button"
                  onClick={() => setShowLabels((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                    showLabels
                      ? 'bg-blue-50 text-[#2563EB] border border-blue-200'
                      : 'border border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  Nhãn từ
                </button>
                <button
                  type="button"
                  onClick={() => setLabelLang((prev) => (prev === 'both' ? 'en' : prev === 'en' ? 'zh' : 'both'))}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  {labelLang === 'both' ? 'Song ngữ' : labelLang === 'zh' ? '中文' : 'EN'}
                </button>
                <button
                  type="button"
                  onClick={toggleHuntMode}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                    huntMode
                      ? 'bg-[#2563EB] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Target className="h-3.5 w-3.5" />
                  {huntMode ? 'Tắt Săn Từ' : 'Quiz Săn Từ'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Selected Object Inspector Below Canvas (Zero Viewport Occlusion) */}
      {selectedWord ? (
        <div className="rounded-2xl border border-[#2563EB]/40 bg-white p-6 dark:border-blue-500/40 dark:bg-[#101C2E]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Vật thể 3D: {selectedWord.objectLabelVi} · {selectedWord.topic}
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-3">
                <h3 className="font-display text-2xl font-bold text-[#0F1E36] dark:text-white">
                  {selectedWord.word}
                  {selectedWord.zh && (
                    <span className="ml-2.5 font-zh text-2xl font-bold text-sky-600 dark:text-sky-300">
                      {selectedWord.zh}
                    </span>
                  )}
                </h3>
                <span className="font-mono text-sm text-slate-500 dark:text-slate-400">
                  {selectedWord.ipa}
                  {selectedWord.pinyin ? ` · ${selectedWord.pinyin}` : ''}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{selectedWord.partOfSpeech}</span>
              </div>
              <p className="mt-1 text-base font-medium text-[#2563EB] dark:text-cyan-400">
                {selectedWord.meaningVi}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <AudioButton
                text={selectedWord.word}
                language="english"
                rate={audioRate}
                label="Nghe EN"
                onError={(m) => onNotify('error', m)}
              />
              {selectedWord.zh && (
                <AudioButton
                  text={selectedWord.zh}
                  language="chinese"
                  rate={audioRate}
                  label="Nghe 中文"
                  onError={(m) => onNotify('error', m)}
                />
              )}
              <button
                type="button"
                onClick={() => onSaveWordToBank(selectedWord)}
                disabled={savedWordTexts.has(selectedWord.word.toLowerCase())}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                  savedWordTexts.has(selectedWord.word.toLowerCase())
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'bg-[#0F1E36] text-white hover:bg-[#172B4D] dark:bg-[#2563EB]'
                }`}
              >
                {savedWordTexts.has(selectedWord.word.toLowerCase()) ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Đã có trong SM-2
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-3.5 w-3.5" /> Lưu vào SM-2
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setSelectedWord(null)}
                aria-label="Đóng thông tin vật thể"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 dark:border-slate-800 md:grid-cols-2">
            <div className="space-y-2.5 text-sm">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Câu thực tế TOEIC</p>
                <div className="mt-1 flex items-start justify-between gap-3">
                  <p className="font-medium text-[#0F1E36] dark:text-slate-100">{selectedWord.example}</p>
                  <AudioButton text={selectedWord.example} language="english" rate={audioRate} compact />
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{selectedWord.exampleVi}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Cụm từ hay đi kèm (Collocations)</p>
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                  {selectedWord.collocations.join(' · ')}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Gia đình từ (Word Family — Part 5)</p>
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                  {selectedWord.wordFamily.map((f) => `${f.form} (${f.pos})`).join(' · ')}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Mẹo nhớ nhanh & Lưu ý thi</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {selectedWord.memoryHookVi} {selectedWord.partTipVi}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#101C2E]">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Nhấn nhanh đồ vật trong phòng {activeRoomMeta.titleVi} ({roomWords.length} từ):
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {roomWords.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => handleObjectActivated.current(w.objectKey)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-[#0F1E36] hover:border-[#2563EB] hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {w.objectLabelVi} · <span className="text-[#2563EB] dark:text-cyan-400">{w.word}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
