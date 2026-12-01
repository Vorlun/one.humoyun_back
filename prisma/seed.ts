import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PORTFOLIO_DATA } from "../src/data/portfolio.data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding PostgreSQL database for Humoyun (Vorlun) Portfolio...");

  const { profile, projects, skills, timeline } = PORTFOLIO_DATA;

  await prisma.profile.upsert({
    where: { id: "primary" },
    update: {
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
    await prisma.project.upsert({
      where: { id: project.id },
      update: {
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
        schemaHighlights: project.schemaHighlights ? JSON.stringify(project.schemaHighlights) : null,
        codeHighlight: project.codeHighlight ? JSON.stringify(project.codeHighlight) : null,
      },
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
        schemaHighlights: project.schemaHighlights ? JSON.stringify(project.schemaHighlights) : null,
        codeHighlight: project.codeHighlight ? JSON.stringify(project.codeHighlight) : null,
      },
    });
  }

  for (const skill of skills) {
    await prisma.skill.upsert({
      where: { name: skill.name },
      update: {
        category: skill.category,
        proficiency: skill.proficiency,
        experience: skill.experience,
        summary: skill.summary,
        terminalCommand: skill.terminalSnippet.command,
        terminalOutput: JSON.stringify(skill.terminalSnippet.output),
        metrics: skill.terminalSnippet.metrics,
      },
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
    await prisma.milestone.upsert({
      where: { id: milestone.id },
      update: {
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

  const existingMessages = await prisma.contactMessage.count();
  if (existingMessages === 0) {
    await prisma.contactMessage.create({
      data: {
        id: "msg_init_demo_01",
        subject: "AI Infrastructure Project Opportunity",
        message:
          "Assalomu alaykum Humoyun, portfoliongizni ko'rib chiqdik. Bizning jamoada AI Systems Lead pozitsiyasi bo'yicha suhbatlashmoqchimiz.",
        senderEmail: "hr@ai-systems.io",
        senderContact: "@tech_recruiter_tashkent (+998 90 987 65 43)",
        status: "NEW",
      },
    });
  }

  console.log(
    `Seeded: 1 profile, ${projects.length} projects, ${skills.length} skills, ${timeline.length} milestones.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
