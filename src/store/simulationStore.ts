import { create } from 'zustand';
import {
  Direction,
  SignalConfig,
  SignalPhase,
  Vehicle,
  SimulationStats,
  SavedScheme,
} from '@/types';
import {
  DEFAULT_CONFIG,
  createEmptyStats,
  DIRECTIONS,
} from '@/utils/constants';
import {
  createGeometry,
  getCurrentPhase,
  updateVehiclePositions,
  maybeSpawnVehicles,
  computeStats,
  markPassedTimes,
} from '@/utils/simulationEngine';

interface SimulationState {
  config: SignalConfig;
  isRunning: boolean;
  simulationTime: number;
  vehicles: Vehicle[];
  currentPhase: SignalPhase;
  stats: SimulationStats;
  savedSchemes: SavedScheme[];
  geo: ReturnType<typeof createGeometry>;
  lastSpawnTime: Record<Direction, number>;

  setConfig: (config: Partial<SignalConfig>) => void;
  startSimulation: () => void;
  pauseSimulation: () => void;
  resetSimulation: () => void;
  tick: (deltaSeconds: number) => void;
  saveScheme: (name: string) => void;
  deleteScheme: (id: string) => void;
  loadScheme: (config: SignalConfig) => void;
}

const STORAGE_KEY = 'traffic_sim_schemes';

const loadSchemesFromStorage = (): SavedScheme[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveSchemesToStorage = (schemes: SavedScheme[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(schemes));
  } catch {
    // ignore
  }
};

const initialLastSpawn: Record<Direction, number> = {
  north: 0,
  south: 0,
  east: 0,
  west: 0,
};

export const useSimulationStore = create<SimulationState>((set, get) => ({
  config: DEFAULT_CONFIG,
  isRunning: false,
  simulationTime: 0,
  vehicles: [],
  currentPhase: 'NS_GREEN',
  stats: createEmptyStats(),
  savedSchemes: loadSchemesFromStorage(),
  geo: createGeometry(),
  lastSpawnTime: initialLastSpawn,

  setConfig: (partialConfig) => {
    const newConfig = { ...get().config, ...partialConfig };
    set({ config: newConfig });
    if (!get().isRunning) {
      set({ currentPhase: getCurrentPhase(get().simulationTime, newConfig) });
    }
  },

  startSimulation: () => {
    set({ isRunning: true });
  },

  pauseSimulation: () => {
    set({ isRunning: false });
  },

  resetSimulation: () => {
    set({
      isRunning: false,
      simulationTime: 0,
      vehicles: [],
      currentPhase: getCurrentPhase(0, get().config),
      stats: createEmptyStats(),
      lastSpawnTime: { ...initialLastSpawn },
    });
  },

  tick: (deltaSeconds) => {
    const state = get();
    if (!state.isRunning) return;

    const speed = state.config.simulationSpeed;
    const dt = deltaSeconds * speed;
    const newTime = state.simulationTime + dt;
    const phase = getCurrentPhase(newTime, state.config);

    let vehicles = updateVehiclePositions(state.vehicles, dt, phase, state.geo);
    vehicles = markPassedTimes(vehicles, newTime);

    const spawnResult = maybeSpawnVehicles(
      vehicles,
      state.config,
      newTime,
      state.lastSpawnTime,
      state.geo
    );

    const stats = computeStats(spawnResult.vehicles, newTime, state.stats);

    set({
      simulationTime: newTime,
      vehicles: spawnResult.vehicles,
      currentPhase: phase,
      stats,
      lastSpawnTime: spawnResult.lastSpawnTime,
    });
  },

  saveScheme: (name) => {
    const state = get();
    const scheme: SavedScheme = {
      id: `scheme_${Date.now()}`,
      name,
      config: { ...state.config },
      stats: JSON.parse(JSON.stringify(state.stats)),
      savedAt: Date.now(),
    };
    const newSchemes = [...state.savedSchemes, scheme];
    saveSchemesToStorage(newSchemes);
    set({ savedSchemes: newSchemes });
  },

  deleteScheme: (id) => {
    const state = get();
    const newSchemes = state.savedSchemes.filter((s) => s.id !== id);
    saveSchemesToStorage(newSchemes);
    set({ savedSchemes: newSchemes });
  },

  loadScheme: (config) => {
    set({ config });
    if (!get().isRunning) {
      set({ currentPhase: getCurrentPhase(get().simulationTime, config) });
    }
  },
}));
