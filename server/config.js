import "dotenv/config";

export function getConfig(env = process.env) {
  const port = Number(env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port.");
  }

  return Object.freeze({
    port,
    awsRegion: env.AWS_REGION || env.AWS_DEFAULT_REGION || "ap-southeast-1",
    lexBotId: env.LEX_BOT_ID || "",
    lexBotAliasId: env.LEX_BOT_ALIAS_ID || "",
    lexLocaleId: env.LEX_LOCALE_ID || "en_IN",
    pollyVoiceId: env.POLLY_VOICE_ID || "Aditi",
  });
}
