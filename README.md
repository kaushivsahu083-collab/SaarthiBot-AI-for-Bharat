# SaarthiBot — Voice-first public-service assistant

SaarthiBot helps people in Bharat ask everyday public-service questions in
natural language and receive concise guidance. The interface supports typed
and browser-recognized voice input, Hindi/English voice input selection, and
spoken responses.

The application uses Amazon Lex V2 (`en_IN`) for conversation management.
Configure the Lex bot's fulfillment hook to use AWS Lambda and, where required,
Amazon Bedrock. Amazon Polly creates spoken replies. The browser never receives
AWS credentials; AWS SDK v3 calls run on the Node.js server using the standard
AWS credential provider chain.

## Features

- Voice-first, responsive chat interface with accessible loading and error
  states.
- Suggested questions for scholarships, railways, healthcare, Aadhaar, and
  banking.
- Server-managed Lex requests and Polly speech generation.
- UUID-based Lex conversation sessions and a one-click new-conversation action.
- Input size/type validation, API response validation, security headers, and
  bounded JSON request bodies.
- Docker and Docker Compose deployment.

SaarthiBot provides general information only. It is not an official government
service and should not be used for emergencies or to share private financial
information.

## Architecture

```text
Browser (Vite-built HTML/CSS/JS)
  ├─ typed or speech-recognized question
  ├─ POST /api/chat ──> Node.js / Express ──> Amazon Lex V2
  │                                           └─ configured Lambda hook
  │                                               └─ optional Amazon Bedrock
  └─ POST /api/speech <── Node.js / Express <── Amazon Polly
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for request flows and component details.

## Prerequisites

- Node.js 22.13 or later and npm.
- An AWS account with an Amazon Lex V2 bot and alias in the selected region.
- AWS credentials available to the server through an IAM role or the AWS
  credential provider chain.
- Optional: a Lex Lambda fulfillment hook with Bedrock permissions and model
  access, if generative responses are enabled.

## Local setup

1. Copy `.env.example` to `.env`.
2. Set `LEX_BOT_ID` and `LEX_BOT_ALIAS_ID`; keep `LEX_LOCALE_ID=en_IN` for the
   existing bot. Set `AWS_REGION` to the region containing the bot.
3. Configure local AWS credentials outside the repository, for example with
   `aws configure` and `AWS_PROFILE`, or use an IAM role in the deployment
   environment. Do not put access keys in `.env`.
4. Install dependencies and start the API and frontend:

   ```sh
   npm ci
   npm run dev
   ```

   The Vite UI runs at <http://localhost:5173> and proxies `/api` requests to
   the Node server at <http://localhost:3000>. The UI can be explored without
   Lex configuration, but chat requests return an explicit configuration error
   until the Lex bot ID and alias are set.

## Environment variables

| Variable           | Required | Default          | Description                               |
| ------------------ | -------- | ---------------- | ----------------------------------------- |
| `PORT`             | No       | `3000`           | Node.js HTTP port                         |
| `AWS_REGION`       | No       | `ap-southeast-1` | AWS region for Lex and Polly              |
| `LEX_BOT_ID`       | For chat | —                | Amazon Lex V2 bot ID                      |
| `LEX_BOT_ALIAS_ID` | For chat | —                | Amazon Lex V2 bot alias ID                |
| `LEX_LOCALE_ID`    | No       | `en_IN`          | Lex locale configured on the existing bot |
| `POLLY_VOICE_ID`   | No       | `Aditi`          | Amazon Polly voice for spoken replies     |

AWS authentication uses the AWS SDK's default credential provider chain. Do
not add `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, or session tokens to
committed files, frontend code, or container images.

## Testing and quality checks

```sh
npm run lint
npm run format:check
npm test
npm run build
```

Vitest and Supertest cover server-side input validation and API behavior. The
GitHub Actions workflow runs dependency installation, linting, formatting,
tests, and the production build on pushes to `main`/`engineering/**` and pull
requests targeting `main`.

## Production build and deployment

Build static assets and run the Express server:

```sh
npm ci
npm run build
npm start
```

For container deployment, provide `.env` locally (it is git-ignored), ensure
the container receives AWS credentials through an IAM task/instance role, then
run:

```sh
docker compose up --build -d
```

The service listens on port `3000`; `GET /api/health` is the container health
check. Terminate TLS at a trusted load balancer or reverse proxy. Use IAM
least-privilege permissions for Lex `RecognizeText` and Polly
`SynthesizeSpeech`; grant Lambda/Bedrock permissions only to the configured
fulfillment role when that integration is enabled.

See [SETUP.md](./SETUP.md) for deployment steps and [SECURITY.md](./SECURITY.md)
for security responsibilities.

## Project layout

```text
src/
  config.js             Browser-safe application settings
  main.js               Frontend entry point
  services/chatApi.js   Same-origin API client
  ui/chatView.js        Chat interactions and rendering
  utils/                Session and browser speech helpers
  styles.css            Responsive interface styles
server/
  app.js                Express application and static asset hosting
  apiRouter.js          Health, chat, and speech endpoints
  awsServices.js        AWS SDK v3 Lex and Polly integrations
  config.js             Environment configuration
  validation.js         API input validation
tests/                  Vitest and Supertest tests
```
