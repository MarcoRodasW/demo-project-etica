import { createFileRoute } from "@tanstack/react-router";
import { generateText, gateway, Output } from "ai";
import { candidateSchema } from "@/lib/candidate-schema";

export const Route = createFileRoute("/api/extract-candidate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const formData = await request.formData();
        const file = formData.get("file");

        if (!(file instanceof Blob)) {
          return new Response("Missing file", { status: 400 });
        }

        const arrayBuffer = await file.arrayBuffer();

        const { output } = await generateText({
          model: gateway("google/gemini-2.5-flash"),
          system:
            "Eres un asistente que extrae datos estructurados de currículums. " +
            "Devuelve únicamente los datos del candidato solicitados, sin análisis ni evaluación. " +
            "Skills: máximo 10, cada una de 1-3 palabras. Sé preciso y conciso.",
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
                  text: "Extrae los datos del candidato de este CV en el formato solicitado.",
                },
              ],
            },
          ],
          output: Output.object({ schema: candidateSchema }),
          temperature: 0.3,
        });

        return new Response(JSON.stringify(output), {
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});
