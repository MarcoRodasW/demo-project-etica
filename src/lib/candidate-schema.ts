import { z } from "zod";

export const candidateSchema = z.object({
  name: z.string().describe("Nombre completo del candidato"),
  email: z
    .string()
    .describe(
      "Email del candidato (puede estar vacío si no se encuentra en el CV)",
    ),
  phone: z.string().optional().describe("Teléfono de contacto"),
  skills: z
    .array(z.string())
    .max(10)
    .describe("Hasta 10 habilidades técnicas identificadas, cada una de 1-3 palabras"),
  experience: z.string().optional().describe("Resumen breve de experiencia laboral"),
  education: z.string().optional().describe("Formación académica resumida"),
});

export type CandidateData = z.infer<typeof candidateSchema>;
