# Setup and deployment

## Development

Requirements: Node.js 22.13+, npm, and an AWS profile or role for live AWS
integration.

```sh
cp .env.example .env
# Set LEX_BOT_ID, LEX_BOT_ALIAS_ID, and AWS_REGION in .env.
npm ci
npm run dev
```

Vite serves the frontend on port 5173 and forwards `/api` to the Express API on
port 3000. You can run lint, tests, formatting checks, and the production build
independently:

```sh
npm run lint
npm run format:check
npm test
npm run build
```

## Docker Compose

Create `.env` from `.env.example`, fill in the non-secret Lex settings, and
make AWS credentials available to the container through an IAM role or an
appropriately configured AWS credential provider. Do not store AWS keys in
`.env` or commit them.

```sh
docker compose up --build -d
docker compose logs -f saarthibot
```

Open <http://localhost:3000>. The health endpoint is
<http://localhost:3000/api/health>. Stop the service with:

```sh
docker compose down
```

For production, use a managed container runtime with a task/instance role,
HTTPS at the load balancer, restricted network access, and centralized
monitoring. A local Docker Compose deployment does not provision AWS resources
or grant IAM permissions.

## AWS integration checklist

1. Deploy or select an Amazon Lex V2 bot and alias in the configured region.
2. Confirm the bot alias includes the `en_IN` locale and is published.
3. Optionally configure a Lambda fulfillment hook on the Lex alias. If it uses
   Amazon Bedrock, grant model access and the required Bedrock permissions to
   the Lambda execution role.
4. Grant the application role only Lex `RecognizeText` and Polly
   `SynthesizeSpeech` permissions on the required resources.
5. Configure `LEX_BOT_ID`, `LEX_BOT_ALIAS_ID`, `LEX_LOCALE_ID`, `AWS_REGION`,
   and (optionally) `POLLY_VOICE_ID` in the hosting environment.
6. Verify `/api/health`, a Lex chat request, and Polly playback in a
   non-production environment before public launch.
