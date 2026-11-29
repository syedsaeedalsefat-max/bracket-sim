import React from 'react';
import {
  FileText,
  Printer,
  Users,
  Bot,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import {
  SimInputs,
  Material,
  AnalyticalResults,
  MeshRow,
  ModificationData,
  AiLogEntry,
  MemberContribution,
} from '../types';

interface ReportingSectionProps {
  inputs: SimInputs;
  material: Material;
  results: AnalyticalResults;
  meshRows: MeshRow[];
  selectedMesh: string;
  meshJustification: string;
  measuredReaction: string;
  modData: ModificationData;
  engineeringContext: string;
  assumptions: string;
  // Section 8 States
  aiLogs: AiLogEntry[];
  setAiLogs: React.Dispatch<React.SetStateAction<AiLogEntry[]>>;
  contributions: MemberContribution[];
  setContributions: React.Dispatch<React.SetStateAction<MemberContribution[]>>;
}

export const ReportingSection: React.FC<ReportingSectionProps> = ({
  inputs,
  material,
  results,
  meshRows,
  selectedMesh,
  meshJustification,
  measuredReaction,
  modData,
  engineeringContext,
  assumptions,
  aiLogs,
  setAiLogs,
  contributions,
  setContributions,
}) => {
  // Export Report to printable HTML in a new tab
  const handleExportReport = () => {
    const fosPass = results.fos >= 2.0;
    const deltaPass = results.delta <= 1.0;

    const rMeas = parseFloat(measuredReaction);
    const pApplied = inputs.load;
    const reactionDiff = !isNaN(rMeas) ? Math.abs(rMeas - pApplied) : null;
    const reactionErrorPct =
      !isNaN(rMeas) && pApplied > 0 ? (reactionDiff! / pApplied) * 100 : null;
    const reactionPass = reactionErrorPct !== null && reactionErrorPct < 1.0;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked. Please allow pop-ups to open the export report.');
      return;
    }

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Bracket Sim — DME49A Group 06 Engineering Report</title>
  <style>
    @page { size: A4; margin: 15mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      line-height: 1.45;
      font-size: 11pt;
      margin: 0;
      padding: 10px;
    }
    .header-box {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 8px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .title { font-size: 18pt; font-weight: 800; margin: 0; }
    .subtitle { font-size: 12pt; color: #475569; margin: 2px 0 0 0; }
    .meta { font-size: 9pt; color: #64748b; text-align: right; font-family: monospace; }
    
    h2 {
      font-size: 12pt;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
      margin-top: 18px;
      margin-bottom: 8px;
      color: #1e293b;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0;
      font-size: 9.5pt;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 5px 8px;
      text-align: left;
    }
    th {
      background-color: #f1f5f9;
      font-weight: 600;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      font-weight: bold;
      border-radius: 4px;
      font-size: 9pt;
      font-family: monospace;
    }
    .badge-pass { background-color: #dcfce7; color: #15803d; border: 1px solid #86efac; }
    .badge-fail { background-color: #fee2e2; color: #b91c1c; border: 1px solid #fca5a5; }
    .card {
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      padding: 8px 12px;
      border-radius: 4px;
      margin-bottom: 8px;
    }
    .mono { font-family: monospace; }
    .footer {
      margin-top: 30px;
      border-top: 2px solid #0f172a;
      padding-top: 8px;
      font-size: 9pt;
      color: #475569;
      font-style: italic;
      text-align: center;
    }
    .print-btn {
      position: fixed;
      top: 15px;
      right: 15px;
      background: #0284c7;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: bold;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    }
    @media print {
      .print-btn { display: none; }
    }
  </style>
</head>
<body>
  <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>

  <div class="header-box">
    <div>
      <h1 class="title">Bracket Sim — DME49A Group 06</h1>
      <p class="subtitle">Small Cooling-Water Pump Support Bracket Case Study</p>
    </div>
    <div class="meta">
      <div>Units: mm / N / MPa</div>
      <div>Date: ${new Date().toLocaleDateString()}</div>
    </div>
  </div>

  <h2>1. Problem Context & Consequences</h2>
  <div class="card">
    <p style="margin: 0;">${engineeringContext || '<em>No specific context entered.</em>'}</p>
  </div>

  <div class="grid-2">
    <div>
      <h2>2. Simulation Inputs</h2>
      <table>
        <tr><th>Parameter</th><th>Value</th></tr>
        <tr><td>Vertical Load (P)</td><td class="mono">${inputs.load} N</td></tr>
        <tr><td>Plate Thickness (t)</td><td class="mono">${inputs.thickness} mm</td></tr>
        <tr><td>Material</td><td>${material.name}</td></tr>
        <tr><td>Young's Modulus (E)</td><td class="mono">${material.E} MPa</td></tr>
        <tr><td>Yield Strength (σy)</td><td class="mono">${material.yieldStrength} MPa</td></tr>
        <tr><td>Poisson's Ratio (ν)</td><td class="mono">${material.nu}</td></tr>
        <tr><td>Density (ρ)</td><td class="mono">${material.density} kg/m³</td></tr>
        <tr><td>Gusset Stiffener</td><td>${inputs.gusset ? `Active (Leg g = ${inputs.gussetLeg} mm)` : 'OFF'}</td></tr>
        <tr><td>Boundary Condition</td><td>Fixed face: 150 × 120 mm (rear)</td></tr>
        <tr><td>Load Application</td><td>50 × 120 mm patch at cantilever tip</td></tr>
      </table>
    </div>

    <div>
      <h2>3. Target Criteria Evaluation</h2>
      <div class="card">
        <div style="margin-bottom: 6px;">
          <strong>Factor of Safety (Target FoS ≥ 2.0):</strong>
          <span class="badge ${fosPass ? 'badge-pass' : 'badge-fail'}">${fosPass ? 'PASS' : 'FAIL'}</span>
          <span class="mono" style="margin-left: 6px;">FoS = ${results.fos.toFixed(2)}</span>
        </div>
        <div>
          <strong>Tip Deflection (Target δ ≤ 1.0 mm):</strong>
          <span class="badge ${deltaPass ? 'badge-pass' : 'badge-fail'}">${deltaPass ? 'PASS' : 'FAIL'}</span>
          <span class="mono" style="margin-left: 6px;">δ = ${results.delta.toFixed(3)} mm</span>
        </div>
      </div>

      <h2>4. Analytical Results (Cantilever Theory)</h2>
      <table>
        <tr><th>Metric</th><th>Formula</th><th>Computed Value</th></tr>
        <tr><td>Root Moment (M)</td><td class="mono">P × L</td><td class="mono">${results.M.toLocaleString()} N·mm (${(results.M / 1000).toFixed(1)} N·m)</td></tr>
        <tr><td>Second Moment (I)</td><td class="mono">b·t³ / 12</td><td class="mono">${results.I.toLocaleString()} mm⁴</td></tr>
        <tr><td>Bending Stress (σ_bend)</td><td class="mono">M·(t/2) / I</td><td class="mono">${results.sigma_bend.toFixed(1)} MPa</td></tr>
        <tr><td>Shear Stress (τ)</td><td class="mono">1.5·P / (b·t)</td><td class="mono">${results.tau.toFixed(2)} MPa</td></tr>
        <tr><td>von Mises Stress (σ_vm)</td><td class="mono">√(σ² + 3τ²)</td><td class="mono">${results.sigma_vm.toFixed(1)} MPa</td></tr>
        <tr><td>Tip Deflection (δ)</td><td class="mono">P·L³ / (3·E·I)</td><td class="mono">${results.delta.toFixed(3)} mm</td></tr>
        <tr><td>Calculated Mass (m)</td><td class="mono">V × ρ</td><td class="mono">${results.mass.toFixed(2)} kg</td></tr>
        <tr><td>Patch Pressure (p)</td><td class="mono">P / 6000</td><td class="mono">${results.pressure.toFixed(3)} MPa</td></tr>
      </table>
    </div>
  </div>

  <h2>5. Ansys Verification (Mesh Convergence & Reaction Check)</h2>
  <table>
    <thead>
      <tr>
        <th>Mesh Level</th>
        <th>Elements</th>
        <th>Max σ_vm (MPa)</th>
        <th>Max δ (mm)</th>
      </tr>
    </thead>
    <tbody>
      ${meshRows
        .map(
          (r) => `
        <tr>
          <td><strong>${r.name}</strong></td>
          <td class="mono">${r.elements || '—'}</td>
          <td class="mono">${r.maxStress || '—'}</td>
          <td class="mono">${r.maxDeflection || '—'}</td>
        </tr>`
        )
        .join('')}
    </tbody>
  </table>
  <p style="font-size: 9pt; margin: 4px 0;"><strong>Selected Mesh:</strong> ${selectedMesh} | <strong>Justification:</strong> ${meshJustification || 'None entered.'}</p>
  
  <div class="card" style="margin-top: 6px;">
    <strong>Vertical Reaction Force Verification:</strong>
    Applied Load: <span class="mono">${pApplied} N</span> | Measured Reaction: <span class="mono">${measuredReaction || '—'} N</span> | 
    Error: <span class="mono">${reactionErrorPct !== null ? reactionErrorPct.toFixed(3) + '%' : '—'}</span>
    <span class="badge ${reactionPass ? 'badge-pass' : 'badge-fail'}">${reactionPass ? 'PASS (< 1% Error)' : 'UNVERIFIED / FAIL'}</span>
    <div style="font-size: 8.5pt; color: #64748b; margin-top: 2px;">Formula: |R_meas − P| / P × 100%</div>
  </div>

  ${
    inputs.gusset
      ? `
  <h2>6. Modification Comparison (Triangular Gusset)</h2>
  <table>
    <tr><th>Metric</th><th>Original (Analytical)</th><th>Modified (Ansys)</th></tr>
    <tr><td>Max Stress (MPa)</td><td class="mono">${((inputs.load * 200 * (inputs.thickness / 2)) / ((120 * Math.pow(inputs.thickness, 3)) / 12)).toFixed(1)}</td><td class="mono">${modData.maxStress || '—'}</td></tr>
    <tr><td>Max Deformation (mm)</td><td class="mono">${((inputs.load * Math.pow(200, 3)) / (3 * material.E * ((120 * Math.pow(inputs.thickness, 3)) / 12))).toFixed(3)}</td><td class="mono">${modData.maxDeflection || '—'}</td></tr>
    <tr><td>FoS</td><td class="mono">${(material.yieldStrength / Math.sqrt(Math.pow((inputs.load * 200 * (inputs.thickness / 2)) / ((120 * Math.pow(inputs.thickness, 3)) / 12), 2) + 3 * Math.pow((1.5 * inputs.load) / (120 * inputs.thickness), 2))).toFixed(2)}</td><td class="mono">${modData.fos || '—'}</td></tr>
    <tr><td>Mass (kg)</td><td class="mono">${((200 * 120 * inputs.thickness + 150 * 120 * inputs.thickness - 120 * inputs.thickness * inputs.thickness) * 1e-9 * material.density).toFixed(2)}</td><td class="mono">${modData.mass || '—'}</td></tr>
  </table>
  <p style="font-size: 8.5pt; color: #475569; font-style: italic;">Trade-off: Gusset reduces span and root stress but adds mass, welding, and can restrict maintenance clearance.</p>
  `
      : ''
  }

  <h2>7. Engineering Assumptions & Limitations</h2>
  <div class="card" style="white-space: pre-line; font-size: 9pt; font-family: monospace;">
${assumptions}
  </div>

  <h2>8. Group AI-Use Log & Accountability</h2>
  <table>
    <thead>
      <tr>
        <th>Tool / Agent</th>
        <th>Intended Purpose</th>
        <th>Output Used</th>
        <th>Verification Method</th>
      </tr>
    </thead>
    <tbody>
      ${aiLogs
        .map(
          (l) => `
        <tr>
          <td>${l.tool || '—'}</td>
          <td>${l.purpose || '—'}</td>
          <td>${l.outputUsed || '—'}</td>
          <td>${l.verification || '—'}</td>
        </tr>`
        )
        .join('')}
    </tbody>
  </table>

  <h2>9. Member Contributions & Individual Reflections</h2>
  ${contributions
    .map(
      (c) => `
    <div class="card" style="margin-bottom: 8px;">
      <div style="font-weight: bold; margin-bottom: 4px;">${c.id} — ${c.role}</div>
      <div style="font-size: 9.5pt; margin-bottom: 4px;"><strong>Work done:</strong> ${c.workDone || '—'}</div>
      <div style="font-size: 9pt; color: #334155;"><strong>Individual Reflection:</strong> ${c.reflection || '—'}</div>
    </div>`
    )
    .join('')}

  <div class="footer">
    Analytical estimates for education and presentation. All engineering evidence must come from the team's own Ansys analysis.
  </div>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <section className="w-full bg-slate-900 border-t border-slate-800 p-4 md:p-6 shadow-inner text-slate-200">
      <div className="flex flex-wrap items-center justify-between pb-3 mb-4 border-b border-slate-800 gap-2">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold uppercase tracking-wider text-slate-100">
            8. Project Reporting & Coursework Documentation
          </h2>
        </div>
        <button
          onClick={handleExportReport}
          className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white font-medium px-4 py-2 rounded-lg shadow-md transition text-xs font-mono"
          title="Generate clean printable PDF/HTML report ready for assessment submission"
        >
          <Printer className="w-4 h-4" />
          Export Printable Report (PDF)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Block 1: AI-Use Log */}
        <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100 uppercase tracking-wide mb-2">
              <Bot className="w-4 h-4 text-purple-400" />
              1. AI-Use Log
            </div>
            <p className="text-[11px] text-slate-400 mb-2 font-sans">
              4 entries recorded and persisted to localStorage:
            </p>

            <div className="space-y-2">
              {aiLogs.map((log, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900/90 p-2 rounded border border-slate-800/80 space-y-1 text-xs font-mono"
                >
                  <div className="grid grid-cols-2 gap-1">
                    <input
                      type="text"
                      placeholder="Tool (e.g. Claude)"
                      value={log.tool}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAiLogs((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, tool: val } : item
                          )
                        );
                      }}
                      className="bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded px-1.5 py-0.5 text-[11px] text-slate-200"
                    />
                    <input
                      type="text"
                      placeholder="Purpose"
                      value={log.purpose}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAiLogs((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, purpose: val } : item
                          )
                        );
                      }}
                      className="bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded px-1.5 py-0.5 text-[11px] text-slate-200"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <input
                      type="text"
                      placeholder="Output used"
                      value={log.outputUsed}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAiLogs((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, outputUsed: val } : item
                          )
                        );
                      }}
                      className="bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded px-1.5 py-0.5 text-[11px] text-slate-200"
                    />
                    <input
                      type="text"
                      placeholder="Verification method"
                      value={log.verification}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAiLogs((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, verification: val } : item
                          )
                        );
                      }}
                      className="bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded px-1.5 py-0.5 text-[11px] text-slate-200"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Block 2: Contribution Record */}
        <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100 uppercase tracking-wide mb-2">
              <Users className="w-4 h-4 text-emerald-400" />
              2. Contribution Record
            </div>
            <p className="text-[11px] text-slate-400 mb-2 font-sans">
              Actual technical contribution per group member:
            </p>

            <div className="space-y-2">
              {contributions.map((c, idx) => (
                <div
                  key={c.id}
                  className="bg-slate-900/90 p-2 rounded border border-slate-800/80 space-y-1"
                >
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="font-bold text-cyan-300">{c.id}</span>
                    <span className="text-[10px] text-slate-400">{c.role}</span>
                  </div>
                  <textarea
                    rows={2}
                    value={c.workDone}
                    onChange={(e) => {
                      const val = e.target.value;
                      setContributions((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, workDone: val } : item
                        )
                      );
                    }}
                    placeholder={`What did ${c.id} actually do?`}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded p-1.5 text-xs text-slate-200 resize-none font-sans"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Block 3: Individual Reflection Prompts */}
        <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100 uppercase tracking-wide mb-2">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              3. Individual Reflection
            </div>
            <p className="text-[11px] text-slate-400 mb-2 font-sans">
              Main contribution / Problem encountered / How checked / AI used:
            </p>

            <div className="space-y-2">
              {contributions.map((c, idx) => (
                <div
                  key={c.id}
                  className="bg-slate-900/90 p-2 rounded border border-slate-800/80 space-y-1"
                >
                  <div className="text-xs font-mono font-bold text-amber-300">
                    {c.id} Reflection
                  </div>
                  <textarea
                    rows={2}
                    value={c.reflection}
                    onChange={(e) => {
                      const val = e.target.value;
                      setContributions((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, reflection: val } : item
                        )
                      );
                    }}
                    placeholder="Main contribution / Problem encountered / How it was checked / How AI was used and verified..."
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded p-1.5 text-xs text-slate-200 resize-none font-sans"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Block 4: Export Summary & Verification Notice */}
        <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100 uppercase tracking-wide mb-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              4. Export & Submission
            </div>
            <p className="text-[11px] text-slate-400 mb-3 font-sans leading-relaxed">
              Compile all live 3D parameters, analytical formulas, typed Ansys verification numbers, AI logs, and member reflections into a formatted document.
            </p>

            <div className="bg-slate-900/80 border border-slate-800 p-2.5 rounded text-xs space-y-2 mb-3">
              <div className="flex justify-between text-slate-400 font-mono text-[11px]">
                <span>Status:</span>
                <span className="text-emerald-400 font-semibold">Ready to export</span>
              </div>
              <div className="flex justify-between text-slate-400 font-mono text-[11px]">
                <span>Format:</span>
                <span className="text-slate-200">Printable HTML / PDF</span>
              </div>
              <div className="flex justify-between text-slate-400 font-mono text-[11px]">
                <span>localStorage:</span>
                <span className="text-cyan-400">All data autosaved</span>
              </div>
            </div>

            <button
              onClick={handleExportReport}
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 shadow-lg transition text-xs font-mono"
            >
              <Printer className="w-4 h-4" />
              Generate Official Report
            </button>
          </div>

          <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400 italic text-center font-sans">
            "Analytical estimates for education and presentation. All engineering evidence must come from the team's own Ansys analysis."
          </div>
        </div>
      </div>
    </section>
  );
};
