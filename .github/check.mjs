import assert from "node:assert/strict";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(join(root, file), "utf8");
const json = (file) => JSON.parse(read(file));
const expected = [
  ".cursor-plugin/plugin.json", ".github/check.mjs", ".github/workflows/check.yml",
  "GUIDE.md", "LICENSE", "README.md", "SKILL.md", "assets/cursor-dark.svg",
  "assets/cursor-light.svg", "assets/orbitpage.png", "assets/orbitpage.svg",
  "assets/orbitpage-cursor-lockup.svg", "assets/orbitpage-cursor-lockup-on-dark.svg",
  "assets/orbitpage-cursor-demo.gif", "assets/orbitpage-cursor-demo.mp4", "mcp.json", "package.json"
].sort();

function files(directory) {
  return readdirSync(directory).filter((name) => name !== ".git").flatMap((name) => {
    const path = join(directory, name);
    const stat = lstatSync(path);
    assert(!stat.isSymbolicLink(), "Package must not contain symbolic links");
    return stat.isDirectory() ? files(path) : [relative(root, path).replaceAll("\\", "/")];
  }).sort();
}

export function checkPackage() {
  assert.deepEqual(files(root), expected, "Package must contain only reviewed public files");
  const manifest = json(".cursor-plugin/plugin.json");
  const pkg = json("package.json");
  assert.equal(manifest.name, "orbitpage");
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.equal(pkg.version, manifest.version);
  assert.equal(pkg.private, true);
  assert.equal(manifest.homepage, "https://orbitpage.com");
  assert.equal(manifest.repository, "https://github.com/paoloronco/orbitpage-cursor-plugin");
  assert.equal(manifest.license, "MIT");
  assert.deepEqual(manifest.author, { name: "OrbitPage", email: "contact@orbitpage.com" });
  assert.equal(manifest.logo, "assets/orbitpage.svg");
  const svg = read(manifest.logo);
  assert.match(svg, /<svg\b[^>]*viewBox="0 0 64 64"/);
  assert(!/<(?:script|foreignObject|image)\b/i.test(svg), "Use the official vector logo without embedded scripts or raster images");
  assert(!/(?:href|xlink:href)\s*=\s*["'](?:https?:|data:)/i.test(svg), "Logo must be self-contained");
  assert(manifest.description.length > 30 && manifest.description.length < 300);
  assert.deepEqual(json("mcp.json"), {
    mcpServers: { orbitpage: { url: "https://orbitpage.com/mcp" } }
  }, "MCP must use public OAuth discovery without embedded credentials or local commands");
  const icon = readFileSync(join(root, "assets/orbitpage.png"));
  assert.equal(icon.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert(icon.readUInt32BE(16) >= 256 && icon.readUInt32BE(16) === icon.readUInt32BE(20));
  const skill = read("SKILL.md");
  assert.match(skill, /^---\r?\nname: orbitpage-manage-page\r?\ndescription:/);
  for (const tool of ["get_workspace", "get_page", "get_page_capabilities",
    "preview_page_changes", "apply_page_changes", "publish_page",
    "get_publication_status", "list_page_versions", "restore_page_version"]) {
    assert(skill.includes(tool), `Skill is missing ${tool}`);
  }
  for (const file of ["assets/cursor-light.svg", "assets/cursor-dark.svg"]) {
    const logo = read(file);
    assert.match(logo, /<svg\b[^>]*viewBox="0 0 2238\.7 532\.09"/);
    assert(!/<(?:script|foreignObject|image)\b/i.test(logo), `${file} must be a self-contained vector logo`);
    assert(!/(?:href|xlink:href)\s*=\s*["'](?:https?:|data:)/i.test(logo), `${file} must not load remote content`);
  }
  const demo = readFileSync(join(root, "assets/orbitpage-cursor-demo.gif"));
  assert.equal(demo.subarray(0, 6).toString("ascii"), "GIF89a");
  assert.equal(demo.readUInt16LE(6), 960);
  assert.equal(demo.readUInt16LE(8), 540);
  assert(demo.length < 10 * 1024 * 1024, "Keep the inline demo below 10 MiB");
  const loop = demo.indexOf("NETSCAPE2.0");
  assert(loop > 0 && demo.subarray(loop + 11, loop + 16).equals(Buffer.from([3, 1, 0, 0, 0])),
    "The README demo must loop indefinitely");
  const video = readFileSync(join(root, "assets/orbitpage-cursor-demo.mp4"));
  assert.equal(video.subarray(4, 8).toString("ascii"), "ftyp");
  assert(video.length < 25 * 1024 * 1024, "Keep the downloadable demo below 25 MiB");
  for (const file of expected.filter((name) => !/\.(?:png|gif|mp4)$/.test(name) && name !== ".github/check.mjs")) {
    const content = read(file);
    assert(!/(?:op_(?:pat|mcp_at|mcp_rt)_[A-Za-z0-9_-]{16,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{20,}|[A-Z]:[\\/](?:Users|Sito)[\\/])/i.test(content),
      `${file} contains a private reference or credential-like value`);
  }
  console.log(`Package OK: ${manifest.name} ${manifest.version}; ${expected.length} reviewed files; OAuth only.`);
}

async function request(url, options = {}) {
  const response = await fetch(url, { ...options, redirect: "error", signal: AbortSignal.timeout(20_000) });
  return response;
}

export async function checkLive() {
  const origin = "https://orbitpage.com";
  const metadataPaths = [
    "/.well-known/oauth-protected-resource", "/.well-known/oauth-protected-resource/mcp",
    "/.well-known/oauth-authorization-server", "/.well-known/oauth-authorization-server/mcp"
  ];
  const metadata = await Promise.all(metadataPaths.map(async (path) => {
    const response = await request(`${origin}${path}`, { headers: { Origin: "https://www.cursor.com" } });
    assert.equal(response.status, 200, `${path}: expected public JSON`);
    assert.match(response.headers.get("content-type") ?? "", /application\/json/);
    assert(["*", "https://www.cursor.com"].includes(response.headers.get("access-control-allow-origin")), `${path}: missing CORS`);
    return response.json();
  }));
  for (const resource of metadata.slice(0, 2)) {
    assert.equal(resource.resource, `${origin}/mcp`);
    assert.deepEqual(resource.authorization_servers, [`${origin}/mcp`]);
  }
  for (const authorization of metadata.slice(2)) {
    assert.equal(authorization.issuer, `${origin}/mcp`);
    for (const [field, path] of Object.entries({ authorization_endpoint: "/oauth/authorize",
      token_endpoint: "/oauth/token", registration_endpoint: "/oauth/register", revocation_endpoint: "/oauth/revoke" })) {
      assert.equal(authorization[field], `${origin}${path}`);
    }
    assert(authorization.code_challenge_methods_supported.includes("S256"));
    assert(authorization.token_endpoint_auth_methods_supported.includes("none"));
    for (const scope of ["workspace:read", "ai:write", "publication:read", "publication:write", "backup:read", "backup:write"]) {
      assert(authorization.scopes_supported.includes(scope), `Missing scope: ${scope}`);
    }
  }
  const unauthorized = await request(`${origin}/mcp`, { method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {
      protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "orbitpage-cursor-plugin-check", version: "1.0.0" }
    } }) });
  assert.equal(unauthorized.status, 401, "Anonymous MCP initialization must be rejected");
  assert.match(unauthorized.headers.get("www-authenticate") ?? "", /resource_metadata="https:\/\/orbitpage\.com\/\.well-known\/oauth-protected-resource(?:\/mcp)?"/);
  await unauthorized.body?.cancel();
  console.log("Live discovery OK: four metadata endpoints, Cursor-origin CORS, PKCE, scopes and anonymous MCP rejection. Authenticated Cursor behavior remains a separate acceptance check.");
}

if (resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  try {
    assert(process.argv.slice(2).every((arg) => arg === "--live"), "Usage: node .github/check.mjs [--live]");
    checkPackage();
    if (process.argv.includes("--live")) await checkLive();
  } catch (error) {
    // Avoid printing remote response bodies, page content or credential values.
    console.error(`Plugin check failed: ${error.message}`);
    process.exitCode = 1;
  }
}
