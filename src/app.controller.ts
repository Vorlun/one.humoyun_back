import { Controller, Get } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";

@ApiTags("Core & Health")
@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: "Server Status & Root" })
  getRoot() {
    return {
      status: "OPTIMAL",
      framework: "NestJS v11",
      architecture: "Enterprise Modular Architecture",
      docs: "/docs",
      author: "Humoyun <one.humoyun@gmail.com>",
      timestamp: new Date().toISOString(),
    };
  }

  @Get("health")
  @ApiOperation({ summary: "System Health Diagnostics" })
  @ApiResponse({ status: 200, description: "System operational" })
  getHealth() {
    return {
      status: "OPTIMAL",
      engine: "NestJS + Prisma Engine",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  }
}
