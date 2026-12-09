import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApiRouter } from "../server/apiRouter.js";

function createTestApp(services) {
  const app = express();
  app.use("/api", createApiRouter(services));
  return app;
}

describe("API routes", () => {
  it("passes validated messages to Lex and returns its response", async () => {
    const sendToLex = vi.fn().mockResolvedValue("A short answer");
    const app = createTestApp({ sendToLex, synthesize: vi.fn() });
    const response = await request(app).post("/api/chat").send({
      message: "  Hello  ",
      sessionId: "16fd2706-8baf-433b-82eb-8c7fada847da",
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ answer: "A short answer" });
    expect(sendToLex).toHaveBeenCalledWith({
      message: "Hello",
      sessionId: "16fd2706-8baf-433b-82eb-8c7fada847da",
    });
  });

  it("rejects invalid chat payloads without calling Lex", async () => {
    const sendToLex = vi.fn();
    const app = createTestApp({ sendToLex, synthesize: vi.fn() });
    const response = await request(app).post("/api/chat").send({ message: "hello" });

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/session ID/);
    expect(sendToLex).not.toHaveBeenCalled();
  });

  it("returns a client error for malformed JSON", async () => {
    const app = createTestApp({
      sendToLex: vi.fn(),
      synthesize: vi.fn(),
    });
    const response = await request(app)
      .post("/api/chat")
      .set("Content-Type", "application/json")
      .send('{"message":');

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("The request body must be valid JSON.");
  });

  it("rejects request bodies larger than the configured limit", async () => {
    const app = createTestApp({
      sendToLex: vi.fn(),
      synthesize: vi.fn(),
    });
    const response = await request(app)
      .post("/api/chat")
      .set("Content-Type", "application/json")
      .send(JSON.stringify({ message: "x".repeat(17_000) }));

    expect(response.status).toBe(413);
    expect(response.body.error).toBe("The request body is too large.");
  });

  it("returns Polly audio as an MPEG response", async () => {
    const audio = Buffer.from("sample audio");
    const app = createTestApp({
      sendToLex: vi.fn(),
      synthesize: vi.fn().mockResolvedValue(audio),
    });
    const response = await request(app).post("/api/speech").send({ text: "Namaste" });

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/audio\/mpeg/);
    expect(response.body).toEqual(audio);
  });

  it("returns explicit service errors without exposing unexpected errors", async () => {
    const app = createTestApp({
      sendToLex: vi.fn().mockRejectedValue(new Error("private upstream detail")),
      synthesize: vi.fn(),
    });
    const response = await request(app).post("/api/chat").send({
      message: "Hello",
      sessionId: "16fd2706-8baf-433b-82eb-8c7fada847da",
    });

    expect(response.status).toBe(500);
    expect(response.body.error).toBe("An unexpected server error occurred.");
    expect(JSON.stringify(response.body)).not.toContain("private upstream detail");
  });
});
