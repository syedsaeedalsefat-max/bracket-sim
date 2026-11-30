import React, { useState, useEffect } from 'react';
import { ThreeDView } from './components/ThreeDView';
import { RightPanel } from './components/RightPanel';
import { ReportingSection } from './components/ReportingSection';
import {
  SimInputs,
  Material,
  MATERIALS,
  MeshRow,
  ModificationData,
  AiLogEntry,
  MemberContribution,
} from './types';
import { calculateAnalytical } from './analytical';
import { Anchor, Cpu, Compass, Film } from 'lucide-react';
import { AnimatedVideoModal } from './components/AnimatedVideoModal';

const DEFAULT_INPUTS: SimInputs = {
  load: 1000,
  thickness: 10,
  materialId: 'steel',
  gusset: false,
  gussetLeg: 60,
  deformationView: true,
  exaggeration: 100,
  stressTint: false,
};

const DEFAULT_MESH_ROWS: MeshRow[] = [
  { name: 'Coarse', elements: '', maxStress: '', maxDeflection: '' },
  { name: 'Medium', elements: '', maxStress: '', maxDeflection: '' },
  { name: 'Fine', elements: '', maxStress: '', maxDeflection: '' },
];

const DEFAULT_MOD_DATA: ModificationData = {
  maxStress: '',
  maxDeflection: '',
  fos: '',
  mass: '',
};

const DEFAULT_CONTEXT =
  'The bracket supports a 100 kg auxiliary cooling-water pump mounted in the ship engine room. Bending deflection can induce pump-motor shaft misalignment, leading to accelerated seal degradation, bearing vibration, and premature cooling failure under engine-room operating conditions.';

const DEFAULT_ASSUMPTIONS = `- Linear-elastic, small-deflection, static analysis only
- Isotropic steel, no residual stress
- Fixed support assumed over the entire rear face — this over-constrains the joint compared with a real bolted bracket
- No vibration, fatigue, corrosion, thermal effects, or ship motion
- Idealised perfect connection between plates — no weld or bolt modelling
- Peak stress at the re-entrant corner may be singular; the analytical estimate cannot capture this
- Analytical formulas ignore the flexibility of the vertical plate`;

const DEFAULT_AI_LOGS: AiLogEntry[] = [
  { tool: '', purpose: '', outputUsed: '', verification: '' },
  { tool: '', purpose: '', outputUsed: '', verification: '' },
  { tool: '', purpose: '', outputUsed: '', verification: '' },
  { tool: '', purpose: '', outputUsed: '', verification: '' },
];

const DEFAULT_CONTRIBUTIONS: MemberContribution[] = [
  {
    id: 'S1',
    role: 'Geometry & Modelling',
    workDone: '',
    reflection: '',
  },
  {
    id: 'S2',
    role: 'Simulation & Verification',
    workDone: '',
    reflection: '',
  },
  {
    id: 'S3',
    role: 'Animation & Communication',
    workDone: '',
    reflection: '',
  },
];

export function App() {
  const loadStorage = <T,>(key: string, fallback: T): T => {
    try {
      const saved = localStorage.getItem(`bracket_sim_${key}`);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  };

  const [inputs, setInputs] = useState<SimInputs>(() =>
    loadStorage('inputs', DEFAULT_INPUTS)
  );
  const [meshRows, setMeshRows] = useState<MeshRow[]>(() =>
    loadStorage('meshRows', DEFAULT_MESH_ROWS)
  );
  const [selectedMesh, setSelectedMesh] = useState<string>(() =>
    loadStorage('selectedMesh', 'Medium')
  );
  const [meshJustification, setMeshJustification] = useState<string>(() =>
    loadStorage('meshJustification', '')
  );
  const [measuredReaction, setMeasuredReaction] = useState<string>(() =>
    loadStorage('measuredReaction', '')
  );
  const [modData, setModData] = useState<ModificationData>(() =>
    loadStorage('modData', DEFAULT_MOD_DATA)
  );
  const [engineeringContext, setEngineeringContext] = useState<string>(() =>
    loadStorage('engineeringContext', DEFAULT_CONTEXT)
  );
  const [assumptions, setAssumptions] = useState<string>(() =>
    loadStorage('assumptions', DEFAULT_ASSUMPTIONS)
  );
  const [aiLogs, setAiLogs] = useState<AiLogEntry[]>(() =>
    loadStorage('aiLogs', DEFAULT_AI_LOGS)
  );
  const [contributions, setContributions] = useState<MemberContribution[]>(() =>
    loadStorage('contributions', DEFAULT_CONTRIBUTIONS)
  );
  const [isVideoModalOpen, setIsVideoModalOpen] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('bracket_sim_inputs', JSON.stringify(inputs));
  }, [inputs]);
  useEffect(() => {
    localStorage.setItem('bracket_sim_meshRows', JSON.stringify(meshRows));
  }, [meshRows]);
  useEffect(() => {
    localStorage.setItem('bracket_sim_selectedMesh', JSON.stringify(selectedMesh));
  }, [selectedMesh]);
  useEffect(() => {
    localStorage.setItem(
      'bracket_sim_meshJustification',
      JSON.stringify(meshJustification)
    );
  }, [meshJustification]);
  useEffect(() => {
    localStorage.setItem(
      'bracket_sim_measuredReaction',
      JSON.stringify(measuredReaction)
    );
  }, [measuredReaction]);
  useEffect(() => {
    localStorage.setItem('bracket_sim_modData', JSON.stringify(modData));
  }, [modData]);
  useEffect(() => {
    localStorage.setItem(
      'bracket_sim_engineeringContext',
      JSON.stringify(engineeringContext)
    );
  }, [engineeringContext]);
  useEffect(() => {
    localStorage.setItem('bracket_sim_assumptions', JSON.stringify(assumptions));
  }, [assumptions]);
  useEffect(() => {
    localStorage.setItem('bracket_sim_aiLogs', JSON.stringify(aiLogs));
  }, [aiLogs]);
  useEffect(() => {
    localStorage.setItem(
      'bracket_sim_contributions',
      JSON.stringify(contributions)
    );
  }, [contributions]);

  const currentMaterial: Material =
    MATERIALS[inputs.materialId] || MATERIALS.steel;

  const analyticalResults = React.useMemo(() => {
    return calculateAnalytical(
      inputs.load,
      inputs.thickness,
      currentMaterial,
      inputs.gusset,
      inputs.gussetLeg
    );
  }, [inputs.load, inputs.thickness, currentMaterial, inputs.gusset, inputs.gussetLeg]);

  const handleResetInputs = () => {
    setInputs(DEFAULT_INPUTS);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* =========================================================
          TOP BAR
          ========================================================= */}
      <header className="h-14 border-b border-slate-800 bg-slate-900/90 px-4 flex items-center justify-between select-none z-30 sticky top-0 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-600/20 border border-cyan-500/50 flex items-center justify-center text-cyan-400">
            <Anchor className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-2">
              <span>Bracket Sim</span>
              <span className="text-slate-400 font-normal">—</span>
              <span className="text-cyan-400 font-mono">DME49A Group 06</span>
            </h1>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Small Cooling-Water Pump Support Bracket
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsVideoModalOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 via-sky-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-lg shadow-cyan-900/30 border border-cyan-400/30 transition hover:scale-[1.02] active:scale-[0.98]"
          >
            <Film className="w-3.5 h-3.5" />
            <span>Watch Animated Video</span>
          </button>
          <div className="bg-slate-950 border border-slate-800 px-3 py-1 rounded text-xs font-mono text-slate-300 flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>Units: mm / N / MPa</span>
          </div>
          <div className="hidden md:flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1 rounded text-xs font-mono text-slate-300">
            <Cpu className="w-3.5 h-3.5 text-amber-400" />
            <span>FEA Case Study</span>
          </div>
        </div>
      </header>

      {/* =========================================================
          TWO-COLUMN MAIN SECTION
          Left column (~65%): 3D View (fixed height, stays visible)
          Right column (~35%): One scrolling panel
          ========================================================= */}
      <div className="flex flex-col lg:flex-row h-auto lg:h-[calc(100vh-3.5rem)] min-h-[640px] border-b border-slate-800">
        {/* Left Column: 3D View (~65%) */}
        <div className="w-full lg:w-[65%] h-[580px] lg:h-full relative flex-shrink-0">
          <ThreeDView
            inputs={inputs}
            material={currentMaterial}
            results={analyticalResults}
            onToggleDeformation={() =>
              setInputs((prev) => ({
                ...prev,
                deformationView: !prev.deformationView,
              }))
            }
            onExaggerationChange={(val) =>
              setInputs((prev) => ({ ...prev, exaggeration: val }))
            }
            onToggleStressTint={() =>
              setInputs((prev) => ({
                ...prev,
                stressTint: !prev.stressTint,
              }))
            }
          />
        </div>

        {/* Right Column: Scrolling Panel (~35%) */}
        <div className="w-full lg:w-[35%] h-[640px] lg:h-full overflow-hidden flex-1 border-t lg:border-t-0">
          <RightPanel
            inputs={inputs}
            setInputs={setInputs}
            material={currentMaterial}
            results={analyticalResults}
            onResetInputs={handleResetInputs}
            meshRows={meshRows}
            setMeshRows={setMeshRows}
            selectedMesh={selectedMesh}
            setSelectedMesh={setSelectedMesh}
            meshJustification={meshJustification}
            setMeshJustification={setMeshJustification}
            measuredReaction={measuredReaction}
            setMeasuredReaction={setMeasuredReaction}
            modData={modData}
            setModData={setModData}
            engineeringContext={engineeringContext}
            setEngineeringContext={setEngineeringContext}
            assumptions={assumptions}
            setAssumptions={setAssumptions}
          />
        </div>
      </div>

      {/* =========================================================
          SECTION 8 — REPORTING (FULL WIDTH, BELOW THE TWO COLUMNS)
          ========================================================= */}
      <ReportingSection
        inputs={inputs}
        material={currentMaterial}
        results={analyticalResults}
        meshRows={meshRows}
        selectedMesh={selectedMesh}
        meshJustification={meshJustification}
        measuredReaction={measuredReaction}
        modData={modData}
        engineeringContext={engineeringContext}
        assumptions={assumptions}
        aiLogs={aiLogs}
        setAiLogs={setAiLogs}
        contributions={contributions}
        setContributions={setContributions}
      />

      {/* Animated Video Presentation Modal */}
      <AnimatedVideoModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        inputs={inputs}
        material={currentMaterial}
        results={analyticalResults}
      />
    </div>
  );
}

export default App;
