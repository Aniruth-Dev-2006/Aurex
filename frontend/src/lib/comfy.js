const rawApi = (import.meta.env.VITE_API_URL || "").trim();
const inBrowser = typeof window !== "undefined";
const isLocalhost = inBrowser && ["localhost", "127.0.0.1"].includes(window.location.hostname);
const API_BASE = isLocalhost
  ? (rawApi ? (/^https?:\/\//i.test(rawApi) ? rawApi : `https://${rawApi}`) : "http://localhost:3000").replace(/\/$/, "")
  : "";
const API = `${API_BASE}/api/images`;

/**
 * Keep this hook so GenerateView's flow is unchanged.
 * Stability SD3 does not accept a product image in this endpoint,
 * so we keep the file name as a prompt hint.
 */
export const uploadImage = async (file) => {
  if (!file) throw new Error("No image file provided");
  return file.name || "product-image";
};

export const generateImage = async (promptText) => {
  return requestStableImage(promptText);
};

export const generateImageWithIPAdapter = async (promptText, productImageName) => {
  const productHint = productImageName
    ? ` Keep composition focused on the product reference named ${productImageName}.`
    : "";

  return requestStableImage(`${promptText}${productHint}`);
};

async function requestStableImage(promptText) {
  const res = await fetch(`${API}/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt: promptText,
      output_format: "webp",
    }),
  });

  let data = null;
  try {
    data = await res.json();
  } catch (_err) {
    // If response is not JSON, status code handling below still applies.
  }

  if (!res.ok || !data?.success || !data?.imageUrl) {
    const message = data?.message || `Image generation failed (${res.status})`;
    throw new Error(message);
  }

  return data.imageUrl;
}
