import { env, validateEnv } from "./config/env.js";
import { createServer } from "./createServer.js";

validateEnv();

const app = createServer({
  jwtSecret: env.jwtSecret,
  jwtExpiresIn: env.jwtExpiresIn,
  corsOrigins: env.corsOrigins
});

app.listen(env.apiPort, () => {
  console.log(`REST API started on http://localhost:${env.apiPort}`);
});
