import {
  LexRuntimeV2Client,
  RecognizeTextCommand,
} from "@aws-sdk/client-lex-runtime-v2";
import { PollyClient, SynthesizeSpeechCommand } from "@aws-sdk/client-polly";
import { AppError } from "./errors.js";

export function createAwsServices(config) {
  const lexClient = new LexRuntimeV2Client({ region: config.awsRegion });
  const pollyClient = new PollyClient({ region: config.awsRegion });

  return {
    async sendToLex({ message, sessionId }) {
      if (!config.lexBotId || !config.lexBotAliasId) {
        throw new AppError(
          "SaarthiBot is not configured yet. Set the Lex bot ID and alias on the server.",
          503,
        );
      }

      let response;
      try {
        response = await lexClient.send(
          new RecognizeTextCommand({
            botId: config.lexBotId,
            botAliasId: config.lexBotAliasId,
            localeId: config.lexLocaleId,
            sessionId,
            text: message,
          }),
        );
      } catch (error) {
        console.error("Amazon Lex request failed.", error?.name || "Error");
        throw new AppError("SaarthiBot could not reach its conversation service.", 502);
      }

      const answer = response.messages
        ?.map((item) => item.content)
        .filter((content) => typeof content === "string" && content.trim())
        .join("\n");
      if (!answer) {
        throw new AppError(
          "SaarthiBot did not receive a response. Please try again.",
          502,
        );
      }
      return answer;
    },

    async synthesize(text) {
      let response;
      try {
        response = await pollyClient.send(
          new SynthesizeSpeechCommand({
            Engine: "standard",
            OutputFormat: "mp3",
            Text: text,
            TextType: "text",
            VoiceId: config.pollyVoiceId,
          }),
        );
      } catch (error) {
        console.error("Amazon Polly request failed.", error?.name || "Error");
        throw new AppError("SaarthiBot could not create voice playback.", 502);
      }

      if (!response.AudioStream) {
        throw new AppError("The voice service returned no audio.", 502);
      }
      return response.AudioStream.transformToByteArray();
    },
  };
}
