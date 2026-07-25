import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DEVELOPMENT_SERVER_PORT } from "./development-server.constants.ts";

const VINEXT_CLI_URL = new URL("../node_modules/vinext/dist/cli.js", import.meta.url);
const VINEXT_DEV_ARGUMENTS = [
  fileURLToPath(VINEXT_CLI_URL),
  "dev",
  "--port",
  String(DEVELOPMENT_SERVER_PORT),
];
const FAILURE_EXIT_CODE = 1;

/** Starts vinext with Enderun's centrally configured development port. */
function startDevelopmentServer() {
  return spawnSync(process.execPath, VINEXT_DEV_ARGUMENTS, { stdio: "inherit" });
}

const result = startDevelopmentServer();
process.exit(result.status ?? FAILURE_EXIT_CODE);

