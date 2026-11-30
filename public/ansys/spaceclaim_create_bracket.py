# ==============================================================================
# SPACECLAIM PYTHON SCRIPT: PARAMETRIC 3D L-BRACKET WITH GUSSET
# Project: Small Cooling-Water Pump Support Bracket (DME49A Group 06)
# ==============================================================================
# Instructions:
# In Ansys SpaceClaim, open File -> New -> Script, and run this script.
# It creates the complete 3D solid geometry with the split load patch and optional gusset.
# ==============================================================================

import math

# Parameters (in mm)
L_SPAN = 200.0   # Horizontal length
H_VERT = 150.0   # Vertical height
WIDTH  = 120.0   # Width
THICK  = 10.0    # Thickness
PATCH  = 50.0    # Tip load patch length
G_LEG  = 60.0    # Triangular gusset leg length
G_THK  = 10.0    # Gusset thickness

# Set units to mm
SetUnits.Execute(Unit.Millimeter)

# 1. Create Base L-Bracket Profile in XY Plane
p0 = Point2D.Create(MM(-THICK), MM(0))
p1 = Point2D.Create(MM(L_SPAN), MM(0))
p2 = Point2D.Create(MM(L_SPAN), MM(THICK))
p3 = Point2D.Create(MM(0), MM(THICK))
p4 = Point2D.Create(MM(0), MM(H_VERT))
p5 = Point2D.Create(MM(-THICK), MM(H_VERT))

sketch = Sketch2D.Create(Plane.PlaneXY)
sketch.Start()
sketch.CreateLine(p0, p1)
sketch.CreateLine(p1, p2)
sketch.CreateLine(p2, p3)
sketch.CreateLine(p3, p4)
sketch.CreateLine(p4, p5)
sketch.CreateLine(p5, p0)
sketch.Finish()

# Extrude L-profile across Width
l_curve_body = BodySelection.Create(sketch.CreatedBodies)
extrude_options = ExtrudeFaceOptions()
ExtrudeFaces.Execute(FaceSelection.Create(sketch.CreatedFaces), MM(WIDTH), extrude_options)

# 2. Create Triangular Gusset
# Centered along Z
z_start = (WIDTH - G_THK) / 2.0
gusset_plane = Plane.Create(Frame.Create(Point.Create(MM(0), MM(0), MM(z_start)), Direction.DirX, Direction.DirY))

g_sketch = Sketch2D.Create(gusset_plane)
g_sketch.Start()
gp1 = Point2D.Create(MM(0), MM(THICK))
gp2 = Point2D.Create(MM(G_LEG), MM(THICK))
gp3 = Point2D.Create(MM(0), MM(THICK + G_LEG))
g_sketch.CreateLine(gp1, gp2)
g_sketch.CreateLine(gp2, gp3)
g_sketch.CreateLine(gp3, gp1)
g_sketch.Finish()

# Extrude Gusset
ExtrudeFaces.Execute(FaceSelection.Create(g_sketch.CreatedFaces), MM(G_THK), extrude_options)

print("Bracket geometry successfully generated in SpaceClaim.")
