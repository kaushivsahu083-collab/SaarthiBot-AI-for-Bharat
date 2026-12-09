import { AppError } from "./errors.js";

export const MAX_INPUT_LENGTH = 1000;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function readText(value, label) {
  if (typeof value !== "string") {
    throw new AppError(`${label} must be text.`, 400);
  }

  const text = value.trim();
  if (!text) {
    throw new AppError(`${label} cannot be empty.`, 400);
  }
  if (text.length > MAX_INPUT_LENGTH) {
    throw new AppError(
      `${label} must be ${MAX_INPUT_LENGTH} characters or fewer.`,
      400,
    );
  }
  return text;
}

export function validateChatRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("A JSON request body is required.", 400);
  }

  const message = readText(body.message, "Message");
  if (typeof body.sessionId !== "string" || !UUID_PATTERN.test(body.sessionId)) {
    throw new AppError("A valid conversation session ID is required.", 400);
  }

  return { message, sessionId: body.sessionId };
}

export function validateSpeechRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("A JSON request body is required.", 400);
  }
  return { text: readText(body.text, "Text") };
}
