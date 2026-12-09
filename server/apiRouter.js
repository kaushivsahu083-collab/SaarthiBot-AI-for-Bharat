import express, { Router } from "express";
import { AppError } from "./errors.js";
import { validateChatRequest, validateSpeechRequest } from "./validation.js";

export function createApiRouter({ sendToLex, synthesize }) {
  const router = Router();

  router.use(express.json({ limit: "16kb", strict: true }));

  router.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  router.post("/chat", async (request, response, next) => {
    try {
      const input = validateChatRequest(request.body);
      const answer = await sendToLex(input);
      response.json({ answer });
    } catch (error) {
      next(error);
    }
  });

  router.post("/speech", async (request, response, next) => {
    try {
      const { text } = validateSpeechRequest(request.body);
      const audio = await synthesize(text);
      response.type("audio/mpeg").send(Buffer.from(audio));
    } catch (error) {
      next(error);
    }
  });

  router.use((error, _request, response, _next) => {
    if (error?.type === "entity.too.large") {
      return response.status(413).json({ error: "The request body is too large." });
    }

    if (error instanceof SyntaxError && "body" in error) {
      return response
        .status(400)
        .json({ error: "The request body must be valid JSON." });
    }

    if (error instanceof AppError) {
      return response.status(error.statusCode).json({ error: error.message });
    }

    console.error("Unhandled API error.", error?.name || "Error");
    return response.status(500).json({ error: "An unexpected server error occurred." });
  });

  return router;
}
