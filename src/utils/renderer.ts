import { Direction, SignalPhase, Vehicle, IntersectionGeometry } from '@/types';
import {
  LANE_WIDTH,
  ROAD_WIDTH,
  VEHICLE_WIDTH,
  VEHICLE_HEIGHT,
  DIRECTION_COLORS,
} from './constants';

const getSignalColor = (phase: SignalPhase, direction: Direction): string => {
  const isNS = direction === 'north' || direction === 'south';
  if (phase === 'ALL_RED_1' || phase === 'ALL_RED_2') return 'red';
  if (isNS) {
    if (phase === 'NS_GREEN') return 'green';
    if (phase === 'NS_YELLOW') return 'yellow';
    return 'red';
  } else {
    if (phase === 'EW_GREEN') return 'green';
    if (phase === 'EW_YELLOW') return 'yellow';
    return 'red';
  }
};

const drawRoad = (ctx: CanvasRenderingContext2D, geo: IntersectionGeometry) => {
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, geo.centerY - ROAD_WIDTH / 2, geo.width, ROAD_WIDTH);
  ctx.fillRect(geo.centerX - ROAD_WIDTH / 2, 0, ROAD_WIDTH, geo.height);

  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);

  ctx.beginPath();
  ctx.moveTo(0, geo.centerY);
  ctx.lineTo(geo.centerX - ROAD_WIDTH / 2, geo.centerY);
  ctx.moveTo(geo.centerX + ROAD_WIDTH / 2, geo.centerY);
  ctx.lineTo(geo.width, geo.centerY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(geo.centerX, 0);
  ctx.lineTo(geo.centerX, geo.centerY - ROAD_WIDTH / 2);
  ctx.moveTo(geo.centerX, geo.centerY + ROAD_WIDTH / 2);
  ctx.lineTo(geo.centerX, geo.height);
  ctx.stroke();

  ctx.setLineDash([]);

  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 3;
  ctx.strokeRect(geo.centerX - ROAD_WIDTH / 2, geo.centerY - ROAD_WIDTH / 2, ROAD_WIDTH, ROAD_WIDTH);

  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 4]);

  ctx.beginPath();
  ctx.moveTo(geo.centerX - ROAD_WIDTH / 2, geo.centerY - ROAD_WIDTH / 2 - 10);
  ctx.lineTo(geo.centerX - ROAD_WIDTH / 2, geo.centerY - ROAD_WIDTH / 2 + 10);
  ctx.moveTo(geo.centerX + ROAD_WIDTH / 2, geo.centerY - ROAD_WIDTH / 2 - 10);
  ctx.lineTo(geo.centerX + ROAD_WIDTH / 2, geo.centerY - ROAD_WIDTH / 2 + 10);

  ctx.moveTo(geo.centerX - ROAD_WIDTH / 2, geo.centerY + ROAD_WIDTH / 2 - 10);
  ctx.lineTo(geo.centerX - ROAD_WIDTH / 2, geo.centerY + ROAD_WIDTH / 2 + 10);
  ctx.moveTo(geo.centerX + ROAD_WIDTH / 2, geo.centerY + ROAD_WIDTH / 2 - 10);
  ctx.lineTo(geo.centerX + ROAD_WIDTH / 2, geo.centerY + ROAD_WIDTH / 2 + 10);

  ctx.moveTo(geo.centerX - ROAD_WIDTH / 2 - 10, geo.centerY - ROAD_WIDTH / 2);
  ctx.lineTo(geo.centerX - ROAD_WIDTH / 2 + 10, geo.centerY - ROAD_WIDTH / 2);
  ctx.moveTo(geo.centerX - ROAD_WIDTH / 2 - 10, geo.centerY + ROAD_WIDTH / 2);
  ctx.lineTo(geo.centerX - ROAD_WIDTH / 2 + 10, geo.centerY + ROAD_WIDTH / 2);

  ctx.moveTo(geo.centerX + ROAD_WIDTH / 2 - 10, geo.centerY - ROAD_WIDTH / 2);
  ctx.lineTo(geo.centerX + ROAD_WIDTH / 2 + 10, geo.centerY - ROAD_WIDTH / 2);
  ctx.moveTo(geo.centerX + ROAD_WIDTH / 2 - 10, geo.centerY + ROAD_WIDTH / 2);
  ctx.lineTo(geo.centerX + ROAD_WIDTH / 2 + 10, geo.centerY + ROAD_WIDTH / 2);
  ctx.stroke();
  ctx.setLineDash([]);
};

const drawSignalLight = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  vertical: boolean = true
) => {
  const bw = vertical ? 28 : 28;
  const bh = vertical ? 72 : 28;

  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 6);
  ctx.fill();
  ctx.stroke();

  const colors = ['red', 'yellow', 'green'];
  const positions = vertical
    ? [y - bh / 2 + 14, y, y + bh / 2 - 14]
    : [x - bw / 2 + 14, x, x + bw / 2 - 14];

  colors.forEach((c, i) => {
    const active = c === color;
    ctx.beginPath();
    if (vertical) {
      ctx.arc(x, positions[i], 8, 0, Math.PI * 2);
    } else {
      ctx.arc(positions[i], y, 8, 0, Math.PI * 2);
    }
    ctx.fillStyle = active
      ? (c === 'red' ? '#EF4444' : c === 'yellow' ? '#F59E0B' : '#10B981')
      : '#334155';
    ctx.fill();

    if (active) {
      ctx.shadowColor = c === 'red' ? '#EF4444' : c === 'yellow' ? '#F59E0B' : '#10B981';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      if (vertical) {
        ctx.arc(x, positions[i], 8, 0, Math.PI * 2);
      } else {
        ctx.arc(positions[i], y, 8, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  });
};

const drawAllSignals = (ctx: CanvasRenderingContext2D, geo: IntersectionGeometry, phase: SignalPhase) => {
  const offset = ROAD_WIDTH / 2 + 32;

  drawSignalLight(ctx, geo.centerX - offset, geo.centerY - offset, getSignalColor(phase, 'south'));
  drawSignalLight(ctx, geo.centerX + offset, geo.centerY - offset, getSignalColor(phase, 'west'));
  drawSignalLight(ctx, geo.centerX - offset, geo.centerY + offset, getSignalColor(phase, 'east'));
  drawSignalLight(ctx, geo.centerX + offset, geo.centerY + offset, getSignalColor(phase, 'north'));
};

const drawVehicle = (ctx: CanvasRenderingContext2D, v: Vehicle) => {
  const color = DIRECTION_COLORS[v.direction];
  const isVertical = v.direction === 'north' || v.direction === 'south';
  const w = isVertical ? VEHICLE_HEIGHT : VEHICLE_WIDTH;
  const h = isVertical ? VEHICLE_WIDTH : VEHICLE_HEIGHT;

  ctx.save();
  ctx.translate(v.x, v.y);

  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 3);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  if (isVertical) {
    if (v.direction === 'north') {
      ctx.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, 4, 1);
    } else {
      ctx.roundRect(-w / 2 + 2, h / 2 - 6, w - 4, 4, 1);
    }
  } else {
    if (v.direction === 'east') {
      ctx.roundRect(w / 2 - 6, -h / 2 + 2, 4, h - 4, 1);
    } else {
      ctx.roundRect(-w / 2 + 2, -h / 2 + 2, 4, h - 4, 1);
    }
  }
  ctx.fill();

  ctx.restore();
};

const drawDirectionLabels = (ctx: CanvasRenderingContext2D, geo: IntersectionGeometry) => {
  ctx.fillStyle = '#94A3B8';
  ctx.font = 'bold 14px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillText('北 ↑', geo.centerX, 20);
  ctx.fillText('南 ↓', geo.centerX, geo.height - 20);
  ctx.fillText('← 西', 24, geo.centerY);
  ctx.fillText('东 →', geo.width - 24, geo.centerY);
};

export const render = (
  ctx: CanvasRenderingContext2D,
  geo: IntersectionGeometry,
  phase: SignalPhase,
  vehicles: Vehicle[]
) => {
  ctx.clearRect(0, 0, geo.width, geo.height);

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, geo.width, geo.height);

  ctx.fillStyle = '#1E293B';
  const blockSize = 32;
  for (let x = 0; x < geo.width; x += blockSize) {
    for (let y = 0; y < geo.height; y += blockSize) {
      if (
        x + blockSize < geo.centerX - ROAD_WIDTH / 2 ||
        x > geo.centerX + ROAD_WIDTH / 2 ||
        y + blockSize < geo.centerY - ROAD_WIDTH / 2 ||
        y > geo.centerY + ROAD_WIDTH / 2
      ) {
        if ((x / blockSize + y / blockSize) % 2 === 0) {
          ctx.fillRect(x, y, blockSize - 1, blockSize - 1);
        }
      }
    }
  }

  drawRoad(ctx, geo);
  drawAllSignals(ctx, geo, phase);
  drawDirectionLabels(ctx, geo);

  for (const v of vehicles) {
    drawVehicle(ctx, v);
  }
};
