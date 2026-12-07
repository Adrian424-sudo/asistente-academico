export default async () =>
  new Response(
    JSON.stringify({ ok: true, model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite" }),
    { headers: { "Content-Type": "application/json" } }
  );

export const config = { path: "/api/health" };
