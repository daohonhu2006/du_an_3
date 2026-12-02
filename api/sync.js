const crypto = require("crypto");

const DEFAULT_PIN_HASH = "eff8812b7de82e438dea4b0d95925569b3e3783f75d1e327fe35f4cdc77a1e33";

function sha256Hex(value) {
  return crypto.createHash("sha256").update(String(value || ""), "utf8").digest("hex");
}

function safeHashEqual(a, b) {
  const s1 = String(a || "").trim().toLowerCase();
  const s2 = String(b || "").trim().toLowerCase();
  if (!s1 || s1.length !== s2.length) return false;
  return crypto.timingSafeEqual(Buffer.from(s1, "utf8"), Buffer.from(s2, "utf8"));
}

function parseConfigJsonFromJs(rawJs) {
  const txt = String(rawJs || "");
  const start = txt.indexOf("{");
  const end = txt.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try {
      const parsed = JSON.parse(txt.slice(start, end + 1));
      if (parsed && typeof parsed === "object" && parsed.profile) {
        return parsed;
      }
    } catch (_err) {
      return null;
    }
  }
  return null;
}

function extractOwnerPinHashFromConfig(rawJs) {
  const parsed = parseConfigJsonFromJs(rawJs);
  if (parsed && typeof parsed.ownerPinHash === "string" && parsed.ownerPinHash.trim()) {
    return parsed.ownerPinHash.trim();
  }
  const m = String(rawJs || "").match(/ownerPinHash\s*:\s*["']([a-f0-9]{64})["']/i);
  return m ? m[1] : "";
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const ghToken = String(process.env.GITHUB_TOKEN || "").trim();
  const owner = String(process.env.GITHUB_OWNER || "daohonhu2006").trim();
  const repo = String(process.env.GITHUB_REPO || "du_an_3").trim();
  const branch = String(process.env.GITHUB_BRANCH || "main").trim();
  const filePath = String(process.env.GITHUB_FILE_PATH || "profile-config.js").trim();
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${filePath}`;

  async function readGitHubFileText(fileJson) {
    if (fileJson && fileJson.content) {
      return Buffer.from(String(fileJson.content).replace(/\s+/g, ""), "base64").toString("utf8");
    }
    const sha = String((fileJson && fileJson.sha) || "");
    if (!sha) return "";
    const blobUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/blobs/${encodeURIComponent(sha)}`;
    const blobResp = await fetch(blobUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${ghToken}`,
        Accept: "application/vnd.github+json",
      },
    });
    if (!blobResp.ok) return "";
    const blobJson = await blobResp.json();
    if (!blobJson || !blobJson.content) return "";
    return Buffer.from(String(blobJson.content).replace(/\s+/g, ""), "base64").toString("utf8");
  }

  if (req.method === "GET") {
    let wantLatest = Boolean(req.query && req.query.latest === "1");
    if (!wantLatest && req.url) {
      try {
        wantLatest = new URL(req.url, "http://localhost").searchParams.get("latest") === "1";
      } catch (_err) {
        wantLatest = false;
      }
    }

    if (!wantLatest) {
      return res.status(200).json({
        ok: true,
        hasServerToken: Boolean(ghToken),
      });
    }

    if (!ghToken) {
      return res.status(200).json({ ok: false, hasServerToken: false });
    }

    try {
      const getResp = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}&t=${Date.now()}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${ghToken}`,
          Accept: "application/vnd.github+json",
        },
      });
      if (!getResp.ok) {
        return res.status(getResp.status).json({ ok: false, error: "GITHUB_READ_FAILED" });
      }
      const fileJson = await getResp.json();
      const sha = String((fileJson && fileJson.sha) || "");
      const currentText = await readGitHubFileText(fileJson);
      const config = parseConfigJsonFromJs(currentText);
      if (!config) {
        return res.status(200).json({ ok: false, sha, hasServerToken: true });
      }
      delete config.ownerPinHash;
      return res.status(200).json({ ok: true, hasServerToken: true, sha, config });
    } catch (_err) {
      return res.status(500).json({ ok: false, error: "SERVER_READ_ERROR" });
    }
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!ghToken) {
    return res.status(503).json({ error: "GITHUB_TOKEN_NOT_CONFIGURED" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (_err) {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
  }
  body = body || {};

  const pin = String(body.pin || "").trim();
  const content = typeof body.content === "string" ? body.content : "";
  const commitMessage = String(body.message || "Update bio config from Vercel editor").slice(0, 120);

  if (!pin || !content || !content.includes("window.PROFILE_CONFIG")) {
    return res.status(400).json({ error: "Missing pin or valid profile-config content" });
  }
  if (Buffer.byteLength(content, "utf8") > 6 * 1024 * 1024) {
    return res.status(413).json({ error: "Config payload exceeds 6MB limit" });
  }

  try {
    const getResp = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}&t=${Date.now()}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${ghToken}`,
        Accept: "application/vnd.github+json",
      },
    });

    if (!getResp.ok && getResp.status !== 404) {
      return res.status(getResp.status).json({ error: "Failed to read GitHub repository" });
    }

    let currentSha = "";
    let repoPinHash = "";
    if (getResp.ok) {
      const fileJson = await getResp.json();
      currentSha = String((fileJson && fileJson.sha) || "");
      const currentText = await readGitHubFileText(fileJson);
      if (currentText) {
        repoPinHash = extractOwnerPinHashFromConfig(currentText);
      }
    }

    const expectedPinHash = String(process.env.OWNER_PIN_HASH || repoPinHash || DEFAULT_PIN_HASH).trim();
    if (!safeHashEqual(sha256Hex(pin), expectedPinHash)) {
      return res.status(401).json({ error: "INVALID_OWNER_PIN" });
    }

    const putBody = {
      message: commitMessage,
      content: Buffer.from(content, "utf8").toString("base64"),
      branch,
    };
    if (currentSha) putBody.sha = currentSha;

    const putResp = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${ghToken}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(putBody),
    });

    if (!putResp.ok) {
      const errText = await putResp.text();
      return res.status(putResp.status).json({ error: "GitHub write failed", detail: errText.slice(0, 300) });
    }

    const putJson = await putResp.json();
    const newSha = putJson && putJson.content && putJson.content.sha ? String(putJson.content.sha) : "";
    return res.status(200).json({ ok: true, sha: newSha });
  } catch (_err) {
    return res.status(500).json({ error: "Server error while syncing to GitHub" });
  }
};
