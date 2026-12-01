import {
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
  NotFoundException,
  Inject,
  forwardRef,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { createHash, timingSafeEqual } from "node:crypto";
import { AdminLoginDto, CreateAdminProjectDto, CreateAdminCertificateDto } from "./dto/admin.dto";
import { ContactService, StoredContactMessage } from "../contact/contact.service";
import { PrismaService } from "../prisma/prisma.service";
import { safeJsonParse } from "../../common/utils/json.util";
import type { AdminJwtPayload } from "./guards/jwt-auth.guard";

function safeCompare(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export interface AdminProject {
  id: string;
  slug: string;
  title: string;
  category: string;
  tagline: string;
  role: string;
  description: string;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
  createdAt: string;
}

export interface AdminCertificate {
  id: string;
  title: string;
  organization: string;
  year: string;
  role: string;
  description: string;
  technologies: string[];
  createdAt: string;
}

@Injectable()
export class AdminService {
  constructor(
    @Inject(forwardRef(() => ContactService))
    private readonly contactService: ContactService,
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
    @Inject(JwtService)
    private readonly jwtService: JwtService
  ) {}

  async login(dto: AdminLoginDto) {
    const validUser = process.env.ADMIN_USERNAME;
    const validPass = process.env.ADMIN_PASSWORD;
    const jwtSecret = process.env.JWT_SECRET;

    if (!validUser || !validPass || !jwtSecret) {
      throw new InternalServerErrorException(
        "Admin autentifikatsiya muhit o'zgaruvchilari (.env) to'liq sozlanmagan"
      );
    }

    const userMatch = safeCompare(dto.username, validUser);
    const passMatch = safeCompare(dto.password, validPass);

    if (!userMatch || !passMatch) {
      throw new UnauthorizedException("Noto'g'ri login yoki parol kiritildi");
    }

    const payload: AdminJwtPayload = {
      sub: validUser,
      username: validUser,
      role: "SUPER_ADMIN",
    };

    const token = await this.jwtService.signAsync(payload, {
      secret: jwtSecret,
      expiresIn: "12h",
    });

    return {
      success: true,
      token,
      expiresIn: "12h",
      user: {
        username: validUser,
        role: "SUPER_ADMIN",
        fullName: "Humoyun (Vorlun)",
        email: "one.humoyun@gmail.com",
      },
    };
  }

  async getMessages(): Promise<StoredContactMessage[]> {
    return this.contactService.getMessages();
  }

  async deleteMessage(id: string) {
    const deleted = await this.contactService.deleteMessage(id);
    if (!deleted) {
      throw new NotFoundException(`Xabar '${id}' topilmadi`);
    }
    return { success: true, deletedId: id };
  }

  async getProjects(): Promise<AdminProject[]> {
    const rows = await this.prisma.project.findMany({
      orderBy: { createdAt: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      category: row.category,
      tagline: row.tagline,
      role: row.role,
      description: row.description,
      tags: safeJsonParse<string[]>(row.tags, []),
      liveUrl: row.liveUrl ?? undefined,
      githubUrl: row.githubUrl ?? undefined,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async createProject(dto: CreateAdminProjectDto): Promise<AdminProject> {
    const baseSlug =
      dto.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "project";

    const existing = await this.prisma.project.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });

    const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
    const tags = dto.tags && dto.tags.length > 0 ? dto.tags : ["TypeScript", "AI Systems"];

    const created = await this.prisma.project.create({
      data: {
        slug,
        title: dto.title.trim(),
        subtitle: dto.liveUrl ? dto.liveUrl.replace(/^https?:\/\//, "") : dto.category.trim(),
        tagline: dto.tagline.trim(),
        category: dto.category.trim(),
        liveUrl: dto.liveUrl?.trim() || null,
        githubUrl: dto.githubUrl?.trim() || null,
        role: dto.role.trim(),
        timeline: new Date().getFullYear().toString(),
        description: dto.description.trim(),
        gradient: "from-cyan-500/20 via-blue-500/10 to-indigo-500/20",
        accentColor: "#06B6D4",
        architecturalDecisions: JSON.stringify([]),
        metrics: JSON.stringify([]),
        tags: JSON.stringify(tags),
      },
    });

    return {
      id: created.id,
      slug: created.slug,
      title: created.title,
      category: created.category,
      tagline: created.tagline,
      role: created.role,
      description: created.description,
      tags,
      liveUrl: created.liveUrl ?? undefined,
      githubUrl: created.githubUrl ?? undefined,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async getCertificates(): Promise<AdminCertificate[]> {
    const rows = await this.prisma.milestone.findMany({
      where: { type: { in: ["award", "education"] } },
      orderBy: { createdAt: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      title: row.title || row.role,
      organization: row.organization,
      year: row.year,
      role: row.role,
      description: row.description,
      technologies: safeJsonParse<string[]>(row.technologies, []),
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async createCertificate(dto: CreateAdminCertificateDto): Promise<AdminCertificate> {
    const technologies =
      dto.technologies && dto.technologies.length > 0
        ? dto.technologies
        : ["Artificial Intelligence", "TUIT"];

    const created = await this.prisma.milestone.create({
      data: {
        title: dto.title.trim(),
        organization: dto.organization.trim(),
        year: dto.year.trim(),
        period: "Sertifikat / Yutuq",
        role: dto.role.trim(),
        location: "Tashkent, Uzbekistan",
        type: "award",
        description: dto.description.trim(),
        highlights: JSON.stringify([]),
        technologies: JSON.stringify(technologies),
      },
    });

    return {
      id: created.id,
      title: created.title || created.role,
      organization: created.organization,
      year: created.year,
      role: created.role,
      description: created.description,
      technologies,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async deleteProject(id: string) {
    const result = await this.prisma.project.deleteMany({
      where: { id },
    });
    if (result.count === 0) {
      throw new NotFoundException(`Loyiha '${id}' topilmadi`);
    }
    return { success: true, deletedId: id };
  }

  async deleteCertificate(id: string) {
    const result = await this.prisma.milestone.deleteMany({
      where: { id },
    });
    if (result.count === 0) {
      throw new NotFoundException(`Sertifikat '${id}' topilmadi`);
    }
    return { success: true, deletedId: id };
  }

  async getHealth() {
    const memory = process.memoryUsage();
    let dbStatus = "CONNECTED (PostgreSQL)";
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      dbStatus = "DISCONNECTED";
    }

    return {
      status: dbStatus === "DISCONNECTED" ? "DEGRADED" : "OPTIMAL",
      uptimeSeconds: Math.floor(process.uptime()),
      dbStatus,
      memory: {
        rssMb: Math.round(memory.rss / (1024 * 1024)),
        heapUsedMb: Math.round(memory.heapUsed / (1024 * 1024)),
        heapTotalMb: Math.round(memory.heapTotal / (1024 * 1024)),
      },
      nodeVersion: process.version,
      timestamp: new Date().toISOString(),
    };
  }
}
