import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

app.use(cors());
app.use(express.json({ limit: "100kb" }));

// Servir archivos estáticos del frontend si se abren desde el mismo servidor
app.use(express.static(path.join(__dirname, "../frontend")));

const datosAcademicos = JSON.parse(
  fs.readFileSync(path.join(__dirname, "datos-academicos.json"), "utf-8")
);

const systemInstruction = `
Eres un asistente virtual académico de apoyo para estudiantes.
Responde de forma clara, breve y útil usando únicamente la siguiente información académica base.
Si una pregunta no está cubierta por estos datos, dilo con honestidad y sugiere consultar en Servicios Escolares o en el portal oficial sin inventar información.

Datos académicos base:
${JSON.stringify(datosAcademicos)}
`.trim();

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, model: MODEL });
});

app.post("/api/chat", async (req, res) => {
  try {
    const mensaje = String(req.body?.mensaje || "").trim();
    if (!mensaje) {
      return res.status(400).json({ error: "El mensaje no puede estar vacío." });
    }

    if (!API_KEY) {
      return res.status(500).json({ error: "Falta configurar GEMINI_API_KEY en el servidor." });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;

    const respuestaApi = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }]
        },
        contents: [
          {
            role: "user",
            parts: [{ text: mensaje }]
          }
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 350
        }
      })
    });

    const data = await respuestaApi.json();

    if (!respuestaApi.ok) {
      return res.status(respuestaApi.status).json({
        error: data?.error?.message || "Error al consultar el modelo de IA."
      });
    }

    const textoRespuesta =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "No se pudo generar una respuesta en este momento.";

    res.json({ respuesta: textoRespuesta });
  } catch (err) {
    console.error("Error en /api/chat:", err);
    res.status(500).json({ error: "Error interno del servidor." });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});