import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { parseByteRange } from "./lib/media-range";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

type AssetsBinding = { fetch: (request: Request) => Promise<Response> };

function assetHeaders(source: Headers): Headers {
  const headers = new Headers();
  for (const name of ["content-type", "cache-control", "etag", "last-modified"]) {
    const value = source.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("accept-ranges", "bytes");
  return headers;
}

// Cloudflare's static-asset layer answers a Range request with 200 and the whole file, with no
// Content-Range. Safari (and every browser on iOS) needs 206 responses before it will play or
// seek a video, so /media/* is routed through this Worker (see run_worker_first in
// wrangler.jsonc) and sliced here. Files are a few megabytes, so the whole asset is read and the
// requested bytes returned.
async function serveMedia(request: Request, env: unknown): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/media/")) return null;
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  const assets = (env as { ASSETS?: AssetsBinding } | null | undefined)?.ASSETS;
  if (!assets) return null;

  // Ask for the whole file: the asset layer ignores Range anyway, and a filtered copy keeps the
  // cached asset response reusable.
  const upstreamHeaders = new Headers(request.headers);
  upstreamHeaders.delete("range");
  upstreamHeaders.delete("if-range");
  const asset = await assets.fetch(new Request(url, { method: "GET", headers: upstreamHeaders }));
  if (!asset.ok) return asset;

  const body = await asset.arrayBuffer();
  const size = body.byteLength;
  const headers = assetHeaders(asset.headers);
  const range = request.headers.get("range");
  const parsed = range ? parseByteRange(range, size) : null;

  if (parsed === "unsatisfiable") {
    headers.set("content-range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }

  if (parsed) {
    const slice = body.slice(parsed.start, parsed.end + 1);
    headers.set("content-length", String(slice.byteLength));
    headers.set("content-range", `bytes ${parsed.start}-${parsed.end}/${size}`);
    return new Response(request.method === "HEAD" ? null : slice, { status: 206, headers });
  }

  headers.set("content-length", String(size));
  return new Response(request.method === "HEAD" ? null : body, { status: 200, headers });
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const media = await serveMedia(request, env);
      if (media) return media;

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
