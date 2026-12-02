const API = "https://www.pokemonpricetracker.com/api/v2/cards";

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const tcgPlayerId = String(req.query?.tcgPlayerId || "");
  if (!/^\d{1,15}$/.test(tcgPlayerId)) {
    return res.status(400).json({ error: "A valid TCGplayer card ID is required." });
  }

  const apiKey = process.env.POKEPRICE_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "Card price service is not configured." });
  }

  try {
    const response = await fetch(`${API}?tcgPlayerId=${encodeURIComponent(tcgPlayerId)}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      console.error(`PokePriceTracker request failed with HTTP ${response.status}.`);
      const status = response.status === 429 ? 429 : response.status === 401 ? 503 : 502;
      return res.status(status).json({
        error: response.status === 429
          ? "The daily card price allowance has been reached."
          : response.status === 401
            ? "Card price service authorization failed."
            : "Card price service request failed.",
      });
    }

    const data = await response.json();
    res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=86400");
    return res.status(200).json(data);
  } catch (error) {
    console.error("Could not retrieve card price data:", error);
    return res.status(502).json({ error: "Card price service is temporarily unavailable." });
  }
};
