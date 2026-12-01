import { Controller, Get, Query, Param, NotFoundException, Inject } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam } from "@nestjs/swagger";
import { PortfolioService } from "./portfolio.service";
import { PortfolioQueryDto } from "./dto/portfolio-query.dto";

@ApiTags("Portfolio & Systems")
@Controller("portfolio")
export class PortfolioController {
  constructor(
    @Inject(PortfolioService)
    private readonly portfolioService: PortfolioService
  ) {}

  @Get()
  @ApiOperation({
    summary: "Full Structured Portfolio Model",
    description: "Fetches profile data, projects, skills matrix, and timeline milestones.",
  })
  @ApiResponse({ status: 200, description: "Portfolio payload retrieved" })
  async getPortfolio(@Query() query: PortfolioQueryDto) {
    return this.portfolioService.getPortfolio(query);
  }

  @Get("projects")
  @ApiOperation({ summary: "List Architectural Case Studies" })
  @ApiQuery({ name: "category", required: false, enum: ["All", "AI & Automation", "Enterprise Systems", "Speech & Voice AI"] })
  async getProjects(@Query("category") category?: string) {
    return this.portfolioService.getProjects(category);
  }

  @Get("skills")
  @ApiOperation({ summary: "List Technical Competencies Matrix" })
  @ApiQuery({ name: "category", required: false, enum: ["All", "Backend", "Frontend", "AI & Systems"] })
  async getSkills(@Query("category") category?: string) {
    return this.portfolioService.getSkills(category);
  }

  @Get("timeline")
  @ApiOperation({ summary: "List Career & Academic Credentials" })
  @ApiQuery({ name: "type", required: false, enum: ["all", "career", "education", "competitive"] })
  async getTimeline(@Query("type") type?: string) {
    return this.portfolioService.getTimeline(type);
  }

  @Get("projects/:id")
  @ApiOperation({ summary: "Get Project Details by ID" })
  @ApiParam({ name: "id", example: "hujjatplus" })
  async getProjectById(@Param("id") id: string) {
    const project = await this.portfolioService.getProjectById(id);
    if (!project) {
      throw new NotFoundException(`Project '${id}' not found`);
    }
    return project;
  }
}
