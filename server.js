import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const PORT = Number(process.env.PORT || 5173);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || "gpt-5-mini";
const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-1";
const ROOT = process.cwd();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

async function suggestImageUse(goal) {
  if (!OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY.");
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: CHAT_MODEL,
      input: [
        {
          role: "system",
          content: "Return compact JSON with keys useCase and prompt. Keep prompt under 30 words.",
        },
        {
          role: "user",
          content: `Goal: ${goal}. Propose the best single image idea for marketing or product value.`,
        },
      ],
      text: { format: { type: "json_object" } },
      max_output_tokens: 200,
    }),
  });

  if (!response.ok) {
    throw new Error(`ChatGPT request failed (${response.status}).`);
  }

  const data = await response.json();
  const raw = data.output_text || "{}";
  const parsed = JSON.parse(raw);
  return {
    useCase: String(parsed.useCase || "General promotion"),
    prompt: String(parsed.prompt || "A clean marketing image for the mini arcade app"),
  };
}

async function generateImage(prompt) {
  if (!OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY.");
  }

  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: IMAGE_MODEL,
      prompt,
      size: "1024x1024",
      quality: "medium",
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Image generation failed (${response.status}): ${details}`);
  }

  const data = await response.json();
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) {
    throw new Error("Image API did not return image data.");
  }

  return {
    model: IMAGE_MODEL,
    dataUrl: `data:image/png;base64,${b64}`,
  };
}

async function handleApi(req, res) {
  if (req.method === "POST" && req.url === "/api/suggest-image-use") {
    const body = await readBody(req);
    const goal = String(body.goal || "").trim();
    if (!goal) return sendJson(res, 400, { error: "goal is required" });

    try {
      const suggestion = await suggestImageUse(goal);
      return sendJson(res, 200, suggestion);
    } catch (error) {
      return sendJson(res, 500, { error: error.message });
    }
  }

  if (req.method === "POST" && req.url === "/api/generate-image") {
    const body = await readBody(req);
    const prompt = String(body.prompt || "").trim();
    if (!prompt) return sendJson(res, 400, { error: "prompt is required" });

    try {
      const generated = await generateImage(prompt);
      return sendJson(res, 200, generated);
    } catch (error) {
      return sendJson(res, 500, { error: error.message });
    }
  }

  return sendJson(res, 404, { error: "Not found" });
}

async function handleStatic(req, res) {
  const urlPath = req.url === "/" ? "/index.html" : req.url;
  const normalized = normalize(urlPath).replace(/^\.+/, "");
  const filePath = join(ROOT, normalized);

  try {
    const file = await readFile(filePath);
    const mime = MIME[extname(filePath)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": mime });
    res.end(file);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

createServer(async (req, res) => {
  if (req.url?.startsWith("/api/")) {
    return handleApi(req, res);
  }
  return handleStatic(req, res);
}).listen(PORT, () => {
  console.log(`Mini Arcade running at http://localhost:${PORT}`);
  console.log(`Chat model: ${CHAT_MODEL}`);
  console.log(`Image model: ${IMAGE_MODEL}`);
});
