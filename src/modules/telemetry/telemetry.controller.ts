import { Controller, Get, Inject } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { TelemetryService } from "./telemetry.service";
import { TelemetryMetricsDto } from "./dto/telemetry.dto";

@ApiTags("Telemetry")
@Controller("telemetry")
export class TelemetryController {
  constructor(
    @Inject(TelemetryService)
    private readonly telemetryService: TelemetryService
  ) {}

  @Get()
  @ApiOperation({
    summary: "Live Neural Mesh Telemetry",
    description: "Returns dynamic metrics, memory heap statistics, and regional p99 latencies.",
  })
  @ApiResponse({
    status: 200,
    description: "Telemetry snapshot retrieved successfully",
    type: TelemetryMetricsDto,
  })
  async getTelemetry(): Promise<TelemetryMetricsDto> {
    return this.telemetryService.getLiveTelemetry();
  }
}
