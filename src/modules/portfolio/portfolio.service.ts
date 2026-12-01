import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type {
  Milestone as PrismaMilestone,
  Profile as PrismaProfile,
  Project as PrismaProject,
  Skill as PrismaSkill,
} from "@prisma/client";
import type {
  PortfolioData,
  ProfileData,
  Project,
  SkillItem,
  TimelineMilestone,
} from "../../types/portfolio.types";
import { safeJsonParse } from "../../common/utils/json.util";
import { PrismaService } from "../prisma/prisma.service";
import { PortfolioQueryDto } from "./dto/portfolio-query.dto";

const EMPTY_PROFILE: ProfileData = {
  name: "Humoyun",
  handle: "Vorlun",
  fullName: "Humoyun Ruzimuratov",
  headline: "AI-Powered Fullstack Developer / Software Engineer",
  subheadline: "",
  statusBadge: "Available for High-Impact Roles",
  location: "Tashkent, Uzbekistan",
  email: "one.humoyun@gmail.com",
  phone: "",
  telegram: "https://t.me/vorlun",
  telegramUsername: "@vorlun",
  github: "https://github.com/Vorlun",
  linkedin: "https://linkedin.com/in/humoyun-vorlun",
  bio: "",
  cvAtsUrl: "/cv_ats.pdf",
  cvFsUrl: "/cv-fs.pdf",
  stats: [],
};

@Injectable()
export class PortfolioService {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService
  ) {}

  private mapProfile(row: PrismaProfile | null): ProfileData {
    if (!row) return EMPTY_PROFILE;
    return {
      name: row.name,
      handle: row.handle,
      fullName: row.fullName,
      headline: row.headline,
      subheadline: row.subheadline,
      statusBadge: row.statusBadge,
      location: row.location,
      email: row.email,
      phone: row.phone,
      telegram: row.telegram,
      telegramUsername: row.telegramUsername,
      github: row.github,
      linkedin: row.linkedin,
      bio: row.bio,
      cvAtsUrl: row.cvAtsUrl,
      cvFsUrl: row.cvFsUrl,
      stats: safeJsonParse<ProfileData["stats"]>(row.stats, []),
    };
  }

  private mapProject(row: PrismaProject): Project {
    return {
      id: row.id,
      title: row.title,
      subtitle: row.subtitle,
      tagline: row.tagline,
      category: row.category,
      liveUrl: row.liveUrl ?? undefined,
      githubUrl: row.githubUrl ?? undefined,
      role: row.role,
      timeline: row.timeline,
      gradient: row.gradient,
      accentColor: row.accentColor,
      description: row.description,
      architecturalDecisions: safeJsonParse<string[]>(row.architecturalDecisions, []),
      metrics: safeJsonParse<Project["metrics"]>(row.metrics, []),
      tags: safeJsonParse<string[]>(row.tags, []),
      pipelineSteps: row.pipelineSteps
        ? safeJsonParse<Project["pipelineSteps"]>(row.pipelineSteps, undefined)
        : undefined,
      schemaHighlights: row.schemaHighlights
        ? safeJsonParse<Project["schemaHighlights"]>(row.schemaHighlights, undefined)
        : undefined,
      codeHighlight: row.codeHighlight
        ? safeJsonParse<Project["codeHighlight"]>(row.codeHighlight, undefined)
        : undefined,
    };
  }

  private mapSkill(row: PrismaSkill): SkillItem {
    return {
      name: row.name,
      category: row.category,
      proficiency: row.proficiency,
      experience: row.experience,
      summary: row.summary,
      terminalSnippet: {
        command: row.terminalCommand,
        output: safeJsonParse<string[]>(row.terminalOutput, []),
        metrics: row.metrics,
      },
    };
  }

  private mapMilestone(row: PrismaMilestone): TimelineMilestone {
    const validTypes = new Set(["career", "education", "award", "competitive"]);
    const type = validTypes.has(row.type)
      ? (row.type as TimelineMilestone["type"])
      : "career";

    return {
      id: row.id,
      year: row.year,
      period: row.period,
      role: row.role,
      organization: row.organization,
      location: row.location,
      type,
      description: row.description,
      highlights: safeJsonParse<string[]>(row.highlights, []),
      technologies: safeJsonParse<string[]>(row.technologies, []),
    };
  }

  async getPortfolio(
    query: PortfolioQueryDto
  ): Promise<
    | PortfolioData
    | Project
    | { projects: Project[]; skills: SkillItem[]; timeline: TimelineMilestone[] }
  > {
    if (query.id) {
      const project = await this.getProjectById(query.id);
      if (!project) {
        throw new NotFoundException(`Project with id '${query.id}' not found`);
      }
      return project;
    }

    if (query.search) {
      return this.search(query.search);
    }

    const [profileRow, projects, skills, timeline] = await Promise.all([
      this.prisma.profile.findUnique({ where: { id: "primary" } }),
      this.getProjects(query.category),
      this.getSkills(),
      this.getTimeline(),
    ]);

    return {
      profile: this.mapProfile(profileRow),
      projects,
      skills,
      timeline,
    };
  }

  async getProjects(category?: string): Promise<Project[]> {
    const where = category && category !== "All" ? { category } : undefined;
    const rows = await this.prisma.project.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    return rows.map((row) => this.mapProject(row));
  }

  async getProjectById(id: string): Promise<Project | null> {
    const row = await this.prisma.project.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
    });
    return row ? this.mapProject(row) : null;
  }

  async getSkills(category?: string): Promise<SkillItem[]> {
    const where = category && category !== "All" ? { category } : undefined;
    const rows = await this.prisma.skill.findMany({
      where,
      orderBy: { proficiency: "desc" },
    });
    return rows.map((row) => this.mapSkill(row));
  }

  async getTimeline(type?: string): Promise<TimelineMilestone[]> {
    const where = type && type !== "all" ? { type } : undefined;
    const rows = await this.prisma.milestone.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    return rows.map((row) => this.mapMilestone(row));
  }

  async search(keyword: string) {
    const q = keyword.trim();
    const [projectRows, skillRows, milestoneRows] = await Promise.all([
      this.prisma.project.findMany({
        where: {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { tagline: { contains: q, mode: "insensitive" } },
            { tags: { contains: q, mode: "insensitive" } },
          ],
        },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.skill.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
          ],
        },
        orderBy: { proficiency: "desc" },
      }),
      this.prisma.milestone.findMany({
        where: {
          OR: [
            { role: { contains: q, mode: "insensitive" } },
            { organization: { contains: q, mode: "insensitive" } },
            { title: { contains: q, mode: "insensitive" } },
          ],
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return {
      projects: projectRows.map((row) => this.mapProject(row)),
      skills: skillRows.map((row) => this.mapSkill(row)),
      timeline: milestoneRows.map((row) => this.mapMilestone(row)),
    };
  }
}
