import * as T from 'three'
import type { curbMesh } from './curbs'

// Draw the gutter from the same edge as the vertical face. Centerline
// strokes alone leave square shoulders sticking out at rounded corners.
export function gutters(
  g: CanvasRenderingContext2D,
  { gutter, positions, infill }: NonNullable<ReturnType<typeof curbMesh>>,
) {
  if (infill?.length) {
    // Overlap adjacent one-metre samples slightly to hide antialiasing
    // seams. The gutter and the warning pads are painted on top.
    g.beginPath()
    for (const [x, z] of infill) g.rect(x - 0.61, z - 0.61, 1.22, 1.22)
    g.fillStyle = '#46474b'
    g.fill()
  }
  function path(inset: number) {
    g.beginPath()
    for (let i = 0; i < gutter.length; i += 2) {
      const a = gutter[i] * 3,
        b = gutter[i + 1] * 3
      const dx = positions[b] - positions[a],
        dz = positions[b + 2] - positions[a + 2]
      const scale = inset && inset / (Math.sqrt(dx * dx + dz * dz) || 1)
      g.moveTo(positions[a] - scale * dz, positions[a + 2] + scale * dx)
      g.lineTo(positions[b] - scale * dz, positions[b + 2] + scale * dx)
    }
  }
  // The curb mesh winds each edge with (-dz, dx) facing the roadway.
  // Cover the gap inside rounded, skewed corners without spreading the
  // asphalt farther onto the ramps. Keep both gutter strokes on the lip.
  const inset = 0.65
  path(inset)
  g.lineWidth = 2.15 + 2 * inset
  g.strokeStyle = '#46474b'
  g.stroke()
  path(0)
  g.lineWidth = 0.76
  g.strokeStyle = '#777571'
  g.stroke()
  g.lineWidth = 0.14
  g.strokeStyle = '#3e3a34'
  g.stroke()
}

// The sidewalk shares the ground canvas so its back edge, underpasses,
// stair openings and contact shadows blend into the adjacent terrain.
// profile = distance behind lip (-1 at foot), rise, distance to crossing.
export function sidewalk(
  data: NonNullable<ReturnType<typeof curbMesh>>,
  x: number,
  z: number,
  ground: T.MeshLambertMaterial,
  concrete: T.Material,
) {
  const material = new T.MeshLambertMaterial({
    map: ground.map,
    alphaTest: ground.alphaTest,
    flatShading: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  material.onBeforeCompile = (shader) => {
    const varying = 'varying vec3 vCurb; varying vec3 vPoint;\n'
    shader.uniforms.pavingMap = { value: (concrete as T.MeshStandardMaterial).map }
    shader.vertexShader =
      varying +
      'attribute vec3 profile;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvCurb = profile; vPoint = position;',
      )
    shader.fragmentShader =
      varying +
      'uniform sampler2D pavingMap;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
       float d = vCurb.x;
       float rise = smoothstep(0., .14, vCurb.y);
       float aa = min(.08, fwidth(d));
       vec3 paving = texture2D(pavingMap, vPoint.xz / vec2(5.2, -5.2)).rgb;
       float grit = dot(paving, vec3(.33));
       vec3 stone = vec3(.17,.16,.14) + grit * 1.02;
       if (d < 0.) {
         // Use height on the vertical face to avoid stretching a single texel.
         vec2 wallUV = (vPoint.xz + vPoint.y) / 3.7;
         float grain = texture2D(pavingMap, wallUV).g;
         diffuseColor.rgb = vec3(.27,.265,.245) * (.78 + grain) * mix(.44, 1.14, rise);
       } else {
         float seam = 1. - smoothstep(.005, .018 + aa, abs(d - .21));
         float cap = 1. - smoothstep(.20,.23,d);
         float rim = 1. - smoothstep(0.,.036,d);
         stone *= 1. + rise * (.18 * cap + .24 * rim - .54 * seam);
         float blend = smoothstep(0., .025, vCurb.y) * (1. - smoothstep(2.3, 3.3, d));
         diffuseColor.rgb = mix(diffuseColor.rgb, stone, blend);
         // Tactile warning pad at the low end of each marked curb ramp.
         float border = max(abs(d - .45) - .30, vCurb.z - .72);
         float pad = (1. - smoothstep(-.012, .012 + aa, border)) * blend;
         vec2 stud = fract(vPoint.xz / .06) - .5;
         float dome = (1. - smoothstep(.10,.28,length(stud))) * (1. - smoothstep(.008,.06,aa));
         diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.74,.42,.042) * (.75 + grit + .25 * dome), pad);
       }`,
      )
  }
  const g = new T.BufferGeometry()
  const uv = []
  for (let i = 0; i < data.positions.length; i += 3)
    uv.push((data.positions[i] - x) / 250, 1 - (data.positions[i + 2] - z) / 250)
  g.setAttribute('position', new T.Float32BufferAttribute(data.positions, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('profile', new T.Float32BufferAttribute(data.profile, 3))
  g.setIndex(data.indices)
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, material)
  mesh.name = 'Sidewalks and curbs'
  mesh.receiveShadow = true
  mesh.castShadow = true
  return mesh
}
