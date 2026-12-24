import { SCAN_CONFIG } from "@/config/scanConfig";
import { bpmToIntervalMs } from "./hrvCalculator";
import type { SensorSample } from "./sensorTypes";
import { maxOf, minOf } from "./stats";

interface ChartData {
  samples: SensorSample[];
  startTime: number;
  edaEvents: number[];
}

interface Point {
  timestamp: number;
  value: number;
}

const HR_BAND = { top: 14, bottom: 92 };
const PROXY_BAND = { top: 98, bottom: 118 };
const GSR_BAND = { top: 124, bottom: 158 };
const LEFT = 34;

/**
 * Draws the recorded readings only: straight segments between real samples,
 * with a break wherever the device stopped sending.
 */
export const drawBiosensorChart = (canvas: HTMLCanvasElement, { samples, startTime, edaEvents }: ChartData) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  const right = width - 8;
  const x = (timestamp: number) => LEFT + ((timestamp - startTime) / SCAN_CONFIG.durationMs) * (right - LEFT);

  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = "hsla(345, 30%, 70%, 0.15)";
  ctx.lineWidth = 1;
  for (let y = 0; y < height; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.fillStyle = "hsla(345, 15%, 40%, 0.9)";
  ctx.font = "11px sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  for (let second = 0; second <= 60; second += 15) {
    ctx.fillText(`${second}s`, Math.min(LEFT + (second / 60) * (right - LEFT), width - 14), height - 8);
  }

  const line = (
    points: Point[], band: { top: number; bottom: number }, min: number, max: number,
    color: string, lineWidth: number, dots = false,
  ) => {
    const y = (value: number) => band.bottom - ((value - min) / (max - min || 1)) * (band.bottom - band.top);
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.beginPath();
    points.forEach((p, i) => {
      const connected = i > 0 && p.timestamp - points[i - 1].timestamp <= SCAN_CONFIG.maxSampleGapMs;
      if (connected) ctx.lineTo(x(p.timestamp), y(p.value));
      else ctx.moveTo(x(p.timestamp), y(p.value));
    });
    ctx.stroke();
    if (dots) {
      points.forEach((p) => {
        ctx.beginPath();
        ctx.arc(x(p.timestamp), y(p.value), 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  };

  const pointsOf = (key: "hr" | "gsr"): Point[] =>
    samples.filter((s) => s[key] !== null).map((s) => ({ timestamp: s.timestamp, value: s[key]! }));

  const gsr = pointsOf("gsr");
  if (gsr.length) {
    const values = gsr.map((p) => p.value);
    line(gsr, GSR_BAND, minOf(values)!, maxOf(values)!, "hsla(15, 75%, 70%, 0.5)", 1.5);
    ctx.strokeStyle = "hsla(15, 75%, 60%, 0.9)";
    ctx.lineWidth = 2;
    edaEvents.forEach((timestamp) => {
      ctx.beginPath();
      ctx.moveTo(x(timestamp), GSR_BAND.top);
      ctx.lineTo(x(timestamp), GSR_BAND.bottom);
      ctx.stroke();
    });
  }

  const hr = pointsOf("hr");
  if (!hr.length) return;

  const changes = hr.slice(1).map((p, i) => ({ timestamp: p.timestamp, value: Math.abs(bpmToIntervalMs(p.value) - bpmToIntervalMs(hr[i].value)) }));
  if (changes.length) {
    line(changes, PROXY_BAND, 0, Math.max(50, maxOf(changes.map((p) => p.value))!), "hsla(175, 50%, 55%, 0.6)", 1.5);
  }

  const values = hr.map((p) => p.value);
  const min = Math.floor((minOf(values)! - 5) / 10) * 10;
  const max = Math.ceil((maxOf(values)! + 5) / 10) * 10;
  ctx.fillStyle = "hsla(345, 15%, 40%, 0.9)";
  ctx.textAlign = "left";
  ctx.fillText(String(max), 4, HR_BAND.top);
  ctx.fillText(String(min), 4, HR_BAND.bottom);
  line(hr, HR_BAND, min, max, "hsla(345, 65%, 60%, 1)", 3, true);
};
