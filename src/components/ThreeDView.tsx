import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, GizmoHelper, GizmoViewport, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Camera } from 'lucide-react';
import { Material, SimInputs, AnalyticalResults } from '../types';
import { CONSTANTS } from '../analytical';

interface ThreeDViewProps {
  inputs: SimInputs;
  material: Material;
  results: AnalyticalResults;
  onToggleDeformation: () => void;
  onExaggerationChange: (val: number) => void;
  onToggleStressTint: () => void;
}

// Convert mm to 3D scene units (scale factor: 100mm = 1 unit)
const SCALE = 0.01;

// Hatching texture for fixed boundary face
function createHatchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1e3a8a'; // Deep navy blue
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = '#60a5fa'; // Light blue hatching lines
  ctx.lineWidth = 5;
  for (let i = -128; i < 256; i += 20) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 3);
  return texture;
}

// Animated Load Arrows Component
function AnimatedLoadArrows({
  t,
  load,
  bendingOffsetTip,
  deformationView,
}: {
  t: number;
  load: number;
  bendingOffsetTip: number;
  deformationView: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  
  // Calculate arrow length based on load (0 to 3000 N -> 0.15 to 0.65 units)
  const arrowLength = Math.max(0.15, Math.min(0.65, (load / 1000) * 0.3));
  
  // 8 arrows in a 2x4 grid on the load patch (last 50mm, X: 150 to 200mm, full width Z: -60 to +60mm)
  const arrowPositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    const xCoords = [162.5 * SCALE, 187.5 * SCALE];
    const zCoords = [-45 * SCALE, -15 * SCALE, 15 * SCALE, 45 * SCALE];
    for (const x of xCoords) {
      for (const z of zCoords) {
        positions.push([x, t * SCALE, z]);
      }
    }
    return positions;
  }, [t]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();
    // Subtle downward pulse animation
    const pulse = Math.sin(time * 3.5) * 0.02;
    groupRef.current.position.y = pulse;
  });

  return (
    <group ref={groupRef}>
      {arrowPositions.map((pos, idx) => {
        const yBase = pos[1] - (deformationView ? bendingOffsetTip : 0);
        return (
          <group key={idx} position={[pos[0], yBase, pos[2]]}>
            {/* Arrow Stem */}
            <mesh position={[0, arrowLength / 2, 0]}>
              <cylinderGeometry args={[0.012, 0.012, arrowLength, 12]} />
              <meshStandardMaterial
                color="#f97316"
                roughness={0.3}
                metalness={0.2}
                emissive="#ea580c"
                emissiveIntensity={0.3}
              />
            </mesh>
            {/* Arrow Cone Head pointing downwards */}
            <mesh position={[0, 0.03, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.035, 0.07, 16]} />
              <meshStandardMaterial
                color="#ea580c"
                roughness={0.2}
                metalness={0.3}
                emissive="#f97316"
                emissiveIntensity={0.5}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// Bending L-Bracket Solid Body
function BracketGeometry({
  t,
  load,
  gusset,
  gussetLeg,
  deformationView,
  exaggeration,
  delta,
  stressTint,
}: {
  t: number;
  load: number;
  gusset: boolean;
  gussetLeg: number;
  deformationView: boolean;
  exaggeration: number;
  delta: number;
  stressTint: boolean;
}) {
  const L = CONSTANTS.L_ORIGINAL * SCALE; // 2.0 units
  const H = CONSTANTS.H_VERTICAL * SCALE;   // 1.5 units
  const W = CONSTANTS.WIDTH * SCALE;        // 1.2 units
  const th = t * SCALE;                    // e.g. 0.1 units
  const g = gussetLeg * SCALE;             // e.g. 0.6 units

  // Real or exaggerated deflection magnitude in scene units (scaled to look realistic)
  // Max visually clamped so it doesn't shoot through the bottom
  const visualDeflection = deformationView ? Math.min(1.2, (delta * exaggeration) * SCALE * 0.5) : 0;

  // Hatch texture memoized
  const hatchTexture = useMemo(() => createHatchTexture(), []);

  // Compute smooth deflection curve for horizontal arm: v(x) = delta * (3*(x/L)^2 - (x/L)^3)/2
  const getDisplacement = (x: number) => {
    if (!deformationView || visualDeflection === 0) return 0;
    const xNorm = Math.max(0, Math.min(1, (x - th) / (L - th)));
    const shape = (3 * Math.pow(xNorm, 2) - Math.pow(xNorm, 3)) / 2;
    return -visualDeflection * shape;
  };

  // Build segmented horizontal arm to allow smooth bending and stress coloring
  const horizontalSegments = 30;
  const horizontalGeom = useMemo(() => {
    const geom = new THREE.BoxGeometry(L - th, th, W, horizontalSegments, 1, 1);
    geom.translate((L - th) / 2, th / 2, 0);

    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);

      // Apply vertical bending offset
      const dy = getDisplacement(th + vx);
      pos.setY(i, vy + dy);

      // Compute stress tint (Red at root x=0, Green at tip x=L-th)
      const ratio = 1 - (vx / (L - th));
      if (stressTint) {
        const r = Math.min(1, Math.max(0, ratio * 1.5));
        const gCol = Math.min(1, Math.max(0, 1 - ratio * 0.8));
        const bCol = 0.15;
        colors[i * 3] = r;
        colors[i * 3 + 1] = gCol;
        colors[i * 3 + 2] = bCol;
      } else {
        // Standard light grey steel
        colors[i * 3] = 0.82;
        colors[i * 3 + 1] = 0.85;
        colors[i * 3 + 2] = 0.88;
      }
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, [th, L, W, visualDeflection, deformationView, stressTint]);

  // Load patch geometry (last 50mm, from L - 50mm to L)
  const patchLength = CONSTANTS.LOAD_PATCH_LENGTH * SCALE; // 0.5 units
  const patchGeom = useMemo(() => {
    const geom = new THREE.BoxGeometry(patchLength, 0.006, W, 10, 1, 1);
    geom.translate(patchLength / 2, 0.003, 0);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const dy = getDisplacement(L - patchLength + vx);
      pos.setY(i, vy + dy);
    }
    geom.computeVertexNormals();
    return geom;
  }, [th, L, W, patchLength, visualDeflection, deformationView]);

  // Gusset Plate Geometry (triangular rib of thickness th connecting vertical & horizontal arms)
  const gussetGeom = useMemo(() => {
    if (!gusset) return null;
    const shape = new THREE.Shape();
    shape.moveTo(th, th);
    shape.lineTo(th + g, th);
    shape.lineTo(th, th + g);
    shape.closePath();

    const extrudeSettings = {
      steps: 1,
      depth: th,
      bevelEnabled: false,
    };
    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.translate(0, 0, -th / 2);

    if (deformationView && visualDeflection > 0) {
      const pos = geom.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        if (vx > th) {
          const dy = getDisplacement(vx);
          pos.setY(i, vy + dy);
        }
      }
      geom.computeVertexNormals();
    }
    return geom;
  }, [gusset, th, g, visualDeflection, deformationView]);

  return (
    <group>
      {/* 1. Vertical Plate (Fixed rigid body from y=0 to y=H, x=0 to x=th) */}
      <mesh position={[th / 2, H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[th, H, W]} />
        <meshStandardMaterial
          color="#cbd5e1"
          roughness={0.4}
          metalness={0.5}
        />
      </mesh>

      {/* 2. FIXED FACE: Entire rear face of vertical plate at X = 0 (size H x W) */}
      <mesh position={[-0.002, H / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial
          map={hatchTexture}
          roughness={0.5}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Fixed Face label in 3D */}
      <Html position={[-0.15, H / 2, 0]} center>
        <div className="bg-blue-900/90 border border-blue-400 text-blue-100 text-[11px] px-2 py-1 rounded shadow-lg backdrop-blur-sm whitespace-nowrap font-mono select-none pointer-events-none text-center">
          <div className="font-bold flex items-center gap-1 justify-center">
            ⚓ FIXED — entire rear face
          </div>
          <div className="text-[9px] text-blue-200">150 × 120 mm constrained</div>
        </div>
      </Html>

      {/* 3. Horizontal Plate (Projecting from x=th to x=L, y=0 to y=th) */}
      <mesh geometry={horizontalGeom} position={[th, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.45}
          metalness={0.45}
        />
      </mesh>

      {/* 4. LOAD PATCH: Last 50 mm, full width (120 mm), bright orange highlight */}
      <mesh geometry={patchGeom} position={[L - patchLength, th, 0]}>
        <meshStandardMaterial
          color="#f97316"
          roughness={0.3}
          metalness={0.1}
          emissive="#c2410c"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Load Patch 3D Label */}
      <Html
        position={[L - patchLength / 2, th - (deformationView ? visualDeflection : 0) + 0.18, 0]}
        center
      >
        <div className="bg-orange-950/90 border border-orange-500 text-orange-200 text-[11px] px-2.5 py-1 rounded-md shadow-xl backdrop-blur-sm font-mono whitespace-nowrap pointer-events-none text-center">
          <div className="font-bold text-orange-300">LOAD PATCH 50 × 120 mm</div>
          <div className="text-[10px] text-orange-400">P = {load} N downward</div>
        </div>
      </Html>

      {/* 5. Gusset Plate (when ON) */}
      {gusset && gussetGeom && (
        <mesh geometry={gussetGeom} castShadow receiveShadow>
          <meshStandardMaterial
            color="#94a3b8"
            roughness={0.35}
            metalness={0.6}
          />
        </mesh>
      )}

      {/* 6. Animated Load Arrows */}
      <AnimatedLoadArrows
        t={t}
        load={load}
        bendingOffsetTip={visualDeflection}
        deformationView={deformationView}
      />

      {/* Dimension Lines & Labels */}
      {/* 200 mm Horizontal Projection */}
      <Html position={[L / 2, -0.2, W / 2 + 0.05]} center>
        <div className="bg-slate-900/85 border border-slate-700 text-cyan-400 font-mono text-[10px] px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap">
          ↔ 200 mm projection
        </div>
      </Html>

      {/* 150 mm Vertical Height */}
      <Html position={[th + 0.15, H / 2, W / 2 + 0.05]} center>
        <div className="bg-slate-900/85 border border-slate-700 text-cyan-400 font-mono text-[10px] px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap">
          ↕ 150 mm height
        </div>
      </Html>

      {/* 120 mm Width */}
      <Html position={[th, H + 0.12, 0]} center>
        <div className="bg-slate-900/85 border border-slate-700 text-cyan-400 font-mono text-[10px] px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap">
          ⤢ 120 mm width
        </div>
      </Html>

      {/* 10 mm Thickness */}
      <Html position={[th / 2, -0.08, -W / 2 - 0.05]} center>
        <div className="bg-slate-900/85 border border-slate-700 text-emerald-400 font-mono text-[10px] px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap">
          t = {t} mm
        </div>
      </Html>

      {/* 50 mm Load Patch Length */}
      <Html position={[L - patchLength / 2, -0.08, W / 2 + 0.05]} center>
        <div className="bg-slate-900/85 border border-slate-700 text-orange-400 font-mono text-[10px] px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap">
          50 mm patch
        </div>
      </Html>
    </group>
  );
}

// Camera View Controller
function CameraController({
  viewPreset,
  controlsRef,
}: {
  viewPreset: 'iso' | 'front' | 'side' | 'top' | null;
  controlsRef: React.RefObject<any>;
}) {
  const { camera } = useThree();

  useEffect(() => {
    if (!viewPreset) return;
    const target = new THREE.Vector3(0, 0.2, 0);

    if (viewPreset === 'iso') {
      camera.position.set(3.2, 2.0, 3.2);
    } else if (viewPreset === 'front') {
      camera.position.set(3.8, 0.2, 0);
    } else if (viewPreset === 'side') {
      camera.position.set(0, 0.2, 3.8);
    } else if (viewPreset === 'top') {
      camera.position.set(0, 4.4, 0.001);
    }
    camera.lookAt(target);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0.2, 0);
      controlsRef.current.update();
    }
  }, [viewPreset, camera, controlsRef]);

  return null;
}

export const ThreeDView: React.FC<ThreeDViewProps> = ({
  inputs,
  material,
  results,
  onToggleDeformation,
  onExaggerationChange,
  onToggleStressTint,
}) => {
  const controlsRef = useRef<any>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [viewPreset, setViewPreset] = React.useState<'iso' | 'front' | 'side' | 'top' | null>('iso');

  const handleView = (preset: 'iso' | 'front' | 'side' | 'top') => {
    setViewPreset(preset);
    setTimeout(() => setViewPreset(null), 50);
  };

  const handleScreenshot = () => {
    const canvas = canvasContainerRef.current?.querySelector('canvas');
    if (!canvas) return;

    const offscreen = document.createElement('canvas');
    offscreen.width = canvas.width;
    offscreen.height = canvas.height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(canvas, 0, 0);

    const bannerText = "ILLUSTRATION — not an FEA result";
    const subText = `Bracket Sim | P = ${inputs.load} N | t = ${inputs.thickness} mm | ${material.name}`;
    
    ctx.save();
    ctx.font = 'bold 22px system-ui, sans-serif';
    const textWidth = ctx.measureText(bannerText).width;
    const boxW = Math.max(textWidth + 40, 420);
    const boxH = 65;
    const pad = 24;
    const x = offscreen.width - boxW - pad;
    const y = offscreen.height - boxH - pad;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.roundRect ? ctx.roundRect(x, y, boxW, boxH, 8) : ctx.rect(x, y, boxW, boxH);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.fillText(bannerText, x + 20, y + 28);

    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(subText, x + 20, y + 50);
    ctx.restore();

    const link = document.createElement('a');
    link.download = `bracket_sim_${inputs.load}N_${inputs.thickness}mm.png`;
    link.href = offscreen.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="relative w-full h-full min-h-[580px] bg-slate-950 overflow-hidden select-none border-r border-slate-800">
      {/* 3D Canvas Container filling the entire left column */}
      <div ref={canvasContainerRef} className="absolute inset-0 w-full h-full">
        <Canvas
          gl={{ preserveDrawingBuffer: true, antialias: true }}
          camera={{ position: [3.2, 2.0, 3.2], fov: 45, near: 0.1, far: 50 }}
          style={{ width: '100%', height: '100%', display: 'block' }}
          className="w-full h-full bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950"
        >
          <ambientLight intensity={0.9} />
          <directionalLight position={[5, 8, 5]} intensity={1.6} castShadow />
          <directionalLight position={[-4, 4, -4]} intensity={0.7} />
          <pointLight position={[0, -2, 2]} intensity={0.4} />

          <OrbitControls
            ref={controlsRef}
            makeDefault
            minDistance={0.8}
            maxDistance={10}
            dampingFactor={0.08}
            target={[0, 0.2, 0]}
          />

          <CameraController viewPreset={viewPreset} controlsRef={controlsRef} />

          {/* Model group centered at [ -1.0, -0.4, 0 ] so rotation is centered */}
          <group position={[-1.0, -0.4, 0]}>
            <BracketGeometry
              t={inputs.thickness}
              load={inputs.load}
              gusset={inputs.gusset}
              gussetLeg={inputs.gussetLeg}
              deformationView={inputs.deformationView}
              exaggeration={inputs.exaggeration}
              delta={results.delta}
              stressTint={inputs.stressTint}
            />
          </group>

          {/* Ground Grid positioned below the bracket */}
          <Grid
            position={[0, -1.2, 0]}
            args={[8, 8]}
            cellSize={0.25}
            cellThickness={0.7}
            cellColor="#1e293b"
            sectionSize={1.0}
            sectionThickness={1.2}
            sectionColor="#334155"
            fadeDistance={8}
            fadeStrength={1.5}
          />

          {/* Triad Gizmo in corner */}
          <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
            <GizmoViewport
              axisColors={['#ef4444', '#22c55e', '#3b82f6']}
              labelColor="#ffffff"
            />
          </GizmoHelper>
        </Canvas>

        {/* Permanent On-Screen Caption for Deformation */}
        {inputs.deformationView && (
          <div className="absolute top-4 left-4 z-20 bg-slate-900/90 border border-amber-500/80 text-amber-300 px-3 py-1.5 rounded-md shadow-xl backdrop-blur-md text-xs font-mono flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
            <span>
              Deformation exaggerated <strong>×{inputs.exaggeration}</strong> — static result, not vibration
            </span>
          </div>
        )}

        {/* Mandatory On-Screen Caption for Stress Contour */}
        {inputs.stressTint && (
          <div className="absolute top-14 left-4 z-20 bg-rose-950/90 border border-rose-500 text-rose-200 px-3 py-1.5 rounded-md shadow-xl backdrop-blur-md text-xs font-mono flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            <span>Illustrative estimate — not an Ansys contour</span>
          </div>
        )}

        {/* View Angle Preset Buttons */}
        <div className="absolute top-4 right-4 z-20 flex flex-wrap gap-1.5 bg-slate-900/80 border border-slate-700/80 p-1.5 rounded-lg shadow-lg backdrop-blur-md">
          <button
            onClick={() => handleView('iso')}
            className="px-2.5 py-1 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            Isometric
          </button>
          <button
            onClick={() => handleView('front')}
            className="px-2.5 py-1 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            Front
          </button>
          <button
            onClick={() => handleView('side')}
            className="px-2.5 py-1 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            Side
          </button>
          <button
            onClick={() => handleView('top')}
            className="px-2.5 py-1 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            Top
          </button>
          <button
            onClick={handleScreenshot}
            className="px-2.5 py-1 text-xs font-medium rounded bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1 shadow-sm transition"
            title="Export high-res illustration PNG with required watermark"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Screenshot</span>
          </button>
        </div>

        {/* Quick 3D Overlays Footer inside Canvas */}
        <div className="absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-2 bg-slate-900/90 border border-slate-800 px-3 py-2 rounded-lg text-xs font-mono text-slate-300 backdrop-blur-md shadow-lg">
          <label className="flex items-center gap-2 cursor-pointer hover:text-white transition">
            <input
              type="checkbox"
              checked={inputs.deformationView}
              onChange={onToggleDeformation}
              className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
            />
            <span className="font-semibold text-cyan-400">Deformed Shape</span>
          </label>

          {inputs.deformationView && (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-700">
              <span className="text-[11px] text-slate-400">Scale:</span>
              <input
                type="range"
                min="1"
                max="200"
                value={inputs.exaggeration}
                onChange={(e) => onExaggerationChange(Number(e.target.value))}
                className="w-24 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <span className="text-cyan-300 text-[11px] font-bold w-10">
                {inputs.exaggeration}×
              </span>
            </div>
          )}

          <div className="h-4 w-px bg-slate-700 mx-1"></div>

          <label className="flex items-center gap-2 cursor-pointer hover:text-white transition">
            <input
              type="checkbox"
              checked={inputs.stressTint}
              onChange={onToggleStressTint}
              className="rounded bg-slate-800 border-slate-700 text-rose-500 focus:ring-0"
            />
            <span className="text-rose-400">Stress Tint</span>
          </label>
        </div>
      </div>
    </div>
  );
};
