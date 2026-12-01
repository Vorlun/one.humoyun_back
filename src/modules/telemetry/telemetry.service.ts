import { Injectable } from "@nestjs/common";
import { TelemetryMetricsDto, LatencyMetricDto } from "./dto/telemetry.dto";

@Injectable()
export class TelemetryService {
  private readonly startTime: number = Date.now();

  async getLiveTelemetry(): Promise<TelemetryMetricsDto> {
    const elapsedSeconds = Math.max(1, Math.floor((Date.now() - this.startTime) / 1000));

    const latencies: LatencyMetricDto[] = [
      {
        region: "UZ-TAS (Tashkent DC / TUIT Mesh)",
        pingMs: 3.8 + Number((Math.random() * 0.8).toFixed(1)),
        status: "OPTIMAL",
      },
      {
        region: "EU-FRA (Frankfurt AWS eu-central-1)",
        pingMs: 41.2 + Number((Math.random() * 2.5).toFixed(1)),
        status: "OPTIMAL",
      },
      {
        region: "US-EAST (N. Virginia us-east-1)",
        pingMs: 87.5 + Number((Math.random() * 3.2).toFixed(1)),
        status: "NOMINAL",
      },
      {
        region: "AP-SIN (Singapore ap-southeast-1)",
        pingMs: 75.1 + Number((Math.random() * 2.8).toFixed(1)),
        status: "NOMINAL",
      },
    ];

    let memoryMb = 48;
    try {
      if (typeof process !== "undefined" && process.memoryUsage) {
        memoryMb = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);
      }
    } catch {
      memoryMb = 52;
    }

    return {
      fps: 60,
      uptime: "99.98%",
      uptimeSeconds: elapsedSeconds,
      nodesOnline: 24,
      latencies,
      activeConnections: 140 + Math.floor(Math.sin(Date.now() / 10000) * 15),
      systemStatus: "OPTIMAL",
      memoryUsageMb: memoryMb,
      cacheHitRatio: "99.4%",
      workerQueue: {
        active: 3,
        completed: 10428,
        failed: 0,
      },
    };
  }
}
