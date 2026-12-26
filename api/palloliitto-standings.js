// Palloliitto / Taso getGroup proxy (Vercel-compatible Node serverless function).
// Configure TASO_API_KEY in the server's environment variables. Never put it in browser code.
module.exports = async function handler(req, res) {
  const allowedOrigin = process.env.CORS_ORIGIN || "*";
  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.TASO_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "Palvelimelta puuttuu TASO_API_KEY-ympäristömuuttuja."
    });
  }

  const competitionId = String(req.query?.competition_id || "");
  const categoryId = String(req.query?.category_id || "");
  const groupId = String(req.query?.group_id || "");
  const validId = value => /^[A-Za-z0-9_-]{1,80}$/.test(value);
  if (![competitionId, categoryId, groupId].every(validId)) {
    return res.status(400).json({ error: "Virheellinen competition_id, category_id tai group_id." });
  }

  const apiBase = (process.env.TASO_API_BASE || "https://spl.torneopal.net/taso/rest")
    .replace(/\/+$/, "");
  const url = new URL(apiBase + "/getGroup");
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("competition_id", competitionId);
  url.searchParams.set("category_id", categoryId);
  url.searchParams.set("group_id", groupId);
  url.searchParams.set("matches", "1");
  url.searchParams.set("timeStamp", String(Date.now()));

  try {
    const upstream = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store"
    });
    const body = await upstream.text();
    let data;
    try {
      data = JSON.parse(body);
    } catch {
      return res.status(502).json({ error: "Taso ei palauttanut kelvollista JSON-dataa." });
    }
    return res.status(upstream.status).json(data);
  } catch (error) {
    return res.status(502).json({
      error: "Yhteys Tason rajapintaan epäonnistui.",
      detail: process.env.NODE_ENV === "development" ? String(error) : undefined
    });
  }
}
