export interface Material {
  id: string;
  name: string;
  E: number;       // Young's modulus in MPa
  nu: number;      // Poisson's ratio
  yieldStrength: number; // σy in MPa
  density: number; // ρ in kg/m³
}

export const MATERIALS: Record<string, Material> = {
  steel: {
    id: 'steel',
    name: 'Structural Steel',
    E: 200000,
    nu: 0.30,
    yieldStrength: 250,
    density: 7850,
  },
  stainless: {
    id: 'stainless',
    name: 'Stainless 316',
    E: 193000,
    nu: 0.30,
    yieldStrength: 205,
    density: 8000,
  },
  aluminum: {
    id: 'aluminum',
    name: 'Aluminium 5083',
    E: 70000,
    nu: 0.33,
    yieldStrength: 125,
    density: 2660,
  },
};

export interface SimInputs {
  load: number;          // P in N (0-3000, default 1000)
  thickness: number;     // t in mm (5-20, default 10)
  materialId: string;    // 'steel' | 'stainless' | 'aluminum'
  gusset: boolean;       // toggle
  gussetLeg: number;     // g in mm (30-80, default 60)
  deformationView: boolean;
  exaggeration: number;  // 1-200, default 100
  stressTint: boolean;   // color tint toggle
}

export interface AnalyticalResults {
  L_span: number;        // effective span used (mm)
  M: number;             // Root bending moment (N·mm)
  I: number;             // Second moment of area (mm⁴)
  sigma_bend: number;    // Bending stress at root (MPa)
  tau: number;           // Shear stress (MPa)
  sigma_vm: number;      // von Mises stress (MPa)
  delta: number;         // Tip deflection (mm)
  fos: number;           // Factor of Safety
  volume: number;        // Volume (mm³)
  mass: number;          // Mass (kg)
  pressure: number;      // Load patch pressure (MPa)
  isCoarseEstimate: boolean;
}

export interface MeshRow {
  name: string;
  elements: string;
  maxStress: string;
  maxDeflection: string;
}

export interface ModificationData {
  maxStress: string;
  maxDeflection: string;
  fos: string;
  mass: string;
}

export interface AiLogEntry {
  tool: string;
  purpose: string;
  outputUsed: string;
  verification: string;
}

export interface MemberContribution {
  id: string;
  role: string;
  workDone: string;
  reflection: string;
}
