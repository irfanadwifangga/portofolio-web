/**
 * Escapes visitor input before it is interpolated into the contact email's
 * HTML, in both text and quoted-attribute positions.
 *
 * Import-free, so the test loads it straight into Node.
 */
const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ENTITIES[char]);
}
