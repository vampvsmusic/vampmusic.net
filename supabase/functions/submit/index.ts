// VAMP Network: takes uploads, posts and profile claims from the public site.
// Checks Cloudflare Turnstile first, validates every field, rate limits,
// saves the row as PENDING. Nothing shows on the site until Javi approves it.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGINS = new Set(["https://vampmusic.net", "https://www.vampmusic.net", "http://localhost:8765", "http://127.0.0.1:8765"]);
const HOSTNAMES = new Set((Deno.env.get("TURNSTILE_HOSTNAMES") ?? "vampmusic.net,www.vampmusic.net").split(",").map((s) => s.trim()).filter(Boolean));
const MAX_PER_HOUR = 10;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ROLES = ["artist", "producer", "studio", "influencer", "member"];
const EXT_TYPES: Record<string, string> = { mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

function cors(req: Request) {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.has(o) ? o : "https://vampmusic.net",
    "Access-Control-Allow-Headers": "content-type, apikey, authorization",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
const fail = (req: Request, status: number, error: string) => Response.json({ error }, { status, headers: cors(req) });
const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");
const handle = (v: unknown) => str(v, 40).replace(/^@+/, "").replace(/[^A-Za-z0-9._]/g, "").slice(0, 30);
const safeName = (n: string) => n.normalize("NFKD").replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^[._]+/, "").slice(-80) || "file";
function fileType(f: { name?: string; type?: string }) {
  const ext = (f.name ?? "").split(".").pop()?.toLowerCase() ?? "";
  return (f.type && f.type !== "application/octet-stream" ? f.type : EXT_TYPES[ext]) ?? "";
}
async function sha256(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}
function claimCode() { // no 0/O/1/I so it's easy to type in a DM
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", b = crypto.getRandomValues(new Uint8Array(5));
  return "VAMP-" + Array.from(b, (x) => abc[x % abc.length]).join("");
}

async function verifyTurnstile(token: unknown, action: string, ip: string) {
  if (typeof token !== "string" || !token || token.length > 2048 || HOSTNAMES.size === 0) return false;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({ secret: (Deno.env.get("TURNSTILE_SECRET") ?? "").trim(), response: token, remoteip: ip }),
    });
    if (!r.ok) return false;
    const d = await r.json();
    return d.success === true && d.action === action && HOSTNAMES.has(d.hostname);
  } catch {
    return false;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
  if (req.method !== "POST") return fail(req, 405, "Method not allowed.");
  let b: Record<string, any>;
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return fail(req, 413, "Too much data.");
    b = JSON.parse(raw);
  } catch {
    return fail(req, 400, "Bad request.");
  }
  const kind = ["post", "upload", "claim"].includes(b.kind) ? b.kind : "";
  if (!kind) return fail(req, 400, "Bad request.");

  const ip = (req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  if (!(await verifyTurnstile(b.token, kind, ip))) return fail(req, 403, "The spam check didn't pass. Refresh the check and try again.");

  // rate limit by a salted hash of the connection, never the raw IP
  const rate = await sha256(ip + "|" + (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "").slice(-24));
  const since = new Date(Date.now() - 3600_000).toISOString();
  const counts = await Promise.all(["uploads", "posts", "claims"].map((t) =>
    db.from(t).select("id", { count: "exact", head: true }).eq("rate_key_hash", rate).gte("created_at", since)));
  if (counts[0].error || counts[1].error) return fail(req, 503, "We can't take uploads for a minute. Try again soon."); // can't count, so don't let anything through
  if (counts.reduce((n, c) => n + (c.count ?? 0), 0) >= MAX_PER_HOUR) return fail(req, 429, "Slow down. Try again in an hour.");

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  if (kind === "claim") {
    const ig = handle(b.ig_handle), name = str(b.display_name, 80), role = str(b.role, 20);
    if (!ig || !name) return fail(req, 400, "Add your Instagram handle and name.");
    if (!ROLES.includes(role)) return fail(req, 400, "Pick what you are.");
    const code = claimCode();
    const { error } = await db.from("claims").insert({
      id, ig_handle: ig, display_name: name, role, city: str(b.city, 60) || null, note: str(b.note, 120) || null,
      code, status: "pending", rate_key_hash: rate,
    });
    if (error) return fail(req, 500, "Couldn't save that. Try again.");
    return Response.json({ ok: true, code }, { headers: cors(req) });
  }

  // uploads and posts need the current published terms
  const { data: terms } = await db.from("terms_versions").select("version").eq("is_current", true).maybeSingle();
  if (!terms || b.terms_version !== terms.version) return fail(req, 409, "The terms changed. Reload the page and accept the new version.");

  if (kind === "upload") {
    const { data: type } = await db.from("upload_types").select("slug,accepted_mime,max_mb,fields").eq("slug", str(b.type_slug, 40)).eq("enabled", true).maybeSingle();
    if (!type) return fail(req, 400, "Pick what you're uploading.");
    const title = str(b.title, 120), creator = str(b.creator_name, 80);
    if (!title || !creator) return fail(req, 400, "Add your name and the title.");
    const f = b.file ?? {};
    const mime = fileType(f), size = Number(f.size);
    if (!type.accepted_mime.includes(mime)) return fail(req, 415, "That file type isn't allowed. Use MP3, WAV or M4A.");
    if (!(size > 0) || size > type.max_mb * 1048576) return fail(req, 413, `Files can be up to ${type.max_mb} MB.`);
    let missionId: string | null = null;
    if (b.mission_id) {
      const { data: m } = await db.from("missions").select("id,opens_at,closes_at,published").eq("id", str(b.mission_id, 40)).maybeSingle();
      const t = Date.now();
      if (!m || !m.published || t < Date.parse(m.opens_at) || t >= Date.parse(m.closes_at)) return fail(req, 400, "That mission isn't taking entries right now.");
      missionId = m.id;
    }
    const extra: Record<string, string | number> = {};
    for (const fld of (type.fields ?? []) as { key: string; type: string }[]) {
      const v = b.extra?.[fld.key];
      if (v == null || v === "") continue;
      if (fld.type === "number") { const n = Number(v); if (Number.isFinite(n) && n > 0 && n < 1000) extra[fld.key] = Math.round(n); }
      else { const s = str(v, 60); if (s) extra[fld.key] = s; }
    }
    // shape of the song (96 characters, worked out in the browser) so the waveform is right from the start
    if (typeof b.extra?.peaks === "string" && /^[0-9a-z]{96}$/.test(b.extra.peaks)) extra.peaks = b.extra.peaks;
    const path = `upload/${id}/${safeName(f.name ?? "file")}`;
    const { error } = await db.from("uploads").insert({
      id, type_slug: type.slug, title, creator_name: creator, ig_handle: handle(b.ig_handle) || null, city: str(b.city, 60) || null,
      mission_id: missionId, extra, file_path: path, mime, size_bytes: size, status: "pending",
      terms_version: terms.version, terms_accepted_at: now, rate_key_hash: rate,
    });
    if (error) return fail(req, 500, "Couldn't save that. Try again.");
    const { data: signed, error: e2 } = await db.storage.from("inbox").createSignedUploadUrl(path);
    if (e2 || !signed) return fail(req, 500, "Couldn't start the upload. Try again.");
    return Response.json({ ok: true, id, upload_url: signed.signedUrl }, { headers: cors(req) });
  }

  // post
  const body = str(b.body, 500), author = str(b.author_name, 80);
  if (!body || !author) return fail(req, 400, "Write something and add your name.");
  let path: string | null = null;
  if (b.image) {
    const mime = fileType(b.image), size = Number(b.image.size);
    if (!IMAGE_TYPES.includes(mime)) return fail(req, 415, "Pictures can be JPG, PNG or WEBP.");
    if (!(size > 0) || size > 10 * 1048576) return fail(req, 413, "Pictures can be up to 10 MB.");
    path = `post/${id}/${safeName(b.image.name ?? "image")}`;
  }
  const { error } = await db.from("posts").insert({
    id, body, author_name: author, ig_handle: handle(b.ig_handle) || null, image_path: path, status: "pending",
    terms_version: terms.version, terms_accepted_at: now, rate_key_hash: rate,
  });
  if (error) return fail(req, 500, "Couldn't save that. Try again.");
  if (!path) return Response.json({ ok: true, id }, { headers: cors(req) });
  const { data: signed, error: e2 } = await db.storage.from("inbox").createSignedUploadUrl(path);
  if (e2 || !signed) return fail(req, 500, "Couldn't start the upload. Try again.");
  return Response.json({ ok: true, id, upload_url: signed.signedUrl }, { headers: cors(req) });
});
