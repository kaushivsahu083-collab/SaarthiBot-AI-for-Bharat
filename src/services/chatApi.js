import { APP_CONFIG } from "../config.js";

async function readJsonResponse(response) {
  let payload;

  try {
    payload = await response.json();
  } catch {
    throw new Error("The server returned an invalid response. Please try again.");
  }

  if (!response.ok) {
    throw new Error(payload.error || "SaarthiBot could not complete your request.");
  }

  return payload;
}

export async function sendMessage({ message, sessionId }) {
  const response = await fetch(APP_CONFIG.chatEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, sessionId }),
  });
  const payload = await readJsonResponse(response);

  if (typeof payload.answer !== "string" || !payload.answer.trim()) {
    throw new Error("SaarthiBot returned an empty response. Please try again.");
  }

  return payload.answer;
}

export async function synthesizeSpeech(text) {
  const response = await fetch(APP_CONFIG.speechEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    let message = "Voice playback is unavailable right now.";
    try {
      const payload = await response.json();
      message = payload.error || message;
    } catch {
      // Keep the user-facing message when a proxy returns a non-JSON error.
    }
    throw new Error(message);
  }

  return response.blob();
}
