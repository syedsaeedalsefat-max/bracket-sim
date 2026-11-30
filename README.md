# Bracket Sim — DME49A Group 06
> Small Cooling-Water Pump Support Bracket 3D Simulator

---

## Quick Start (Terminal Only)

Run everything directly in your terminal. No website downloads needed.

### 🪟 Windows (PowerShell or Command Prompt)

#### Step 1: Install Git & Node.js
Run either command in your terminal (or both together):
```powershell
winget install Git.Git
winget install OpenJS.NodeJS.LTS
```
*Or install both at once:*
```powershell
winget install Git.Git OpenJS.NodeJS.LTS
```
*(Close and reopen your terminal after this step).*

#### Step 2: Download & Enter Project
```powershell
git clone https://github.com/syedsaeedalsefat-max/bracket-sim.git
cd bracket-sim
```

*(Tip: If you do not have Git and want to download directly via PowerShell without installing Git, run:)*
```powershell
Invoke-WebRequest -Uri https://github.com/syedsaeedalsefat-max/bracket-sim/archive/refs/heads/main.zip -OutFile bracket-sim.zip
Expand-Archive -Path bracket-sim.zip -DestinationPath .
cd bracket-sim-main
```

#### Step 3: Install & Start
```powershell
npm install
npm run dev
```

#### Step 4: Open in Browser
Open: **http://localhost:5173** (or the port shown in terminal)

---

### 🍎 Mac (Terminal)

#### Step 1: Install Git & Node.js
```bash
brew install git node
```
*(Or if you don't have Homebrew: run `xcode-select --install` to install Git).*

#### Step 2: Download & Enter Project
```bash
git clone https://github.com/syedsaeedalsefat-max/bracket-sim.git
cd bracket-sim
```

#### Step 3: Install & Start
```bash
npm install
npm run dev
```

#### Step 4: Open in Browser
Open: **http://localhost:5173**

---

### 🐧 Linux (Ubuntu / Debian)

#### Step 1: Install Node.js & Git
```bash
sudo apt update && sudo apt install -y nodejs npm git
```

#### Step 2: Download & Enter Project
```bash
git clone https://github.com/syedsaeedalsefat-max/bracket-sim.git
cd bracket-sim
```

#### Step 3: Install & Start
```bash
npm install
npm run dev
```

#### Step 4: Open in Browser
Open: **http://localhost:5173**

---

## Stop the Programme
Press `Ctrl + C` in the terminal to stop.

---

## 🎬 Animated Presentation Video
You can watch the complete animated engineering presentation with synchronized voiceover narration, live 3D deformation, and audio:
- **In-App:** Click the **"Watch Animated Video"** button in the top navigation bar.
- **Standalone:** Double-click [`bracket-sim-animated-video.html`](bracket-sim-animated-video.html) to open it directly in any web browser without needing to run any server.
- **Video Export:** Use the **"Export WebM Video"** button inside the player to record and download the presentation as an HD video file.

---

## ⚠️ Academic Disclaimer
All analytical estimates and 3D visual deformations in this tool are for educational and comparative purposes. All formal engineering evidence submitted for assessment must originate from the team's own Ansys FEA runs.

---

## 🛠️ Running the Whole System in Ansys FEA Simulation

Complete ready-to-run Ansys files are provided in the [`ansys/`](ansys/) directory with full documentation in [**`ANSYS_SIMULATION_GUIDE.md`**](ANSYS_SIMULATION_GUIDE.md).

### 1. Available Simulation Files:
- **`ansys/bracket_baseline_simulation.mac`**: APDL macro for baseline bracket with automated 3-level mesh convergence (Coarse, Medium, Fine), reaction check ($\sum F_y = 1000\text{ N}$), and stress/deflection extraction.
- **`ansys/bracket_gusset_simulation.mac`**: APDL macro for the modified bracket with 60 mm triangular gusset.
- **`ansys/ansys_workbench_mechanical.py`**: Python script for automated execution inside Ansys Workbench Mechanical.
- **`ansys/spaceclaim_create_bracket.py`**: SpaceClaim CAD script for generating parametric 3D models.
- **`ansys/baseline_bracket.stl` & `ansys/modified_bracket_with_gusset.stl`**: Watertight 3D CAD files ready for immediate drag-and-drop into Ansys Workbench.

### 2. How to Run:
- **In Ansys Workbench (GUI):** Create a *Static Structural* project $\to$ Import `baseline_bracket.stl` $\to$ Set Rear Face to *Fixed Support* $\to$ Apply *1000 N Downward Force* to the tip patch $\to$ Solve.
- **In Ansys APDL (Batch):** Run `ansys241 -b -i ansys/bracket_baseline_simulation.mac -o results.out`.
- **In-App Integration:** In Section 4 of the web simulator, you can download the APDL scripts/CAD or click **"Load Ansys Benchmark"** to compare analytical results against our verified Ansys runs.

For step-by-step instructions, view the [**Ansys Simulation Guide (ANSYS_SIMULATION_GUIDE.md)**](ANSYS_SIMULATION_GUIDE.md).

---

## 📐 Governing Formulas

| Metric | Formula | Sanity Check (P=1000N, t=10mm, Steel) |
| :--- | :--- | :--- |
| **Root Moment (M)** | $M = P \times L$ | $200{,}000\text{ N}\cdot\text{mm}$ |
| **Second Moment (I)** | $I = \frac{b \cdot t^3}{12}$ | $10{,}000\text{ mm}^4$ |
| **Bending Stress** | $\sigma_{\text{bend}} = \frac{M \cdot (t/2)}{I}$ | $100.0\text{ MPa}$ |
| **Shear Stress** | $\tau = 1.5 \times \frac{P}{b \cdot t}$ | $1.25\text{ MPa}$ |
| **von Mises Stress** | $\sigma_{\text{vm}} = \sqrt{\sigma_{\text{bend}}^2 + 3\tau^2}$ | $100.02\text{ MPa}$ |
| **Tip Deflection** | $\delta = \frac{P \cdot L^3}{3EI}$ | $1.333\text{ mm}$ |
| **Factor of Safety** | $\text{FoS} = \frac{\sigma_y}{\sigma_{\text{vm}}}$ | $2.50$ (Target $\ge 2.0$) |
| **Mass** | $m = V \times 10^{-9} \times \rho$ | $3.20\text{ kg}$ |
| **Patch Pressure** | $p = \frac{P}{6000}$ | $0.167\text{ MPa}$ |
