import { Material, AnalyticalResults } from './types';

export const CONSTANTS = {
  L_ORIGINAL: 200, // mm (horizontal plate projection)
  H_VERTICAL: 150, // mm (vertical plate height)
  WIDTH: 120,      // mm (width of both plates)
  LOAD_PATCH_LENGTH: 50, // mm
};

/**
 * Computes analytical results for the L-shaped cantilever bracket.
 * 
 * Formulas specified in project brief:
 * - Root bending moment:     M = P × L
 * - Second moment of area:   I = b × t³ / 12
 * - Bending stress (root):   σ_bend = M × (t/2) / I
 * - Shear stress:            τ = 1.5 × P / (b × t)
 * - von Mises estimate:      σ_vm = sqrt(σ_bend² + 3τ²)
 * - Tip deflection:          δ = P × L³ / (3 × E × I)
 * - FoS:                     FoS = σy / σ_vm
 * - Volume (original):       V = (200×120×t) + (150×120×t) - (120×t×t)
 * - Mass (original):         m = V × 1e-9 × ρ
 * - Load-patch pressure:     p = P / (50 × 120) = P / 6000 (MPa)
 * 
 * When gusset is ON:
 * - Effective span: L_eff = L - g
 * - Recompute M, σ_bend, δ with L_eff in place of L
 * - Gusset volume: V_gusset = 0.5 × g × g × t
 * - Mass = (V + V_gusset) × 1e-9 × ρ
 */
export function calculateAnalytical(
  P: number,
  t: number,
  material: Material,
  gusset: boolean,
  g: number
): AnalyticalResults {
  const b = CONSTANTS.WIDTH;
  const L_eff = gusset ? Math.max(1, CONSTANTS.L_ORIGINAL - g) : CONSTANTS.L_ORIGINAL;
  
  // Moment at critical root
  const M = P * L_eff; // N·mm
  
  // Second moment of area of horizontal plate cross section
  const I = (b * Math.pow(t, 3)) / 12; // mm⁴
  
  // Bending stress
  const sigma_bend = (M * (t / 2)) / I; // MPa
  
  // Average transverse shear stress with parabolic distribution factor 1.5
  const tau = (1.5 * P) / (b * t); // MPa
  
  // Combined von Mises stress
  const sigma_vm = Math.sqrt(Math.pow(sigma_bend, 2) + 3 * Math.pow(tau, 2)); // MPa
  
  // Tip deflection
  const delta = (P * Math.pow(L_eff, 3)) / (3 * material.E * I); // mm
  
  // Factor of Safety (avoid division by 0 if load is 0)
  const fos = sigma_vm > 0 ? material.yieldStrength / sigma_vm : 999.9;
  
  // Base volume of L-bracket: two overlapping rectangular prisms minus overlap (120 x t x t)
  const V_base = (CONSTANTS.L_ORIGINAL * b * t) + (CONSTANTS.H_VERTICAL * b * t) - (b * t * t);
  const V_gusset = gusset ? 0.5 * g * g * t : 0;
  const totalVolume = V_base + V_gusset;
  
  // Mass in kg: Volume (mm³) * 1e-9 (m³/mm³) * Density (kg/m³)
  const mass = totalVolume * 1e-9 * material.density;
  
  // Load patch pressure over 50mm x 120mm area
  const patchArea = CONSTANTS.LOAD_PATCH_LENGTH * b; // 6000 mm²
  const pressure = P / patchArea; // MPa
  
  return {
    L_span: L_eff,
    M,
    I,
    sigma_bend,
    tau,
    sigma_vm,
    delta,
    fos,
    volume: totalVolume,
    mass,
    pressure,
    isCoarseEstimate: gusset,
  };
}

/**
 * Generate sensitivity series for plate thickness 5 to 20 mm
 */
export function generateSensitivityData(
  P: number,
  material: Material,
  gusset: boolean,
  g: number
) {
  const data = [];
  for (let t = 5; t <= 20; t += 0.5) {
    const res = calculateAnalytical(P, t, material, gusset, g);
    data.push({
      thickness: Number(t.toFixed(1)),
      fos: Number(res.fos.toFixed(2)),
      delta: Number(res.delta.toFixed(3)),
      sigma_vm: Number(res.sigma_vm.toFixed(1)),
    });
  }
  return data;
}
