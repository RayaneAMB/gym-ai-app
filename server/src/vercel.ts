import type { IncomingMessage, ServerResponse } from "node:http";

import { buildServer } from "./bootstrap.js";
import { loadConfig } from "./config.js";

/*
 * Vercel function entry. The app is built once per instance (on cold start)
 * and reused by every request that instance serves. `api/index.js` at the
 * repository root re-exports this handler.
 */

type Handler = (req: IncomingMessage, res: ServerResponse) => void;

function build(): Handler {
  try {
    return buildServer(loadConfig()).app as unknown as Handler;
  } catch (error) {
    // A missing variable must show up in the logs and as a clear 500, not as
    // a function that crashes on every request without saying why.
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    return (_req, res) => {
      res.statusCode = 500;
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ error: "Configuration du serveur incomplète", code: "SERVER_MISCONFIGURED" }));
    };
  }
}

const handler = build();
export default handler;
