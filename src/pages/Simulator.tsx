import React from 'react';
import { TrafficCone } from 'lucide-react';
import { IntersectionCanvas } from '@/components/IntersectionCanvas';
import { ControlPanel } from '@/components/ControlPanel';
import { StatsPanel } from '@/components/StatsPanel';
import { SchemeComparison } from '@/components/SchemeComparison';
import { useSimulationLoop } from '@/hooks/useSimulationLoop';

export const Simulator: React.FC = () => {
  useSimulationLoop();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <header className="border-b border-slate-800/60 bg-slate-950/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-teal-500/30">
              <TrafficCone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">交通信号灯配时优化器</h1>
              <p className="text-xs text-slate-400">通过模拟找到最优红绿灯配时方案</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              模拟引擎就绪
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr_340px] gap-6">
          <div className="lg:h-[calc(100vh-140px)]">
            <ControlPanel />
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-center p-4 bg-slate-900/50 border border-slate-700/50 rounded-2xl">
              <IntersectionCanvas />
            </div>
            <SchemeComparison />
          </div>

          <div className="lg:h-[calc(100vh-140px)]">
            <StatsPanel />
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-slate-500">
          💡 提示：调节南北/东西绿灯时间 → 点击开始模拟 → 观察平均等待时间 → 保存优秀方案对比
        </div>
      </main>
    </div>
  );
};
