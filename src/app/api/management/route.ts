export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return Response.json({ success: false }, { status: 415 });
  }

  const body = await request.json().catch(() => null);
  const type = body?.type;
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (
    (type !== "delete" && type !== "clear") ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return Response.json({ success: false }, { status: 400 });
  }

  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    return Response.json({ success: false }, { status: 503 });
  }

  // Keep the list and entry format used by the original Kaelis request queue.
  const entry = JSON.stringify({ type, email, createdAt: new Date().toISOString() });
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["LPUSH", "user_requests", entry]),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    const data = await response.json();
    if (response.ok && Number.isInteger(data.result) && data.result > 0) {
      return Response.json({ success: true });
    }
  } catch {
    // Keep credentials, request data and upstream errors out of the response.
  }
  return Response.json({ success: false }, { status: 502 });
}
