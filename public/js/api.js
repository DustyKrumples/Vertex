function trimTrailingSlash(value) {
  return value.replace(/\/$/, "");
}

function readRuntimeConfig() {
  const query = new URLSearchParams(window.location.search);
  const fromQuery = query.get("apiBase");

  if (fromQuery) {
    return trimTrailingSlash(fromQuery);
  }

  if (window.VERTEX_CONFIG && window.VERTEX_CONFIG.apiBase) {
    return trimTrailingSlash(window.VERTEX_CONFIG.apiBase);
  }

  return "";
}

const API_BASE = readRuntimeConfig();

function buildPath(path) {
  return `${API_BASE}${path}`;
}

async function apiGet(path) {
  const response = await fetch(buildPath(path));
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

async function apiPost(path) {
  const response = await fetch(buildPath(path), {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    }
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

window.vertexApi = {
  API_BASE,
  apiGet,
  apiPost
};
