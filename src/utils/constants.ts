import { Direction, SignalConfig, SimulationStats, DirectionStat } from '@/types';

export const DEFAULT_CONFIG: SignalConfig = {
  northSouthGreen: 30,
  eastWestGreen: 30,
  yellowTime: 3,
  allRedTime: 1,
  arrivalRate: 12,
  simulationSpeed: 1,
};

export const createEmptyDirectionStat = (): DirectionStat => ({
  totalVehicles: 0,
  passedVehicles: 0,
  averageWaitTime: 0,
  currentQueueLength: 0,
  maxQueueLength: 0,
  totalWaitTime: 0,
});

export const createEmptyStats = (): SimulationStats => ({
  totalVehicles: 0,
  passedVehicles: 0,
  averageWaitTime: 0,
  totalWaitTime: 0,
  directionStats: {
    north: createEmptyDirectionStat(),
    south: createEmptyDirectionStat(),
    east: createEmptyDirectionStat(),
    west: createEmptyDirectionStat(),
  },
});

export const DIRECTIONS: Direction[] = ['north', 'south', 'east', 'west'];

export const DIRECTION_LABELS: Record<Direction, string> = {
  north: '北',
  south: '南',
  east: '东',
  west: '西',
};

export const DIRECTION_COLORS: Record<Direction, string> = {
  north: '#3B82F6',
  south: '#8B5CF6',
  east: '#F59E0B',
  west: '#10B981',
};

export const VEHICLE_WIDTH = 28;
export const VEHICLE_HEIGHT = 14;
export const VEHICLE_GAP = 8;
export const VEHICLE_SPACING = VEHICLE_HEIGHT + VEHICLE_GAP;
export const VEHICLE_SPEED = 120;

export const LANE_WIDTH = 38;
export const ROAD_WIDTH = LANE_WIDTH * 2;

export const CANVAS_WIDTH = 640;
export const CANVAS_HEIGHT = 640;

export const PHASE_LABELS: Record<string, string> = {
  NS_GREEN: '南北绿灯',
  NS_YELLOW: '南北黄灯',
  ALL_RED_1: '全红清空',
  EW_GREEN: '东西绿灯',
  EW_YELLOW: '东西黄灯',
  ALL_RED_2: '全红清空',
};
