import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  SkipBack,
  SkipForward,
  Download,
  X,
  Film,
  Sparkles,
  Gauge,
  Sliders,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { SimInputs, Material, AnalyticalResults } from '../types';

interface AnimatedVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  inputs: SimInputs;
  material: Material;
  results: AnalyticalResults;
}

interface Scene {
  id: number;
  title: string;
  duration: number; // in seconds
  narration: string;
  category: string;
}

const SCENES: Scene[] = [
  {
    id: 1,
    category: 'PROJECT OVERVIEW',
    title: 'Small Cooling-Water Pump Support Bracket',
    duration: 9,
    narration:
      'Welcome to DME49A Group 06. This project investigates the structural mechanics, deflection limits, and finite element verification of a small cooling-water pump support bracket.',
  },
  {
    id: 2,
    category: 'ENGINEERING CONTEXT',
    title: 'Marine Engine Room & Misalignment Hazard',
    duration: 10,
    narration:
      'In a ship engine room, the bracket supports a 100-kilogram auxiliary cooling pump under continuous vibration. Excessive cantilever deflection causes shaft misalignment between the pump and motor, leading to bearing vibration and seal failure.',
  },
  {
    id: 3,
    category: 'BASELINE GEOMETRY',
    title: 'Dimensions & Boundary Constraints',
    duration: 10,
    narration:
      'The baseline bracket is an L-shaped cantilever: 200 millimeters horizontal projection, 150 millimeters vertical mounting leg, 120 millimeters wide, and 10 millimeters uniform thickness. The rear face is fully fixed, and a 1000 Newton downward load acts on the tip patch.',
  },
  {
    id: 4,
    category: 'ANALYTICAL MECHANICS',
    title: 'Governing Equations & Baseline Predictions',
    duration: 11,
    narration:
      'Using classical Euler-Bernoulli beam theory: the root bending moment is 200 Newton meters, yielding 100 megapascals bending stress and a von Mises stress of 100.02 megapascals. For structural steel, the factor of safety is 2.50.',
  },
  {
    id: 5,
    category: 'CRITICAL DEFLECTION',
    title: 'The Shaft Alignment Threshold Warning',
    duration: 10,
    narration:
      'Although the factor of safety exceeds our target of 2.0, the analytical tip deflection is 1.33 millimeters. This exceeds our strict 1.0 millimeter shaft alignment tolerance! A redesign is essential to prevent operational failure.',
  },
  {
    id: 6,
    category: 'DESIGN MODIFICATION',
    title: 'Triangular Gusset Stiffener Optimization',
    duration: 11,
    narration:
      'To solve this, Group 06 introduces a 60 millimeter triangular gusset stiffener. The gusset reduces the effective cantilever span from 200 to 140 millimeters, slashing bending stress by 30 percent and reducing tip deflection to just 0.457 millimeters.',
  },
  {
    id: 7,
    category: 'FEA VERIFICATION',
    title: 'Mesh Convergence & Singularity Awareness',
    duration: 11,
    narration:
      'Finite element verification evaluates coarse, medium, and fine meshes. We verify static equilibrium where reaction force matches the 1000 Newton load, while recognizing that the sharp 90-degree internal corner exhibits stress singularity without a fillet.',
  },
  {
    id: 8,
    category: 'SUMMARY & DELIVERABLES',
    title: 'Engineering Conclusions & Group Deliverables',
    duration: 10,
    narration:
      'In conclusion, the gusset modification safely satisfies both the factor of safety requirement and the 1.0 millimeter deflection limit. Group 06 has integrated geometry modelling, FEA simulation, and technical communication into this comprehensive 3D simulator.',
  },
];

export const AnimatedVideoModal: React.FC<AnimatedVideoModalProps> = ({
  isOpen,
  onClose,
  inputs,
  material,
  results,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentSceneIdx, setCurrentSceneIdx] = useState<number>(0);
  const [sceneProgress, setSceneProgress] = useState<number>(0); // 0 to 1
  const [totalTime, setTotalTime] = useState<number>(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(true);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordProgress, setRecordProgress] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const synthVoiceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Calculate total presentation duration
  const totalDuration = SCENES.reduce((acc, s) => acc + s.duration, 0);

  // Synthesize background techno-ambient score
  const playSoundEffect = useCallback(
    (type: 'whoosh' | 'ping' | 'bass' | 'chord') => {
      if (!isAudioEnabled) return;
      try {
        if (!audioCtxRef.current) {
          const AudioContextClass =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
              .webkitAudioContext;
          audioCtxRef.current = new AudioContextClass();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        if (type === 'whoosh') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(180, now);
          osc.frequency.exponentialRampToValueAtTime(600, now + 0.25);
          osc.frequency.exponentialRampToValueAtTime(80, now + 0.5);
          gain.gain.setValueAtTime(0.01, now);
          gain.gain.linearRampToValueAtTime(0.12, now + 0.2);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.55);
        } else if (type === 'ping') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.exponentialRampToValueAtTime(1760, now + 0.1);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.4);
        } else if (type === 'bass') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(95, now);
          osc.frequency.exponentialRampToValueAtTime(45, now + 0.6);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.7);
        }
      } catch {
        // AudioContext not allowed or not ready
      }
    },
    [isAudioEnabled]
  );

  // Trigger speech synthesis narration for the current scene
  const speakCurrentScene = useCallback(
    (sceneIdx: number) => {
      if (!isVoiceEnabled || typeof window === 'undefined' || !window.speechSynthesis)
        return;
      window.speechSynthesis.cancel();
      const scene = SCENES[sceneIdx];
      if (!scene) return;

      const utterance = new SpeechSynthesisUtterance(scene.narration);
      utterance.rate = 1.05 * playbackSpeed;
      utterance.pitch = 1.0;

      // Select natural English voice if available
      const voices = window.speechSynthesis.getVoices();
      const englishVoice =
        voices.find(
          (v) =>
            v.lang.startsWith('en') &&
            (v.name.includes('Natural') ||
              v.name.includes('Google') ||
              v.name.includes('Samantha') ||
              v.name.includes('David'))
        ) || voices.find((v) => v.lang.startsWith('en'));

      if (englishVoice) {
        utterance.voice = englishVoice;
      }

      synthVoiceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [isVoiceEnabled, playbackSpeed]
  );

  // Stop voice when unmounting or switching
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Sync speech on scene change
  useEffect(() => {
    if (isOpen && isPlaying) {
      speakCurrentScene(currentSceneIdx);
      playSoundEffect('whoosh');
    } else {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    }
  }, [currentSceneIdx, isOpen, isPlaying, speakCurrentScene, playSoundEffect]);

  // Main animation timer loop
  useEffect(() => {
    if (!isOpen || !isPlaying) return;

    let animId: number;
    let lastTime = performance.now();

    const tick = (currentTime: number) => {
      const delta = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      const currentScene = SCENES[currentSceneIdx];
      const sceneDur = currentScene ? currentScene.duration : 10;
      const advance = (delta * playbackSpeed) / sceneDur;

      setSceneProgress((prev) => {
        const next = prev + advance;
        if (next >= 1) {
          // Advance to next scene
          if (currentSceneIdx < SCENES.length - 1) {
            setCurrentSceneIdx((c) => c + 1);
            return 0;
          } else {
            // End of presentation
            setIsPlaying(false);
            return 1;
          }
        }
        return next;
      });

      setTotalTime((t) => t + delta * playbackSpeed);
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isOpen, isPlaying, currentSceneIdx, playbackSpeed]);

  // Render high-definition dynamic canvas visuals
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fixed 1920x1080 canvas resolution for cinema clarity
    const width = 1920;
    const height = 1080;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const t = totalTime;
    const scene = SCENES[currentSceneIdx] || SCENES[0];
    const p = sceneProgress;

    // 1. Background gradient & isometric grid
    ctx.fillStyle = '#030712'; // Slate 950 deep dark
    ctx.fillRect(0, 0, width, height);

    // Subtle technological grid pattern
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
    ctx.lineWidth = 1;
    const gridSize = 60;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Floating ambient glowing particles
    const numParticles = 24;
    for (let i = 0; i < numParticles; i++) {
      const px = ((i * 137.5 + t * 25) % width);
      const py = ((i * 93.3 + Math.sin(t * 0.8 + i) * 60 + height) % height);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(6, 182, 212, 0.25)' : 'rgba(249, 115, 22, 0.2)';
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    // Top Cinematic Header HUD
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, 0, width, 110);
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 110);
    ctx.lineTo(width, 110);
    ctx.stroke();

    // Project Brand Title
    ctx.font = 'bold 32px ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('BRACKET SIM — DME49A GROUP 06', 70, 52);

    ctx.font = '18px monospace';
    ctx.fillStyle = '#06b6d4'; // Cyan
    ctx.fillText('Small Cooling-Water Pump Support Bracket 3D Simulator', 70, 85);

    // Scene Badge on Top Right
    const badgeText = `${scene.category}  |  SCENE 0${scene.id} / 08`;
    ctx.font = 'bold 16px monospace';
    const badgeWidth = ctx.measureText(badgeText).width + 36;
    ctx.fillStyle = 'rgba(6, 182, 212, 0.12)';
    ctx.fillRect(width - 70 - badgeWidth, 35, badgeWidth, 42);
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(width - 70 - badgeWidth, 35, badgeWidth, 42);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(badgeText, width - 70 - badgeWidth + 18, 62);

    // ==========================================
    // DRAW DYNAMIC SCENE VISUALS (CENTER STAGE)
    // ==========================================

    const draw3DBracket = (
      hasGusset: boolean,
      exaggerateDeflect: boolean,
      showStress: boolean,
      loadActive: boolean
    ) => {
      ctx.save();
      // Center position for 3D isometric bracket
      const ox = width * 0.42;
      const oy = height * 0.56;

      // Isometric projection angles
      const isoAngle = Math.PI / 6; // 30 deg
      const cosA = Math.cos(isoAngle);
      const sinA = Math.sin(isoAngle);

      // Helper function to project 3D mm (x: along horizontal, y: vertical up, z: depth width)
      const project = (x: number, y: number, z: number, dy = 0) => {
        // x goes bottom-right, z goes bottom-left, y goes straight up
        const px = ox + (x * cosA - z * cosA) * 2.2;
        const py = oy + (x * sinA + z * sinA - (y + dy)) * 2.2;
        return { px, py };
      };

      const L = 200; // mm
      const H = 150; // mm
      const W = 120; // mm
      const tPlate = 10; // mm
      const g = 60; // mm gusset leg

      // Deflection curve calculation along horizontal plate (x from 0 to L)
      const getDeflection = (x: number) => {
        if (!exaggerateDeflect) return 0;
        const maxDef = hasGusset ? 0.457 : 1.333;
        const scaleFactor = 35; // exaggerated for visual animation
        const pulse = 1 + Math.sin(t * 3) * 0.15;
        // Euler-Bernoulli cantilever curve: (3*L*x^2 - x^3)/(2*L^3)
        const ratio = x / L;
        const curve = 0.5 * (3 * Math.pow(ratio, 2) - Math.pow(ratio, 3));
        return -maxDef * scaleFactor * curve * pulse;
      };

      // 1. Fixed Rear Face Hatching Boundary (X = -tPlate)
      const r1 = project(-tPlate, 0, 0);
      const r2 = project(-tPlate, H, 0);
      const r3 = project(-tPlate, H, W);
      const r4 = project(-tPlate, 0, W);

      ctx.fillStyle = 'rgba(30, 58, 138, 0.4)';
      ctx.beginPath();
      ctx.moveTo(r1.px, r1.py);
      ctx.lineTo(r2.px, r2.py);
      ctx.lineTo(r3.px, r3.py);
      ctx.lineTo(r4.px, r4.py);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Fixed support hatch lines
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.5)';
      ctx.lineWidth = 1.5;
      for (let hz = -40; hz <= W + 40; hz += 18) {
        const hA = project(-tPlate, Math.max(0, hz), Math.min(W, hz));
        const hB = project(-tPlate, Math.min(H, hz + 30), Math.max(0, hz - 30));
        ctx.beginPath();
        ctx.moveTo(hA.px, hA.py);
        ctx.lineTo(hB.px, hB.py);
        ctx.stroke();
      }

      // Fixed support tag label
      const tagPos = project(-tPlate - 25, H * 0.5, W * 0.5);
      ctx.fillStyle = '#60a5fa';
      ctx.font = 'bold 15px monospace';
      ctx.fillText('FIXED SUPPORT (REAR FACE)', tagPos.px - 220, tagPos.py);

      // 2. Vertical Plate (H = 150mm, W = 120mm, t = 10mm)
      // Top face
      const vTop1 = project(-tPlate, H, 0);
      const vTop2 = project(0, H, 0);
      const vTop3 = project(0, H, W);
      const vTop4 = project(-tPlate, H, W);

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(vTop1.px, vTop1.py);
      ctx.lineTo(vTop2.px, vTop2.py);
      ctx.lineTo(vTop3.px, vTop3.py);
      ctx.lineTo(vTop4.px, vTop4.py);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.stroke();

      // Front vertical face
      const vFront1 = project(0, tPlate, W);
      const vFront2 = project(0, H, W);
      const vFront3 = project(-tPlate, H, W);
      const vFront4 = project(-tPlate, 0, W);

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(vFront1.px, vFront1.py);
      ctx.lineTo(vFront2.px, vFront2.py);
      ctx.lineTo(vFront3.px, vFront3.py);
      ctx.lineTo(vFront4.px, vFront4.py);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.stroke();

      // 3. Horizontal Plate with bending deflection slices
      const numSlices = 20;
      for (let s = 0; s < numSlices; s++) {
        const x1 = (s / numSlices) * L;
        const x2 = ((s + 1) / numSlices) * L;
        const dy1 = getDeflection(x1);
        const dy2 = getDeflection(x2);

        // Stress color mapping along horizontal beam
        // Max stress at root (x=0), min at tip (x=L)
        let sliceColor = '#334155';
        if (showStress) {
          const ratioStress = Math.max(0, 1 - x1 / L);
          if (ratioStress > 0.75) {
            sliceColor = hasGusset ? '#f97316' : '#ef4444'; // Red/Hot orange
          } else if (ratioStress > 0.45) {
            sliceColor = '#eab308'; // Amber
          } else if (ratioStress > 0.2) {
            sliceColor = '#06b6d4'; // Cyan
          } else {
            sliceColor = '#1e40af'; // Blue
          }
        }

        // Top surface of slice
        const pt1 = project(x1, tPlate, 0, dy1);
        const pt2 = project(x2, tPlate, 0, dy2);
        const pt3 = project(x2, tPlate, W, dy2);
        const pt4 = project(x1, tPlate, W, dy1);

        ctx.fillStyle = sliceColor;
        ctx.beginPath();
        ctx.moveTo(pt1.px, pt1.py);
        ctx.lineTo(pt2.px, pt2.py);
        ctx.lineTo(pt3.px, pt3.py);
        ctx.lineTo(pt4.px, pt4.py);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.stroke();

        // Front edge of slice (at z = W)
        const pf1 = project(x1, 0, W, dy1);
        const pf2 = project(x2, 0, W, dy2);
        const pf3 = project(x2, tPlate, W, dy2);
        const pf4 = project(x1, tPlate, W, dy1);

        ctx.fillStyle = showStress ? sliceColor : '#1e293b';
        ctx.beginPath();
        ctx.moveTo(pf1.px, pf1.py);
        ctx.lineTo(pf2.px, pf2.py);
        ctx.lineTo(pf3.px, pf3.py);
        ctx.lineTo(pf4.px, pf4.py);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.stroke();
      }

      // 4. Load Patch at Tip (X: 150 to 200 mm, full width Z: 0 to W)
      const lpX1 = 150;
      const lpX2 = 200;
      const lpDy1 = getDeflection(lpX1);
      const lpDy2 = getDeflection(lpX2);
      const lp1 = project(lpX1, tPlate + 0.5, 0, lpDy1);
      const lp2 = project(lpX2, tPlate + 0.5, 0, lpDy2);
      const lp3 = project(lpX2, tPlate + 0.5, W, lpDy2);
      const lp4 = project(lpX1, tPlate + 0.5, W, lpDy1);

      ctx.fillStyle = 'rgba(249, 115, 22, 0.45)';
      ctx.beginPath();
      ctx.moveTo(lp1.px, lp1.py);
      ctx.lineTo(lp2.px, lp2.py);
      ctx.lineTo(lp3.px, lp3.py);
      ctx.lineTo(lp4.px, lp4.py);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Load Patch Label
      ctx.fillStyle = '#ea580c';
      ctx.font = 'bold 14px monospace';
      const lpLabelPt = project(175, tPlate + 5, W * 0.5, lpDy2);
      ctx.fillText('LOAD PATCH (50×120 mm)', lpLabelPt.px - 60, lpLabelPt.py - 12);

      // 5. Animated Downward Load Force Arrows (P = 1000 N)
      if (loadActive) {
        const arrowXCoords = [165, 185];
        const arrowZCoords = [25, 60, 95];
        const arrowPulse = Math.sin(t * 6) * 12;

        arrowXCoords.forEach((ax) => {
          arrowZCoords.forEach((az) => {
            const dy = getDeflection(ax);
            const tipPt = project(ax, tPlate + 2, az, dy);
            const stemLen = 45 + arrowPulse;
            const topPt = { px: tipPt.px, py: tipPt.py - stemLen };

            // Draw orange load arrow
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(topPt.px, topPt.py);
            ctx.lineTo(tipPt.px, tipPt.py);
            ctx.stroke();

            // Arrow head
            ctx.fillStyle = '#ffedd5';
            ctx.beginPath();
            ctx.moveTo(tipPt.px, tipPt.py);
            ctx.lineTo(tipPt.px - 7, tipPt.py - 15);
            ctx.lineTo(tipPt.px + 7, tipPt.py - 15);
            ctx.closePath();
            ctx.fill();
          });
        });

        // Load Force Value Banner
        const loadBannerPt = project(175, tPlate + 50, W * 0.5, lpDy2);
        ctx.fillStyle = 'rgba(249, 115, 22, 0.9)';
        ctx.fillRect(loadBannerPt.px - 75, loadBannerPt.py - 40, 150, 32);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('P = 1000 N ↓', loadBannerPt.px - 58, loadBannerPt.py - 18);
      }

      // 6. Triangular Gusset Stiffener (When ON)
      if (hasGusset) {
        // Gusset is a right triangle between horizontal plate and vertical plate
        // from (0, tPlate, z) to (g, tPlate, z) to (0, g + tPlate, z)
        const gThickness = 10;
        const gz = (W - gThickness) / 2; // centered

        const g1 = project(0, tPlate, gz);
        const g2 = project(g, tPlate, gz);
        const g3 = project(0, g + tPlate, gz);

        const g1b = project(0, tPlate, gz + gThickness);
        const g2b = project(g, tPlate, gz + gThickness);
        const g3b = project(0, g + tPlate, gz + gThickness);

        // Gusset side face
        ctx.fillStyle = 'rgba(16, 185, 129, 0.85)'; // Emerald green highlight
        ctx.beginPath();
        ctx.moveTo(g1b.px, g1b.py);
        ctx.lineTo(g2b.px, g2b.py);
        ctx.lineTo(g3b.px, g3b.py);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Gusset hypotenuse top edge
        ctx.fillStyle = '#059669';
        ctx.beginPath();
        ctx.moveTo(g2.px, g2.py);
        ctx.lineTo(g3.px, g3.py);
        ctx.lineTo(g3b.px, g3b.py);
        ctx.lineTo(g2b.px, g2b.py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Gusset Label Callout
        const gCallout = project(g * 0.5, g * 0.5 + tPlate, gz + gThickness);
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 15px monospace';
        ctx.fillText('TRIANGULAR GUSSET (g = 60 mm)', gCallout.px + 25, gCallout.py - 20);
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(gCallout.px, gCallout.py);
        ctx.lineTo(gCallout.px + 20, gCallout.py - 22);
        ctx.stroke();
      }

      // Root Stress Concentration Callout
      if (showStress) {
        const rootPos = project(0, tPlate, W * 0.5);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rootPos.px, rootPos.py, 22 + Math.sin(t * 5) * 4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#f87171';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(
          hasGusset ? 'REDUCED ROOT STRESS: 70 MPa' : 'CRITICAL PEAK STRESS: 100 MPa',
          rootPos.px - 260,
          rootPos.py - 15
        );
      }

      ctx.restore();
    };

    // ==========================================
    // RENDER SPECIFIC SCENE CONTENT
    // ==========================================

    switch (scene.id) {
      case 1: {
        // SCENE 1: TITLE & INTRO
        draw3DBracket(false, true, true, true);

        // Huge Title Box on Left
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(80, 180, 680, 500);
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.5)';
        ctx.lineWidth = 2;
        ctx.strokeRect(80, 180, 680, 500);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('MECHANICAL ENGINEERING DESIGN PROJECT', 115, 240);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 44px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('Small Cooling-Water', 115, 305);
        ctx.fillText('Pump Support Bracket', 115, 360);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '22px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('Finite Element Analysis & 3D Interactive Simulator', 115, 415);

        // Feature Highlights
        const bullets = [
          '• Cantilever Bending Mechanics & von Mises Stress',
          '• Critical Tip Deflection vs Shaft Alignment Limit (1.0 mm)',
          '• Structural Optimization: Triangular Gusset Stiffener',
          '• Ansys FEA Mesh Convergence & Equilibrium Verification',
        ];
        ctx.font = '17px ui-sans-serif, system-ui, sans-serif';
        ctx.fillStyle = '#cbd5e1';
        bullets.forEach((bText, idx) => {
          ctx.fillText(bText, 115, 475 + idx * 42);
        });
        break;
      }

      case 2: {
        // SCENE 2: ENGINEERING CONTEXT & APPLICATION
        draw3DBracket(false, true, false, true);

        // Left Information Panel
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(80, 170, 720, 540);
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.5)';
        ctx.lineWidth = 2;
        ctx.strokeRect(80, 170, 720, 540);

        ctx.fillStyle = '#fb923c';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('OPERATIONAL ENVIRONMENT & FAILURE HAZARD', 115, 230);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('Ship Engine Room Application', 115, 285);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '18px ui-sans-serif, system-ui, sans-serif';
        const contextLines = [
          'The bracket mounts a 100 kg auxiliary cooling-water pump directly to the',
          'machinery casing, subjected to continuous marine vibration and dynamic loads.',
          '',
          'CRITICAL ENGINEERING HAZARD:',
          'Excessive cantilever deflection induces angular and parallel shaft misalignment',
          'between the electric motor and the pump rotor shaft.',
          '',
          'CONSEQUENCES OF EXCESS DEFLECTION (> 1.0 mm):',
          '❌ Accelerated mechanical seal degradation and seawater leakage',
          '❌ Violent bearing vibration and high-frequency acoustic noise',
          '❌ Catastrophic cooling-water failure leading to main engine overheating',
        ];
        contextLines.forEach((cline, cIdx) => {
          ctx.fillStyle = cline.startsWith('❌')
            ? '#f87171'
            : cline.startsWith('CRITICAL')
            ? '#fb923c'
            : '#cbd5e1';
          ctx.font = cline.startsWith('CRITICAL')
            ? 'bold 18px monospace'
            : '17px ui-sans-serif, system-ui, sans-serif';
          ctx.fillText(cline, 115, 340 + cIdx * 34);
        });
        break;
      }

      case 3: {
        // SCENE 3: BASELINE GEOMETRY
        draw3DBracket(false, false, false, true);

        // Geometry Specs Card on Left
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(80, 170, 680, 530);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.lineWidth = 2;
        ctx.strokeRect(80, 170, 680, 530);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('PARAMETRIC BASELINE GEOMETRY', 115, 230);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('Dimensions & Boundary Specs', 115, 285);

        const specs = [
          { label: 'Horizontal Span (L)', val: '200 mm' },
          { label: 'Vertical Leg Height (H)', val: '150 mm' },
          { label: 'Plate Width (b)', val: '120 mm' },
          { label: 'Nominal Thickness (t)', val: '10 mm (Range: 5 - 20 mm)' },
          { label: 'Applied Downward Load (P)', val: '1000 N (~100 kg pump mass)' },
          { label: 'Load Patch Area', val: '50 × 120 mm = 6,000 mm²' },
          { label: 'Load Patch Pressure (p)', val: '0.167 MPa' },
          { label: 'Boundary Condition', val: 'Fully Fixed Rear Vertical Face' },
          { label: 'Material Specified', val: 'Structural Steel (E=200 GPa, σy=250 MPa)' },
        ];

        specs.forEach((s, sIdx) => {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '16px monospace';
          ctx.fillText(s.label, 115, 345 + sIdx * 38);
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 16px monospace';
          ctx.fillText(s.val, 430, 345 + sIdx * 38);
        });
        break;
      }

      case 4: {
        // SCENE 4: GOVERNING FORMULAS
        draw3DBracket(false, true, true, true);

        // Formulas Card on Left
        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.fillRect(80, 160, 720, 550);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
        ctx.lineWidth = 2;
        ctx.strokeRect(80, 160, 720, 550);

        ctx.fillStyle = '#c084fc';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('SOLID MECHANICS FORMULATIONS', 115, 220);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('Euler-Bernoulli Beam Model', 115, 275);

        const mathRows = [
          {
            name: 'Root Bending Moment',
            eq: 'M = P × L',
            calc: '= 1000 N × 200 mm = 200,000 N·mm',
          },
          {
            name: 'Second Moment of Area',
            eq: 'I = (b · t³) / 12',
            calc: '= (120 × 10³) / 12 = 10,000 mm⁴',
          },
          {
            name: 'Bending Stress (Root)',
            eq: 'σ_bend = M · (t/2) / I',
            calc: '= (200,000 × 5) / 10,000 = 100.0 MPa',
          },
          {
            name: 'Average Transverse Shear',
            eq: 'τ = 1.5 × P / (b · t)',
            calc: '= 1.5 × 1000 / 1200 = 1.25 MPa',
          },
          {
            name: 'von Mises Equivalent Stress',
            eq: 'σ_vm = √(σ_bend² + 3τ²)',
            calc: '= √(100² + 3×1.25²) = 100.02 MPa',
          },
          {
            name: 'Tip Deflection',
            eq: 'δ = (P · L³) / (3 · E · I)',
            calc: '= (1000 × 200³) / (3 × 200000 × 10000) = 1.333 mm',
          },
        ];

        mathRows.forEach((row, mIdx) => {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '15px ui-sans-serif, system-ui, sans-serif';
          ctx.fillText(row.name, 115, 330 + mIdx * 62);

          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 17px monospace';
          ctx.fillText(row.eq, 115, 355 + mIdx * 62);

          ctx.fillStyle = '#38bdf8';
          ctx.font = '15px monospace';
          ctx.fillText(row.calc, 380, 355 + mIdx * 62);
        });
        break;
      }

      case 5: {
        // SCENE 5: DEFLECTION PROBLEM
        draw3DBracket(false, true, true, true);

        // Warning Analysis Card
        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.fillRect(80, 170, 720, 520);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(80, 170, 720, 520);

        ctx.fillStyle = '#f87171';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('⚠️ DESIGN CRITERIA EVALUATION', 115, 230);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('Deflection Exceeds Shaft Limit!', 115, 285);

        // Status Card 1: FoS
        ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
        ctx.fillRect(115, 330, 650, 95);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(115, 330, 650, 95);

        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('FACTOR OF SAFETY: FoS = 2.50  ✅ [PASS]', 140, 368);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '16px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('Yield Strength (250 MPa) / σ_vm (100.02 MPa) ≥ Target 2.0. Structural yield is avoided.', 140, 400);

        // Status Card 2: Deflection
        ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
        ctx.fillRect(115, 450, 650, 115);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(115, 450, 650, 115);

        ctx.fillStyle = '#f87171';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('TIP DEFLECTION: δ = 1.333 mm  ❌ [FAIL]', 140, 490);
        ctx.fillStyle = '#fca5a5';
        ctx.font = '16px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('Permissible Shaft Misalignment Tolerance: δ_max ≤ 1.0 mm.', 140, 520);
        ctx.fillText('1.333 mm > 1.0 mm: Pump shaft will bind and destroy mechanical seals.', 140, 545);

        // Call to action
        ctx.fillStyle = '#f97316';
        ctx.font = 'bold 18px monospace';
        ctx.fillText('CONCLUSION: Engineering redesign / stiffener modification required!', 115, 620);
        break;
      }

      case 6: {
        // SCENE 6: GUSSET REDESIGN SOLUTION
        draw3DBracket(true, true, true, true);

        // Redesign Success Card
        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.fillRect(80, 160, 720, 550);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(80, 160, 720, 550);

        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('STRUCTURAL OPTIMIZATION SOLUTION', 115, 220);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('Triangular Gusset Stiffener', 115, 275);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '17px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('By introducing a 60 mm triangular gusset (g = 60 mm, t = 10 mm):', 115, 315);
        ctx.fillText('The effective cantilever span is reduced from 200 mm to 140 mm (L_eff = L - g).', 115, 342);

        // Comparison Table
        const tableY = 375;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(115, tableY, 650, 40);
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 15px monospace';
        ctx.fillText('METRIC', 135, tableY + 26);
        ctx.fillText('BASELINE', 320, tableY + 26);
        ctx.fillText('WITH GUSSET', 465, tableY + 26);
        ctx.fillText('IMPACT', 630, tableY + 26);

        const compRows = [
          { m: 'Effective Span', b: '200 mm', g: '140 mm', imp: '-30%' },
          { m: 'Root Moment', b: '200 N·m', g: '140 N·m', imp: '-30%' },
          { m: 'Max Stress', b: '100.0 MPa', g: '70.0 MPa', imp: '-30%' },
          { m: 'Tip Deflection', b: '1.333 mm', g: '0.457 mm', imp: '-66% [PASS]' },
          { m: 'Factor of Safety', b: '2.50', g: '3.57', imp: '+43% Boost' },
          { m: 'Component Mass', b: '3.20 kg', g: '3.34 kg', imp: '+4.4% (negligible)' },
        ];

        compRows.forEach((cr, crIdx) => {
          const rowY = tableY + 45 + crIdx * 38;
          ctx.fillStyle = crIdx % 2 === 0 ? 'rgba(30, 41, 59, 0.4)' : 'transparent';
          ctx.fillRect(115, rowY - 18, 650, 36);

          ctx.fillStyle = '#f8fafc';
          ctx.font = '15px ui-sans-serif, system-ui, sans-serif';
          ctx.fillText(cr.m, 135, rowY + 6);

          ctx.fillStyle = '#cbd5e1';
          ctx.font = '15px monospace';
          ctx.fillText(cr.b, 320, rowY + 6);

          ctx.fillStyle = '#34d399';
          ctx.font = 'bold 15px monospace';
          ctx.fillText(cr.g, 465, rowY + 6);

          ctx.fillStyle = cr.imp.includes('PASS') ? '#10b981' : '#38bdf8';
          ctx.font = 'bold 15px monospace';
          ctx.fillText(cr.imp, 630, rowY + 6);
        });
        break;
      }

      case 7: {
        // SCENE 7: FEA VERIFICATION
        draw3DBracket(true, false, true, false);

        // FEA Study Panel
        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.fillRect(80, 160, 720, 550);
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(80, 160, 720, 550);

        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('FINITE ELEMENT ANALYSIS & VERIFICATION', 115, 220);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('Mesh Convergence & Sanity Checks', 115, 275);

        const feaPoints = [
          {
            title: '1. Mesh Convergence Study (Coarse → Medium → Fine):',
            desc: 'Refining element density verifies that deflection and nominal stress converge to stable values, confirming mathematical grid independence.',
          },
          {
            title: '2. Static Equilibrium Sanity Check (∑Fy = 0):',
            desc: 'The integrated vertical reaction force on the rear fixed support must equal exactly 1000 N downward load (Error < 0.1%).',
          },
          {
            title: '3. Stress Singularity at Re-entrant Corner:',
            desc: 'Elastic theory dictates infinite stress at a sharp 90° internal corner. Without a transition fillet, peak stress increases unbounded with finer mesh.',
          },
          {
            title: '4. Physical Boundary Realism:',
            desc: 'A full rear-face fixed support slightly over-constrains the bracket compared with real bolted flange contacts, underestimating compliance.',
          },
        ];

        feaPoints.forEach((fp, fpIdx) => {
          ctx.fillStyle = '#facc15';
          ctx.font = 'bold 17px ui-sans-serif, system-ui, sans-serif';
          ctx.fillText(fp.title, 115, 330 + fpIdx * 90);

          ctx.fillStyle = '#cbd5e1';
          ctx.font = '15px ui-sans-serif, system-ui, sans-serif';
          ctx.fillText(fp.desc, 115, 360 + fpIdx * 90);
        });
        break;
      }

      case 8: {
        // SCENE 8: SUMMARY & TEAM ROLES
        draw3DBracket(true, true, true, true);

        // Final Deliverables Card
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(80, 160, 720, 550);
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(80, 160, 720, 550);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('PROJECT SUMMARY & TEAM CONTRIBUTIONS', 115, 220);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('DME49A Group 06 Deliverables', 115, 275);

        const roles = [
          {
            member: 'Student 1 — Geometry & CAD Modelling',
            duty: 'Parametric CAD geometry, boundary face partitions, load patch definition, and baseline dimensional formulation.',
          },
          {
            member: 'Student 2 — FEA Simulation & Verification',
            duty: 'Ansys FEA analysis, mesh sensitivity studies, reaction force balance checks, and corner stress singularity analysis.',
          },
          {
            member: 'Student 3 — Animation & Technical Communication',
            duty: 'Interactive 3D deformation simulator, real-time parametric sensitivity curves, and animated multimedia engineering presentation.',
          },
        ];

        roles.forEach((r, rIdx) => {
          ctx.fillStyle = '#06b6d4';
          ctx.font = 'bold 17px monospace';
          ctx.fillText(r.member, 115, 335 + rIdx * 92);

          ctx.fillStyle = '#e2e8f0';
          ctx.font = '15px ui-sans-serif, system-ui, sans-serif';
          ctx.fillText(r.duty, 115, 365 + rIdx * 92);
        });

        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 18px monospace';
        ctx.fillText('STATUS: Ready for formal Ansys FEA assessment submission.', 115, 625);
        break;
      }
    }

    // ==========================================
    // BOTTOM NARRATION / SUBTITLE BAR
    // ==========================================
    ctx.fillStyle = 'rgba(2, 6, 23, 0.95)';
    ctx.fillRect(0, height - 140, width, 140);
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, height - 140);
    ctx.lineTo(width, height - 140);
    ctx.stroke();

    // Scene Progress Bar
    const progressWidth = width * p;
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(0, height - 142, progressWidth, 4);

    // Subtitle Text
    ctx.font = '22px ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.fillText(scene.narration, width / 2, height - 72);
    ctx.textAlign = 'left';

    // Subtitle Speaker Indicator
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#06b6d4';
    ctx.fillText('VOICEOVER NARRATION [ENG]:', 70, height - 105);
  }, [totalTime, currentSceneIdx, sceneProgress, inputs, material, results]);

  // Export video recording via MediaRecorder API
  const handleStartRecording = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      setIsRecording(true);
      setRecordProgress(0);
      recordedChunksRef.current = [];

      // Reset to beginning
      setCurrentSceneIdx(0);
      setSceneProgress(0);
      setTotalTime(0);
      setIsPlaying(true);

      const stream = canvas.captureStream(60); // 60 FPS
      const recorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerSecond: 8000000, // 8 Mbps high quality
      });

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, {
          type: 'video/webm',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `bracket-sim-animated-presentation-group06.webm`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        }, 100);
        setIsRecording(false);
      };

      mediaRecorderRef.current = recorder;
      recorder.start(1000); // 1-sec chunks
    } catch (err) {
      console.error('Failed to start recording', err);
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200">
      <div
        ref={containerRef}
        className="w-full max-w-7xl h-[92vh] bg-slate-950 border border-slate-800 rounded-2xl flex flex-col shadow-2xl overflow-hidden relative"
      >
        {/* Top Bar of Modal */}
        <div className="h-14 border-b border-slate-800 bg-slate-900/90 px-5 flex items-center justify-between select-none">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center text-cyan-400">
              <Film className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Animated Engineering Presentation</span>
                <span className="text-slate-500">|</span>
                <span className="text-cyan-400 font-mono text-xs">
                  DME49A Group 06
                </span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Record / Export Button */}
            {!isRecording ? (
              <button
                onClick={handleStartRecording}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium text-xs transition shadow"
                title="Record and export this presentation as a WebM video file"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export WebM Video</span>
              </button>
            ) : (
              <button
                onClick={handleStopRecording}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-medium text-xs animate-pulse transition shadow"
              >
                <div className="w-2 h-2 rounded-full bg-white" />
                <span>Stop & Save Recording</span>
              </button>
            )}

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Canvas Container (16:9 Aspect Ratio Main Screen) */}
        <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          <canvas
            ref={canvasRef}
            className="w-full h-full object-contain cursor-pointer"
            onClick={() => setIsPlaying(!isPlaying)}
          />

          {/* Big Play Overlay if Paused */}
          {!isPlaying && (
            <div
              onClick={() => setIsPlaying(true)}
              className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer group"
            >
              <div className="w-20 h-20 rounded-full bg-cyan-600/90 text-white flex items-center justify-center pl-1.5 shadow-2xl group-hover:scale-110 group-hover:bg-cyan-500 transition">
                <Play className="w-10 h-10 fill-white" />
              </div>
            </div>
          )}
        </div>

        {/* Video Player Controls Bar */}
        <div className="border-t border-slate-800 bg-slate-900/95 px-5 py-3 flex flex-col gap-2.5">
          {/* Chapter Scrubber Bar */}
          <div className="flex items-center gap-2">
            <div className="flex-1 flex gap-1 h-2 cursor-pointer">
              {SCENES.map((sc, sIdx) => {
                const isPast = sIdx < currentSceneIdx;
                const isCurrent = sIdx === currentSceneIdx;
                return (
                  <div
                    key={sc.id}
                    onClick={() => {
                      setCurrentSceneIdx(sIdx);
                      setSceneProgress(0);
                    }}
                    className="flex-1 bg-slate-800 rounded-full overflow-hidden hover:bg-slate-700 transition relative h-2"
                    title={`Scene ${sc.id}: ${sc.title}`}
                  >
                    {isPast && <div className="w-full h-full bg-cyan-500" />}
                    {isCurrent && (
                      <div
                        className="h-full bg-cyan-400 transition-all duration-100"
                        style={{ width: `${sceneProgress * 100}%` }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <span className="text-xs font-mono text-slate-400 min-w-[70px] text-right">
              {currentSceneIdx + 1} / {SCENES.length}
            </span>
          </div>

          {/* Action Buttons Row */}
          <div className="flex items-center justify-between">
            {/* Playback & Scene Navigation */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  if (currentSceneIdx > 0) {
                    setCurrentSceneIdx((c) => c - 1);
                    setSceneProgress(0);
                  }
                }}
                disabled={currentSceneIdx === 0}
                className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition"
                title="Previous Scene"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-9 h-9 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center transition shadow font-bold"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current pl-0.5" />
                )}
              </button>

              <button
                onClick={() => {
                  if (currentSceneIdx < SCENES.length - 1) {
                    setCurrentSceneIdx((c) => c + 1);
                    setSceneProgress(0);
                  }
                }}
                disabled={currentSceneIdx === SCENES.length - 1}
                className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition"
                title="Next Scene"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setCurrentSceneIdx(0);
                  setSceneProgress(0);
                  setTotalTime(0);
                  setIsPlaying(true);
                }}
                className="p-1.5 text-slate-400 hover:text-white transition ml-1"
                title="Restart Presentation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <div className="h-4 w-px bg-slate-800 mx-2" />

              {/* Current Scene Title */}
              <div className="hidden md:flex flex-col">
                <span className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider">
                  {SCENES[currentSceneIdx]?.category}
                </span>
                <span className="text-xs font-semibold text-white">
                  {SCENES[currentSceneIdx]?.title}
                </span>
              </div>
            </div>

            {/* Audio, Voice & Speed Settings */}
            <div className="flex items-center gap-3">
              {/* Voice Narration Toggle */}
              <button
                onClick={() => {
                  setIsVoiceEnabled(!isVoiceEnabled);
                  if (isVoiceEnabled && typeof window !== 'undefined') {
                    window.speechSynthesis?.cancel();
                  }
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono transition border ${
                  isVoiceEnabled
                    ? 'bg-cyan-950/60 text-cyan-400 border-cyan-800/80'
                    : 'bg-slate-900 text-slate-500 border-slate-800'
                }`}
                title="Toggle Voiceover Narration (Web Speech API)"
              >
                <span className="w-2 h-2 rounded-full bg-current" />
                <span>Voice {isVoiceEnabled ? 'ON' : 'OFF'}</span>
              </button>

              {/* Sound Effects Toggle */}
              <button
                onClick={() => setIsAudioEnabled(!isAudioEnabled)}
                className={`p-1.5 rounded text-xs transition ${
                  isAudioEnabled
                    ? 'text-cyan-400 hover:bg-slate-800'
                    : 'text-slate-500 hover:bg-slate-800'
                }`}
                title="Toggle Sound Effects & Audio"
              >
                {isAudioEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>

              {/* Playback Speed */}
              <div className="flex items-center bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-xs font-mono text-slate-300">
                {[1, 1.25, 1.5].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`px-1.5 py-0.5 rounded ${
                      playbackSpeed === spd
                        ? 'bg-cyan-500/20 text-cyan-400 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
