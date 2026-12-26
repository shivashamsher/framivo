/** Type with a slice through it. The two halves slide together as the line scrolls into view. */
export function Cut({ children }: { children: string }) {
  return <span className="cut"><span>{children}</span><span aria-hidden="true">{children}</span></span>;
}
