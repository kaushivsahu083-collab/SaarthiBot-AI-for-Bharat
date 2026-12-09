import express from "express";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApiRouter } from "./apiRouter.js";
import { createAwsServices } from "./awsServices.js";
import { getConfig } from "./config.js";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

export function createApp({
  config = getConfig(),
  services = createAwsServices(config),
  staticDirectory = path.resolve(currentDirectory, "../dist"),
} = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use("/api", createApiRouter(services));
  app.use("/api", (_request, response) => {
    response.status(404).json({ error: "API route not found." });
  });

  app.use(express.static(staticDirectory, { index: false, maxAge: "1h" }));
  app.get(/^\/.*$/, (_request, response, next) => {
    response.sendFile(path.join(staticDirectory, "index.html"), (error) => {
      if (error) next(error);
    });
  });
  app.use((error, _request, response, _next) => {
    console.error("Unhandled application error.", error?.name || "Error");
    response.status(500).json({ error: "An unexpected server error occurred." });
  });

  return app;
}
