import { NextResponse } from "next/server";

const TIMEOUT_MS = 45000;
const MAX_PROMPT = 1600;

class UpstreamError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly retryAfter?: number,
  ) {
    super(message);
    this.name = "UpstreamError";
  }
}

function errorResponse(
  code: string,
  message: string,
  status: number,
  retryable: boolean,
  attempts = 1,
  retryAfter?: number,
) {
  const error: { code: string; message: string; retryable: boolean; attempts: number; retryAfter?: number } = {
    code,
    message,
    retryable,
    attempts,
  };
  if (retryAfter) error.retryAfter = retryAfter;
  return NextResponse.json({ error }, { status });
}

function clampDimension(value: unknown, fallback: number) {
  const num = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return Math.max(512, Math.min(1536, Math.round(num / 8) * 8));
}

async function toDataUrl(response: Response) {
  const contentType = response.headers.get("content-type") || "image/jpeg";
  if (!contentType.toLowerCase().startsWith("image/")) {
    throw new UpstreamError(`Unexpected content type: ${contentType}`, 502);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength < 512) throw new UpstreamError("Empty image response", 502);
  return `data:${contentType};base64,${buffer.toString("base64")}`;
}

async function generateWithHuggingFace(prompt: string) {
  const token = process.env.HF_API_TOKEN;
  if (!token) return null;
  try {
    const response = await fetch(
      "https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputs: prompt, options: { wait_for_model: true } }),
        signal: AbortSignal.timeout(30000),
        cache: "no-store",
      },
    );
    if (!response.ok) return null;
    return await toDataUrl(response);
  } catch {
    return null;
  }
}

async function generateWithPollinations(
  prompt: string,
  width: number,
  height: number,
  seed: number,
  attempt: number,
) {
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}&nologo=true&seed=${seed + attempt}`;
  const response = await fetch(url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    let retryAfter: number | undefined;
    try {
      const body = (await response.json()) as { error?: { message?: string } };
      const message = body.error?.message;
      if (message) {
        detail = message.replace(/\s+/g, " ").trim().slice(0, 160);
        const match = message.match(/retry after\s+(\d+)\s*s/i);
        if (match) retryAfter = Number(match[1]);
      }
    } catch {
      // Keep the status code when the upstream body is not JSON.
    }
    throw new UpstreamError(detail, response.status, retryAfter);
  }
  return toDataUrl(response);
}

function isBusyError(error: unknown) {
  if (error instanceof UpstreamError) {
    if (error.status === 402 || error.status === 429) return true;
  }
  return error instanceof Error && /limit|rate|busy|too many/i.test(error.message);
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400, false);
  }

  const data = (payload ?? {}) as {
    prompt?: unknown;
    width?: unknown;
    height?: unknown;
    seed?: unknown;
  };
  const prompt = typeof data.prompt === "string" ? data.prompt.trim().slice(0, MAX_PROMPT) : "";
  if (prompt.length < 3) {
    return errorResponse("INVALID_PROMPT", "Add a prompt with at least 3 characters before generating.", 400, false);
  }
  const width = clampDimension(data.width, 1024);
  const height = clampDimension(data.height, 1280);
  const seed =
    typeof data.seed === "number" && Number.isFinite(data.seed)
      ? Math.abs(Math.floor(data.seed)) % 1000000
      : Math.floor(Math.random() * 1000000);

  const started = Date.now();
  const hf = await generateWithHuggingFace(prompt);
  if (hf) {
    return NextResponse.json({ image: hf, provider: "huggingface", prompt, elapsedMs: Date.now() - started });
  }

  let lastError: unknown = new Error("Generation failed");
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const image = await generateWithPollinations(prompt, width, height, seed, attempt);
      return NextResponse.json({
        image,
        provider: "pollinations",
        prompt,
        elapsedMs: Date.now() - started,
        attempts: attempt + 1,
      });
    } catch (error) {
      lastError = error;
      if (isBusyError(error)) {
        const retryAfter = (error instanceof UpstreamError && error.retryAfter) || 45;
        return errorResponse(
          "RATE_LIMITED",
          `The free image engine is cooling down (1 image every ${retryAfter}s). Wait about ${retryAfter}s and retry, or add HF_API_TOKEN for a second provider.`,
          429,
          true,
          attempt + 1,
          retryAfter,
        );
      }
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 700));
    }
  }

  const reason = lastError instanceof Error ? lastError.message : "generation failed";
  return errorResponse(
    "GENERATION_FAILED",
    `Image generation did not finish (${reason}). Wait a moment and retry, or adjust the prompt.`,
    502,
    true,
    2,
  );
}

export async function GET() {
  return NextResponse.json(
    {
      endpoint: "POST /api/generate",
      body: { prompt: "string", width: "number", height: "number", seed: "number" },
      provider: process.env.HF_API_TOKEN ? "huggingface (fallback pollinations)" : "pollinations",
    },
    { status: 200 },
  );
}
