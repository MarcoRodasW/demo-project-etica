import { internalMutation } from "./_generated/server";
import { requireAdmin } from "./lib/auth";

const JOBS = [
  {
    title: "Senior Frontend Engineer",
    company: "Meridian Labs",
    location: "Remoto (Latinoamérica)",
    status: "active" as const,
    type: "full-time" as const,
    salary: "USD 70,000 – 95,000",
    technologies: ["React", "TypeScript", "TanStack Query", "Tailwind CSS", "Vite", "Playwright"],
    description:
      "Meridian Labs construye herramientas de análisis de datos para equipos de producto. Buscamos un Senior Frontend Engineer que lidere la evolución de nuestro dashboard principal, una SPA compleja con visualizaciones interactivas y colaboración en tiempo real.\n\nResponsabilidades:\n• Diseñar e implementar componentes reutilizables con React 19 y TypeScript estricto\n• Optimizar rendimiento de tablas con +100k filas y gráficos D3.js\n• Colaborar con diseño para mantener un design system consistente\n• Mentorear a 2 engineers junior del equipo de frontend\n\nRequisitos:\n• 5+ años de experiencia con React y TypeScript\n• Experiencia demostrable optimizando aplicaciones de alto tráfico\n• Familiaridad con testing (Vitest, Playwright) y CI/CD\n• Inglés B2+ para comunicación con equipos en US",
    createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
  },
  {
    title: "Backend Engineer — Platform",
    company: "Kumo Systems",
    location: "Ciudad de México, MX",
    status: "active" as const,
    type: "full-time" as const,
    salary: "MXN 85,000 – 120,000 / mes",
    technologies: ["Go", "PostgreSQL", "Kubernetes", "gRPC", "Terraform", "Datadog"],
    description:
      "Kumo Systems opera una plataforma multi-tenant que procesa +2M de eventos diarios para clientes enterprise. Buscamos un Backend Engineer para el equipo de Platform, responsable de la infraestructura core y los servicios compartidos.\n\nLo que harás:\n• Construir y mantener microservicios en Go que manejan autenticación, billing y notificaciones\n• Diseñar schemas en PostgreSQL con enfoque en performance y migraciones zero-downtime\n• Automatizar infraestructura en GCP con Terraform y Kubernetes\n• Participar en on-call rotation (1 semana cada 6 semanas, compensada)\n\nBuscamos:\n• 3+ años con Go o Rust, o experiencia sólida transfiriendo desde Java/C#\n• Conocimiento profundo de PostgreSQL: query planning, indexing, partitioning\n• Experiencia con observabilidad (Datadog, Grafana, OpenTelemetry)\n• Mentalidad de ownership: si ves algo roto, lo arreglas",
    createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
  },
  {
    title: "Fullstack Developer — Fintech",
    company: "Cuenta Clara",
    location: "Buenos Aires, AR (Híbrido)",
    status: "active" as const,
    type: "full-time" as const,
    salary: "ARS 2,800,000 – 3,500,000 / mes",
    technologies: ["Next.js", "Node.js", "tRPC", "Prisma", "PostgreSQL", "Redis", "Docker"],
    description:
      "Cuenta Clara es una fintech que simplifica la contabilidad para PyMEs en Argentina. Nuestro producto integra facturación electrónica con AFIP, conciliación bancaria automática y reportes impositivos.\n\nTu rol:\n• Desarrollar features end-to-end en nuestro monolito Next.js (App Router)\n• Integrar APIs de bancos y servicios de facturación electrónica\n• Escribir tests de integración que validen flujos financieros críticos\n• Participar en decisiones de producto junto al CTO y al equipo de diseño\n\nStack y prácticas:\n• Next.js 15 con App Router, Server Components, y tRPC para type-safety\n• Prisma ORM sobre PostgreSQL, Redis para cache y colas de jobs\n• Deploy en Docker con GitHub Actions, monitoreo con Sentry\n• Code review obligatorio, pair programming los viernes",
    createdAt: Date.now() - 1 * 24 * 60 * 60 * 1000,
  },
  {
    title: "Mobile Engineer (React Native)",
    company: "SaludYa",
    location: "Remoto (Argentina)",
    status: "active" as const,
    type: "full-time" as const,
    salary: "USD 4,500 – 6,000 / mes",
    technologies: ["React Native", "Expo", "TypeScript", "Zustand", "Firebase", "EAS Build"],
    description:
      "SaludYa conecta pacientes con profesionales de la salud a través de telemedicina. Nuestra app tiene +200k descargas y 4.7★ en ambas stores.\n\nEl desafío:\n• Migrar la app de Expo managed a bare workflow para integrar SDKs nativos de videollamada\n• Implementar módulo de recetas electrónicas con firma digital y validación con ANMAT\n• Optimizar el flujo de notificaciones push (actualmente 30% de pérdida)\n• Trabajar con el equipo de backend para diseñar la API GraphQL de la v3\n\nPerfil ideal:\n• 3+ años con React Native en producción, idealmente con apps en stores\n• Experiencia con módulos nativos (Swift/Kotlin) o bridge personalizado\n• Conocimiento de CI/CD mobile: EAS Build, Fastlane, TestFlight\n• Atención al detalle UX: animaciones fluidas, gesture handling, offline-first",
    createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
  },
  {
    title: "DevOps / SRE Engineer",
    company: "Infrastruct",
    location: "Remoto (Global)",
    status: "active" as const,
    type: "contract" as const,
    salary: "USD 8,000 – 11,000 / mes",
    technologies: ["AWS", "Terraform", "Kubernetes", "ArgoCD", "Prometheus", "Python", "Bash"],
    description:
      "Infrastruct es una consultora DevOps que trabaja con startups Serie A-C en US y Europa. Buscamos un SRE contractor para un engagement de 12 meses con uno de nuestros clientes: una plataforma de logística que escala de 50k a 500k shipments/día.\n\nScope del engagement:\n• Migrar workloads de ECS a EKS con zero-downtime\n• Implementar GitOps con ArgoCD y Helm charts versionados\n• Diseñar SLOs/SLIs y dashboards en Grafana para el equipo de producto\n• Automatizar incident response con PagerDuty y runbooks en Python\n\nRequisitos:\n• 4+ años en roles DevOps/SRE con producción a escala\n• Certificación AWS Solutions Architect (Associate o Professional)\n• Experiencia real con Kubernetes en producción (no solo minikube)\n• Disponibilidad para overlap 4h con timezone US-East\n• Inglés C1 — comunicación diaria con el CTO y el equipo de engineering",
    createdAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
  },
  {
    title: "Data Engineer — Analytics",
    company: "Meridian Labs",
    location: "Remoto (Latinoamérica)",
    status: "active" as const,
    type: "full-time" as const,
    salary: "USD 60,000 – 85,000",
    technologies: ["Python", "dbt", "Snowflake", "Airflow", "Fivetran", "Metabase"],
    description:
      "En Meridian Labs, el equipo de Analytics construye los pipelines que alimentan nuestro producto de business intelligence. Buscamos un Data Engineer que diseñe y mantenga la infraestructura de datos que usan +500 empresas.\n\nTu día a día:\n• Modelar datos en dbt con enfoque en data quality y testing automatizado\n• Orquestar pipelines en Airflow que procesan +50GB diarios desde 12 fuentes\n• Optimizar queries en Snowflake: clustering, materialized views, warehouse sizing\n• Colaborar con analistas para definir métricas de negocio y KPIs\n\nLo que valoramos:\n• 3+ años con modern data stack (dbt, Snowflake/BigQuery, Airflow/Dagster)\n• SQL avanzado: window functions, CTEs recursivos, query optimization\n• Python para ETLs custom y scripts de data validation\n• Experiencia con data governance: lineage, cataloging, access control",
    createdAt: Date.now() - 4 * 24 * 60 * 60 * 1000,
  },
  {
    title: "UX/UI Designer — Producto",
    company: "Nómada Digital",
    location: "Medellín, CO (Presencial)",
    status: "active" as const,
    type: "full-time" as const,
    salary: "COP 8,000,000 – 12,000,000 / mes",
    technologies: ["Figma", "Framer", "Storybook", "Maze", "Hotjar", "Linear"],
    description:
      "Nómada Digital crea herramientas para trabajadores remotos y nómadas digitales. Nuestro producto principal ayuda a gestionar visas, impuestos y residencia fiscal en múltiples países.\n\nEl rol:\n• Liderar el rediseño de nuestro onboarding (actualmente 40% drop-off)\n• Crear prototipos de alta fidelidad y validar con usuarios reales via Maze\n• Mantener y evolucionar nuestro design system en Figma + Storybook\n• Trabajar con engineering para asegurar pixel-perfect implementation\n\nBuscamos:\n• 4+ años diseñando productos digitales B2B o SaaS\n• Portfolio que demuestre proceso: research → wireframes → prototipo → métricas\n• Dominio de Figma: auto-layout, variables, prototyping con conditional logic\n• Experiencia con user research: entrevistas, usability testing, análisis de heatmaps\n• Español nativo, inglés B2+ para entrevistas con usuarios internacionales",
    createdAt: Date.now() - 6 * 24 * 60 * 60 * 1000,
  },
  {
    title: "QA Automation Engineer",
    company: "Kumo Systems",
    location: "Remoto (LATAM)",
    status: "active" as const,
    type: "full-time" as const,
    salary: "USD 45,000 – 65,000",
    technologies: ["Playwright", "TypeScript", "Cypress", "GitHub Actions", "Percy", "k6"],
    description:
      "En Kumo Systems, la calidad no es opcional. Nuestro producto maneja datos financieros de empresas y un bug puede costar millones. Buscamos un QA Automation Engineer que construya y mantenga nuestra estrategia de testing.\n\nResponsabilidades:\n• Diseñar el framework de E2E testing con Playwright (actualmente migrando desde Cypress)\n• Implementar visual regression testing con Percy en 200+ componentes\n• Automatizar performance testing con k6 para validar SLAs de API\n• Integrar todo en GitHub Actions con parallelization y flaky test detection\n\nPerfil:\n• 3+ años en QA automation, idealmente en productos B2B con alta complejidad\n• TypeScript sólido — nuestros tests son código de producción\n• Experiencia con CI/CD: GitHub Actions, CircleCI, o similar\n• Mentalidad analítica: no solo encuentras bugs, entiendes por qué ocurren\n• Comunicación clara para escribir bug reports que engineering pueda actuar",
    createdAt: Date.now() - 8 * 24 * 60 * 60 * 1000,
  },
  {
    title: "Engineering Manager",
    company: "Cuenta Clara",
    location: "Buenos Aires, AR (Híbrido)",
    status: "closed" as const,
    type: "full-time" as const,
    salary: "ARS 4,500,000 – 5,500,000 / mes",
    technologies: ["Leadership", "Agile", "OKRs", "1:1s", "Career Ladders", "Hiring"],
    description:
      "Cuenta Clara está creciendo de 8 a 20 personas en engineering. Buscamos nuestro primer Engineering Manager para escalar el equipo sin perder velocidad ni calidad.\n\nTu misión:\n• Liderar 2 squads (6-8 personas cada uno) con tech leads reportando a ti\n• Implementar procesos de hiring: JD, screening, entrevistas técnicas y culturales\n• Diseñar career ladders y facilitar crecimiento para IC y managers\n• Conducir 1:1s semanales, performance reviews semestrales, y calibración\n\nLo que esperamos:\n• 5+ años como IC en software, 2+ años liderando equipos\n• Experiencia hireando: has construido equipos desde 0 o escalado de 5 a 15+\n• Frameworks de gestión: situational leadership, radical candor, maker vs manager\n• Background técnico suficiente para participar en architectural decisions\n• Empatía y comunicación: engineering es un deporte de equipo",
    createdAt: Date.now() - 15 * 24 * 60 * 60 * 1000,
  },
  {
    title: "AI/ML Engineer — NLP",
    company: "Lingua AI",
    location: "Remoto (Global)",
    status: "active" as const,
    type: "contract" as const,
    salary: "USD 9,000 – 13,000 / mes",
    technologies: ["Python", "PyTorch", "Transformers", "LangChain", "FastAPI", "AWS SageMaker"],
    description:
      "Lingua AI construye asistentes de escritura para equipos legales. Nuestro modelo fine-tuned en contratos reduce el tiempo de revisión de documentos en 60%. Buscamos un ML Engineer para escalar nuestra infraestructura de inferencia.\n\nEl desafío técnico:\n• Optimizar latencia de inferencia de 2.3s a <800ms para modelos de 7B parámetros\n• Implementar RAG pipeline con embeddings, vector DB (Pinecone) y re-ranking\n• Fine-tunar modelos LLaMA 3 en dataset propietario de +500k contratos\n• Deploy en SageMaker con auto-scaling y A/B testing de modelos\n\nRequisitos:\n• 3+ años en ML/NLP en producción (no solo notebooks)\n• Experiencia con LLMs: fine-tuning, quantization, vLLM/TGI\n• Python sólido y experiencia con frameworks de serving (FastAPI, Triton)\n• Papers publicados o contribuciones open-source son un plus, no un requisito\n• Inglés C1 — equipo distribuido en 6 países",
    createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
  },
];

export const seed = internalMutation({
  args: {},
  handler: async (ctx): Promise<{ jobIds: string[]; candidateIds: string[] }> => {
    //await requireAdmin(ctx);

    const existingJobs = await ctx.db.query("jobs").collect();
    if (existingJobs.length > 0) {
      for (const job of existingJobs) {
        await ctx.db.delete(job._id);
      }
    }

    const existingCandidates = await ctx.db.query("candidates").collect();
    if (existingCandidates.length > 0) {
      for (const candidate of existingCandidates) {
        await ctx.db.delete(candidate._id);
      }
    }

    const existingApplications = await ctx.db.query("applications").collect();
    if (existingApplications.length > 0) {
      for (const app of existingApplications) {
        await ctx.db.delete(app._id);
      }
    }

    const jobIds: string[] = [];
    for (const job of JOBS) {
      const id = await ctx.db.insert("jobs", job);
      jobIds.push(id);
    }

    const candidates = [
      {
        name: "Ana García",
        email: "ana.garcia@email.com",
        phone: "+52 55 1234 5678",
        skills: ["React", "TypeScript", "Tailwind CSS", "TanStack Query", "Vite", "Playwright"],
        experience: "6 años desarrollando SPAs complejas. Lideré la migración de un dashboard de jQuery a React en una fintech con +100k usuarios. Experiencia con performance optimization y design systems.",
        education: "Licenciatura en Ciencias de la Computación - UNAM",
      },
      {
        name: "Carlos Mendoza",
        email: "carlos.mendoza@email.com",
        phone: "+57 300 987 6543",
        skills: ["Go", "PostgreSQL", "Kubernetes", "Terraform", "gRPC"],
        experience: "7 años fullstack, últimos 4 enfocados en backend con Go. Diseñé microservicios que procesan +1M requests/día. Lideré migración de monolito a microservicios en startup de logística.",
        education: "Ingeniería de Software - Universidad de los Andes",
      },
      {
        name: "María López",
        email: "maria.lopez@email.com",
        phone: "+54 9 11 2345 6789",
        skills: ["Next.js", "Node.js", "tRPC", "Prisma", "PostgreSQL", "Redis"],
        experience: "5 años fullstack. Construí features de facturación electrónica integradas con AFIP. Experiencia con monorepos, testing de integración y CI/CD en fintech.",
        education: "Licenciatura en Ingeniería Informática - UBA",
      },
      {
        name: "Juan Rodríguez",
        email: "juan.rodriguez@email.com",
        phone: "+56 9 8765 4321",
        skills: ["React Native", "Expo", "TypeScript", "Firebase", "GraphQL"],
        experience: "4 años mobile, 3 con React Native. Publiqué 5 apps en stores con +500k descargas combinadas. Experiencia con módulos nativos y optimización de performance.",
        education: "Ingeniería Civil Informática - Universidad de Chile",
      },
    ];

    const candidateIds: string[] = [];
    for (const candidate of candidates) {
      const id = await ctx.db.insert("candidates", {
        ...candidate,
        createdAt: Date.now(),
      });
      candidateIds.push(id);
    }

    const applications = [
      {
        jobId: jobIds[0],
        candidateId: candidateIds[0],
        status: "destacado" as const,
        aiScore: 94,
        aiNotes: "Excelente match. 6 años de React/TypeScript con experiencia relevante en dashboards complejos y performance. Liderazgo técnico demostrado. Recomendada para entrevista con el hiring manager.",
      },
      {
        jobId: jobIds[1],
        candidateId: candidateIds[1],
        status: "destacado" as const,
        aiScore: 91,
        aiNotes: "Perfil ideal para Platform team. Go + PostgreSQL + Kubernetes con experiencia a escala. Background en microservicios y ownership mentality. Avanzar a technical round.",
      },
      {
        jobId: jobIds[2],
        candidateId: candidateIds[2],
        status: "potencial" as const,
        aiScore: 82,
        aiNotes: "Buen fit técnico con Next.js y experiencia en fintech. Valorar conocimiento de AFIP y facturación electrónica. Preguntar sobre experiencia con conciliación bancaria en entrevista.",
      },
      {
        jobId: jobIds[3],
        candidateId: candidateIds[3],
        status: "sin_analizar" as const,
        aiScore: undefined,
        aiNotes: undefined,
      },
    ];

    for (const app of applications) {
      const now = Date.now();
      await ctx.db.insert("applications", {
        jobId: app.jobId,
        candidateId: app.candidateId,
        status: app.status,
        aiScore: app.aiScore,
        aiNotes: app.aiNotes,
        appliedAt: now,
        updatedAt: now,
      });
    }

    return { jobIds, candidateIds };
  },
});
