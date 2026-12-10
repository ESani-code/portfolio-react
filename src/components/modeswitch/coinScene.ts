import {
  AmbientLight,
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from "three";
import { COIN } from "./coinGeometry";
import type { CoinPose, Mode } from "./coinPose";
import { PALETTES, type SwitchPalette } from "./palette";

/** Face images for one palette: what each side of the coin shows. */
export type FaceImages = Record<Mode, HTMLImageElement>;

const FOV = 30;
const DEG = Math.PI / 180;
const MAX_DPR = 2;

/** The rim's ridges, as a tiling stripe texture. */
const rimTexture = ([groove, ridge]: SwitchPalette["rim"]) => {
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 2;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = groove;
  ctx.fillRect(0, 0, 8, 2);
  ctx.fillStyle = ridge;
  ctx.fillRect(4, 0, 4, 2);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.repeat.set(150, 1);
  texture.colorSpace = SRGBColorSpace;
  return texture;
};

/**
 * The WebGL coin: a short cylinder whose caps carry the two faces and whose
 * side carries the ridged rim, lit by one key light. One instance lives for
 * the whole visit (made ahead of time, while the browser is idle), so a
 * flip never waits on shader compilation.
 */
export class CoinScene {
  readonly canvas: HTMLCanvasElement;
  /** Set if the GPU drops the context: the CSS coin takes over. */
  lost = false;

  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  private readonly holder = new Group();
  private readonly coin: Mesh<CylinderGeometry, MeshStandardMaterial[]>;
  private readonly materials: Record<Mode, MeshStandardMaterial[]>;

  constructor(faces: Record<Mode, FaceImages>) {
    this.renderer = new WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setClearColor(0x000000, 0);
    this.canvas = this.renderer.domElement;
    this.canvas.style.cssText = "display:block;width:100%;height:100%";
    this.canvas.addEventListener("webglcontextlost", () => {
      this.lost = true;
    });

    const anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const faceTexture = (img: HTMLImageElement, flipped: boolean) => {
      const texture = new Texture(img);
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = anisotropy;
      // Cap UVs: turn the art upright on each side of the coin
      texture.center.set(0.5, 0.5);
      texture.rotation = flipped ? -Math.PI / 2 : Math.PI / 2;
      texture.needsUpdate = true;
      return texture;
    };

    // Materials per destination palette: [rim, front (creative), back (developer)]
    const build = (mode: Mode) => {
      const palette = PALETTES[mode];
      const metal = { roughness: 0.42, metalness: 0.35 };
      return [
        new MeshStandardMaterial({ map: rimTexture(palette.rim), ...metal }),
        new MeshStandardMaterial({
          map: faceTexture(faces[mode].creative, false),
          ...metal,
        }),
        new MeshStandardMaterial({
          map: faceTexture(faces[mode].developer, true),
          ...metal,
        }),
      ];
    };
    this.materials = {
      creative: build("creative"),
      developer: build("developer"),
    };

    // Caps along Z, facing the viewer
    const geometry = new CylinderGeometry(0.5, 0.5, COIN.thickness, 96, 1);
    geometry.rotateX(Math.PI / 2);
    this.coin = new Mesh(geometry, this.materials.creative);
    this.coin.rotation.order = "ZXY";

    // Resting tilt, so the edge shows (matches the CSS coin)
    const tilt = new Group();
    tilt.rotation.set(-COIN.tiltX * DEG, -COIN.tiltY * DEG, 0);
    tilt.add(this.coin);
    this.holder.add(tilt);
    this.scene.add(this.holder);

    const key = new DirectionalLight(0xffffff, 2.4);
    key.position.set(-2, 3, 4);
    this.scene.add(key, new AmbientLight(0xffffff, 1.6));
  }

  /** Uploads textures and compiles shaders now, not on the first flip. */
  warmUp() {
    this.renderer.setSize(2, 2, false);
    for (const mode of ["creative", "developer"] as const) {
      this.coin.material = this.materials[mode];
      this.renderer.render(this.scene, this.camera);
    }
  }

  /** Colours for a flip toward `mode`. */
  setDestination(mode: Mode) {
    this.coin.material = this.materials[mode];
  }

  /**
   * Sizes the canvas to its box and frames the camera so the coin is
   * `coinPx` across, centred `offset` px from the canvas centre.
   */
  layout(
    width: number,
    height: number,
    coinPx: number,
    offset: { x: number; y: number },
  ) {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_DPR));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // One unit = one coin diameter = coinPx on screen at z = 0
    this.camera.position.z = height / coinPx / (2 * Math.tan((FOV / 2) * DEG));
    this.camera.updateProjectionMatrix();
    this.holder.position.set(offset.x / coinPx, -offset.y / coinPx, 0);
  }

  render({ lift, scale, squash, rotX, rotZ }: CoinPose) {
    if (this.lost) return;
    this.coin.position.y = lift;
    this.holder.scale.set(scale, scale * squash, scale);
    this.coin.rotation.set(-rotX * DEG, 0, -rotZ * DEG);
    this.renderer.render(this.scene, this.camera);
  }
}
