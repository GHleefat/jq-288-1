import React from 'react';
import { GitCompare, Trash2, Upload, Trophy } from 'lucide-react';
import { useSimulationStore } from '@/store/simulationStore';
import { SavedScheme } from '@/types';

export const SchemeComparison: React.FC = () => {
  const savedSchemes = useSimulationStore((s) => s.savedSchemes);
  const deleteScheme = useSimulationStore((s) => s.deleteScheme);
  const loadScheme = useSimulationStore((s) => s.loadScheme);

  const bestScheme = savedSchemes.length > 0
    ? savedSchemes.reduce((best: SavedScheme | null, curr) => {
        if (!best) return curr;
        return curr.stats.averageWaitTime < best.stats.averageWaitTime ? curr : best;
      }, null)
    : null;

  return (
    <div className="bg-slate-900/80 backdrop-blur border border-slate-700 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-700 pb-3">
        <GitCompare className="w-5 h-5 text-teal-400" />
        <h2 className="text-lg font-bold text-slate-100">方案对比</h2>
        <span className="ml-auto text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
          {savedSchemes.length} 个方案
        </span>
      </div>

      {savedSchemes.length === 0 ? (
        <div className="text-center py-10 text-slate-500">
          <GitCompare className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm">暂无保存的方案</p>
          <p className="text-xs mt-1 text-slate-600">调整参数并保存方案以进行对比</p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 uppercase border-b border-slate-700">
                <th className="px-2 py-2 font-medium">方案</th>
                <th className="px-2 py-2 font-medium">南北绿</th>
                <th className="px-2 py-2 font-medium">东西绿</th>
                <th className="px-2 py-2 font-medium">平均等待</th>
                <th className="px-2 py-2 font-medium">通行</th>
                <th className="px-2 py-2 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {savedSchemes
                .slice()
                .sort((a, b) => a.stats.averageWaitTime - b.stats.averageWaitTime)
                .map((scheme) => {
                  const isBest = bestScheme?.id === scheme.id;
                  return (
                    <tr
                      key={scheme.id}
                      className={`border-b border-slate-700/50 transition-colors ${
                        isBest
                          ? 'bg-teal-900/20 hover:bg-teal-900/30'
                          : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="px-2 py-2.5">
                        <div className="flex items-center gap-1.5">
                          {isBest && <Trophy className="w-3.5 h-3.5 text-amber-400" />}
                          <span
                            className={`font-medium ${
                              isBest ? 'text-teal-300' : 'text-slate-200'
                            }`}
                          >
                            {scheme.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-2 py-2.5 font-mono text-slate-300">
                        {scheme.config.northSouthGreen}s
                      </td>
                      <td className="px-2 py-2.5 font-mono text-slate-300">
                        {scheme.config.eastWestGreen}s
                      </td>
                      <td className="px-2 py-2.5">
                        <span
                          className={`font-mono font-bold ${
                            isBest ? 'text-teal-400' : 'text-slate-300'
                          }`}
                        >
                          {scheme.stats.averageWaitTime.toFixed(1)}s
                        </span>
                      </td>
                      <td className="px-2 py-2.5 font-mono text-slate-400">
                        {scheme.stats.passedVehicles}
                      </td>
                      <td className="px-2 py-2.5">
                        <div className="flex gap-1">
                          <button
                            onClick={() => loadScheme(scheme.config)}
                            className="p-1.5 rounded-md bg-slate-800 hover:bg-sky-700 text-slate-400 hover:text-sky-200 transition-colors"
                            title="加载参数"
                          >
                            <Upload className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteScheme(scheme.id)}
                            className="p-1.5 rounded-md bg-slate-800 hover:bg-rose-700 text-slate-400 hover:text-rose-200 transition-colors"
                            title="删除方案"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
