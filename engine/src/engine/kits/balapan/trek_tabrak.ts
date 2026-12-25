// ENGINE kit "balapan", the place of the crash at the hairpin (pure maths, 2026-12-23).
import type {V3, P2} from './bentuk';
import {titikS, HAIRPIN} from './trek_jalur';
/** the wall of tyres the Ferrari ends in: outside of the hairpin, 20 degrees off its straight-on. Local frame = the old tyre wall (x 60..78, front z -7.97, crowd at -z) */
export const TABRAK = (() => { const q = titikS((HAIRPIN[0] + HAIRPIN[1]) / 2), cx = q.x + 17 * Math.cos(q.h + Math.PI / 2), cz = q.z + 17 * Math.sin(q.h + Math.PI / 2), a = 160 * Math.PI / 180, n = [Math.cos(a), Math.sin(a)], ry = Math.atan2(-n[0], -n[1]), X = [Math.cos(ry), -Math.sin(ry)], Z = [Math.sin(ry), Math.cos(ry)], w = [cx + 46.6 * n[0], cz + 46.6 * n[1]]; return {ry, x: w[0] - 69 * X[0] + 7.97 * Z[0], z: w[1] - 69 * X[1] + 7.97 * Z[1], X, Z, cx, cz}; })();
/** old local place at the tyre wall -> world, and back */
export const keTabrak = (p: V3): V3 => [TABRAK.x + p[0] * TABRAK.X[0] + p[2] * TABRAK.Z[0], p[1], TABRAK.z + p[0] * TABRAK.X[1] + p[2] * TABRAK.Z[1]];
export const vTabrak = (p: V3): V3 => [p[0] * TABRAK.X[0] + p[2] * TABRAK.Z[0], p[1], p[0] * TABRAK.X[1] + p[2] * TABRAK.Z[1]];
export const dariTabrak = (x: number, z: number): P2 => { const a = x - TABRAK.x, b = z - TABRAK.z; return [a * TABRAK.X[0] + b * TABRAK.X[1], a * TABRAK.Z[0] + b * TABRAK.Z[1]]; };
