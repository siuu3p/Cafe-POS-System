import app from "./app";
import { clearOldDemoOrders, disableDemoEmployee, ensureDemoEmployee, isDemoEnabled } from "./lib/demo";
import { logger } from "./lib/logger";
import { retryPendingWebhookEvents } from "./lib/webhooks";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function maintainDemo(): Promise<void> {
  if (isDemoEnabled()) await ensureDemoEmployee();
  else await disableDemoEmployee();
  await clearOldDemoOrders();
}

function runDemoMaintenance(): void {
  void maintainDemo().catch((error: unknown) => {
    logger.error({ err: error }, "Unable to maintain the demo account");
  });
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
  void retryPendingWebhookEvents().catch((error: unknown) => {
    logger.error({ err: error }, "Unable to retry pending order webhooks");
  });
  runDemoMaintenance();
  setInterval(runDemoMaintenance, 10 * 60_000).unref();
  setInterval(() => {
    void retryPendingWebhookEvents().catch((error: unknown) => {
      logger.error({ err: error }, "Unable to retry pending order webhooks");
    });
  }, 30_000).unref();
});
