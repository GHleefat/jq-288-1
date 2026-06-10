import React from 'react';
import { Clock, Car, BarChart3, TrendingUp } from 'lucide-react';
import { useSimulationStore } from '@/store/simulationStore';
import { DIRECTION_LABELS, DIRECTION_COLORS } from '@/utils/constants';
import { Direction } from '@/types';

export const StatsPanel: React.FC = () => {
  const stats = useSimulationStore((s) => s.stats);
  const simulationTime = useSimulationStore((s) => s.simulationTime);

  const dirs: Direction[] = ['north', 'south', 'east', 'west'];
  const throughput = simulationTime > 0 ? (stats.passedVehicles / simulationTime) * 60 : 0;

  return (
    <div className="bg-slate-900/80 backdrop-blur border border-slate-700 rounded-2xl p-5 space-y-5 h-full overflow-y-auto">
      <div className="flex items-center gap-2 border-b border-slate-700 pb-3">
        <BarChart3 className="w-5 h-5 text-teal-400" />
        <h2 className="text-lg font-bold text-slate-100">实时统计</h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-teal-900/40 to-teal-950/40 border border-teal-800/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-teal-400" />
            <span className="text-xs text-teal-300">平均等待</span>
          </div>
          <div className="font-mono text-3xl font-bold text-teal-300">
            {stats.averageWaitTime.toFixed(1)}
            <span className="text-sm font-normal text-teal-500 ml-1">秒</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-sky-900/40 to-sky-950/40 border border-sky-800/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-sky-400" />
            <span className="text-xs text-sky-300">通行量</span>
          </div>
          <div className="font-mono text-3xl font-bold text-sky-300">
            {throughput.toFixed(0)}
            <span className="text-sm font-normal text-sky-500 ml-1">辆/分</span>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Car className="w-4 h-4 text-slate-400" />
            <span className="text-xs text-slate-400">已通过</span>
          </div>
          <div className="font-mono text-2xl font-bold text-slate-200">
            {stats.passedVehicles}
            <span className="text-sm font-normal text-slate-500 ml-1">辆</span>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Car className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-slate-400">排队中</span>
          </div>
          <div className="font-mono text-2xl font-bold text-amber-300">
            {dirs.reduce((a, d) => a + stats.directionStats[d].currentQueueLength, 0)}
            <span className="text-sm font-normal text-slate-500 ml-1">辆</span>
          </div>
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-slate-700">
        <h3 className="text-sm font-bold text-slate-300">各方向数据</h3>
        <div className="space-y-2">
          {dirs.map((dir) => {
            const ds = stats.directionStats[dir];
            return (
              <div
                key={dir}
                className="bg-slate-800/40 border border-slate-700/60 rounded-lg p-3"
              >
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: DIRECTION_COLORS[dir] }}
                    />
                    <span className="text-sm font-bold text-slate-200">
                      {DIRECTION_LABELS[dir]}方向
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-500">
                    {ds.passedVehicles}/{ds.totalVehicles}辆
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-[10px] text-slate-500 mb-0.5">平均等待</div>
                    <div className="font-mono text-sm font-bold text-teal-400">
                      {ds.averageWaitTime.toFixed(1)}s
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 mb-0.5">当前排队</div>
                    <div className="font-mono text-sm font-bold text-amber-400">
                      {ds.currentQueueLength}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 mb-0.5">最长排队</div>
                    <div className="font-mono text-sm font-bold text-rose-400">
                      {ds.maxQueueLength}
                    </div>
                  </div>
                </div>

                <div className="mt-2 relative h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="absolute left-0 top-0 h-full rounded-full transition-all"
                    style={{
                      width: `${ds.passedVehicles > 0 ? Math.min((ds.averageWaitTime / 60) * 100, 100) : 0}%`,
                      backgroundColor: DIRECTION_COLORS[dir],
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
