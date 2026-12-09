import { describe, expect, it } from "vitest";
import { validateChatRequest, validateSpeechRequest } from "../server/validation.js";

const sessionId = "16fd2706-8baf-433b-82eb-8c7fada847da";

describe("request validation", () => {
  it("trims valid chat input while preserving the conversation ID", () => {
    expect(validateChatRequest({ message: "  Namaste  ", sessionId })).toEqual({
      message: "Namaste",
      sessionId,
    });
  });

  it.each([
    [null, "A JSON request body is required."],
    [{ message: "   ", sessionId }, "Message cannot be empty."],
    [{ message: "hello" }, "A valid conversation session ID is required."],
    [
      { message: "x".repeat(1001), sessionId },
      "Message must be 1000 characters or fewer.",
    ],
  ])("rejects invalid chat input: %j", (body, message) => {
    expect(() => validateChatRequest(body)).toThrow(message);
  });

  it("rejects whitespace-only speech input", () => {
    expect(() => validateSpeechRequest({ text: "  " })).toThrow(
      "Text cannot be empty.",
    );
  });
});
