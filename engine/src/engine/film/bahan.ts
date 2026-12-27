// materials of the cinematic look: three's PBR + baked occlusion (attribute ao), skin (soft terminator, pores from the rest shape, lips, dark circles), hair strands
import * as THREE from 'three';
type Uni = Record<string, {value: any}>;
const AO_V = 'attribute float ao; varying float vAo;\n', AO_F = 'varying float vAo;\n';
const patch = (m: THREE.MeshStandardMaterial, o: {ao?: boolean; vPars?: string; v?: string; fPars?: string; warna?: string; normal?: string; rough?: string; wrap?: number; uni?: Uni; akhir?: string}, key: string) => {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, o.uni ?? {});
    s.vertexShader = (o.ao ? AO_V : '') + (o.vPars ?? '') + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.ao ? 'vAo = ao;\n' : '') + (o.v ?? ''));
    let f = (o.ao ? AO_F : '') + (o.fPars ?? '') + s.fragmentShader;
    f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.warna ?? '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rough ?? '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normal ?? ''));
    f = f.replace('#include <aomap_fragment>', o.ao ? 'reflectedLight.indirectDiffuse *= vAo * vAo; reflectedLight.indirectSpecular *= vAo; reflectedLight.directDiffuse *= mix(0.35, 1.0, vAo); reflectedLight.directSpecular *= smoothstep(0.15, 0.8, vAo);' : '');
    if (o.wrap) f = f.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', `float wN = dot( geometryNormal, directLight.direction ); vec3 irradiance = dotNL * directLight.color; vec3 irrW = pow( saturate( ( wN + ${o.wrap.toFixed(3)} ) / ${(1 + o.wrap).toFixed(3)} ), 1.5 ) * directLight.color;`).replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert', 'reflectedLight.directDiffuse += irrW * BRDF_Lambert'));
    if (o.akhir) f = f.replace('#include <opaque_fragment>', o.akhir + '\n#include <opaque_fragment>');
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => key; return m;
};
/** skin: detail = RGBA (slope x, slope y, height, tone). hantu = the dead one */
export const kulit = (detail: THREE.Texture, o: {tone?: number; hantu?: boolean; lingkar?: number; pori?: number} = {}) => patch(new THREE.MeshStandardMaterial({color: new THREE.Color().setScalar(o.tone ?? 0.36), roughness: 0.52}), {
  ao: true, wrap: 0.32, uni: {uD: {value: detail}, uLk: {value: o.lingkar ?? 0.75}},
  vPars: 'attribute vec3 rest; attribute vec3 rnor; attribute vec3 mask; varying vec3 vRest; varying vec3 vRN; varying vec3 vMask;\n', v: 'vRest = rest; vMask = mask; vRN = rnor;',
  fPars: 'uniform sampler2D uD; uniform float uLk; varying vec3 vRest; varying vec3 vRN; varying vec3 vMask; vec4 gD; vec4 gE;\n vec4 tri(float s) { vec3 w = pow(abs(normalize(vRN)), vec3(4.0)); w /= w.x + w.y + w.z; vec3 p = vRest * s; vec4 a = texture2D(uD, p.zy), b = texture2D(uD, p.xz), c = texture2D(uD, p.xy); return a * w.x + b * w.y + c * w.z; }\n',
  warna: `gD = tri(14.0); gE = tri(3.1); float lip = vMask.x, lk = vMask.y;
   diffuseColor.rgb *= mix(1.0, 0.72 + 0.56 * gE.a, ${o.hantu ? '1.0' : '0.55'}); diffuseColor.rgb *= 0.86 + 0.28 * gD.b; diffuseColor.rgb *= 1.0 - uLk * lk * (0.75 + 0.5 * gE.a); diffuseColor.rgb *= 1.0 - ${o.hantu ? '0.55' : '0.34'} * lip; diffuseColor.rgb *= 1.0 - 0.82 * max(vMask.z, 0.0); float kk = max(-vMask.z, 0.0); diffuseColor.rgb *= 1.0 + 0.45 * kk;`,
  rough: 'roughnessFactor = clamp(roughnessFactor + (gD.b - 0.5) * 0.35 - 0.12 * lip - 0.14 * max(-vMask.z, 0.0), 0.2, 1.0);',
  normal: `{ vec3 q = (1.0 - 0.95 * max(-vMask.z, 0.0)) * (vec3(gD.xy - 0.5, 0.0) * ${o.hantu ? '1.3' : (o.pori ?? 0.55).toFixed(2)} + vec3(gE.xy - 0.5, 0.0) * ${o.hantu ? '0.8' : '0.18'}); vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), normal) + vec3(1e-4)), B = cross(normal, T); normal = normalize(normal + T * q.x + B * q.y); }`,
}, 'kulit' + (o.hantu ? 'h' : '') + (o.pori ?? ''));
/** textured surface; bump in metres-uv. ao baked per vertex */
export const benda = (o: {tone?: number; map?: THREE.Texture; bump?: THREE.Texture; bumpScale?: number; rough?: number; roughMap?: THREE.Texture; metal?: number; ao?: boolean; dua?: boolean; wrap?: number; warna?: string}) => patch(new THREE.MeshStandardMaterial({color: o.warna ?? new THREE.Color().setScalar(o.tone ?? 0.4), map: o.map ?? null, bumpMap: o.bump ?? null, bumpScale: o.bumpScale ?? 1, roughness: o.rough ?? 0.8, roughnessMap: o.roughMap ?? null, metalness: o.metal ?? 0, side: o.dua ? THREE.DoubleSide : THREE.FrontSide}), {ao: o.ao !== false, wrap: o.wrap ?? 0}, `benda${o.ao !== false}${o.wrap ?? 0}`);
/** hair strands (ribbons that face the camera): attributes position, tan (xyz along the strand, w = side), lebar */
export const rambut = (tone = 0.004, kilap = 0.3) => new THREE.ShaderMaterial({lights: true, side: THREE.DoubleSide, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {uT: {value: tone}, uK: {value: kilap}, uAmb: {value: 0.02}}]),
  vertexShader: `attribute vec4 tangent; attribute float lebar; attribute float ao; varying vec3 vT; varying vec3 vV; varying float vA; varying float vS;
  #include <common>
  #include <shadowmap_pars_vertex>
  void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 t = normalize(normalMatrix * tangent.xyz); vec3 s = normalize(cross(t, mv.xyz)); mv.xyz += s * tangent.w * lebar; vT = t; vV = -mv.xyz; vA = ao; vS = tangent.w; vec3 transformedNormal = normalize(-mv.xyz); vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  #include <shadowmap_vertex>
  gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uT; uniform float uK; uniform float uAmb; varying vec3 vT; varying vec3 vV; varying float vA; varying float vS;
  #include <common>
  #include <packing>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  void main() { vec3 T = normalize(vT), V = normalize(vV); float o = uAmb * uT * 4.0;
  #if NUM_SPOT_LIGHTS > 0
    IncidentLight L; float sh;
    #pragma unroll_loop_start
    for (int i = 0; i < NUM_SPOT_LIGHTS; i++) { getSpotLightInfo(spotLights[i], -vV, L); sh = 1.0;
      #if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
      sh = getShadow(spotShadowMap[i], spotLightShadows[i].shadowMapSize, spotLightShadows[i].shadowIntensity, spotLightShadows[i].shadowBias, spotLightShadows[i].shadowRadius, vSpotLightCoord[i]);
      #endif
      { float tl = dot(T, L.direction); vec3 H = normalize(L.direction + V); float th = dot(T, H); float df = sqrt(max(0.0, 1.0 - tl * tl)), sp = pow(sqrt(max(0.0, 1.0 - th * th)), 90.0) * 0.05 + pow(sqrt(max(0.0, 1.0 - th * th)), 18.0) * 0.012; o += (df * uT + sp * uK) * dot(L.color, vec3(0.34, 0.33, 0.33)) * mix(0.35, 1.0, sh) * (sh * 0.85 + 0.15); } }
    #pragma unroll_loop_end
  #endif
  gl_FragColor = vec4(vec3(o * mix(0.25, 1.0, vA)), 1.0); }`});
/** the three lights every film scene has (fixed count = one compile): kunci (window / key), hp (phone screen), tepi (rim) + ambient */
export type Lampu = {pos: [number, number, number]; ke: [number, number, number]; kuat: number; sudut?: number; lembut?: number; warna?: string; jauh?: number; bayang?: boolean; peta?: THREE.Texture | null};
/** teeth (scripts/sinema/tokoh.py gigi): mask.x = towards the gum, > 1.5 = the gum itself. kotor = stains */
export const gigiB = (kotor = 0) => patch(new THREE.MeshStandardMaterial({color: '#fff', roughness: 0.22}), {wrap: 0.25, vPars: 'attribute vec2 mask; varying vec2 vMask; varying vec3 vP;\n', v: 'vMask = mask; vP = position;', fPars: 'varying vec2 vMask; varying vec3 vP;\n',
  warna: `float gm = step(1.5, vMask.x), rt = smoothstep(0.55, 1.0, vMask.x); diffuseColor.rgb = vec3(mix(${(0.62 - kotor * 0.14).toFixed(3)} * (0.9 + 0.2 * vMask.y) * (1.0 - ${(0.35 + kotor * 0.5).toFixed(3)} * rt) * (1.0 - ${(kotor * 0.3).toFixed(3)} * smoothstep(-0.2, 1.0, sin(vP.x * 700.0 + vMask.y * 40.0 + 2.0 * sin(vP.y * 500.0)) * sin(vP.y * 260.0 + vMask.y * 19.0))), 0.07, gm));`, rough: `roughnessFactor = mix(roughnessFactor + ${(kotor * 0.2).toFixed(2)}, 0.35, gm);`}, 'gigi' + kotor);
