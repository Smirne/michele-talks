import styles from './ProfilePage.module.css'

/** The text with each phrase that occurs in it marked, in order of appearance. */
export const Highlighted = ({ text, phrases }: { text: string; phrases: readonly string[] }) => {
  const parts: React.ReactNode[] = []
  let rest = text
  for (;;) {
    const hits = phrases
      .map((p) => ({ p, at: rest.indexOf(p) }))
      .filter((h) => h.at >= 0)
      .sort((a, b) => a.at - b.at)
    const hit = hits[0]
    if (hit === undefined) break
    parts.push(rest.slice(0, hit.at))
    parts.push(
      <mark key={parts.length} className={styles.mark}>
        {hit.p}
      </mark>
    )
    rest = rest.slice(hit.at + hit.p.length)
  }
  parts.push(rest)
  return <>{parts}</>
}
