// Film.tsx: the cinematic renderer. One WebGL renderer drawn by hand per frame (no React tree): scene -> half-float target (4x MSAA) -> glow -> grade (contrast, red accents kept, vignette, dither) -> canvas.
import React from 'react'; import * as THREE from 'three'; import {AbsoluteFill, Audio, Composition, continueRender, delayRender, staticFile, useCurrentFrame, getInputProps, cancelRender} from 'remotion';
import {FILM} from '@story/film';
export type Nilai = {eksposur?: number; vinyet?: number; merah?: number; glow?: number; hitam?: number; kontras?: number; putih?: number; butir?: number; glitch?: number};
export type FilmDef = {total: number; siap: (r: THREE.WebGLRenderer) => Promise<void>; gambar: (f: number, r: THREE.WebGLRenderer) => {scene: THREE.Scene; cam: THREE.PerspectiveCamera; nilai?: Nilai} | null; Atas?: React.FC<{f: number; cap: boolean}>; suara?: string};
export const W = 1080, H = 1920;
const FS = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const quad = (frag: string, u: Record<string, any>) => { const m = new THREE.ShaderMaterial({vertexShader: FS, fragmentShader: frag, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, {value: v}])), depthTest: false, depthWrite: false}); const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); return {s, m}; };
const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
class Mesin {
  r: THREE.WebGLRenderer; a: THREE.WebGLRenderTarget; b: THREE.WebGLRenderTarget; c: THREE.WebGLRenderTarget; turun; kabur; akhir; k: number;
  constructor(cv: HTMLCanvasElement, k: number) {
    this.k = k; const w = Math.round(W * k), h = Math.round(H * k); this.r = new THREE.WebGLRenderer({canvas: cv, antialias: false, preserveDrawingBuffer: true}); this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.toneMapping = THREE.NoToneMapping; this.r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.a = new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4}); const o = {type: THREE.HalfFloatType, depthBuffer: false}, q = [Math.round(w / 6), Math.round(h / 6)]; this.b = new THREE.WebGLRenderTarget(q[0], q[1], o); this.c = new THREE.WebGLRenderTarget(q[0], q[1], o);
    this.turun = quad(`varying vec2 vUv; uniform sampler2D t; uniform vec2 p; void main() { vec3 s = vec3(0.0); for (int i = 0; i < 9; i++) { vec2 o = vec2(float(i % 3) - 1.0, float(i / 3) - 1.0); s += min(texture2D(t, vUv + o * p).rgb, vec3(4.0)); } s /= 9.0; float l = max(s.r, max(s.g, s.b)); gl_FragColor = vec4(s * smoothstep(0.35, 1.1, l), 1.0); }`, {t: null, p: new THREE.Vector2(2 / w, 2 / h)});
    this.kabur = quad(`varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main() { vec3 s = vec3(0.0); float n = 0.0; for (int i = -9; i <= 9; i++) { float x = float(i), g = exp(-x * x / 32.0); s += texture2D(t, vUv + d * x).rgb * g; n += g; } gl_FragColor = vec4(s / n, 1.0); }`, {t: null, d: new THREE.Vector2()});
    this.akhir = quad(`varying vec2 vUv; uniform sampler2D t; uniform sampler2D g; uniform float ex, vi, me, gl, hi, ko, pu, bu, gt, f; 
      float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() { vec2 u = vUv; if (gt > 0.0) { float b = floor(u.y * 46.0); u.x += (h(vec2(b, f)) - 0.5) * 0.10 * gt * step(0.55, h(vec2(b * 1.7, f + 3.0))); } vec3 c = texture2D(t, u).rgb + texture2D(g, u).rgb * gl; c *= ex; float l = dot(c, vec3(0.3, 0.55, 0.15)); vec3 m = c / max(l, 1e-5); float s = l * (2.51 * l + 0.03) / (l * (2.43 * l + 0.59) + 0.14); s = pow(max(s, 0.0), 1.0 / 2.2); s = clamp((s - hi) / (1.0 - hi), 0.0, 1.0); s = mix(s, s * s * (3.0 - 2.0 * s), ko); 
      vec2 q = (vUv - 0.5) * vec2(0.9, 1.0); float d = dot(q, q); s *= 1.0 - vi * smoothstep(0.08, 0.46, d); s = mix(s, 1.0, pu); float sat = clamp((max(m.r, max(m.g, m.b)) - min(m.r, min(m.g, m.b))) * 0.8 - 0.1, 0.0, 1.0); vec3 o = mix(vec3(s) * vec3(0.985, 0.995, 1.0), clamp(s * mix(vec3(1.0), m, 0.9), 0.0, 1.0), sat); o = mix(o, vec3(0.62, 0.0, 0.01) * (0.35 + s), me * smoothstep(0.05, 0.42, d));
      if (gt > 0.0) o += (h(vec2(floor(vUv.y * 480.0), f)) - 0.5) * 0.25 * gt; o += (h(gl_FragCoord.xy + f * 17.13) + h(gl_FragCoord.yx + f * 5.7 + 91.0) - 1.0) * bu / 255.0; gl_FragColor = vec4(o, 1.0); }`, {t: null, g: null, ex: 1, vi: 0.5, me: 0, gl: 0.5, hi: 0, ko: 0.4, pu: 0, bu: 2.2, gt: 0, f: 0});
  }
  gambar(x: {scene: THREE.Scene; cam: THREE.PerspectiveCamera; nilai?: Nilai}, f: number) {
    const {r} = this, n = x.nilai ?? {}, go = (q: any, t: THREE.WebGLRenderTarget | null) => { r.setRenderTarget(t); r.render(q.s, cam2); }; x.cam.aspect = W / H; x.cam.updateProjectionMatrix(); r.setRenderTarget(this.a); r.setClearColor(0, 1); r.clear(); r.render(x.scene, x.cam);
    this.turun.m.uniforms.t.value = this.a.texture; go(this.turun, this.b); const d = this.kabur.m.uniforms; for (const s of [1, 2]) { d.t.value = this.b.texture; d.d.value.set(s / this.b.width, 0); go(this.kabur, this.c); d.t.value = this.c.texture; d.d.value.set(0, s / this.b.height); go(this.kabur, this.b); }
    const u = this.akhir.m.uniforms; u.t.value = this.a.texture; u.g.value = this.b.texture; u.ex.value = n.eksposur ?? 1; u.vi.value = n.vinyet ?? 0.5; u.me.value = n.merah ?? 0; u.gl.value = n.glow ?? 0.45; u.hi.value = n.hitam ?? 0; u.ko.value = n.kontras ?? 0.35; u.pu.value = n.putih ?? 0; u.bu.value = n.butir ?? 2.2; u.gt.value = n.glitch ?? 0; u.f.value = f % 997; go(this.akhir, null);
  }
}
let hSiap: number | null = null, M: Mesin | null = null, siap: Promise<void> | null = null;
export const Film: React.FC = () => {
  const f = useCurrentFrame(), cv = React.useRef<HTMLCanvasElement>(null), [ok, setOk] = React.useState(false), F = FILM as FilmDef, cap = (getInputProps() as any).cap !== false, suara = (getInputProps() as any).voice !== false;
  React.useLayoutEffect(() => { const h = delayRender('film', {timeoutInMilliseconds: 280000}); const k = Math.min(1, window.devicePixelRatio || 1), c = cv.current!; c.width = Math.round(W * k); c.height = Math.round(H * k); M = new Mesin(c, k); siap = F.siap(M.r); hSiap = h; siap.then(() => setOk(true)).catch((e) => cancelRender(e)); }, []);
  React.useLayoutEffect(() => { if (!ok || !M) return; const h = delayRender('gambar ' + f, {timeoutInMilliseconds: 280000}); try { const x = F.gambar(f, M.r); if (x) M.gambar(x, f); else { M.r.setRenderTarget(null); M.r.setClearColor(0, 1); M.r.clear(); } M.r.getContext().finish(); } catch (e) { cancelRender(e); } continueRender(h); if (hSiap !== null) { continueRender(hSiap); hSiap = null; } }, [f, ok]);
  return <AbsoluteFill style={{backgroundColor: '#000'}}><canvas ref={cv} style={{width: W, height: H}} />{F.Atas && ok && <F.Atas f={f} cap={cap} />}{suara && F.suara && <Audio src={staticFile(F.suara)} />}</AbsoluteFill>;
};
export const FilmRoot = () => <Composition id="Video" component={Film} durationInFrames={(FILM as FilmDef).total} fps={30} width={W} height={H} />;
