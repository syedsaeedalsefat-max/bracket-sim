import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createSTLHeader(name) {
  return `solid ${name}\n`;
}

function createSTLFooter(name) {
  return `endsolid ${name}\n`;
}

function calcNormal(p1, p2, p3) {
  const u = [p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]];
  const v = [p3[0] - p1[0], p3[1] - p1[1], p3[2] - p1[2]];
  const nx = u[1] * v[2] - u[2] * v[1];
  const ny = u[2] * v[0] - u[0] * v[2];
  const nz = u[0] * v[1] - u[1] * v[0];
  const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
  return [nx / len, ny / len, nz / len];
}

function addTriangle(p1, p2, p3) {
  const n = calcNormal(p1, p2, p3);
  return `  facet normal ${n[0].toFixed(6)} ${n[1].toFixed(6)} ${n[2].toFixed(6)}\n` +
         `    outer loop\n` +
         `      vertex ${p1[0].toFixed(4)} ${p1[1].toFixed(4)} ${p1[2].toFixed(4)}\n` +
         `      vertex ${p2[0].toFixed(4)} ${p2[1].toFixed(4)} ${p2[2].toFixed(4)}\n` +
         `      vertex ${p3[0].toFixed(4)} ${p3[1].toFixed(4)} ${p3[2].toFixed(4)}\n` +
         `    endloop\n` +
         `  endfacet\n`;
}

function addQuad(p1, p2, p3, p4) {
  return addTriangle(p1, p2, p3) + addTriangle(p1, p3, p4);
}

function generateBaselineBracket() {
  const L = 200;
  const H = 150;
  const W = 120;
  const t = 10;
  const name = 'baseline_l_bracket';

  let stl = createSTLHeader(name);

  const z0 = 0;
  const z1 = W;

  const pts2D = [
    [-t, 0],
    [L, 0],
    [L, t],
    [0, t],
    [0, H],
    [-t, H]
  ];

  // Side face at Z = z0
  stl += addQuad([0, 0, z0], [-t, 0, z0], [-t, H, z0], [0, H, z0]);
  stl += addQuad([L, 0, z0], [0, 0, z0], [0, t, z0], [L, t, z0]);

  // Side face at Z = z1
  stl += addQuad([-t, 0, z1], [0, 0, z1], [0, H, z1], [-t, H, z1]);
  stl += addQuad([0, 0, z1], [L, 0, z1], [L, t, z1], [0, t, z1]);

  // Perimeter faces extruded along Z
  for (let i = 0; i < pts2D.length; i++) {
    const next = (i + 1) % pts2D.length;
    const pA = pts2D[i];
    const pB = pts2D[next];
    stl += addQuad([pA[0], pA[1], z0], [pB[0], pB[1], z0], [pB[0], pB[1], z1], [pA[0], pA[1], z1]);
  }

  stl += createSTLFooter(name);
  return stl;
}

function generateBracketWithGusset() {
  const L = 200;
  const H = 150;
  const W = 120;
  const t = 10;
  const g = 60;
  const tg = 10;
  const gz0 = (W - tg) / 2;
  const gz1 = gz0 + tg;

  let stl = generateBaselineBracket();

  const t1 = [0, t];
  const t2 = [g, t];
  const t3 = [0, t + g];

  stl += addTriangle([t1[0], t1[1], gz0], [t3[0], t3[1], gz0], [t2[0], t2[1], gz0]);
  stl += addTriangle([t1[0], t1[1], gz1], [t2[0], t2[1], gz1], [t3[0], t3[1], gz1]);

  stl += addQuad([t2[0], t2[1], gz0], [t3[0], t3[1], gz0], [t3[0], t3[1], gz1], [t2[0], t2[1], gz1]);
  stl += addQuad([t1[0], t1[1], gz1], [t2[0], t2[1], gz1], [t2[0], t2[1], gz0], [t1[0], t1[1], gz0]);
  stl += addQuad([t3[0], t3[1], gz1], [t1[0], t1[1], gz1], [t1[0], t1[1], gz0], [t3[0], t3[1], gz0]);

  return stl;
}

const outDir = path.join(__dirname);
fs.writeFileSync(path.join(outDir, 'baseline_bracket.stl'), generateBaselineBracket());
fs.writeFileSync(path.join(outDir, 'modified_bracket_with_gusset.stl'), generateBracketWithGusset());
console.log('Successfully generated baseline_bracket.stl and modified_bracket_with_gusset.stl in', outDir);
