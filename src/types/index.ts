export type Direction = 'north' | 'south' | 'east' | 'west';

export type SignalPhase =
  | 'NS_GREEN'
  | 'NS_YELLOW'
  | 'ALL_RED_1'
  | 'EW_GREEN'
  | 'EW_YELLOW'
  | 'ALL_RED_2';

export interface SignalConfig {
  northSouthGreen: number;
  eastWestGreen: number;
  yellowTime: number;
  allRedTime: number;
  arrivalRate: number;
  simulationSpeed: number;
}

export interface Vehicle {
  id: string;
  direction: Direction;
  arrivalTime: number;
  passedTime: number | null;
  waitTime: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  isPassed: boolean;
  isMoving: boolean;
  lane: number;
}

export interface DirectionStat {
  totalVehicles: number;
  passedVehicles: number;
  averageWaitTime: number;
  currentQueueLength: number;
  maxQueueLength: number;
  totalWaitTime: number;
}

export interface SimulationStats {
  totalVehicles: number;
  passedVehicles: number;
  averageWaitTime: number;
  totalWaitTime: number;
  directionStats: Record<Direction, DirectionStat>;
}

export interface SavedScheme {
  id: string;
  name: string;
  config: SignalConfig;
  stats: SimulationStats;
  savedAt: number;
}

export interface IntersectionGeometry {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  laneWidth: number;
  roadWidth: number;
}
