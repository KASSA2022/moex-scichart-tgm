// server.js — статика + прокси к MOEX APIM (ключ зашит на бэкенде)
import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const app  = express();
const PORT = process.env.PORT || 3000;

// ⚠️ ВСТАВЬ СВОЙ КЛЮЧ сюда
const HARDCODED_KEY = "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJaVHA2Tjg1ekE4YTBFVDZ5SFBTajJ2V0ZldzNOc2xiSVR2bnVaYWlSNS1NIn0.eyJleHAiOjE3NjI5MzMwMDEsImlhdCI6MTc2MDM0MTAwMSwiYXV0aF90aW1lIjoxNzYwMzQwNzIzLCJqdGkiOiIwODExMDFjOC02Njc0LTQ1YTUtYTBmNS1lZDQ2ZGVmYjc3ODIiLCJpc3MiOiJodHRwczovL3NzbzIubW9leC5jb20vYXV0aC9yZWFsbXMvY3JhbWwiLCJhdWQiOlsiYWNjb3VudCIsImlzcyJdLCJzdWIiOiJmOjBiYTZhOGYwLWMzOGEtNDlkNi1iYTBlLTg1NmYxZmU0YmY3ZTpkZGMwOWMzZS1lNzQ4LTRmMGYtYmQzMi01ZTAyYzJlNWIzMjUiLCJ0eXAiOiJCZWFyZXIiLCJhenAiOiJpc3MiLCJzaWQiOiIzZjc3NDg5Ni0zOTc3LTQ3MjAtYmY2My1hMjRhZThmYTJiYzQiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbIi8qIl0sInJlYWxtX2FjY2VzcyI6eyJyb2xlcyI6WyJvZmZsaW5lX2FjY2VzcyIsInVtYV9hdXRob3JpemF0aW9uIl19LCJyZXNvdXJjZV9hY2Nlc3MiOnsiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWNjb3VudCIsInZpZXctcHJvZmlsZSJdfX0sInNjb3BlIjoib3BlbmlkIGlzc19hbGdvcGFjayBwcm9maWxlIG9mZmxpbmVfYWNjZXNzIGVtYWlsIGJhY2t3YXJkc19jb21wYXRpYmxlIiwiZW1haWxfdmVyaWZpZWQiOmZhbHNlLCJpc3NfcGVybWlzc2lvbnMiOiIxMzcsIDEzOCwgMTM5LCAxNDAsIDE2NSwgMTY2LCAxNjcsIDE2OCwgMzI5LCA0MjEiLCJwcmVmZXJyZWRfdXNlcm5hbWUiOiJkZGMwOWMzZS1lNzQ4LTRmMGYtYmQzMi01ZTAyYzJlNWIzMjUiLCJzZXNzaW9uX3N0YXRlIjoiM2Y3NzQ4OTYtMzk3Ny00NzIwLWJmNjMtYTI0YWU4ZmEyYmM0In0.g744kkmVOZGPDCHG28T_d3U2elgnbjQkL5lCiaEi2OhEkNvq9FS7lptYRrEh3f7y-4ZdM8bMIXHyz-jaf912K2zTFaTiuGfR1pbuIYN7CFj_DHVBcbHnZZZsI6qKtgERDIi3cenBz3KvYBeiDL8beybBr14FFDUHdOm1n392QeQYQBXjNwj9yxOjB-DaLj8DIcwh0v2sMFV0IJ1j6GNGPum6-Xk0McHieg9mhJo3bZ_oFEXTtlQhFHQLm0R2pUW3MdAbkTESmDJT1-lkz6s99bKueqIciOZjMyI7ZkLubIccdDmbnX9u6Y2LgOZRXDt-xVlYe_u4Kgl_HUTFyQ_WAw";

app.use(cors());
app.use(express.static(__dirname));
app.use("/lib", express.static(path.join(__dirname, "lib")));

app.get("/api/candles", async (req, res) => {
  try {
    const ticker   = String(req.query.ticker || "sber").toLowerCase();
    const board    = String(req.query.board  || "tqbr").toLowerCase();
    const from     = req.query.from;
    const till     = req.query.till;
    const interval = String(req.query.interval || "1");
    if (!from || !till) {
      return res.status(400).json({ error: "from/till are required (YYYY-MM-DD HH:MM:SS)" });
    }

    const base = `https://apim.moex.com/iss/engines/stock/markets/shares/boards/${board}/securities/${ticker}/candles.json`;
    const url  = `${base}?from=${encodeURIComponent(from)}&till=${encodeURIComponent(till)}&interval=${encodeURIComponent(interval)}&iss.only=candles&iss.meta=off`;

    const headers = { "Accept": "application/json" };
    if (HARDCODED_KEY) {
      headers["X-API-KEY"]   = HARDCODED_KEY;
      headers["Authorization"] = `Bearer ${HARDCODED_KEY}`;
    }

    const r = await fetch(url, { headers });
    const text = await r.text().catch(() => "");
    res.status(r.status).set({
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store"
    }).send(text || "{}");
  } catch {
    res.status(500).json({ error: "Proxy error" });
  }
});

app.get("*", (_, res) => res.sendFile(path.join(__dirname, "index.html")));
app.listen(PORT, () => console.log(`OK: http://127.0.0.1:${PORT}/`));
