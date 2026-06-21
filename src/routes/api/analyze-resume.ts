import { createFileRoute } from "@tanstack/react-router";
import { streamText, gateway, Output } from "ai";
import { analysisSchema } from "@/lib/analysis-schema";

export const Route = createFileRoute("/api/analyze-resume")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const formData = await request.formData();
        const file = formData.get("file");
        const jobDescription = formData.get("jobDescription");

        if (!(file instanceof Blob) || typeof jobDescription !== "string") {
          return new Response("Missing file or jobDescription", {
            status: 400,
          });
        }

        const arrayBuffer = await file.arrayBuffer();

        const result = streamText({
          model: gateway("google/gemini-2.5-flash"),
          system:
            "Eres un asesor de recursos humanos experto. Analiza el CV contra la descripción del puesto de forma CONCISA. " +
            "El análisis debe ser de máximo 2 párrafos cortos (400-500 caracteres). " +
            "Fortalezas: máximo 4, cada una de 1-4 palabras. Áreas de mejora: máximo 3, cada una de 1-4 palabras. " +
            "Skills: máximo 10, cada una de 1-3 palabras. Sé directo y específico, sin relleno.",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "file",
                  data: arrayBuffer,
                  mediaType: file.type || "application/pdf",
                  filename: file.name || "cv.pdf",
                },
                {
                  type: "text",
                  text: `Descripción de la oferta:\n${jobDescription}\n\nAnaliza este CV contra la oferta y devuelve el resultado en el formato solicitado.`,
                },
              ],
            },
          ],
          output: Output.object({ schema: analysisSchema }),
          temperature: 0.3,
        });

        return result.toTextStreamResponse();
      },
    },
  },
});
