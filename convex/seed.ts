import { internalMutation } from "./_generated/server";
import { requireAdmin } from "./lib/auth";

export const seed = internalMutation({
  args: {},
  handler: async (ctx): Promise<{ jobId: string; candidateIds: string[] }> => {
    await requireAdmin(ctx);

    // 1. Create job
    const jobId = await ctx.db.insert("jobs", {
      title: "Software Engineer - Frontend",
      description: "Buscamos un Software Engineer especializado en React y TypeScript para unirse a nuestro equipo de producto. Trabajarás en la construcción de interfaces de usuario modernas, accesibles y de alto rendimiento.",
      company: "TechCorp",
      location: "Remoto (Latinoamérica)",
      status: "active",
      createdAt: Date.now(),
    });

    // 2. Create candidates
    const candidates = [
      {
        name: "Ana García",
        email: "ana.garcia@email.com",
        phone: "+52 55 1234 5678",
        skills: ["React", "TypeScript", "Tailwind CSS"],
        experience: "3 años de experiencia desarrollando aplicaciones web con React. Trabajó en startup de fintech y e-commerce.",
        education: "Licenciatura en Ciencias de la Computación - UNAM",
      },
      {
        name: "Carlos Mendoza",
        email: "carlos.mendoza@email.com",
        phone: "+57 300 987 6543",
        skills: ["Vue.js", "Node.js", "PostgreSQL"],
        experience: "5 años fullstack. Lideró equipo de 3 desarrolladores en proyecto de gestión de inventarios.",
        education: "Ingeniería de Software - Universidad de los Andes",
      },
      {
        name: "María López",
        email: "maria.lopez@email.com",
        phone: "+54 9 11 2345 6789",
        skills: ["React", "Next.js", "GraphQL", "AWS"],
        experience: "4 años. Experiencia en arquitectura de microfrontends y optimización de rendimiento web.",
        education: "Licenciatura en Ingeniería Informática - UBA",
      },
      {
        name: "Juan Rodríguez",
        email: "juan.rodriguez@email.com",
        phone: "+56 9 8765 4321",
        skills: ["Angular", "Java", "Spring Boot"],
        experience: "2 años de experiencia. Background en desarrollo enterprise con Java, recientemente migrado al frontend.",
        education: "Ingeniería Civil Informática - Universidad de Chile",
      },
    ];

    const candidateIds = [];
    for (const candidate of candidates) {
      const id = await ctx.db.insert("candidates", {
        ...candidate,
        createdAt: Date.now(),
      });
      candidateIds.push(id);
    }

    // 3. Create applications in different statuses
    const applications = [
      {
        candidateId: candidateIds[0],
        status: "destacado" as const,
        aiScore: 92,
        aiNotes: "Excelente candidata. Perfil frontend muy sólido con experiencia relevante en React y TypeScript. Demuestra buena progresión de carrera y experiencia en startups. Recomendada para entrevista técnica.",
      },
      {
        candidateId: candidateIds[1],
        status: "potencial" as const,
        aiScore: 78,
        aiNotes: "Buen perfil fullstack con experiencia en liderazgo. Aunque su especialidad es Vue.js, tiene bases sólidas que podrían adaptarse a React. Valorar capacidad de aprendizaje en entrevista.",
      },
      {
        candidateId: candidateIds[2],
        status: "sin_analizar" as const,
        aiScore: undefined,
        aiNotes: undefined,
      },
      {
        candidateId: candidateIds[3],
        status: "descartado" as const,
        aiScore: 45,
        aiNotes: "Perfil no alineado con los requisitos. Experiencia principalmente en Angular y Java, sin experiencia demostrable en React o el stack moderno de frontend. Se recomienda descartar.",
      },
    ];

    for (const app of applications) {
      const now = Date.now();
      await ctx.db.insert("applications", {
        jobId,
        candidateId: app.candidateId,
        status: app.status,
        aiScore: app.aiScore,
        aiNotes: app.aiNotes,
        appliedAt: now,
        updatedAt: now,
      });
    }

    return { jobId, candidateIds };
  },
});
