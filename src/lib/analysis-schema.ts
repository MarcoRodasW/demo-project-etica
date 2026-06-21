import { z } from "zod";

export const analysisSchema = z.object({
  score: z.number().min(0).max(100).describe(
    "Puntuación de afinidad entre el candidato y la oferta (0-100)",
  ),
  analysis: z.string().describe(
    "Análisis conciso de máximo 2 párrafos cortos sobre el fit del candidato con la oferta",
  ),
  strengths: z.array(z.string()).max(4).describe(
    "Máximo 4 fortalezas clave identificadas en el CV, cada una de 1-4 palabras",
  ),
  improvements: z.array(z.string()).max(3).describe(
    "Máximo 3 áreas de mejora o gaps respecto a la oferta, cada una de 1-4 palabras",
  ),
  candidate: z
    .object({
      name: z.string().describe("Nombre completo del candidato"),
      email: z.string().describe("Email del candidato (puede estar vacío si no se encuentra en el CV)"),
      phone: z.string().optional().describe("Teléfono de contacto"),
      skills: z.array(z.string()).max(10).describe(
        "Hasta 10 habilidades técnicas identificadas, cada una de 1-3 palabras",
      ),
      experience: z
        .string()
        .optional()
        .describe("Resumen breve de experiencia laboral"),
      education: z
        .string()
        .optional()
        .describe("Formación académica resumida"),
    })
    .describe("Datos extraídos del CV para crear/actualizar el perfil"),
});

export type AnalysisResult = z.infer<typeof analysisSchema>;
