import type { ContactInput, ContactResult } from "./actions";

/**
 * Used instead of actions.ts in the static GitHub Pages build, which has no server.
 * The form then shows its email fallback.
 */
export async function sendMessage(input: ContactInput): Promise<ContactResult> {
  void input;
  return { ok: false, error: "not_configured" };
}

export type { ContactInput, ContactResult };
