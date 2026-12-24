import { SITE_HOST, SITE_NAME } from "@/lib/site";

/** The last line of a page. It continues the black closing section above it. */
export function Footer() {
  return (
    <footer data-tone="closing">
      <div className="wrap flex h-footer items-end justify-between pb-8 text-muted max-sm:flex-col max-sm:items-start max-sm:justify-end">
        <span>
          © {new Date().getFullYear()} {SITE_NAME}
        </span>
        <span>{SITE_HOST}</span>
      </div>
    </footer>
  );
}
