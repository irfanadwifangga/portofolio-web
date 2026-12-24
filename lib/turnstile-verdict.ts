/** What the form asks Turnstile to check, and what the server expects back. */
export const TURNSTILE_ACTION = "contact";

/** The parts of Cloudflare's siteverify answer that decide. */
export interface TurnstileReply {
  success: boolean;
  /** The site the visitor solved it on. */
  hostname?: string;
  /** The `action` the widget was rendered with. */
  action?: string;
  "error-codes"?: string[];
  metadata?: { result_with_testing_key?: boolean };
}

export interface TurnstileRules {
  hosts: ReadonlySet<string>;
  action: string;
  /** Cloudflare publishes keys that let everything through, for development. */
  allowTestKeys: boolean;
}

/** Why an answer is refused, for the server's log, or null when it is good. */
export function refuseReason(reply: TurnstileReply, rules: TurnstileRules): string | null {
  if (!reply.success) return `rejected by Cloudflare: ${reply["error-codes"]?.join(", ") || "no reason given"}`;
  // Test keys answer with a made-up hostname and no action.
  if (reply.metadata?.result_with_testing_key) return rules.allowTestKeys ? null : "answered by a test key";
  if (reply.action !== rules.action) return `made for another action: ${reply.action}`;
  if (!reply.hostname || !rules.hosts.has(reply.hostname)) return `made on another site: ${reply.hostname}`;
  return null;
}
