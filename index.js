import express from "express";
import fetch from "node-fetch";

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/proxy", async (req, res) => {
  const target = req.query.url;
  if (!target) return res.status(400).send("Missing url");

  try {
    const response = await fetch(target, { headers: { "User-Agent": "Mozilla/5.0" } });

    // Detect file type
    const urlPath = new URL(target).pathname;
    if (urlPath.endsWith(".m3u8")) {
      res.set("Content-Type", "application/vnd.apple.mpegurl");
    } else if (urlPath.endsWith(".ts") || urlPath.endsWith(".mp4")) {
      res.set("Content-Type", "video/mp2t");
    }

    // Pipe the stream
    response.body.pipe(res);
  } catch (err) {
    res.status(500).send("Proxy error: " + err.message);
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
