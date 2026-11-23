/** Shared state transitions for loading a page's remote data. */
import { $, showStatus } from "./ui.js";

export async function loadPage({ status, retry, busy, message, load, onSuccess, errorPrefix }) {
  const retryButton = $(retry);
  const busyElement = $(busy);
  showStatus(status, message);
  if (retryButton) retryButton.hidden = true;
  busyElement?.setAttribute("aria-busy", "true");
  try {
    const result = await load();
    const successMessage = await onSuccess(result);
    showStatus(status, typeof successMessage === "string" ? successMessage : "");
    return true;
  } catch (error) {
    showStatus(status, `${errorPrefix}: ${error.message}`, "error");
    if (retryButton) retryButton.hidden = false;
    return false;
  } finally {
    busyElement?.setAttribute("aria-busy", "false");
  }
}
