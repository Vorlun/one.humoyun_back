import { ApiProperty } from "@nestjs/swagger";

export class LatencyMetricDto {
  @ApiProperty({ type: String, example: "UZ-TAS (Tashkent DC / TUIT Mesh)" })
  region: string;

  @ApiProperty({ type: Number, example: 4.2 })
  pingMs: number;

  @ApiProperty({ enum: ["OPTIMAL", "NOMINAL", "DEGRADED"], example: "OPTIMAL" })
  status: "OPTIMAL" | "NOMINAL" | "DEGRADED";
}

export class WorkerQueueDto {
  @ApiProperty({ type: Number, example: 3 })
  active: number;

  @ApiProperty({ type: Number, example: 10428 })
  completed: number;

  @ApiProperty({ type: Number, example: 0 })
  failed: number;
}

export class TelemetryMetricsDto {
  @ApiProperty({ type: Number, example: 60 })
  fps: number;

  @ApiProperty({ type: String, example: "99.98%" })
  uptime: string;

  @ApiProperty({ type: Number, example: 1420 })
  uptimeSeconds: number;

  @ApiProperty({ type: Number, example: 24 })
  nodesOnline: number;

  @ApiProperty({ type: () => [LatencyMetricDto] })
  latencies: LatencyMetricDto[];

  @ApiProperty({ type: Number, example: 142 })
  activeConnections: number;

  @ApiProperty({ enum: ["OPTIMAL", "DEGRADED", "CRITICAL"], example: "OPTIMAL" })
  systemStatus: "OPTIMAL" | "DEGRADED" | "CRITICAL";

  @ApiProperty({ type: Number, example: 48.5 })
  memoryUsageMb: number;

  @ApiProperty({ type: String, example: "99.4%" })
  cacheHitRatio: string;

  @ApiProperty({ type: () => WorkerQueueDto })
  workerQueue: WorkerQueueDto;
}
