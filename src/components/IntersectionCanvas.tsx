import { useEffect, useRef } from 'react';
import { useSimulationStore } from '@/store/simulationStore';
import { render } from '@/utils/renderer';

export const IntersectionCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const geo = useSimulationStore((s) => s.geo);
  const phase = useSimulationStore((s) => s.currentPhase);
  const vehicles = useSimulationStore((s) => s.vehicles);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    render(ctx, geo, phase, vehicles);
  }, [geo, phase, vehicles]);

  return (
    <canvas
      ref={canvasRef}
      width={geo.width}
      height={geo.height}
      className="rounded-xl border border-slate-700 shadow-2xl"
    />
  );
};
