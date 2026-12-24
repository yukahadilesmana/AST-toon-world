// ENGINE render/overlay: a second scene for the comic cards (pop-up signs, stamps, name tags, hearts, phones...), drawn by
// OverlayPass right AFTER the lens blur, so depth of field, AO, bloom and the ink pass never touch them: they stay sharp at any
// distance (2026-12-09, "Bedul jadi wapres" v2: the cards were blurred because they write no depth, so the lens blur used the
// far background behind them). Tone mapping, colour, grade and grain still run after it, so the cards keep the house look.
// Use: wrap camera-facing cards that ignore depth (depthTest false) in <Overlay> inside a kit's FX component. Cards that must
// sit behind a character (depth-tested) stay in the main scene. Whip-pan motion blur (CSS) still applies to the whole frame.
import React from 'react';
import * as THREE from 'three';
import {createPortal} from '@react-three/fiber';
import {Pass} from 'postprocessing';

/** the overlay scene (one per page; Remotion renders one frame at a time per tab) */
export const OVERLAY_SCENE = new THREE.Scene();

/** children render into the overlay scene: on top of everything, sorted by renderOrder, never blurred */
export const Overlay: React.FC<{children?: React.ReactNode}> = ({children}) => createPortal(<>{children}</>, OVERLAY_SCENE);

/** draws OVERLAY_SCENE onto the composer's current buffer (linear HDR, before tone mapping); no swap, depth untouched */
export class OverlayPass extends Pass {
  private cam: THREE.Camera;
  constructor(camera: THREE.Camera) { super('OverlayPass'); this.cam = camera; this.needsSwap = false; }
  override render(renderer: THREE.WebGLRenderer, inputBuffer: THREE.WebGLRenderTarget) {
    if (OVERLAY_SCENE.children.length === 0) return;
    const ac = renderer.autoClear, sh = renderer.shadowMap.autoUpdate;
    renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(this.renderToScreen ? null : inputBuffer);
    renderer.render(OVERLAY_SCENE, this.cam);
    renderer.autoClear = ac; renderer.shadowMap.autoUpdate = sh;
  }
}
