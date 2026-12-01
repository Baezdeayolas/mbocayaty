export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== "GET" && request.method !== "POST") {
    return new Response("Método no permitido", {
      status: 405,
      headers: { "Allow": "GET, POST" }
    });
  }

  if (!env.DB) {
    return Response.json({ error: "La base de datos no está vinculada." }, { status: 500 });
  }

  try {
    if (request.method === "POST") {
      const row = await env.DB.prepare(
        "INSERT INTO visitas (id, total) VALUES ('general', 1) ON CONFLICT(id) DO UPDATE SET total = total + 1 RETURNING total"
      ).first();

      return Response.json({ total: row.total });
    }

    const row = await env.DB.prepare(
      "SELECT total FROM visitas WHERE id = 'general'"
    ).first();

    return Response.json({ total: row?.total ?? 0 });
  } catch (error) {
    return Response.json({ error: "No se pudo consultar el contador." }, { status: 500 });
  }
}
