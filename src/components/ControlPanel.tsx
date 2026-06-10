import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Save, Gauge, Settings } from 'lucide-react';
import { useSimulationStore } from '@/store/simulationStore';
import { Slider } from './Slider';
import { getTotalCycleTime, getPhaseDurations } from '@/utils/simulationEngine';
import { PHASE_LABELS } from '@/utils/constants';

export const ControlPanel: React.FC = () => {
  const config = useSimulationStore((s) => s.config);
  const setConfig = useSimulationStore((s) => s.setConfig);
  const isRunning = useSimulationStore((s) => s.isRunning);
  const startSimulation = useSimulationStore((s) => s.startSimulation);
  const pauseSimulation = useSimulationStore((s) => s.pauseSimulation);
  const resetSimulation = useSimulationStore((s) => s.resetSimulation);
  const saveScheme = useSimulationStore((s) => s.saveScheme);
  const simulationTime = useSimulationStore((s) => s.simulationTime);
  const currentPhase = useSimulationStore((s) => s.currentPhase);

  const [schemeName, setSchemeName] = useState('');
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  const cycleTime = getTotalCycleTime(config);
  const phaseDurations = getPhaseDurations(config);

  const handleSave = () => {
    const name = schemeName.trim() || `方案 ${new Date().toLocaleTimeString()}`;
    saveScheme(name);
    setSchemeName('');
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 2000);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur border border-slate-700 rounded-2xl p-5 space-y-5 h-full overflow-y-auto">
      <div className="flex items-center gap-2 border-b border-slate-700 pb-3">
        <Settings className="w-5 h-5 text-teal-400" />
        <h2 className="text-lg font-bold text-slate-100">参数控制</h2>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">模拟时间</span>
          <span className="font-mono text-sm text-slate-200">{formatTime(simulationTime)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">当前相位</span>
          <span className="font-mono text-sm text-amber-400">{PHASE_LABELS[currentPhase]}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">信号周期</span>
          <span className="font-mono text-sm text-teal-400">{cycleTime}秒</span>
        </div>
      </div>

      <div className="flex gap-2">
        {!isRunning ? (
          <button
            onClick={startSimulation}
            className="flex-1 flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-500 text-white font-medium py-2.5 px-4 rounded-lg transition-all shadow-lg hover:shadow-teal-500/30 active:scale-95"
          >
            <Play className="w-4 h-4" />
            开始
          </button>
        ) : (
          <button
            onClick={pauseSimulation}
            className="flex-1 flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 text-white font-medium py-2.5 px-4 rounded-lg transition-all shadow-lg active:scale-95"
          >
            <Pause className="w-4 h-4" />
            暂停
          </button>
        )}
        <button
          onClick={resetSimulation}
          className="flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white font-medium py-2.5 px-4 rounded-lg transition-all active:scale-95"
          title="重置模拟"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-5 pt-2 border-t border-slate-700">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 bg-teal-400 rounded-full" />
            南北方向
          </h3>
          <Slider
            label="绿灯时间"
            value={config.northSouthGreen}
            min={5}
            max={60}
            onChange={(v) => setConfig({ northSouthGreen: v })}
            trackColor="#10B981"
          />
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 bg-amber-400 rounded-full" />
            东西方向
          </h3>
          <Slider
            label="绿灯时间"
            value={config.eastWestGreen}
            min={5}
            max={60}
            onChange={(v) => setConfig({ eastWestGreen: v })}
            trackColor="#F59E0B"
          />
        </div>

        <div className="space-y-4 pt-2 border-t border-slate-700">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            公共参数
          </h3>
          <Slider
            label="黄灯时间"
            value={config.yellowTime}
            min={1}
            max={5}
            onChange={(v) => setConfig({ yellowTime: v })}
            trackColor="#F59E0B"
          />
          <Slider
            label="全红清空时间"
            value={config.allRedTime}
            min={0}
            max={3}
            onChange={(v) => setConfig({ allRedTime: v })}
            trackColor="#EF4444"
          />
          <Slider
            label="车辆到达率"
            value={config.arrivalRate}
            min={2}
            max={40}
            unit="辆/分"
            onChange={(v) => setConfig({ arrivalRate: v })}
            trackColor="#8B5CF6"
          />
          <Slider
            label="模拟速度"
            value={config.simulationSpeed}
            min={1}
            max={5}
            unit="x"
            onChange={(v) => setConfig({ simulationSpeed: v })}
            trackColor="#06B6D4"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-700 space-y-3">
        <h3 className="text-sm font-bold text-slate-300 flex items-center gap-1.5">
          <Gauge className="w-4 h-4 text-teal-400" />
          相位时间分配
        </h3>
        <div className="flex rounded-lg overflow-hidden h-6">
          {(['NS_GREEN', 'NS_YELLOW', 'ALL_RED_1', 'EW_GREEN', 'EW_YELLOW', 'ALL_RED_2'] as const).map(
            (p) => {
              const colorMap: Record<string, string> = {
                NS_GREEN: '#10B981',
                NS_YELLOW: '#F59E0B',
                ALL_RED_1: '#EF4444',
                EW_GREEN: '#F59E0B',
                EW_YELLOW: '#8B5CF6',
                ALL_RED_2: '#EF4444',
              };
              return (
                <div
                  key={p}
                  className="flex items-center justify-center text-[10px] font-bold text-white/90"
                  style={{
                    width: `${(phaseDurations[p] / cycleTime) * 100}%`,
                    backgroundColor: colorMap[p],
                  }}
                  title={`${PHASE_LABELS[p]}: ${phaseDurations[p]}秒`}
                >
                  {phaseDurations[p]}s
                </div>
              );
            }
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-700 space-y-3">
        <h3 className="text-sm font-bold text-slate-300 flex items-center gap-1.5">
          <Save className="w-4 h-4 text-teal-400" />
          保存方案
        </h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={schemeName}
            onChange={(e) => setSchemeName(e.target.value)}
            placeholder="方案名称（可选）"
            className="flex-1 bg-slate-800 border border-slate-600 text-slate-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 placeholder:text-slate-500"
          />
          <button
            onClick={handleSave}
            disabled={isRunning}
            className="bg-teal-600 hover:bg-teal-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium py-2 px-4 rounded-lg transition-all active:scale-95"
          >
            {showSaveSuccess ? '✓' : '保存'}
          </button>
        </div>
        {isRunning && (
          <p className="text-xs text-amber-400">请先暂停模拟再保存方案</p>
        )}
      </div>
    </div>
  );
};
