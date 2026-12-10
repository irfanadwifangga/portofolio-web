/**
 * Where a page section sits in the document flow.
 *
 * SectionStack makes sections sticky, and a stuck element's rectangle reports
 * where it is pinned, not where it belongs, so in-page navigation adds up the
 * heights of the sections before it instead.
 */
export function sectionTop(target: Element): number {
  const parent = target.parentElement;
  if (parent?.tagName !== "MAIN") {
    return target.getBoundingClientRect().top + window.scrollY;
  }
  let top = parent.getBoundingClientRect().top + window.scrollY;
  for (let el = parent.firstElementChild; el && el !== target; el = el.nextElementSibling) {
    top += (el as HTMLElement).offsetHeight;
  }
  return top;
}
