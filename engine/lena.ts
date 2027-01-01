// Lena's rest pose is in centimetres, facing +Z. Apply the same shaping to the lids, lashes and eyeballs.
import * as THREE from 'three'
import { CALM, HAIR, patched } from './looks.ts'

export function styleLena(scene: THREE.Group, hair: THREE.Texture) {
  const face = scene.getObjectByName('head') as THREE.SkinnedMesh
  const strands = scene.getObjectByName('opacity') as THREE.SkinnedMesh
  for (const p of new Set([face.geometry.attributes.position, strands.geometry.attributes.position])) shapeFace(p)
  strands.parent!.add(hairstyle(strands, hair))
}

function shapeFace(p: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) {
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      a = Math.abs(x)
    if (y < 148 || y > 167 || z < -1 || a > 9) continue
    const front = THREE.MathUtils.smoothstep(z, -1, 3)
    const near = (dx: number, dy: number, w: number, h: number) => front * Math.exp(-(((a - dx) / w) ** 2 + ((y - dy) / h) ** 2))
    const cheek = near(4.5, 158.7, 2.4, 2),
      eye = near(3.2, 161.2, 2.65, 1.65),
      brow = near(3.8, 163.2, 2.6, 0.96),
      mouth = near(0, 154.85, 2.6, 1.1),
      smile = near(2.6, 154.85, 1.35, 1.2)
    p.setXYZ(
      i,
      x * (1 - 0.061 * near(4.1, 153.15, 3.9, 2.6)) + (x - Math.sign(x) * 3.2) * eye * 0.072,
      y + 0.275 * smile + 0.22 * brow + 0.16 * (y - 154.8) * mouth + (0.18 * (y - 161.2) + 0.084 * (a - 3.1)) * eye,
      z + 0.22 * cheek + 0.14 * mouth - 0.28 * near(0, 158.3, 1.9, 1.55),
    )
  }
}

type Lock = [x: number, y: number, z: number, width: number]
const V = THREE.Vector3

/** Curved strips cut from the loose strands of the original texture. All the layers share one skinned mesh. */
function hairstyle(base: THREE.SkinnedMesh, map: THREE.Texture) {
  const pos: number[] = [],
    normals: number[] = [],
    flow: number[] = [],
    uv: number[] = [],
    colour: number[] = [],
    joints: number[] = [],
    weights: number[] = [],
    indices: number[] = []
  const bone = (name: string) => base.skeleton.bones.findIndex(b => b.name === 'Bip01_' + name)
  const head = bone('Head'),
    tail = [0, 1, 2, 3].map(i => bone('Tail' + i))
  let strip = 0
  function lock(path: Lock[], light: number, angle?: number) {
    const curve = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => new V(x, y, z)))
    const u0 = 0.281 + 0.184 * (strip++ % 3)
    const n = (path.length - 1) * 3,
      across = 4
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        p = curve.getPoint(t),
        along = curve.getTangent(t)
      const outward = angle === undefined ? p.clone().sub(new V(0, 162, -6)) : new V(Math.cos(angle), 0, Math.sin(angle))
      const side = new V().crossVectors(along, outward).normalize()
      const up = new V().crossVectors(side, along)
      const j = Math.min(path.length - 2, Math.floor(i / 3))
      const width = THREE.MathUtils.lerp(path[j][3], path[j + 1][3], i / 3 - j)
      // Blend at the same joints as the moving ponytail, including when laid over a shoulder in the car.
      const k = angle === undefined ? 0 : THREE.MathUtils.clamp((160 - p.y) / 7.4 + 0.25, 0, 3)
      const lo = Math.floor(k),
        w = k - lo
      for (let c = 0; c <= across; c++) {
        const s = (2 * c) / across - 1,
          index = pos.length / 3
        const point = p
          .clone()
          .addScaledVector(side, width * s)
          .addScaledVector(up, -0.33 * width * s * s)
        pos.push(...point.toArray())
        normals.push(
          ...up
            .clone()
            .addScaledVector(side, 0.66 * s)
            .normalize()
            .toArray(),
        )
        flow.push(...along.toArray())
        uv.push(u0 + (0.137 * c) / across, 0.968 - 0.5 * t - 0.31 * t ** 6)
        const shade = light * (0.56 + 0.44 * THREE.MathUtils.smoothstep(t, 0, 0.33)) * (1 - 0.09 * s * s)
        colour.push(shade, shade, shade)
        joints.push(angle === undefined ? head : tail[lo], tail[Math.min(3, lo + 1)], 0, 0)
        weights.push(1 - w, w, 0, 0)
        if (i && c) indices.push(index - across - 2, index - across - 1, index, index - across - 2, index, index - 1)
      }
    }
  }

  // A loose off-centre part and swept layers over each temple.
  for (const s of [-1, 1]) {
    const sweep = s < 0 ? 1 : 0
    for (let i = 0; i < 4; i++) {
      const d = i * 1.47
      lock(
        [
          [1.24 - d * 0.18 - s * 0.24, 166.04 + d * 1.16, 5.34 - d * 0.46, 0.22],
          [1.04 + s * 2.27 - d * 0.13, 167.87 + sweep * 0.7 + d * 0.83, 6.08 - d * 0.77, 1.54],
          [s * 5.31, 166.84 + d * 0.96, 5.33 - d * 0.58, 1.87],
          [s * 7.94, 164.27 + d * 0.9, 2.14 - d * 0.49, 1.8],
          [s * ((s < 0 ? 9.4 : 9.96) - d * 0.128), 162.91 + d * 0.98, -3.9 - d * 0.5, 1.55],
          [s * (8.71 - d * 0.21), 163.46 + d * 0.84, -11.05, 1.53],
          [s * (4.47 - d * 0.17), 162.55 + d * 0.51, -15.45, 1.05],
          [0, 161, -17.1, 0.08],
        ],
        1.015 + 0.097 * Math.sin(5 * i + 2 * s),
      )
    }
    // Sweep the crown back into the tie.
    for (let i = 0; i < 3; i++) {
      const d = i * 1.52
      lock(
        [
          [1.04, 169.9, 1.85 - d, 0.1],
          [1 + s * 1.1, 172.02 + d * 0.37, 1.37 - d, 0.92],
          [s * (3.74 - d * 0.81), 172.61 + d * 0.32, -3.1 - d * 0.64, 1.57],
          [s * (5.45 - d), 171.12 + d * 0.44, -9.41, 1.65],
          [s * (4.41 - d * 0.83), 167.61 + d * 0.32, -14.5, 1.32],
          [s * 1.8, 163.49, -16.2, 0.72],
          [0, 161, -16.9, 0.26],
        ],
        1.07 - 0.044 * i,
      )
    }
    // Face-framing pieces, with the longest curling in towards the jaw.
    lock(
      [
        [1.24 - s * 0.27, 166.07, 5.38, 0.09],
        [1.19 + s * 1.94, 167.01 + sweep * 0.54, 6.57, 1.15],
        [s * 4.64, 165.58 - sweep * 0.72, 6.45, 1.19],
        [s * 6.46, 162.4, 4.86, 0.94],
        [s * 7.18, 159.42, 3.65, 0.69],
        [s * 7.1, 156.1, 3.14, 0.49],
        [s * 6.22, 153.4 + sweep, 3.97, 0.25],
        [s * 6.46, 150.1 + sweep * 1.6, 3.52, 0.012],
      ],
      1.19,
    )
    lock(
      [
        [s * 4.21, 165.4, 5.75, 0.1],
        [s * 5.88, 163.5, 5.58, 0.22],
        [s * 6.38, 160.64, 5.04, 0.14],
        [s * 6.87, 158.84, 4.22, 0.095],
        [s * 6.8, 156.48, 4.9, 0.01],
      ],
      1.28,
    )
    lock(
      [
        [s * 5.1, 167.12, 2.4, 0.14],
        [s * 7.54, 164.19, 3.37, 0.72],
        [s * 7.64, 162, 2.6, 0.7],
        [s * 7.97, 159.5, 0.4, 0.55],
        [s * 7.55, 156.9, 0.55, 0.33],
        [s * 7.61, 153.24, 1.15, 0.01],
      ],
      1.02,
    )
  }
  // Alternate broad waves and narrower, brighter pieces around the tied core.
  for (let i = 0; i < 12; i++) {
    const a = (2 * Math.PI * i) / 12,
      x = Math.cos(a),
      z = Math.sin(a),
      r = i % 2 ? 1 : 0.91
    lock(
      [
        [x, 161, -18 + z, 0.48],
        [x * 2.6, 158.9, -21.45 + z * 2.3, 1.25],
        [x * 4 * r + 0.6, 155, -23.7 + z * 3.2, 1.94],
        [x * 4.22 * r - 0.4, 149.5, -24.3 + z * 3.65, 1.86],
        [x * 3.45 - 0.95, 144, -23.95 + z * 3.37, 1.6],
        [x * 2.87 + 0.35, 138, -23.7 + z * 2.64, 1.32],
        [x * 2.43 + 1.34, 133.7 + z, -22.3 + z * 1.87, 0.71],
        [x * 2.18 + 0.28, 128.8 + 1.96 * Math.cos(5 * a + 0.6), -21 + z * 1.7, 0.01],
      ],
      1.05 + 0.12 * Math.sin(i * 2),
      a,
    )
  }
  const geo = new THREE.BufferGeometry()
  for (const [key, data] of Object.entries({ position: pos, normal: normals, flow, color: colour }))
    geo.setAttribute(key, new THREE.Float32BufferAttribute(data, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(joints, 4))
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4))
  geo.setIndex(indices)
  const material = patched(
    new THREE.MeshStandardMaterial({ map, vertexColors: true, alphaTest: 0.49, roughness: 0.7, side: THREE.DoubleSide }),
    shader => {
      shader.vertexShader = 'attribute vec3 flow;\n' + shader.vertexShader
    },
    HAIR('1.0', 'flow', '1.0'),
    CALM(),
  )
  const strands = new THREE.SkinnedMesh(geo, material)
  strands.name = 'strands'
  strands.bind(base.skeleton, base.bindMatrix)
  strands.castShadow = strands.receiveShadow = true
  strands.frustumCulled = false
  return strands
}

// Coordinates are on Lena's 1024-pixel head atlas. Preserve the painted lip crease, pupil and catchlight.
export function complexion(shader: { fragmentShader: string }) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <alphatest_fragment>',
    `#include <alphatest_fragment>
    vec2 face = vec2(vMapUv.x, 1.0-vMapUv.y)*1024.0;
    vec2 cheek = (vec2(abs(face.x-512.0),face.y)-vec2(99.,337.))/vec2(65.,35.);
    diffuseColor.rgb *= mix(vec3(1.),vec3(1.065,.89,.93),exp(-dot(cheek,cheek)));
    float lip = 1.0-smoothstep(0.68,1.12,length((face-vec2(512.,413.))/vec2(56.,19.)));
    diffuseColor.rgb *= mix(vec3(1.),vec3(1.08,.76,.87),lip);
    float brow = (1.0-smoothstep(.6,1.1,length((vec2(abs(face.x-512.),face.y)-vec2(72.,254.))/vec2(51.,17.))));
    diffuseColor.rgb += vec3(.034,.016,.009)*brow*(1.0-smoothstep(.05,.17,diffuseColor.g));
    float iris = length(face-vec2(269.,953.));
    float ring = smoothstep(6.0,10.0,iris)*(1.0-smoothstep(16.0,21.0,iris));
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(1.03,1.59,1.35)*diffuseColor.g,ring);
  `,
  )
}
