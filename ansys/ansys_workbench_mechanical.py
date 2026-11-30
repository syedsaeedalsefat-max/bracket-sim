# ==============================================================================
# ANSYS WORKBENCH MECHANICAL PYTHON AUTOMATION SCRIPT
# Project: Small Cooling-Water Pump Support Bracket (DME49A Group 06)
# Target Environment: Ansys Mechanical (v2020 R1 - 2024 R2) Automation API
# ==============================================================================
# Instructions:
# In Ansys Mechanical, open the Scripting / Automation window (Alt + F11 or Window -> Automation).
# Paste or run this script to automatically configure boundary conditions, meshing,
# loads, results probes, and solve the model.
# ==============================================================================

import os

# 1. Access Model & Analysis
model = ExtAPI.DataModel.Project.Model
geom = model.Geometry
mesh = model.Mesh

# Check if Static Structural analysis exists, or create one
if model.Analyses.Count > 0:
    analysis = model.Analyses[0]
else:
    analysis = model.AddStaticStructuralAnalysis()

# 2. Material Assignment: Structural Steel
# By default, parts are assigned Structural Steel (E = 2.0e11 Pa, nu = 0.3, yield = 2.5e8 Pa)
for part in geom.Children:
    for body in part.Children:
        body.Material = "Structural Steel"

# 3. Mesh Configuration
mesh.ElementOrder = ElementOrder.Quadratic
mesh.ElementSize = Quantity("5.0 [mm]")  # Medium baseline mesh size
mesh.GenerateMesh()

# 4. Identify Boundaries for Constraints and Loads
# Rear vertical face is located at minimum X
all_faces = geom.GetGeoData().Assemblies[0].Parts[0].Bodies[0].Faces

fixed_face_id = None
min_x = 999999.0

load_face_id = None
max_x = -999999.0

for face in all_faces:
    center = face.Centroid
    if center[0] < min_x:
        min_x = center[0]
        fixed_face_id = face.Id
    if center[0] > max_x and abs(center[1] - 10.0) < 5.0:  # Top horizontal face near tip
        max_x = center[0]
        load_face_id = face.Id

# 5. Boundary Condition: Fixed Support
fixed_support = analysis.AddFixedSupport()
fixed_support.Name = "Fixed Support - Rear Mounting Face"
sel_fixed = ExtAPI.SelectionManager.CreateSelectionInfo(SelectionTypeEnum.GeometryEntities)
if fixed_face_id:
    sel_fixed.Ids = [fixed_face_id]
    fixed_support.Location = sel_fixed

# 6. Applied Load: 1000 N Downward Force on Load Patch
force = analysis.AddForce()
force.Name = "Pump Downward Load (P = 1000 N)"
sel_load = ExtAPI.SelectionManager.CreateSelectionInfo(SelectionTypeEnum.GeometryEntities)
if load_face_id:
    sel_load.Ids = [load_face_id]
    force.Location = sel_load
force.DefineBy = LoadDefineBy.Components
force.YComponent.Output.DiscreteValues = [Quantity("-1000.0 [N]")]

# 7. Output Results Requests
analysis.Solution.Children.Clear()

total_def = analysis.Solution.AddTotalDeformation()
total_def.Name = "Total Deformation"

dir_def_y = analysis.Solution.AddDirectionalDeformation()
dir_def_y.Name = "Directional Deformation (Y-Axis)"
dir_def_y.NormalOrientation = NormalOrientationType.YAxis

eqv_stress = analysis.Solution.AddEquivalentStress()
eqv_stress.Name = "Equivalent von Mises Stress"

reaction_probe = analysis.Solution.AddForceReaction()
reaction_probe.Name = "Reaction Force - Fixed Support"
reaction_probe.BoundaryConditionSelection = fixed_support

# 8. Solve Analysis
analysis.Solution.Solve(True)

# 9. Extract and Print Summary Values
max_stress_val = eqv_stress.Maximum.Value  # Pa
max_def_y_val = abs(dir_def_y.Minimum.Value)  # m
reaction_fy_val = abs(reaction_probe.YAxis.Value)  # N

print("=" * 60)
print("  ANSYS WORKBENCH FEA RESULTS SUMMARY — DME49A GROUP 06")
print("=" * 60)
print("Max Equivalent Stress:  {:.2f} MPa".format(max_stress_val / 1e6))
print("Max Tip Deflection (Y): {:.4f} mm".format(max_def_y_val * 1e3))
print("Reaction Force (FY):    {:.2f} N (Applied: 1000 N)".format(reaction_fy_val))
print("Factor of Safety (FoS): {:.2f}".format(250.0 / (max_stress_val / 1e6)))
print("=" * 60)
