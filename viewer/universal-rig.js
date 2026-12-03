import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

// =========================================================================
// 3 ONE-CLICK AUTO-RIG ARCHETYPES (Normalized Box Space: x in [-.5,.5], y in [0,1], z in [-.5,.5])
// =========================================================================
export const RIG_TEMPLATES = {
  humanoid: {
    name: '人形角色 / Boss',
    bodyId: 'Spine',
    nodes: [
      { id: 'Hips',       label: '骨盆', parent: null,         p: [ 0.00, 0.48,  0.00], pin: true,  color: 0xffd60a },
      { id: 'Spine',      label: '腰胸', parent: 'Hips',       p: [ 0.00, 0.68,  0.00], pin: false },
      { id: 'Head',       label: '头部', parent: 'Spine',      p: [ 0.00, 0.88,  0.00], pin: true,  color: 0x38bdf8 },
      { id: 'L_Shoulder', label: '左肩', parent: 'Spine',      p: [-0.17, 0.75,  0.00], pin: true,  mirror: 'R_Shoulder', color: 0xff8a80 },
      { id: 'L_Elbow',    label: '左肘', parent: 'L_Shoulder', p: [-0.33, 0.68, -0.02], pin: true,  mirror: 'R_Elbow',    color: 0xff8a80 },
      { id: 'L_Hand',     label: '左手', parent: 'L_Elbow',    p: [-0.47, 0.61,  0.02], pin: true,  mirror: 'R_Hand',     color: 0xff453a },
      { id: 'R_Shoulder', label: '右肩', parent: 'Spine',      p: [ 0.17, 0.75,  0.00], pin: true,  mirror: 'L_Shoulder', color: 0xffe066 },
      { id: 'R_Elbow',    label: '右肘', parent: 'R_Shoulder', p: [ 0.33, 0.68, -0.02], pin: true,  mirror: 'L_Elbow',    color: 0xffe066 },
      { id: 'R_Hand',     label: '右手', parent: 'R_Elbow',    p: [ 0.47, 0.61,  0.02], pin: true,  mirror: 'L_Hand',     color: 0xffd60a },
      { id: 'L_Hip',      label: '左胯', parent: 'Hips',       p: [-0.11, 0.45,  0.00], pin: false, mirror: 'R_Hip' },
      { id: 'L_Knee',     label: '左膝', parent: 'L_Hip',      p: [-0.12, 0.24,  0.03], pin: true,  mirror: 'R_Knee',     color: 0xd8b4fe },
      { id: 'L_Foot',     label: '左脚', parent: 'L_Knee',     p: [-0.12, 0.03,  0.04], pin: true,  mirror: 'R_Foot',     color: 0xbf5af2 },
      { id: 'R_Hip',      label: '右胯', parent: 'Hips',       p: [ 0.11, 0.45,  0.00], pin: false, mirror: 'L_Hip' },
      { id: 'R_Knee',     label: '右膝', parent: 'R_Hip',      p: [ 0.12, 0.24,  0.03], pin: true,  mirror: 'L_Knee',     color: 0x86efac },
      { id: 'R_Foot',     label: '右脚', parent: 'R_Knee',     p: [ 0.12, 0.03,  0.04], pin: true,  mirror: 'L_Foot',     color: 0x30d158 },
    ],
    effectors: [
      { id: 'L_Hand', label: '左手', color: 0xff453a, chain: ['L_Shoulder', 'L_Elbow', 'L_Hand'], mirror: 'R_Hand', role: 'L_Hand', pole: [0, 0, -1] },
      { id: 'R_Hand', label: '右手', color: 0xffd60a, chain: ['R_Shoulder', 'R_Elbow', 'R_Hand'], mirror: 'L_Hand', role: 'R_Hand', pole: [0, 0, -1] },
      { id: 'L_Foot', label: '左脚', color: 0xbf5af2, chain: ['L_Hip',      'L_Knee',  'L_Foot'], mirror: 'R_Foot', role: 'L_Foot', pole: [0, 0,  1] },
      { id: 'R_Foot', label: '右脚', color: 0x30d158, chain: ['R_Hip',      'R_Knee',  'R_Foot'], mirror: 'L_Foot', role: 'R_Foot', pole: [0, 0,  1] },
    ]
  },

  fourarm: {
    name: '四臂 / 触手 Boss',
    bodyId: 'Body',
    nodes: [
      { id: 'Root',     label: '底座', parent: null,     p: [ 0.00, 0.08, 0.00], pin: true, color: 0x94a3b8 },
      { id: 'Body',     label: '躯干', parent: 'Root',   p: [ 0.00, 0.52, 0.00], pin: true, color: 0xffd60a },
      { id: 'Head',     label: '头冠', parent: 'Body',   p: [ 0.00, 0.85, 0.00], pin: true, color: 0x38bdf8 },
      { id: 'LU_1',     label: '左上肩', parent: 'Body', p: [-0.16, 0.62, 0.00], pin: true, mirror: 'RU_1', color: 0xff8a80 },
      { id: 'LU_2',     label: '左上肘', parent: 'LU_1', p: [-0.34, 0.56, 0.00], pin: true, mirror: 'RU_2', color: 0xff8a80 },
      { id: 'LU_Tip',   label: '左上', parent: 'LU_2',   p: [-0.50, 0.50, 0.02], pin: true, mirror: 'RU_Tip', color: 0xff453a },
      { id: 'RU_1',     label: '右上肩', parent: 'Body', p: [ 0.16, 0.62, 0.00], pin: true, mirror: 'LU_1', color: 0xffe066 },
      { id: 'RU_2',     label: '右上肘', parent: 'RU_1', p: [ 0.34, 0.56, 0.00], pin: true, mirror: 'LU_2', color: 0xffe066 },
      { id: 'RU_Tip',   label: '右上', parent: 'RU_2',   p: [ 0.50, 0.50, 0.02], pin: true, mirror: 'LU_Tip', color: 0xffd60a },
      { id: 'LL_1',     label: '左下肩', parent: 'Body', p: [-0.16, 0.40, 0.00], pin: true, mirror: 'RL_1', color: 0xd8b4fe },
      { id: 'LL_2',     label: '左下肘', parent: 'LL_1', p: [-0.34, 0.34, 0.00], pin: true, mirror: 'RL_2', color: 0xd8b4fe },
      { id: 'LL_Tip',   label: '左下', parent: 'LL_2',   p: [-0.50, 0.28, 0.02], pin: true, mirror: 'RL_Tip', color: 0xbf5af2 },
      { id: 'RL_1',     label: '右下肩', parent: 'Body', p: [ 0.16, 0.40, 0.00], pin: true, mirror: 'LL_1', color: 0x86efac },
      { id: 'RL_2',     label: '右下肘', parent: 'RL_1', p: [ 0.34, 0.34, 0.00], pin: true, mirror: 'LL_2', color: 0x86efac },
      { id: 'RL_Tip',   label: '右下', parent: 'RL_2',   p: [ 0.50, 0.28, 0.02], pin: true, mirror: 'LL_Tip', color: 0x30d158 },
    ],
    effectors: [
      { id: 'LU_Tip', label: '左上', color: 0xff453a, chain: ['LU_1', 'LU_2', 'LU_Tip'], mirror: 'RU_Tip', role: 'L_Hand', pole: [0, 0, -1] },
      { id: 'RU_Tip', label: '右上', color: 0xffd60a, chain: ['RU_1', 'RU_2', 'RU_Tip'], mirror: 'LU_Tip', role: 'R_Hand', pole: [0, 0, -1] },
      { id: 'LL_Tip', label: '左下', color: 0xbf5af2, chain: ['LL_1', 'LL_2', 'LL_Tip'], mirror: 'RL_Tip', role: 'L_Low',  pole: [0, 0, -1] },
      { id: 'RL_Tip', label: '右下', color: 0x30d158, chain: ['RL_1', 'RL_2', 'RL_Tip'], mirror: 'LL_Tip', role: 'R_Low',  pole: [0, 0, -1] },
    ]
  },

  creature: {
    name: '浮空 / 双翼异形',
    bodyId: 'Body',
    nodes: [
      { id: 'Root',    label: '核心', parent: null,    p: [ 0.00, 0.42,  0.00], pin: true, color: 0xffd60a },
      { id: 'Body',    label: '躯干', parent: 'Root',  p: [ 0.00, 0.58,  0.02], pin: false },
      { id: 'Head',    label: '头部', parent: 'Body',  p: [ 0.00, 0.84,  0.12], pin: true, color: 0x38bdf8 },
      { id: 'L_Wing1', label: '左翼根', parent: 'Body', p: [-0.18, 0.60, 0.00], pin: true, mirror: 'R_Wing1', color: 0xff8a80 },
      { id: 'L_Wing2', label: '左翼尖', parent: 'L_Wing1', p: [-0.48, 0.68, -0.04], pin: true, mirror: 'R_Wing2', color: 0xff453a },
      { id: 'R_Wing1', label: '右翼根', parent: 'Body', p: [ 0.18, 0.60, 0.00], pin: true, mirror: 'L_Wing1', color: 0xffe066 },
      { id: 'R_Wing2', label: '右翼尖', parent: 'R_Wing1', p: [ 0.48, 0.68, -0.04], pin: true, mirror: 'L_Wing2', color: 0xffd60a },
      { id: 'Tail1',   label: '尾中', parent: 'Root',  p: [ 0.00, 0.28, -0.18], pin: true, color: 0xd8b4fe },
      { id: 'Tail2',   label: '尾尖', parent: 'Tail1', p: [ 0.00, 0.14, -0.38], pin: true, color: 0xbf5af2 },
    ],
    effectors: [
      { id: 'L_Wing2', label: '左爪/翼', color: 0xff453a, chain: ['L_Wing1', 'L_Wing2'], mirror: 'R_Wing2', role: 'L_Hand', pole: [0, 1, 0] },
      { id: 'R_Wing2', label: '右爪/翼', color: 0xffd60a, chain: ['R_Wing1', 'R_Wing2'], mirror: 'L_Wing2', role: 'R_Hand', pole: [0, 1, 0] },
      { id: 'Head',    label: '头部',   color: 0x38bdf8, chain: ['Body', 'Head'],       mirror: null,      role: 'Head',   pole: [0, 0, 1] },
      { id: 'Tail2',   label: '尾部',   color: 0xbf5af2, chain: ['Tail1', 'Tail2'],     mirror: null,      role: 'Tail',   pole: [0, -1, 0] },
    ]
  }
};

// Compute initial pin world coordinates fitted cleanly to a mesh bounding box
export function computeTemplatePins(tplKey, box) {
  const tpl = RIG_TEMPLATES[tplKey] || RIG_TEMPLATES.humanoid;
  const sz = box.getSize(new THREE.Vector3());
  const ct = box.getCenter(new THREE.Vector3());
  const pins = {};
  for (const n of tpl.nodes) {
    pins[n.id] = new THREE.Vector3(
      ct.x + n.p[0] * sz.x,
      box.min.y + n.p[1] * sz.y,
      ct.z + n.p[2] * sz.z
    );
  }
  return pins;
}

// Fast squared distance from point P to line segment A-B (zero object allocations!)
function pointSegDistSq(px, py, pz, ax, ay, az, bx, by, bz) {
  const abx = bx - ax, aby = by - ay, abz = bz - az;
  const apx = px - ax, apy = py - ay, apz = pz - az;
  const abLenSq = abx * abx + aby * aby + abz * abz;
  let t = 0;
  if (abLenSq > 1e-8) {
    t = (apx * abx + apy * aby + apz * abz) / abLenSq;
    if (t < 0) t = 0; else if (t > 1) t = 1;
  }
  const cx = ax + abx * t - px;
  const cy = ay + aby * t - py;
  const cz = az + abz * t - pz;
  return cx * cx + cy * cy + cz * cz;
}

// =========================================================================
// REAL 1-CLICK AUTO-RIG & VERTEX SKINNING (Static Mesh -> Live SkinnedMesh!)
// =========================================================================
export function buildAutoRigAndSkin(rootGroup, tplKey, pinPositions) {
  const tpl = RIG_TEMPLATES[tplKey] || RIG_TEMPLATES.humanoid;
  rootGroup.updateMatrixWorld(true);

  // 1. Create THREE.Bone hierarchy in rootGroup local space
  const invRoot = rootGroup.matrixWorld.clone().invert();
  const boneMap = {};
  const bones = [];
  const worldPosMap = {};

  for (const n of tpl.nodes) {
    const b = new THREE.Bone();
    b.name = n.id;
    const wp = pinPositions[n.id].clone();
    worldPosMap[n.id] = wp;
    if (!n.parent) {
      b.position.copy(wp).applyMatrix4(invRoot);
      rootGroup.add(b);
    } else {
      const parentBone = boneMap[n.parent];
      const pWp = worldPosMap[n.parent];
      // Since initial rotations are identity, local offset in root space = (wp - pWp) scaled by root inverse
      const locChild = wp.clone().applyMatrix4(invRoot);
      const locParent = pWp.clone().applyMatrix4(invRoot);
      b.position.copy(locChild.sub(locParent));
      parentBone.add(b);
    }
    boneMap[n.id] = b;
    bones.push(b);
  }
  rootGroup.updateMatrixWorld(true);

  // 2. Build bone segments in world space for crisp distance-falloff skinning
  const childrenOf = {};
  for (const n of tpl.nodes) {
    if (n.parent) (childrenOf[n.parent] ||= []).push(n.id);
  }
  const segs = bones.map((b, bi) => {
    const n = tpl.nodes[bi];
    const head = worldPosMap[n.id];
    const kids = childrenOf[n.id];
    let tail;
    if (kids && kids.length === 1) {
      tail = worldPosMap[kids[0]].clone();
    } else if (kids && kids.length > 1) {
      // Midpoint of children (e.g., spine -> shoulders/head)
      tail = new THREE.Vector3();
      kids.forEach(k => tail.add(worldPosMap[k]));
      tail.divideScalar(kids.length);
    } else if (n.parent) {
      // Leaf bone: extend slightly outward from parent -> leaf so glove/head/foot cap weights cleanly
      const dir = head.clone().sub(worldPosMap[n.parent]);
      const len = Math.max(0.08, Math.min(0.22, dir.length() * 0.55));
      if (dir.lengthSq() > 1e-6) dir.normalize(); else dir.set(0, 1, 0);
      tail = head.clone().addScaledVector(dir, len);
    } else {
      tail = head.clone().add(new THREE.Vector3(0, 0.1, 0));
    }
    return [head.x, head.y, head.z, tail.x, tail.y, tail.z];
  });

  // 3. Convert every static Mesh in rootGroup into a real SkinnedMesh!
  const staticMeshes = [];
  rootGroup.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) staticMeshes.push(o); });

  const skeleton = new THREE.Skeleton(bones);
  const bCount = bones.length;

  for (const mesh of staticMeshes) {
    const parent = mesh.parent;
    if (!parent) continue;
    const geom = mesh.geometry.clone();
    const pos = geom.attributes.position;
    if (!pos) continue;
    const vCount = pos.count;
    const m = mesh.matrixWorld.elements;

    const skinIdx = new Uint16Array(vCount * 4);
    const skinWgt = new Float32Array(vCount * 4);

    for (let vi = 0; vi < vCount; vi++) {
      const vx = pos.getX(vi), vy = pos.getY(vi), vz = pos.getZ(vi);
      const wx = m[0] * vx + m[4] * vy + m[8]  * vz + m[12];
      const wy = m[1] * vx + m[5] * vy + m[9]  * vz + m[13];
      const wz = m[2] * vx + m[6] * vy + m[10] * vz + m[14];

      // Find top 4 influencing bones (sharp 1/d^5 falloff prevents cross-limb bleed)
      let i0 = 0, i1 = 0, i2 = 0, i3 = 0;
      let w0 = 0, w1 = 0, w2 = 0, w3 = 0;

      for (let bi = 0; bi < bCount; bi++) {
        const sg = segs[bi];
        const d2 = pointSegDistSq(wx, wy, wz, sg[0], sg[1], sg[2], sg[3], sg[4], sg[5]);
        const d = d2 + 0.0005;
        const w = 1.0 / (d * d * Math.sqrt(d)); // 1 / d^5
        if (w > w0) { w3 = w2; i3 = i2; w2 = w1; i2 = i1; w1 = w0; i1 = i0; w0 = w; i0 = bi; }
        else if (w > w1) { w3 = w2; i3 = i2; w2 = w1; i2 = i1; w1 = w; i1 = bi; }
        else if (w > w2) { w3 = w2; i3 = i2; w2 = w; i2 = bi; }
        else if (w > w3) { w3 = w; i3 = bi; }
      }
      const sum = w0 + w1 + w2 + w3 || 1;
      const o4 = vi * 4;
      skinIdx[o4] = i0; skinIdx[o4 + 1] = i1; skinIdx[o4 + 2] = i2; skinIdx[o4 + 3] = i3;
      skinWgt[o4] = w0 / sum; skinWgt[o4 + 1] = w1 / sum; skinWgt[o4 + 2] = w2 / sum; skinWgt[o4 + 3] = w3 / sum;
    }

    geom.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIdx, 4));
    geom.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWgt, 4));

    const sm = new THREE.SkinnedMesh(geom, mesh.material);
    sm.name = mesh.name || 'SkinnedPart';
    sm.position.copy(mesh.position);
    sm.quaternion.copy(mesh.quaternion);
    sm.scale.copy(mesh.scale);
    sm.castShadow = true;
    sm.receiveShadow = true;
    sm.frustumCulled = false;

    parent.add(sm);
    parent.remove(mesh);
    sm.updateMatrixWorld(true);
    sm.bind(skeleton, sm.matrixWorld);
  }

  // 4. Build Universal Rig Descriptor
  const restQuats = new Map();
  bones.forEach(b => restQuats.set(b, b.quaternion.clone()));

  const effectors = tpl.effectors.map(ef => ({
    id: ef.id,
    label: ef.label,
    color: ef.color,
    mirror: ef.mirror,
    role: ef.role,
    pole: new THREE.Vector3(...ef.pole),
    chain: ef.chain.map(id => boneMap[id]),
    restTarget: worldPosMap[ef.id].clone(),
  }));

  return {
    rootBone: bones[0],
    bodyBone: boneMap[tpl.bodyId] || bones[0],
    skeleton,
    bones,
    restQuats,
    effectors,
  };
}

// =========================================================================
// BIND EXACT TEMPLATE EFFECTORS TO A BLENDER-SKINNED GLB (Exact Bone Names!)
// =========================================================================
export function bindTemplateToLoadedRig(rootGroup, tplKey) {
  const tpl = RIG_TEMPLATES[tplKey] || RIG_TEMPLATES.humanoid;
  rootGroup.updateMatrixWorld(true);
  const bones = [];
  const boneByName = {};
  rootGroup.traverse(o => {
    if (o.isBone) {
      bones.push(o);
      boneByName[o.name] = o;
    }
  });
  if (bones.length < 2) return null;

  const restQuats = new Map();
  bones.forEach(b => restQuats.set(b, b.quaternion.clone()));

  const rootBone = boneByName[tpl.nodes[0].id] || bones.find(b => !b.parent || !b.parent.isBone) || bones[0];
  const bodyBone = boneByName[tpl.bodyId] || rootBone;

  const effectors = [];
  for (const ef of tpl.effectors) {
    const chain = ef.chain.map(id => boneByName[id]).filter(Boolean);
    if (chain.length < 2) continue;
    const tip = chain[chain.length - 1];
    effectors.push({
      id: ef.id,
      label: ef.label,
      color: ef.color,
      mirror: ef.mirror,
      role: ef.role,
      pole: new THREE.Vector3(...ef.pole),
      chain,
      restTarget: tip.getWorldPosition(new THREE.Vector3()),
    });
  }
  if (effectors.length === 0) return discoverExistingRig(rootGroup);

  let skeleton = null;
  rootGroup.traverse(o => { if (o.isSkinnedMesh && o.skeleton && !skeleton) skeleton = o.skeleton; });

  return { rootBone, bodyBone, skeleton, bones, restQuats, effectors };
}

// =========================================================================
// AUTO-DISCOVER RIG FOR ANY PRE-RIGGED IMPORTED GLB (Mixamo / Meshy / Blender)
// =========================================================================
export function discoverExistingRig(rootGroup) {
  const bones = [];
  rootGroup.traverse(o => { if (o.isBone) bones.push(o); });
  if (bones.length < 2) return null;

  rootGroup.updateMatrixWorld(true);
  const restQuats = new Map();
  bones.forEach(b => restQuats.set(b, b.quaternion.clone()));

  const findBone = regexes => {
    for (const r of regexes) {
      const hit = bones.find(b => r.test(b.name));
      if (hit) return hit;
    }
    return null;
  };
  const chainUp = (leaf, maxLen = 3) => {
    const arr = [leaf];
    let cur = leaf.parent;
    while (cur && cur.isBone && arr.length < maxLen) {
      arr.unshift(cur);
      cur = cur.parent;
    }
    return arr;
  };

  const rootBone = bones.find(b => !b.parent || !b.parent.isBone) || bones[0];
  const bodyBone = findBone([/spine2|chest|upper.*torso/i, /spine/i, /torso|body|hips|pelvis/i]) || rootBone;

  const lHand = findBone([/left.*hand|hand.*l\b|l_hand|wrist.*l\b|left.*wrist/i]);
  const rHand = findBone([/right.*hand|hand.*r\b|r_hand|wrist.*r\b|right.*wrist/i]);
  const lFoot = findBone([/left.*foot|foot.*l\b|l_foot|ankle.*l\b/i]);
  const rFoot = findBone([/right.*foot|foot.*r\b|r_foot|ankle.*r\b/i]);
  const head  = findBone([/head/i]);

  const effectors = [];
  const pushEf = (id, label, color, bone, mirror, role, pole) => {
    if (!bone) return;
    const ch = chainUp(bone, 3);
    if (ch.length < 2) return;
    effectors.push({
      id, label, color, mirror, role,
      pole: new THREE.Vector3(...pole),
      chain: ch,
      restTarget: bone.getWorldPosition(new THREE.Vector3()),
    });
  };

  pushEf('L_Hand', '左手', 0xff453a, lHand, 'R_Hand', 'L_Hand', [0, 0, -1]);
  pushEf('R_Hand', '右手', 0xffd60a, rHand, 'L_Hand', 'R_Hand', [0, 0, -1]);
  pushEf('L_Foot', '左脚', 0xbf5af2, lFoot, 'R_Foot', 'L_Foot', [0, 0,  1]);
  pushEf('R_Foot', '右脚', 0x30d158, rFoot, 'L_Foot', 'R_Foot', [0, 0,  1]);
  if (effectors.length < 2 && head) pushEf('Head', '头部', 0x38bdf8, head, null, 'Head', [0, 0, 1]);

  // Generic fallback for non-standard bone names: pick up to 4 leaf bones farthest from center
  if (effectors.length === 0) {
    const leaves = bones.filter(b => !b.children.some(c => c.isBone));
    const palette = [0xff453a, 0xffd60a, 0xbf5af2, 0x30d158];
    const picked = leaves
      .map(b => ({ b, p: b.getWorldPosition(new THREE.Vector3()) }))
      .sort((a, b) => Math.hypot(b.p.x, b.p.z) - Math.hypot(a.p.x, a.p.z))
      .slice(0, 4);
    picked.forEach((item, i) => {
      pushEf(`Limb_${i + 1}`, `肢端 ${i + 1}`, palette[i % 4], item.b, null, i === 0 ? 'L_Hand' : (i === 1 ? 'R_Hand' : 'Limb'), [0, 0, -1]);
    });
  }

  return { rootBone, bodyBone, skeleton: null, bones, restQuats, effectors };
}

// =========================================================================
// UNIVERSAL CCD MULTI-BONE IK SOLVER (Works on ANY Humanoid / Creature Rig!)
// =========================================================================
const _vEnd = new THREE.Vector3();
const _vJnt = new THREE.Vector3();
const _vToEnd = new THREE.Vector3();
const _vToTgt = new THREE.Vector3();
const _qDelta = new THREE.Quaternion();
const _qWorld = new THREE.Quaternion();
const _qParent = new THREE.Quaternion();

export function solveUniversalIK(rig, targets, bodyPitchDeg, bodyYawDeg) {
  if (!rig) return;

  // 1. Reset every bone cleanly to bind rest rotation (deterministic scrubbing!)
  for (const [b, rq] of rig.restQuats.entries()) {
    b.quaternion.copy(rq);
  }

  // 2. Apply body pitch / yaw onto bodyBone in WORLD space (works for ANY Blender/Mixamo bone roll!)
  rig.rootBone.updateMatrixWorld(true);
  if (rig.bodyBone && (bodyPitchDeg || bodyYawDeg)) {
    const tiltWorld = new THREE.Quaternion().setFromEuler(new THREE.Euler(
      THREE.MathUtils.degToRad(bodyPitchDeg || 0),
      THREE.MathUtils.degToRad(bodyYawDeg || 0),
      0, 'YXZ'
    ));
    rig.bodyBone.getWorldQuaternion(_qWorld);
    if (rig.bodyBone.parent) {
      rig.bodyBone.parent.getWorldQuaternion(_qParent);
      _qWorld.premultiply(tiltWorld);
      rig.bodyBone.quaternion.copy(_qParent.invert().multiply(_qWorld)).normalize();
    } else {
      rig.bodyBone.quaternion.copy(tiltWorld.multiply(_qWorld)).normalize();
    }
  }
  rig.rootBone.updateMatrixWorld(true);

  // 3. Solve each effector chain with 10 iterations of damped CCD IK
  for (const ef of rig.effectors) {
    const tgt = targets[ef.id];
    if (!tgt || ef.chain.length < 2) continue;
    const tip = ef.chain[ef.chain.length - 1];

    // Gentle world-space pre-bend on mid-joint toward pole direction so straight limbs bend cleanly
    if (ef.chain.length >= 3 && ef.pole) {
      const mid = ef.chain[ef.chain.length - 2];
      const worldAxis = new THREE.Vector3(ef.pole.z < 0 ? 1 : -1, 0, 0);
      const preWorld = new THREE.Quaternion().setFromAxisAngle(worldAxis, 0.06);
      mid.getWorldQuaternion(_qWorld);
      mid.parent.getWorldQuaternion(_qParent);
      _qWorld.premultiply(preWorld);
      mid.quaternion.copy(_qParent.invert().multiply(_qWorld)).normalize();
      rig.rootBone.updateMatrixWorld(true);
    }

    for (let iter = 0; iter < 10; iter++) {
      tip.getWorldPosition(_vEnd);
      if (_vEnd.distanceToSquared(tgt) < 1e-5) break;

      for (let i = ef.chain.length - 2; i >= 0; i--) {
        const jnt = ef.chain[i];
        jnt.getWorldPosition(_vJnt);
        tip.getWorldPosition(_vEnd);

        _vToEnd.subVectors(_vEnd, _vJnt);
        _vToTgt.subVectors(tgt, _vJnt);
        if (_vToEnd.lengthSq() < 1e-6 || _vToTgt.lengthSq() < 1e-6) continue;
        _vToEnd.normalize();
        _vToTgt.normalize();

        const dot = THREE.MathUtils.clamp(_vToEnd.dot(_vToTgt), -1, 1);
        if (dot > 0.9998) continue;

        _qDelta.setFromUnitVectors(_vToEnd, _vToTgt);
        jnt.getWorldQuaternion(_qWorld);
        jnt.parent.getWorldQuaternion(_qParent);

        // New local rotation: parentWorldQ^-1 * deltaWorldQ * jointWorldQ
        _qWorld.premultiply(_qDelta);
        jnt.quaternion.copy(_qParent.invert().multiply(_qWorld)).normalize();
        jnt.updateMatrixWorld(true);
      }
    }
  }
}

// =========================================================================
// REAL ANIMATED .GLB EXPORTER (Bakes Current Timeline into 24fps AnimationClip!)
// =========================================================================
export async function exportAnimatedGLB(exportRoot, bones, skillName, loopEnd, sampleAtTimeFn) {
  const fps = 24;
  const dur = Math.max(0.4, loopEnd);
  const nFrames = Math.max(2, Math.round(dur * fps) + 1);
  const times = [];
  const posTracks = new Map();
  const rotTracks = new Map();

  bones.forEach(b => {
    posTracks.set(b, []);
    rotTracks.set(b, []);
  });

  for (let i = 0; i < nFrames; i++) {
    const t = (i / (nFrames - 1)) * dur;
    times.push(t);
    sampleAtTimeFn(t);
    for (const b of bones) {
      posTracks.get(b).push(b.position.x, b.position.y, b.position.z);
      rotTracks.get(b).push(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
    }
  }

  const tracks = [];
  for (const b of bones) {
    tracks.push(new THREE.VectorKeyframeTrack(`${b.name}.position`, times, posTracks.get(b)));
    tracks.push(new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`, times, rotTracks.get(b)));
  }

  const clip = new THREE.AnimationClip(skillName || 'AnimClip', dur, tracks);
  const exporter = new GLTFExporter();
  return await exporter.parseAsync(exportRoot, { binary: true, animations: [clip] });
}

// =========================================================================
// BUILT-IN PROCEDURAL HUMANOID MANNEQUIN (Zero external file, ready to animate!)
// =========================================================================
export function createBuiltInHumanoid(groundY = -0.95) {
  const root = new THREE.Group();
  root.name = '通用人形角色';
  const matBody  = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.45, metalness: 0.15 });
  const matJoint = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.25 });
  const matHead  = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.1 });
  const matVisor = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.6, roughness: 0.2 });

  const addPart = (geo, mat, x, y, z, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, groundY + y, z);
    m.rotation.set(rx, 0, rz);
    m.castShadow = m.receiveShadow = true;
    root.add(m);
  };

  // Torso & pelvis
  addPart(new THREE.CapsuleGeometry(0.18, 0.36, 10, 20), matBody,  0, 1.08, 0);
  addPart(new THREE.CylinderGeometry(0.16, 0.14, 0.18, 16), matJoint, 0, 0.80, 0);
  // Head + glowing visor so facing direction is unmistakable!
  addPart(new THREE.SphereGeometry(0.16, 20, 16), matHead,  0, 1.54, 0.01);
  addPart(new THREE.BoxGeometry(0.20, 0.06, 0.08), matVisor, 0, 1.56, 0.13);
  // Arms (subdivided capsules for buttery smooth elbow bending!)
  addPart(new THREE.CapsuleGeometry(0.065, 0.56, 12, 16), matJoint, -0.46, 1.24, 0, 0,  1.28);
  addPart(new THREE.CapsuleGeometry(0.065, 0.56, 12, 16), matJoint,  0.46, 1.24, 0, 0, -1.28);
  addPart(new THREE.SphereGeometry(0.08, 16, 12), matHead, -0.76, 1.15, 0.02);
  addPart(new THREE.SphereGeometry(0.08, 16, 12), matHead,  0.76, 1.15, 0.02);
  // Legs
  addPart(new THREE.CapsuleGeometry(0.075, 0.62, 12, 16), matJoint, -0.14, 0.42, 0);
  addPart(new THREE.CapsuleGeometry(0.075, 0.62, 12, 16), matJoint,  0.14, 0.42, 0);
  addPart(new THREE.BoxGeometry(0.13, 0.08, 0.22), matBody, -0.14, 0.04, 0.04);
  addPart(new THREE.BoxGeometry(0.13, 0.08, 0.22), matBody,  0.14, 0.04, 0.04);

  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const pins = computeTemplatePins('humanoid', box);
  // Fine-tune hand/elbow pins exactly to our sculpted mannequin arms!
  pins.L_Shoulder.set(-0.20, groundY + 1.32, 0);
  pins.L_Elbow.set(-0.48, groundY + 1.24, -0.02);
  pins.L_Hand.set(-0.76, groundY + 1.15, 0.02);
  pins.R_Shoulder.set( 0.20, groundY + 1.32, 0);
  pins.R_Elbow.set( 0.48, groundY + 1.24, -0.02);
  pins.R_Hand.set( 0.76, groundY + 1.15, 0.02);

  const rig = buildAutoRigAndSkin(root, 'humanoid', pins);
  return { root, rig, box };
}
