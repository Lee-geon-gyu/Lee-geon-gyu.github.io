import { ShapeUtils, Vector2, Vector3 } from 'three';

export const referenceSize = 1254;
export const pixelsPerUnit = 420;
export const referenceOrigin = [642, 623];

// The rim follows the silhouette. The inner points put the visible fracture lines at different depths.
const outline = [
  [480, 92], [536, 104], [579, 117], [650, 119], [717, 167], [763, 174], [815, 187], [866, 186],
  [917, 197], [942, 227], [967, 272], [1002, 291], [1025, 331], [1063, 371], [1096, 400],
  [1121, 478], [1135, 558], [1186, 612], [1205, 670], [1181, 725], [1153, 774], [1115, 812],
  [1078, 842], [1027, 900], [977, 958], [921, 983], [852, 985], [797, 1020], [757, 1027], [705, 1070],
  [655, 1121], [614, 1155], [552, 1153], [484, 1151], [453, 1113], [406, 1071], [347, 1060],
  [276, 1034], [240, 984], [211, 945], [179, 902], [163, 868], [125, 838], [99, 808], [83, 776],
  [81, 728], [108, 656], [94, 599], [105, 525], [117, 492], [156, 446], [199, 403], [236, 357],
  [270, 304], [320, 266], [380, 217], [413, 169], [449, 122],
];

const rimCorners = [0, 4, 8, 12, 16, 18, 22, 25, 29, 33, 36, 39, 43, 46, 49, 53];
const rimDepth = [0.12, -0.20, 0.15, -0.14, -0.28, 0.10, -0.12, -0.32, -0.04, 0.16, -0.20, -0.24, 0.02, -0.15, 0.21, -0.03];
const rimChunks = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5, 5, 0];
const panelChunks = [0, 1, 1, 2, 2, 3, 4, 5, 5, 0, 1, 2, 3, 4, 6, 5];

const frontRing = [
  [469, 272, 0.61], [631, 249, 0.72], [807, 272, 0.53], [905, 346, 0.69],
  [991, 454, 0.49], [1042, 633, 0.49], [953, 748, 0.72], [912, 867, 0.48],
  [742, 956, 0.65], [606, 976, 0.48], [479, 915, 0.68], [367, 825, 0.71],
  [274, 766, 0.61], [250, 633, 0.51], [310, 515, 0.50], [378, 383, 0.66],
];

const frontCenter = [
  [541, 360, 0.88], [685, 352, 0.76], [795, 423, 1.02], [846, 568, 0.82],
  [776, 704, 0.90], [640, 881, 0.99], [483, 770, 0.87], [501, 607, 1.13],
  [540, 523, 0.95], [656, 501, 0.95], [660, 610, 1.19], [526, 700, 1.07],
];

const rearRing = [
  [535, 249, -0.48], [694, 297, -0.64], [863, 297, -0.75], [918, 403, -0.81],
  [1017, 532, -0.56], [1012, 665, -0.64], [967, 756, -0.72], [865, 887, -0.61],
  [753, 965, -0.48], [620, 951, -0.51], [512, 909, -0.61], [374, 832, -0.64],
  [297, 727, -0.77], [330, 601, -0.56], [273, 506, -0.53], [420, 382, -0.62],
];

const rearCenter = [
  [552, 398, -0.97], [683, 408, -0.92], [814, 452, -1.07], [864, 618, -0.91],
  [754, 750, -0.92], [630, 831, -0.88], [467, 759, -0.98], [448, 571, -0.90],
  [537, 509, -1.01], [676, 522, -1.02], [654, 647, -1.14], [536, 683, -1.00],
];

function fromImage([x, y, depth]) {
  return new Vector3((x - referenceOrigin[0]) / pixelsPerUnit, (referenceOrigin[1] - y) / pixelsPerUnit, depth);
}

function roundedDepth(point) {
  const surface = fromImage(point);
  const { x, y, z } = surface;
  const profile = Math.sqrt(Math.max(0, 1 - (x / 1.39) ** 2 - (y / 1.34) ** 2));
  const depth = Math.sign(z) * profile * (z > 0 ? 1.11 : 1.04);
  surface.z = z * 0.49 + depth * 0.51;
  return surface;
}

function surfaceTriangles(polygon, front, fan, chunk) {
  const triangles = fan
    ? polygon.slice(1, -1).map((_, index) => [0, index + 1, index + 2])
    : ShapeUtils.triangulateShape(polygon.map(({ x, y }) => new Vector2(x, y)), []);
  const normal = new Vector3();
  const faces = triangles.map((indices) => {
    const vertices = indices.map((index) => polygon[index]);
    const [a, b, c] = vertices;
    const faceNormal = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a));
    if ((faceNormal.z > 0) !== front) {
      [vertices[1], vertices[2]] = [vertices[2], vertices[1]];
      faceNormal.negate();
    }
    normal.add(faceNormal);
    return vertices;
  });
  normal.normalize();
  return faces.map((vertices) => ({ vertices, normal, chunk }));
}

function makeSurface(rim, rings, centers, front) {
  const r = rings.map(roundedDepth);
  const [a, b, c, d, e, f, g, h, i, j, k, l] = centers.map(roundedDepth);
  const panels = [
    [r[0], r[1], b, a],
    [r[1], r[2], r[3], c, b],
    [r[3], r[4], r[5], d, c],
    [r[5], r[6], r[7], e, d],
    [r[7], r[8], f, e],
    [r[8], r[9], r[10], g, f],
    [r[10], r[11], r[12], h, g],
    [r[12], r[13], r[14], h],
    [r[14], r[15], r[0], a, h],
    [a, b, c, j, i], [c, d, k, j], [d, e, f, k],
    [f, g, l, k], [g, h, i, l], [i, j, k, l], [h, a, i],
  ];

  const shell = rimCorners.map((start, index) => {
    const next = (index + 1) % rimCorners.length;
    const end = next === 0 ? rim.length : rimCorners[next];
    return [r[index], ...rim.slice(start, end), rim[end % rim.length], r[next]];
  });

  const offset = front ? 0 : 7;
  return [
    ...shell.flatMap((panel, index) => surfaceTriangles(panel, front, true, offset + rimChunks[index])),
    ...panels.flatMap((panel, index) => surfaceTriangles(panel, front, false, offset + panelChunks[index])),
  ];
}

export function makeObsidian() {
  const rim = [];
  for (const [sector, start] of rimCorners.entries()) {
    const next = (sector + 1) % rimCorners.length;
    const end = next === 0 ? outline.length : rimCorners[next];
    for (let index = start; index < end; index += 1) {
      const along = (index - start) / (end - start);
      const depth = rimDepth[sector] * (1 - along) + rimDepth[next] * along;
      const [x, y] = outline[index];
      const [ax, ay] = outline[(index + outline.length - 1) % outline.length];
      const [bx, by] = outline[(index + 1) % outline.length];
      rim.push(fromImage([0.68 * x + 0.16 * (ax + bx), 0.68 * y + 0.16 * (ay + by), depth * 0.39]));
    }
  }

  return [...makeSurface(rim, frontRing, frontCenter, true), ...makeSurface(rim, rearRing, rearCenter, false)];
}
