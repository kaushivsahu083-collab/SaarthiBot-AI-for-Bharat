# SaarthiBot architecture

## Components

- **Browser client (`src/`)** renders the accessible chat, manages the active
  conversation UUID in `sessionStorage`, and uses Web Speech APIs for speech
  recognition where supported.
- **Express API (`server/`)** validates JSON inputs, serves the built Vite
  application, and is the only component that calls AWS APIs.
- **Amazon Lex V2** handles the conversation in the existing `en_IN` locale.
  The bot alias can be configured with a Lambda fulfillment hook.
- **AWS Lambda and Amazon Bedrock** remain part of the bot's AWS fulfillment
  architecture when configured on the Lex alias/hook. Their model/runtime
  implementation belongs to that AWS deployment and is not embedded in the
  browser application.
- **Amazon Polly** synthesizes Lex response text as MP3 audio. If server speech
  playback is unavailable, the browser attempts its native speech synthesis.

## Request flows

### Chat

1. The browser trims a message and sends it with a UUID conversation identifier
   to `POST /api/chat`.
2. Express validates the message length and UUID before calling
   `RecognizeTextCommand`.
3. Lex receives the configured bot ID, alias ID, locale (`en_IN` by default),
   conversation UUID, and message. Lex maintains dialog state for that session.
4. The API returns non-empty Lex response messages as JSON. It reports an
   explicit client or upstream error instead of fabricating a response.

### Speech

1. The browser sends the displayed response text to `POST /api/speech`.
2. Express validates the text and calls Polly with the configured voice.
3. Polly audio is returned as `audio/mpeg` and played in the browser.

### New conversation

The browser creates a new UUID and clears the visible transcript. This starts a
new Lex session on the next request; it does not delete AWS-side logs or records
that may be configured independently.

## Configuration and runtime

Server settings are loaded from environment variables by `server/config.js`.
The AWS SDK uses its standard credential provider chain, so local profiles and
deployment IAM roles work without placing AWS secrets in browser assets.
`npm run dev` starts the API on port 3000 and the Vite development server on
port 5173. In production, Vite builds into `dist/` and Express serves those
assets and the API from the same origin.

## Operational considerations

- Keep the Lex bot, alias, locale, and AWS region aligned.
- Deploy the API behind HTTPS and a trusted proxy/load balancer.
- Use an IAM task/instance role with only the required Lex and Polly actions.
- Configure Lambda and Bedrock permissions on the fulfillment role, not the
  browser or the web-server role unless required by the deployment design.
- Set up AWS-side monitoring and retention policies appropriate for the
  deployment. The web application does not persist chat transcripts.
