import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Req,
  HttpCode,
  HttpStatus,
  Inject,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { AdminService } from "./admin.service";
import { AdminLoginDto, CreateAdminProjectDto, CreateAdminCertificateDto } from "./dto/admin.dto";
import { JwtAuthGuard, type AuthenticatedAdminRequest } from "./guards/jwt-auth.guard";

@ApiTags("Admin & System Management")
@Controller("admin")
export class AdminController {
  constructor(
    @Inject(AdminService)
    private readonly adminService: AdminService
  ) {}

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: "Admin Authentication via .env Credentials" })
  @ApiResponse({ status: 200, description: "Authentication successful, JWT token returned" })
  @ApiResponse({ status: 401, description: "Invalid credentials" })
  @ApiResponse({ status: 429, description: "Too many login attempts" })
  login(@Body() dto: AdminLoginDto) {
    return this.adminService.login(dto);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Verify Admin Session Token" })
  getProfile(@Req() req: AuthenticatedAdminRequest) {
    return {
      authenticated: true,
      username: req.admin?.username,
      role: req.admin?.role || "SUPER_ADMIN",
    };
  }

  @Get("messages")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "List All Received Contact Form Inquiries" })
  getMessages() {
    return this.adminService.getMessages();
  }

  @Delete("messages/:id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete Contact Form Inquiry" })
  deleteMessage(@Param("id") id: string) {
    return this.adminService.deleteMessage(id);
  }

  @Get("projects")
  @ApiOperation({ summary: "Get All Managed Projects" })
  getProjects() {
    return this.adminService.getProjects();
  }

  @Post("projects")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create New Portfolio Project" })
  createProject(@Body() dto: CreateAdminProjectDto) {
    return this.adminService.createProject(dto);
  }

  @Delete("projects/:id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete Managed Project" })
  deleteProject(@Param("id") id: string) {
    return this.adminService.deleteProject(id);
  }

  @Get("certificates")
  @ApiOperation({ summary: "Get All Managed Certificates & Awards" })
  getCertificates() {
    return this.adminService.getCertificates();
  }

  @Post("certificates")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create New Certificate or Award" })
  createCertificate(@Body() dto: CreateAdminCertificateDto) {
    return this.adminService.createCertificate(dto);
  }

  @Delete("certificates/:id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete Managed Certificate" })
  deleteCertificate(@Param("id") id: string) {
    return this.adminService.deleteCertificate(id);
  }

  @Get("health")
  @ApiOperation({ summary: "Check Server Diagnostics & Health" })
  getHealth() {
    return this.adminService.getHealth();
  }
}
