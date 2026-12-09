import { describe, expect, it } from "vitest";
import { getConfig } from "../server/config.js";

describe("server configuration", () => {
  it("preserves the original AWS region and Lex locale defaults", () => {
    expect(getConfig({})).toMatchObject({
      awsRegion: "ap-southeast-1",
      lexLocaleId: "en_IN",
      pollyVoiceId: "Aditi",
      port: 3000,
    });
  });

  it("uses explicit environment settings and validates the server port", () => {
    expect(
      getConfig({
        PORT: "8080",
        AWS_REGION: "us-east-1",
        LEX_BOT_ID: "bot-id",
        LEX_BOT_ALIAS_ID: "alias-id",
        LEX_LOCALE_ID: "en_US",
        POLLY_VOICE_ID: "Joanna",
      }),
    ).toMatchObject({
      port: 8080,
      awsRegion: "us-east-1",
      lexBotId: "bot-id",
      lexBotAliasId: "alias-id",
      lexLocaleId: "en_US",
      pollyVoiceId: "Joanna",
    });

    expect(() => getConfig({ PORT: "70000" })).toThrow(
      "PORT must be a valid TCP port.",
    );
    expect(() => getConfig({ PORT: "3000abc" })).toThrow(
      "PORT must be a valid TCP port.",
    );
  });
});
