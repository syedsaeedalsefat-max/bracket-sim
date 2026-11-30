# Ansys Simulation Package — DME49A Group 06
> Complete files to run the Small Cooling-Water Pump Support Bracket in Ansys Mechanical APDL and Ansys Workbench.

## Files Overview
1. `bracket_baseline_simulation.mac` — Ansys MAPDL macro script that sets up the baseline bracket, runs coarse/medium/fine mesh convergence, solves static equilibrium, and outputs `ansys_baseline_results.txt`.
2. `bracket_gusset_simulation.mac` — Ansys MAPDL macro script that sets up the modified bracket with 60 mm triangular gusset, solves, and outputs `ansys_gusset_results.txt`.
3. `ansys_workbench_mechanical.py` — Python automation script for Ansys Mechanical (ACT).
4. `spaceclaim_create_bracket.py` — Python script for SpaceClaim to build the native 3D CAD model.
5. `baseline_bracket.stl` — Watertight 3D CAD geometry for direct import into Ansys Workbench.
6. `modified_bracket_with_gusset.stl` — Watertight 3D CAD geometry with 60 mm gusset for direct import into Ansys Workbench.
7. `generate_stl.js` — Node.js script used to generate the STL CAD models.

See [ANSYS_SIMULATION_GUIDE.md](../ANSYS_SIMULATION_GUIDE.md) in the project root for the complete step-by-step tutorial.
