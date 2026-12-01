import { Injectable, Logger, OnModuleInit, Inject } from "@nestjs/common";
import { PrismaService } from "./prisma.service";
import { PORTFOLIO_DATA } from "../../data/portfolio.data";

@Injectable()
export class BootstrapSeedService implements OnModuleInit {
  private readonly logger = new Logger(BootstrapSeedService.name);

  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService
  ) {}

  async onModuleInit() {
    try {
      const [projectCount, profileCount] = await Promise.all([
        this.prisma.project.count(),
        this.prisma.profile.count(),
      ]);

      if (projectCount > 0 && profileCount > 0) {
        return;
      }

      this.logger.log("Database appears empty — running idempotent initial portfolio seed...");
      const { profile, projects, skills, timeline } = PORTFOLIO_DATA;

      await this.prisma.profile.upsert({
        where: { id: "primary" },
        update: {},
        create: {
          id: "primary",
          name: profile.name,
          handle: profile.handle,
          fullName: profile.fullName,
          headline: profile.headline,
          subheadline: profile.subheadline,
          statusBadge: profile.statusBadge,
          location: profile.location,
          email: profile.email,
          phone: profile.phone,
          telegram: profile.telegram,
          telegramUsername: profile.telegramUsername,
          github: profile.github,
          linkedin: profile.linkedin,
          bio: profile.bio,
          cvAtsUrl: profile.cvAtsUrl,
          cvFsUrl: profile.cvFsUrl,
          stats: JSON.stringify(profile.stats),
        },
      });

      for (const project of projects) {
        await this.prisma.project.upsert({
          where: { id: project.id },
          update: {},
          create: {
            id: project.id,
            slug: project.id,
            title: project.title,
            subtitle: project.subtitle,
            tagline: project.tagline,
            category: project.category,
            liveUrl: project.liveUrl ?? null,
            githubUrl: project.githubUrl ?? null,
            role: project.role,
            timeline: project.timeline,
            description: project.description,
            gradient: project.gradient,
            accentColor: project.accentColor,
            architecturalDecisions: JSON.stringify(project.architecturalDecisions),
            metrics: JSON.stringify(project.metrics),
            tags: JSON.stringify(project.tags),
            pipelineSteps: project.pipelineSteps ? JSON.stringify(project.pipelineSteps) : null,
            schemaHighlights: project.schemaHighlights
              ? JSON.stringify(project.schemaHighlights)
              : null,
            codeHighlight: project.codeHighlight ? JSON.stringify(project.codeHighlight) : null,
          },
        });
      }

      for (const skill of skills) {
        await this.prisma.skill.upsert({
          where: { name: skill.name },
          update: {},
          create: {
            name: skill.name,
            category: skill.category,
            proficiency: skill.proficiency,
            experience: skill.experience,
            summary: skill.summary,
            terminalCommand: skill.terminalSnippet.command,
            terminalOutput: JSON.stringify(skill.terminalSnippet.output),
            metrics: skill.terminalSnippet.metrics,
          },
        });
      }

      for (const milestone of timeline) {
        await this.prisma.milestone.upsert({
          where: { id: milestone.id },
          update: {},
          create: {
            id: milestone.id,
            title: milestone.role,
            year: milestone.year,
            period: milestone.period,
            role: milestone.role,
            organization: milestone.organization,
            location: milestone.location,
            type: milestone.type,
            description: milestone.description,
            highlights: JSON.stringify(milestone.highlights),
            technologies: JSON.stringify(milestone.technologies),
          },
        });
      }

      this.logger.log(
        `Seeded initial portfolio (${projects.length} projects, ${skills.length} skills, ${timeline.length} milestones)`
      );
    } catch (err) {
      this.logger.warn("Auto-seed skipped or failed", err);
    }
  }
}
