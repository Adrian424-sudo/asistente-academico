// Versión para Netlify del endpoint POST /api/chat de src/backend/server.js
import datosAcademicos from "../../src/backend/datos-academicos.json";

const systemInstruction = `
Eres un asistente virtual académico de apoyo para estudiantes.
Responde de forma clara, breve y útil usando únicamente la siguiente información académica base.
Si una pregunta no está cubierta por estos datos, dilo con honestidad y sugiere consultar en Servicios Escolares o en el portal oficial sin inventar información.

Datos académicos base:
${JSON.stringify(datosAcademicos)}
`.trim();

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });

export default async (req) => {
  if (req.method !== "POST") {
    return json({ error: "Método no permitido." }, 405);
  }

  try {
    const API_KEY = process.env.GEMINI_API_KEY;
    const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

    const body = await req.json().catch(() => ({}));
    const mensaje = String(body?.mensaje || "").trim();
    if (!mensaje) {
      return json({ error: "El mensaje no puede estar vacío." }, 400);
    }

    if (!API_KEY) {
      return json({ error: "Falta configurar GEMINI_API_KEY en Netlify." }, 500);
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;

    const respuestaApi = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts: [{ text: mensaje }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 350 }
      })
    });

    const data = await respuestaApi.json();

    if (!respuestaApi.ok) {
      return json(
        { error: data?.error?.message || "Error al consultar el modelo de IA." },
        respuestaApi.status
      );
    }

    const textoRespuesta =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "No se pudo generar una respuesta en este momento.";

    return json({ respuesta: textoRespuesta });
  } catch (err) {
    console.error("Error en /api/chat:", err);
    return json({ error: "Error interno del servidor." }, 500);
  }
};

// Hace que esta función responda en /api/chat (la misma ruta que usa app.js)
export const config = { path: "/api/chat" };
