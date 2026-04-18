import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

class Lemniscate extends THREE.Curve<THREE.Vector3> {
  constructor(private a = 3.2) { super(); }
  getPoint(t: number, target = new THREE.Vector3()) {
    const u = t * Math.PI * 2;
    const s = Math.sin(u), c = Math.cos(u);
    return target.set(this.a * s, this.a * s * c * 0.85, Math.sin(u * 2) * 0.45);
  }
}

const DEFAULTS = {
  accent1: '#8b5cf6',
  accent2: '#ec4899',
  style: 'particles' as 'wireframe' | 'tube' | 'particles',
  bloom: 0.65,
  trail: 0.74,
  parallax: 0.5,
  stars: 1,
};

export function initScene(canvas: HTMLCanvasElement, heroEl: HTMLElement): () => void {
  // ---- State ----
  const state = {
    accent: new THREE.Color(DEFAULTS.accent1),
    accent2: new THREE.Color(DEFAULTS.accent2),
    style: DEFAULTS.style,
    bloom: DEFAULTS.bloom,
    trail: DEFAULTS.trail,
    parallax: DEFAULTS.parallax,
    stars: DEFAULTS.stars,
  };

  // ---- Renderer ----
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const disposables: { dispose(): void }[] = [];

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04060d, 0.03);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  camera.position.set(0, 0, 11);

  // ---- Lemniscate curve ----
  const curve = new Lemniscate(3.2);
  const CURVE_SAMPLES = 500;

  const world = new THREE.Group();
  scene.add(world);

  // ---- Figures ----
  function buildWireframe() {
    const g = new THREE.Group();
    const tubeGeom = new THREE.TubeGeometry(curve as any, CURVE_SAMPLES, 0.06, 16, true);
    disposables.push(tubeGeom);
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x0a1a2a, transparent: true, opacity: 0.9 });
    disposables.push(wireMat);
    g.add(new THREE.Mesh(tubeGeom, wireMat));
    const coreGeom = new THREE.TubeGeometry(curve as any, CURVE_SAMPLES, 0.03, 12, true);
    disposables.push(coreGeom);
    const colors = new Float32Array(coreGeom.attributes.position.count * 3);
    coreGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const coreMat = new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
    disposables.push(coreMat);
    g.add(new THREE.Mesh(coreGeom, coreMat));
    g.userData = { coreGeom, tubularSegments: CURVE_SAMPLES, radialSegments: 12 };
    return g;
  }

  function buildTube() {
    const g = new THREE.Group();
    const tubeGeom = new THREE.TubeGeometry(curve as any, CURVE_SAMPLES, 0.13, 20, true);
    disposables.push(tubeGeom);
    const colors = new Float32Array(tubeGeom.attributes.position.count * 3);
    tubeGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const tubeMat = new THREE.MeshStandardMaterial({ color: 0x0b1222, metalness: 0.7, roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 1.0, vertexColors: true });
    disposables.push(tubeMat);
    g.add(new THREE.Mesh(tubeGeom, tubeMat));
    g.userData = { coreGeom: tubeGeom, tubularSegments: CURVE_SAMPLES, radialSegments: 20 };
    return g;
  }

  function buildParticles() {
    const g = new THREE.Group();
    const COUNT = 2400;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const aParam = new Float32Array(COUNT);
    const tmp = new THREE.Vector3(), tangent = new THREE.Vector3(), normal = new THREE.Vector3(0, 0, 1), binormal = new THREE.Vector3();
    for (let i = 0; i < COUNT; i++) {
      const t = i / COUNT;
      aParam[i] = t;
      curve.getPoint(t, tmp);
      curve.getTangent(t, tangent);
      binormal.crossVectors(tangent, normal).normalize();
      const r = 0.04 + Math.random() * 0.12, ang = Math.random() * Math.PI * 2;
      const off = new THREE.Vector3().addScaledVector(binormal, Math.cos(ang) * r).addScaledVector(normal, Math.sin(ang) * r);
      pos[i * 3] = tmp.x + off.x; pos[i * 3 + 1] = tmp.y + off.y; pos[i * 3 + 2] = tmp.z + off.z;
    }
    const geom = new THREE.BufferGeometry();
    disposables.push(geom);
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geom.setAttribute('aT', new THREE.BufferAttribute(aParam, 1));
    const partMat = new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    disposables.push(partMat);
    g.add(new THREE.Points(geom, partMat));
    g.userData = { geom, count: COUNT };
    return g;
  }

  const figures: Record<string, THREE.Group> = {
    wireframe: buildWireframe(),
    tube: buildTube(),
    particles: buildParticles(),
  };
  for (const fig of Object.values(figures)) world.add(fig);

  function setStyle(name: string) {
    state.style = name as any;
    for (const [k, fig] of Object.entries(figures)) fig.visible = (k === name);
  }
  setStyle(DEFAULTS.style);

  // ---- Orb ----
  const orbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  disposables.push(orbMat);
  const orbGeom = new THREE.SphereGeometry(0.14, 20, 20);
  disposables.push(orbGeom);
  const orb = new THREE.Mesh(orbGeom, orbMat);
  world.add(orb);

  function makeHaloTexture() {
    const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('Failed to obtain 2D canvas context');
    const g = ctx.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,255,255,0.6)');
    g.addColorStop(0.5, 'rgba(139,92,246,0.25)'); g.addColorStop(1, 'rgba(139,92,246,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    disposables.push(tex);
    return tex;
  }
  const haloMat = new THREE.SpriteMaterial({ map: makeHaloTexture(), color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  disposables.push(haloMat);
  const halo = new THREE.Sprite(haloMat); halo.scale.setScalar(2.2); world.add(halo);
  const pointLight = new THREE.PointLight(0xffffff, 8, 6, 2); world.add(pointLight);
  scene.add(new THREE.AmbientLight(0x1a2238, 0.4));
  const fillLight = new THREE.DirectionalLight(0x8b5cf6, 0.3); fillLight.position.set(-5, 3, 4); scene.add(fillLight);

  // ---- Icons ----
  const ICONS = [
    { key: 'nextjs',  label: 'Next.js',    t: 0.08 },
    { key: 'ts',      label: 'TypeScript', t: 0.19 },
    { key: 'react',   label: 'React',      t: 0.31 },
    { key: 'java',    label: 'Java',       t: 0.42 },
    { key: 'psql',    label: 'PostgreSQL', t: 0.58 },
    { key: 'aws',     label: 'AWS',        t: 0.69 },
    { key: 'blender', label: 'Blender',    t: 0.81 },
    { key: 'ps',      label: 'Photoshop',  t: 0.92 },
  ];

  function drawIcon(ctx: CanvasRenderingContext2D, key: string, S: number) {
    ctx.save();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = S * 0.09; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pad = S * 0.2, w = S - pad * 2;
    ctx.translate(pad, pad);
    const text = (t: string, size: number) => {
      ctx.font = `600 ${size}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, w/2, w/2);
    };
    switch (key) {
      case 'nextjs':
        ctx.beginPath(); ctx.arc(w/2, w/2, w*0.48, 0, Math.PI*2); ctx.stroke();
        ctx.lineWidth = S*0.06;
        ctx.beginPath(); ctx.moveTo(w*0.3, w*0.25); ctx.lineTo(w*0.3, w*0.75); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w*0.3, w*0.25); ctx.lineTo(w*0.72, w*0.78); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w*0.7, w*0.25); ctx.lineTo(w*0.7, w*0.55); ctx.stroke();
        break;
      case 'react':
        ctx.beginPath(); ctx.arc(w/2, w/2, w*0.12, 0, Math.PI*2); ctx.fill();
        ctx.lineWidth = S*0.04;
        for (let i = 0; i < 3; i++) {
          ctx.save(); ctx.translate(w/2, w/2); ctx.rotate((i * Math.PI) / 3);
          ctx.beginPath(); ctx.ellipse(0, 0, w*0.45, w*0.18, 0, 0, Math.PI*2); ctx.stroke(); ctx.restore();
        }
        break;
      case 'ts':
        ctx.fillRect(0, 0, w, w); ctx.fillStyle = '#04060d';
        ctx.font = `800 ${w*0.45}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TS', w/2, w/2);
        break;
      case 'java':
        ctx.lineWidth = S*0.06;
        ctx.beginPath();
        ctx.moveTo(w*0.18, w*0.45); ctx.lineTo(w*0.18, w*0.72);
        ctx.quadraticCurveTo(w*0.18, w*0.85, w*0.35, w*0.85);
        ctx.lineTo(w*0.62, w*0.85); ctx.quadraticCurveTo(w*0.78, w*0.85, w*0.78, w*0.72);
        ctx.lineTo(w*0.78, w*0.45); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(w*0.82, w*0.6, w*0.1, -Math.PI/2, Math.PI/2); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(w*0.35, w*0.3); ctx.quadraticCurveTo(w*0.4, w*0.15, w*0.35, w*0.05);
        ctx.moveTo(w*0.5, w*0.32); ctx.quadraticCurveTo(w*0.55, w*0.18, w*0.5, w*0.05);
        ctx.moveTo(w*0.65, w*0.3); ctx.quadraticCurveTo(w*0.7, w*0.15, w*0.65, w*0.05);
        ctx.stroke();
        break;
      case 'psql': {
        const cx = w*0.5, cy = w*0.5, rw = w*0.32, rh = w*0.09;
        ctx.lineWidth = S*0.05;
        ctx.beginPath();
        ctx.moveTo(cx - rw, cy - w*0.22); ctx.lineTo(cx - rw, cy + w*0.22);
        ctx.ellipse(cx, cy + w*0.22, rw, rh, 0, Math.PI, 0, true);
        ctx.lineTo(cx + rw, cy - w*0.22); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx, cy - w*0.22, rw, rh, 0, 0, Math.PI*2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx, cy - w*0.05, rw, rh, 0, 0, Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx, cy + w*0.1, rw, rh, 0, 0, Math.PI); ctx.stroke();
        break;
      }
      case 'aws':
        text('AWS', w*0.32);
        ctx.lineWidth = S*0.04;
        ctx.beginPath(); ctx.moveTo(w*0.15, w*0.78); ctx.quadraticCurveTo(w*0.5, w*0.95, w*0.85, w*0.78); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w*0.78, w*0.74); ctx.lineTo(w*0.88, w*0.78); ctx.lineTo(w*0.82, w*0.86); ctx.fill();
        break;
      case 'blender': {
        const cx = w*0.5, cy = w*0.55;
        ctx.beginPath(); ctx.arc(cx, cy, w*0.3, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx - w*0.34, cy, w*0.12, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + w*0.34, cy, w*0.12, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#04060d';
        ctx.beginPath(); ctx.arc(cx - w*0.1, cy - w*0.05, w*0.05, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + w*0.1, cy - w*0.05, w*0.05, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx - w*0.08, cy - w*0.07, w*0.015, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + w*0.12, cy - w*0.07, w*0.015, 0, Math.PI*2); ctx.fill();
        break;
      }
      case 'ps':
        ctx.fillRect(0, 0, w, w); ctx.fillStyle = '#04060d';
        ctx.font = `800 ${w*0.55}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Ps', w/2, w/2);
        break;
      default:
        text(key.slice(0, 2).toUpperCase(), w*0.5);
    }
    ctx.restore();
  }

  function makeIconTexture(key: string) {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('Failed to obtain 2D canvas context');
    drawIcon(ctx, key, S);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    disposables.push(tex);
    return tex;
  }

  function makeLabelTexture(label: string) {
    const W = 256, H = 64, c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('Failed to obtain 2D canvas context');
    ctx.clearRect(0, 0, W, H);
    ctx.font = '600 28px "JetBrains Mono", monospace'; ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, W/2, H/2);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    disposables.push(tex);
    return tex;
  }

  interface IconNode {
    cfg: typeof ICONS[number];
    group: THREE.Group;
    iconMat: THREE.SpriteMaterial;
    ringMat: THREE.SpriteMaterial;
    labelMat: THREE.SpriteMaterial;
    glowMat: THREE.SpriteMaterial;
    basePos: THREE.Vector3;
  }

  const iconNodes: IconNode[] = [];
  const tmpPos = new THREE.Vector3(), tmpTan = new THREE.Vector3(), tmpNor = new THREE.Vector3(0, 0, 1), tmpBi = new THREE.Vector3();

  for (const ic of ICONS) {
    const g = new THREE.Group();
    curve.getPoint(ic.t, tmpPos); curve.getTangent(ic.t, tmpTan);
    tmpBi.crossVectors(tmpTan, tmpNor).normalize();
    const radial = new THREE.Vector3(tmpPos.x, tmpPos.y, 0).normalize();
    const outward = radial.lengthSq() > 0.1 ? radial : tmpBi;
    const basePos = tmpPos.clone().add(outward.clone().multiplyScalar(1.3));
    g.position.copy(basePos);

    const ringCanvas = document.createElement('canvas'); ringCanvas.width = ringCanvas.height = 128;
    const rctx = ringCanvas.getContext('2d');
    if (!rctx) throw new Error('Failed to obtain 2D canvas context');
    rctx.strokeStyle = '#ffffff'; rctx.lineWidth = 4;
    rctx.beginPath(); rctx.arc(64, 64, 56, 0, Math.PI*2); rctx.stroke();
    rctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i/12) * Math.PI*2;
      rctx.beginPath(); rctx.moveTo(64 + Math.cos(a)*60, 64 + Math.sin(a)*60); rctx.lineTo(64 + Math.cos(a)*64, 64 + Math.sin(a)*64); rctx.stroke();
    }
    const ringTex = new THREE.CanvasTexture(ringCanvas); ringTex.colorSpace = THREE.SRGBColorSpace;
    disposables.push(ringTex);
    const ringMat = new THREE.SpriteMaterial({ map: ringTex, transparent: true, depthWrite: false, color: 0x334b78 });
    disposables.push(ringMat);
    const ring = new THREE.Sprite(ringMat); ring.scale.setScalar(0.75); g.add(ring);

    const iconMat = new THREE.SpriteMaterial({ map: makeIconTexture(ic.key), transparent: true, depthWrite: false, color: 0x2a3a60 });
    disposables.push(iconMat);
    const iconSprite = new THREE.Sprite(iconMat); iconSprite.scale.setScalar(0.45); g.add(iconSprite);

    const labelMat = new THREE.SpriteMaterial({ map: makeLabelTexture(ic.label), transparent: true, depthWrite: false, color: 0x2a3a60 });
    disposables.push(labelMat);
    const labelSprite = new THREE.Sprite(labelMat); labelSprite.scale.set(1.1, 0.28, 1); labelSprite.position.y = -0.55; g.add(labelSprite);

    const glowMat = new THREE.SpriteMaterial({ map: haloMat.map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0x8b5cf6, opacity: 0 });
    disposables.push(glowMat);
    const glow = new THREE.Sprite(glowMat); glow.scale.setScalar(1.4); g.add(glow);

    world.add(g);
    iconNodes.push({ cfg: ic, group: g, iconMat, ringMat, labelMat, glowMat, basePos });
  }

  // ---- Stars ----
  function buildStars(density: number) {
    const COUNT = Math.floor(1800 * density);
    const pos = new Float32Array(COUNT * 3), col = new Float32Array(COUNT * 3), siz = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      const r = 30 + Math.random() * 40, theta = Math.random() * Math.PI * 2, phi = Math.acos(2 * Math.random() - 1);
      pos[i*3] = r * Math.sin(phi) * Math.cos(theta); pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta); pos[i*3+2] = r * Math.cos(phi) - 20;
      const bright = 0.4 + Math.random() * 0.6;
      if (Math.random() < 0.15) { col[i*3] = 0; col[i*3+1] = 0.9 * bright; col[i*3+2] = bright; }
      else if (Math.random() < 0.1) { col[i*3] = 0.6 * bright; col[i*3+1] = 0.4 * bright; col[i*3+2] = bright; }
      else { col[i*3] = bright; col[i*3+1] = bright; col[i*3+2] = bright; }
      siz[i] = Math.random() < 0.03 ? 0.18 : 0.06 + Math.random() * 0.05;
    }
    const geom = new THREE.BufferGeometry();
    disposables.push(geom);
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(siz, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: `attribute float aSize; varying vec3 vCol; void main() { vCol = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = aSize*(300.0/-mv.z); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `varying vec3 vCol; void main() { vec2 uv=gl_PointCoord-0.5; float d=length(uv); float a=smoothstep(0.5,0.0,d); gl_FragColor=vec4(vCol,a); }`,
      vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    disposables.push(mat);
    return new THREE.Points(geom, mat);
  }
  let stars = buildStars(state.stars); scene.add(stars);

  // Nebula
  const nebulaTex = (() => {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('Failed to obtain 2D canvas context');
    const img = ctx.createImageData(S, S);
    for (let i = 0; i < S*S; i++) {
      const v = Math.random() * 255 * 0.15;
      img.data[i*4] = v*0.1; img.data[i*4+1] = v*0.3; img.data[i*4+2] = v; img.data[i*4+3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    const mkBlob = (x: number, y: number, r: number, col: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    };
    mkBlob(S*0.3, S*0.4, S*0.35, 'rgba(139,92,246,0.4)');
    mkBlob(S*0.7, S*0.6, S*0.4, 'rgba(0,229,255,0.3)');
    mkBlob(S*0.5, S*0.5, S*0.5, 'rgba(20,30,80,0.5)');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    disposables.push(tex);
    return tex;
  })();
  const nebulaGeom = new THREE.PlaneGeometry(80, 50);
  disposables.push(nebulaGeom);
  const nebulaMat = new THREE.MeshBasicMaterial({ map: nebulaTex, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
  disposables.push(nebulaMat);
  const nebula = new THREE.Mesh(nebulaGeom, nebulaMat);
  nebula.position.z = -15; scene.add(nebula);

  // ---- Post-processing ----
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), state.bloom, 0.65, 0.1);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // ---- Resize ----
  function resize() {
    const w = window.innerWidth, h = heroEl.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    composer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- Mouse parallax ----
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  function onPointerMove(e: PointerEvent) {
    const rect = heroEl.getBoundingClientRect();
    if (e.clientY > rect.bottom) return;
    mouse.tx = ((e.clientX / window.innerWidth) - 0.5) * 2;
    mouse.ty = ((e.clientY / heroEl.clientHeight) - 0.5) * 2;
  }
  window.addEventListener('pointermove', onPointerMove);

  // ---- Animation ----
  const clock = new THREE.Clock();
  let curT = 0;
  let cachedCoreT: Float32Array | null = null;
  let animId = 0;

  function buildCoreTCache(tubularSegments: number, radialSegments: number) {
    const n = (tubularSegments + 1) * (radialSegments + 1);
    const arr = new Float32Array(n);
    for (let i = 0; i <= tubularSegments; i++) {
      const t = i / tubularSegments;
      for (let j = 0; j <= radialSegments; j++) arr[i * (radialSegments + 1) + j] = t;
    }
    return arr;
  }

  function updateFigureColors(fig: THREE.Group) {
    const geom: THREE.BufferGeometry = fig.userData.coreGeom;
    const colors = geom.attributes.color as THREE.BufferAttribute;
    if (!cachedCoreT || cachedCoreT.length !== colors.count) {
      cachedCoreT = buildCoreTCache(fig.userData.tubularSegments, fig.userData.radialSegments);
    }
    const { r: bR, g: bG, b: bB } = state.accent;
    const trail = state.trail;
    for (let i = 0; i < colors.count; i++) {
      let d = cachedCoreT[i] - curT; d = ((d % 1) + 1) % 1;
      const behind = 1 - d;
      const intensity = Math.pow(Math.max(0, behind - (1 - trail)) / trail, 1.8);
      const k = 0.08 + intensity * 0.92;
      colors.array[i*3]   = bR * k + (1 - bR) * intensity * 0.6;
      colors.array[i*3+1] = bG * k + (1 - bG) * intensity * 0.3;
      colors.array[i*3+2] = bB * k + (1 - bB) * intensity * 0.3;
    }
    colors.needsUpdate = true;
  }

  function updateParticles(fig: THREE.Group) {
    const geom: THREE.BufferGeometry = fig.userData.geom;
    const count: number = fig.userData.count;
    const colors = geom.attributes.color as THREE.BufferAttribute;
    const ts = geom.attributes.aT as THREE.BufferAttribute;
    const { r: bR, g: bG, b: bB } = state.accent;
    const trail = state.trail;
    for (let i = 0; i < count; i++) {
      let d = ts.array[i] - curT; d = ((d % 1) + 1) % 1;
      const behind = 1 - d;
      const intensity = Math.pow(Math.max(0, behind - (1 - trail)) / trail, 1.8);
      const k = 0.1 + intensity * 0.9;
      colors.array[i*3] = bR * k; colors.array[i*3+1] = bG * k; colors.array[i*3+2] = bB * k;
    }
    colors.needsUpdate = true;
  }

  const orbPos = new THREE.Vector3();

  function updateIcons() {
    for (const node of iconNodes) {
      const dist = node.basePos.distanceTo(orbPos);
      const prox = Math.max(0, 1 - dist / 2.4);
      const lit = Math.pow(prox, 1.2);
      const dimR = 0.16, dimG = 0.22, dimB = 0.38;
      const { r: lR, g: lG, b: lB } = state.accent;
      const r = dimR + (Math.min(1, lR + lit*0.5) - dimR) * lit;
      const g = dimG + (Math.min(1, lG + lit*0.5) - dimG) * lit;
      const b = dimB + (Math.min(1, lB + lit*0.5) - dimB) * lit;
      node.iconMat.color.setRGB(r + lit*0.5, g + lit*0.5, b + lit*0.5);
      node.ringMat.color.setRGB(r * 0.9, g * 0.9, b * 0.9);
      node.labelMat.color.setRGB(r + lit*0.4, g + lit*0.4, b + lit*0.4);
      node.labelMat.opacity = 0.3 + lit * 0.7;
      node.glowMat.opacity = lit * 0.8;
      node.glowMat.color.copy(state.accent);
      node.group.scale.setScalar(1 + lit * 0.08);
    }
  }

  function tick() {
    const dt = Math.min(clock.getDelta(), 0.05);
    curT = (curT + dt * 0.06) % 1;
    curve.getPoint(curT, orbPos);
    orb.position.copy(orbPos); halo.position.copy(orbPos); pointLight.position.copy(orbPos);
    const hueShift = Math.sin(curT * Math.PI * 2) * 0.5 + 0.5;
    const mixed = state.accent.clone().lerp(state.accent2, hueShift * 0.4);
    haloMat.color.copy(mixed); pointLight.color.copy(mixed);
    if (state.style === 'wireframe' || state.style === 'tube') {
      updateFigureColors(figures[state.style]);
    } else if (state.style === 'particles') {
      updateParticles(figures.particles);
    }
    updateIcons();
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    const p = state.parallax;
    world.rotation.y = mouse.x * 0.35 * p; world.rotation.x = -mouse.y * 0.2 * p;
    camera.position.x = mouse.x * 0.6 * p; camera.position.y = -mouse.y * 0.4 * p;
    camera.lookAt(0, 0, 0);
    world.rotation.z = Math.sin(clock.elapsedTime * 0.1) * 0.03;
    stars.rotation.y += dt * 0.005; stars.rotation.x += dt * 0.002;
    composer.render();
    animId = requestAnimationFrame(tick);
  }
  tick();

  // ---- Cleanup ----
  return () => {
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    for (const d of disposables) d.dispose();
    renderer.dispose();
    composer.dispose();
  };
}
