# Security

## Application safeguards

- AWS calls are performed by the Node.js API. The frontend contains no AWS
  credentials, Cognito identity pool, or direct AWS SDK access.
- Authentication uses the AWS SDK's default credential provider chain. Prefer
  IAM roles for hosted deployments and least-privilege IAM policies.
- API input is type-checked, trimmed, and limited to 1,000 characters; JSON
  bodies are bounded to 16 KiB.
- Lex session identifiers are validated UUIDs. A session identifier is not an
  authentication credential and must not be used to authorize access to
  private data.
- Helmet sets standard HTTP security headers. Unexpected API errors are
  returned without upstream exception details.
- `.env` and other environment-specific files are excluded from Git. Only
  `.env.example`, containing non-secret defaults, is tracked.
- Chat transcripts are not stored by the application. Lex, Lambda, AWS
  service, infrastructure, or browser logs may have separate retention
  behavior.

## Deployment requirements

- Terminate TLS at the public edge and restrict access to the API where
  deployment requirements allow.
- Use an IAM role with `lex:RecognizeText` for the configured Lex bot/alias and
  `polly:SynthesizeSpeech` for Polly. Keep Lambda and Bedrock permissions on
  the fulfillment role that needs them.
- Set AWS budgets, service quotas, monitoring, and retention controls.
- Put a shared rate limiter or AWS WAF in front of horizontally scaled
  deployments to protect metered AWS endpoints. A local-memory rate limiter
  is not a distributed control.
- Do not request or submit passwords, banking PINs, one-time passcodes, or
  other authentication secrets through this public-information assistant.
- Review logs and access policies before production; never log credentials or
  sensitive user data.

## Reporting

Do not disclose vulnerabilities publicly before maintainers have had an
opportunity to investigate. Contact the repository maintainers through a
private channel with reproduction details that do not include real user data
or secrets.
