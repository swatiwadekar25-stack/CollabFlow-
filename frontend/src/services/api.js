const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const API_BASE_URL = (
  configuredApiUrl || (import.meta.env.DEV ? "http://localhost:5000/api" : "")
).replace(/\/+$/, "");

function getApiUrl(path) {
  if (!API_BASE_URL) {
    throw new Error(
      "The backend URL is not configured. Set VITE_API_URL to your deployed backend URL ending in /api."
    );
  }

  return `${API_BASE_URL}${path}`;
}

function getAuthToken() {
  try {
    const savedAuth = JSON.parse(
      localStorage.getItem("collabsphere_auth") || "{}"
    );
    return savedAuth.token || "";
  } catch {
    return "";
  }
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();

  const isFormData =
    typeof FormData !== "undefined" &&
    options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  if (isFormData) {
    delete headers["Content-Type"];
    delete headers["content-type"];
  }

  let response;

  try {
    response = await fetch(getApiUrl(path), {
      ...options,
      headers,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `Cannot reach the backend at ${API_BASE_URL}. Check the server URL and CORS settings.`
      );
    }
    throw error;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

export async function apiDownload(path) {
  const token = getAuthToken();

  let response;

  try {
    response = await fetch(getApiUrl(path), {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    });
  } catch {
    throw new Error("Unable to connect to the backend.");
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "File download failed.");
  }

  return response.blob();
}
