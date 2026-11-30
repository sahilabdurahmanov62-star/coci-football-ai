const http = require("http");

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ODDS_API_KEY;

const BASE = "https://api.the-odds-api.com/v4";

const server = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.url === "/health") {
    res.end(JSON.stringify({
      status: "online",
      project: "COCI FOOTBALL AI"
    }));
    return;
  }

  if (!API_KEY) {
    res.writeHead(500);
    res.end(JSON.stringify({
      error: "API key serverde elave edilmeyib"
    }));
    return;
  }

  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);

    let endpoint;

    if (url.pathname === "/api/sports") {
      endpoint = `${BASE}/sports/?apiKey=${API_KEY}&all=true`;
    } else if (url.pathname === "/api/odds") {
      const sport = url.searchParams.get("sport");

      if (!sport || !/^soccer_[a-z0-9_]+$/.test(sport)) {
        res.writeHead(400);
        res.end(JSON.stringify({
          error: "Duzgun futbol liqasi secilmeyib"
        }));
        return;
      }

      endpoint =
        `${BASE}/sports/${sport}/odds/` +
        `?apiKey=${API_KEY}&regions=uk,eu` +
        `&markets=h2h,totals&oddsFormat=decimal`;
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: "Not found" }));
      return;
    }

    const response = await fetch(endpoint);
    const data = await response.json();

    res.writeHead(response.status);
    res.end(JSON.stringify(data));

  } catch (error) {
    res.writeHead(500);
    res.end(JSON.stringify({
      error: "Məlumat alınmadı",
      details: error.message
    }));
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`COCI FOOTBALL AI server running on ${PORT}`);
});
