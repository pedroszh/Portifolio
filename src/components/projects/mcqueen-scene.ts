import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** Elevação da câmera (graus acima do horizonte). Usada também para corrigir o ângulo do carro. */
export const CAMERA_ELEVATION = 58;
const ELEV_SIN = Math.sin((CAMERA_ELEVATION * Math.PI) / 180);

const BASE = "/models/mcqueen";

export type CarPose = {
  /** direção na tela (vetor da tangente da pista) */
  dirX: number;
  dirY: number;
  /** velocidade em px/s (negativa = de ré) */
  speed: number;
  /** variação angular (rad/s), usada para inclinar a carroceria nas curvas */
  turn: number;
};

export type CarScene = {
  ready: Promise<void>;
  setPose: (p: CarPose) => void;
  render: (timeMs: number) => void;
  setSize: (sizePx: number, carLengthPx: number) => void;
  dispose: () => void;
};

/**
 * Cena three.js mínima com o McQueen visto de cima (câmera ortográfica inclinada).
 * O canvas é pequeno e se move pela página; aqui só giramos o carro para seguir a pista.
 */
export function createCarScene(canvas: HTMLCanvasElement, sizePx: number, carLengthPx: number): CarScene {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.7;

  scene.add(new THREE.HemisphereLight(0xfff4e6, 0x1a1a1a, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-4, 10, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd7a8, 1.2);
  rim.position.set(6, 4, -6);
  scene.add(rim);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const elev = (CAMERA_ELEVATION * Math.PI) / 180;
  camera.position.set(0, Math.sin(elev) * 30, Math.cos(elev) * 30);
  camera.lookAt(0, 0.9, 0);

  // yaw (direção) > chassis (rolagem/arfagem/quique) > modelo
  const yaw = new THREE.Group();
  const chassis = new THREE.Group();
  yaw.add(chassis);
  scene.add(yaw);

  let modelLength = 7;

  // sombra de contato
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext("2d")!;
  const grd = sctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, "rgba(0,0,0,0.85)");
  grd.addColorStop(0.55, "rgba(0,0,0,0.45)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  sctx.fillStyle = grd;
  sctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 8.6),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  yaw.add(shadow);

  const setSize = (px: number, lenPx: number) => {
    renderer.setSize(px, px, false);
    const half = (px / 2) * (modelLength / lenPx);
    camera.left = -half;
    camera.right = half;
    camera.top = half;
    camera.bottom = -half;
    camera.updateProjectionMatrix();
    sizePx = px;
    carLengthPx = lenPx;
  };
  setSize(sizePx, carLengthPx);

  const texLoader = new THREE.TextureLoader();
  const loadTex = (url: string) =>
    new Promise<THREE.Texture>((res, rej) =>
      texLoader.load(
        url,
        (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = renderer.capabilities.getMaxAnisotropy();
          res(t);
        },
        undefined,
        rej,
      ),
    );

  const disposables: { dispose: () => void }[] = [envTex, pmrem, shadowTex, shadow.geometry, shadow.material as THREE.Material];

  const ready = (async () => {
    const [obj, bodyTex, tireTex, eyesTex] = await Promise.all([
      new OBJLoader().loadAsync(`${BASE}/mcqueen.obj`),
      loadTex(`${BASE}/body.jpg`),
      loadTex(`${BASE}/tire.jpg`),
      loadTex(`${BASE}/eyes.png`),
    ]);

    const body = new THREE.MeshPhysicalMaterial({
      map: bodyTex,
      roughness: 0.3,
      metalness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    });
    const tire = new THREE.MeshStandardMaterial({ map: tireTex, roughness: 0.75 });
    const eyes = new THREE.MeshStandardMaterial({ map: eyesTex, roughness: 0.15 });
    const axle = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.55, metalness: 0.5 });
    disposables.push(body, tire, eyes, axle, bodyTex, tireTex, eyesTex);

    const pick = (name: string) => {
      if (/body/i.test(name)) return body;
      if (/wheel/i.test(name)) return tire;
      if (/eye/i.test(name)) return eyes;
      return axle;
    };

    obj.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const old = mesh.material;
      mesh.material = Array.isArray(old) ? old.map((m) => pick(m.name)) : pick(old.name);
      (Array.isArray(old) ? old : [old]).forEach((m) => m.dispose());
      disposables.push(mesh.geometry);
    });

    // centraliza: rodas no chão, centro do carro na origem; frente do modelo = +Z
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    obj.position.set(-center.x, -box.min.y, -center.z);
    modelLength = size.z;
    chassis.add(obj);
    setSize(sizePx, carLengthPx);
  })();

  let pose: CarPose = { dirX: 0, dirY: 1, speed: 0, turn: 0 };
  let roll = 0;
  let pitch = 0;

  return {
    ready,
    setSize,
    setPose(p) {
      pose = p;
    },
    render(t) {
      // tela: +x direita, +y para baixo  ->  mundo: +x, +z (corrigindo a inclinação da câmera)
      yaw.rotation.y = Math.atan2(pose.dirX, pose.dirY / ELEV_SIN);
      const targetRoll = THREE.MathUtils.clamp(-pose.turn * 0.09, -0.09, 0.09);
      const targetPitch = THREE.MathUtils.clamp(-pose.speed * 0.00004, -0.05, 0.05);
      roll += (targetRoll - roll) * 0.12;
      pitch += (targetPitch - pitch) * 0.08;
      chassis.rotation.z = roll;
      chassis.rotation.x = pitch;
      const moving = Math.min(Math.abs(pose.speed) / 900, 1);
      chassis.position.y = Math.sin(t * 0.004) * 0.025 + Math.sin(t * 0.031) * 0.018 * moving;
      renderer.render(scene, camera);
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
