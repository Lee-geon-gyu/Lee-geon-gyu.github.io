import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { makeObsidian } from './obsidian.js';

const fallOrder = [0, 6, 8, 1, 11, 5, 10, 4, 13, 2, 7, 12, 3, 9];
const shellInnerRadius = 0.79;

function faceNormal(a, b, c) {
  return new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a)).normalize();
}

function makeFragment(faces, releaseIndex, outerNormals) {
  const uniqueVertices = [...new Set(faces.flatMap(({ vertices }) => vertices))];
  const vertexIds = new Map(uniqueVertices.map((vertex, index) => [vertex, index]));
  const innerVertices = new Map(uniqueVertices.map((vertex) => [vertex, vertex.clone().multiplyScalar(shellInnerRadius)]));
  const center = uniqueVertices.reduce((sum, vertex) => sum.add(vertex), new Vector3()).multiplyScalar(1 / uniqueVertices.length);
  const boundary = new Map();
  const positions = [];
  const sourcePositions = [];
  const normals = [];
  const frontFaces = [];
  const fracture = [];

  function addTriangle(vertices, normal, fresh) {
    const surface = faceNormal(...vertices);
    const front = !fresh && surface.z > 0;

    for (const vertex of vertices) {
      const { x, y, z } = vertex;
      positions.push(x - center.x, y - center.y, z - center.z);
      sourcePositions.push(x, y, z);
      const shadingNormal = fresh ? normal : outerNormals.get(vertex).clone().lerp(normal, 0.19).normalize();
      normals.push(shadingNormal.x, shadingNormal.y, shadingNormal.z);
      frontFaces.push(Number(front));
      fracture.push(fresh);
    }
  }

  for (const { vertices, normal } of faces) {
    const [a, b, c] = vertices;
    const inside = [innerVertices.get(c), innerVertices.get(b), innerVertices.get(a)];
    addTriangle(vertices, normal, 0);
    addTriangle(inside, faceNormal(...inside), 1);

    for (const [from, to] of [[a, b], [b, c], [c, a]]) {
      const fromId = vertexIds.get(from);
      const toId = vertexIds.get(to);
      const key = Math.min(fromId, toId) * uniqueVertices.length + Math.max(fromId, toId);
      if (!boundary.delete(key)) boundary.set(key, [from, to]);
    }
  }

  for (const [a, b] of boundary.values()) {
    const insideA = innerVertices.get(a);
    const insideB = innerVertices.get(b);
    const normal = faceNormal(b, a, insideA);
    addTriangle([b, a, insideA], normal, 1);
    addTriangle([b, insideA, insideB], normal, 1);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('sourcePosition', new BufferAttribute(new Float32Array(sourcePositions), 3));
  geometry.setAttribute('surfaceNormal', new BufferAttribute(new Float32Array(normals), 3));
  geometry.setAttribute('frontFace', new BufferAttribute(new Float32Array(frontFaces), 1));
  geometry.setAttribute('fracture', new BufferAttribute(new Float32Array(fracture), 1));
  const outward = new Vector3(center.x, center.y * 0.34, center.z).normalize();
  const axis = new Vector3(outward.z + 0.34, 0.42 - outward.x * 0.38, -outward.x + 0.13).normalize();
  return {
    geometry,
    center,
    outward,
    axis,
    start: 0.035 + releaseIndex * 0.054,
    duration: 0.19 + (releaseIndex % 3) * 0.025,
    tumble: 1.55 + (releaseIndex % 4) * 0.53,
  };
}

export function makeFragments() {
  const groups = fallOrder.map(() => []);
  const outerNormals = new Map();
  for (const face of makeObsidian()) {
    groups[face.chunk].push(face);
    const [a, b, c] = face.vertices;
    const weightedNormal = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a));
    for (const vertex of face.vertices) {
      if (!outerNormals.has(vertex)) outerNormals.set(vertex, new Vector3());
      outerNormals.get(vertex).add(weightedNormal);
    }
  }
  for (const normal of outerNormals.values()) normal.normalize();
  return fallOrder.map((chunk, index) => makeFragment(groups[chunk], index, outerNormals));
}

export function makeCore() {
  const radius = 0.84;
  const table = 0.39;
  const pavilion = 0.82;
  const girdle = 0.012;
  const tableRadius = 0.58;
  const starHeight = 0.225;
  const lowerHeight = -0.48;
  const starRadius = (1 - (starHeight - girdle) / ((table - girdle) / (1 - tableRadius))) / Math.cos(Math.PI / 8);
  const lowerRadius = (1 - (-girdle - lowerHeight) / (pavilion - girdle)) / Math.cos(Math.PI / 8);
  const points = [new Vector3(0, -pavilion, 0)];
  const pointOnRing = (angle, r, y) => new Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);

  for (let i = 0; i < 16; i += 1) {
    const angle = i * Math.PI / 8;
    points.push(pointOnRing(angle, 1, girdle), pointOnRing(angle, 1, -girdle));
    if (i % 2 === 0) points.push(pointOnRing(angle, tableRadius, table));
    else points.push(pointOnRing(angle, starRadius, starHeight), pointOnRing(angle, lowerRadius, lowerHeight));
  }

  const tangentAxis = new Vector3(1, 0, 0);
  const geometry = new ConvexGeometry(points.map((point) => point.applyAxisAngle(tangentAxis, 0.04).multiplyScalar(radius)));
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  geometry.translate(0, -(min.y + max.y) * 0.5, 0);
  const positions = geometry.getAttribute('position');
  const normals = geometry.getAttribute('normal');
  const planes = [];
  const point = new Vector3();

  for (let index = 0; index < positions.count; index += 3) {
    const normal = new Vector3().fromBufferAttribute(normals, index);
    const offset = point.fromBufferAttribute(positions, index).dot(normal);
    if (!planes.some((plane) => plane.normal.dot(normal) > 0.999999 && Math.abs(plane.offset - offset) < 0.00001)) {
      planes.push({ normal, offset });
    }
  }
  return { geometry, planes };
}

function splitDiamondCell(cell, normal, fraction) {
  const positions = cell.getAttribute('position');
  const vertices = Array.from({ length: positions.count }, (_, index) => new Vector3().fromBufferAttribute(positions, index));
  const projections = vertices.map((vertex) => normal.dot(vertex));
  const min = Math.min(...projections);
  const cut = min + (Math.max(...projections) - min) * fraction;
  const halves = [new Map(), new Map()];
  const add = (half, point) => {
    const key = point.toArray().map((value) => Math.round(value * 1e6)).join(',');
    half.set(key, point);
  };

  for (let index = 0; index < vertices.length; index++) {
    const point = vertices[index];
    const distance = projections[index] - cut;
    if (distance <= 1e-7) add(halves[0], point);
    if (distance >= -1e-7) add(halves[1], point);

    const next = Math.floor(index / 3) * 3 + (index + 1) % 3;
    const nextDistance = projections[next] - cut;
    if (distance * nextDistance < 0) {
      const crossing = point.clone().lerp(vertices[next], distance / (distance - nextDistance));
      add(halves[0], crossing);
      add(halves[1], crossing);
    }
  }

  return halves.map((half) => new ConvexGeometry([...half.values()]));
}

export function makeDiamondFragments(diamond) {
  const cuts = [
    new Vector3(1, .32, .14),
    new Vector3(-.24, 1, .24),
    new Vector3(.18, -.31, 1),
    new Vector3(.71, .54, -.49),
  ];
  const up = new Vector3(0, 1, 0);
  let cells = [diamond];
  for (const normal of cuts) {
    cells = cells.flatMap((cell, index) => {
      const twist = (index % 3 - 1) * .37;
      const fraction = .41 + (index % 4) * .055;
      const fragments = splitDiamondCell(cell, normal.clone().applyAxisAngle(up, twist), fraction);
      if (cell !== diamond) cell.dispose();
      return fragments;
    });
  }

  const { min, max } = diamond.boundingBox;
  return cells.map((geometry) => {
    geometry.computeBoundingBox();
    const center = geometry.boundingBox.getCenter(new Vector3());
    const positions = geometry.getAttribute('position');
    const uv = new Float32Array(positions.count * 2);
    for (let index = 0; index < positions.count; index++) {
      uv[index * 2] = (positions.getX(index) - min.x) / (max.x - min.x);
      uv[index * 2 + 1] = (positions.getY(index) - min.y) / (max.y - min.y);
    }
    geometry.setAttribute('uv', new BufferAttribute(uv, 2));
    geometry.translate(-center.x, -center.y, -center.z);
    return { geometry, center };
  });
}
