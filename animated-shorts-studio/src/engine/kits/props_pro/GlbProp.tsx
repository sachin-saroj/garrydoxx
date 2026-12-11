// Deterministic CC0 .glb loader for animated-shorts-studio (supports Remotion headless render via delayRender).
import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';

const glbCache = new Map<string, Promise<THREE.Group>>();

function loadGlbOnce(url: string): Promise<THREE.Group> {
  let p = glbCache.get(url);
  if (!p) {
    const loader = new GLTFLoader();
    p = new Promise((resolve, reject) => {
      loader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
    });
    glbCache.set(url, p);
  }
  return p;
}

export type GlbPropProps = {
  /** Path relative to public/, e.g. 'models/pottedPlant.glb' */
  model: string;
  p: V3;
  r?: V3;
  /** Target uniform scale or [sx, sy, sz] */
  scale?: number | V3;
  /** Optional physical height in metres; overrides uniform scale based on mesh bounding box height */
  targetHeight?: number;
  /** Normalize bottom center to y=0 automatically (default true) */
  ground?: boolean;
  /** Convert PBR materials to match GarryDox toon lighting cleanly (default true) */
  toon?: boolean;
  castShadow?: boolean;
};

/** Drop-in CC0 3D prop that auto-waits for Remotion's frame capture and harmonizes shadows/toon shading. */
export const GlbProp: React.FC<GlbPropProps> = ({
  model,
  p,
  r = [0, 0, 0],
  scale = 1,
  targetHeight,
  ground = true,
  toon = true,
  castShadow = true,
}) => {
  const url = staticFile(model);
  const {advance} = useThree();
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [handle] = useState(() => delayRender(`glb:${model}`));

  useEffect(() => {
    if (!scene) return;
    advance(performance.now());
    const id = requestAnimationFrame(() => continueRender(handle));
    return () => cancelAnimationFrame(id);
  }, [scene, advance, handle]);

  useEffect(() => {
    let mounted = true;
    loadGlbOnce(url)
      .then((orig) => {
        if (!mounted) return;
        const clone = orig.clone(true);
        if (ground || targetHeight) {
          clone.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(clone);
          const size = new THREE.Vector3();
          box.getSize(size);
          if (targetHeight && size.y > 1e-4) {
            const k = targetHeight / size.y;
            clone.scale.multiplyScalar(k);
            clone.updateMatrixWorld(true);
            box.setFromObject(clone);
          }
          if (ground && isFinite(box.min.y)) {
            const cx = (box.min.x + box.max.x) / 2;
            const cz = (box.min.z + box.max.z) / 2;
            clone.position.set(-cx, -box.min.y, -cz);
          }
        }
        clone.traverse((obj) => {
          const m = obj as THREE.Mesh;
          if (!m.isMesh) return;
          m.castShadow = castShadow;
          m.receiveShadow = true;
          if (toon && m.material) {
            const mats = Array.isArray(m.material) ? m.material : [m.material];
            const converted = mats.map((src) => {
              const std = src as THREE.MeshStandardMaterial;
              return lookToon({
                color: std.color ? `#${std.color.getHexString()}` : '#d8d8d8',
                map: std.map ?? undefined,
              }, 0.12);
            });
            m.material = Array.isArray(m.material) ? converted : converted[0];
          }
        });
        const root = new THREE.Group();
        root.add(clone);
        setScene(root);
      })
      .catch((err) => {
        console.error(`GlbProp failed for ${model}:`, err);
        if (mounted) continueRender(handle);
      });
    return () => {
      mounted = false;
    };
  }, [url, ground, targetHeight, toon, castShadow, handle]);

  const sc: V3 = useMemo(() => (typeof scale === 'number' ? [scale, scale, scale] : scale), [scale]);
  if (!scene) return null;
  return <primitive object={scene} position={p} rotation={r} scale={sc} />;
};
