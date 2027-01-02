import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { duration, panel, rise, staggerStep } from './motion'

const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8')

describe('home v3.3 tokens', () => {
  it('motion is quick and calm', () => {
    expect(duration.reveal).toBe(0.5)
    expect(duration.panel).toBe(0.3)
    expect(rise).toBe(12)
    expect(staggerStep).toBe(0.05)
    expect(panel.open.height.duration).toBe(0.3)
    expect(panel.close.height.duration).toBe(0.22)
  })

  it('css carries the new roles and no decorative loop', () => {
    expect(css).toMatch(/--text-price:\s*1\.125rem/)
    expect(css).toMatch(/--duration-panel:\s*300ms/)
    expect(css).toMatch(/--duration-reveal:\s*500ms/)
    expect(css).not.toMatch(/animate-bob|@keyframes bob/)
  })

  it('cards float up on hover instead of snapping', () => {
    const cardRise = css.slice(
      css.indexOf('@utility card-rise'),
      css.indexOf('@utility card-rise') + 400,
    )
    expect(cardRise).toMatch(/transform 400ms var\(--ease-hover\)/)
    // A CSS entrance that keeps holding its end state blocks the hover transition.
    expect(css).toMatch(/animation: rise [^;]* backwards;/)
    // The shelf's card lives in the shop folder (home and shop share it).
    const shelfCard = readFileSync(
      join(process.cwd(), 'src/components/shop/shelf-card.tsx'),
      'utf8',
    )
    expect(shelfCard).toContain('card-rise')
    expect(shelfCard).not.toMatch(/card-rise[^"]*transition-colors/)
  })

  it('nothing waits on JavaScript that never arrives', () => {
    expect(css).toMatch(/\[data-home\]:not\(\[data-hydrated\]\) \[data-fade\]\s*\{\s*opacity: 1/)
    expect(css).toMatch(
      /\[data-home\]:not\(\[data-hydrated\]\) \[data-reveal\]\s*\{\s*animation: reveal-failsafe/,
    )
    // Every public page shares one shell (home included), and it marks itself hydrated.
    const shell = readFileSync(join(process.cwd(), 'src/components/site/shell.tsx'), 'utf8')
    expect(shell).toContain('<HomeHydrated />')
    expect(shell).toContain('data-home')
  })
})

/** Every source file of the home page: its route group and its components. */
const homeFiles = ['src/components/home', 'src/app/(home)'].flatMap((dir) =>
  readdirSync(join(process.cwd(), dir))
    .filter((f) => f.endsWith('.tsx'))
    .map((f) => ({ path: `${dir}/${f}`, text: readFileSync(join(process.cwd(), dir, f), 'utf8') })),
)

describe('home v3.3 page rules', () => {
  it('no corner is rounder than 24px and nothing bobs', () => {
    const offenders = homeFiles.filter((f) =>
      /rounded-(3xl|4xl)|rounded-t-4xl|animate-bob/.test(f.text),
    )
    expect(offenders.map((f) => f.path)).toEqual([])
  })

  it('compact type: no display-size headline on the home page (home v4)', () => {
    const display = homeFiles.filter((f) => f.text.includes('text-display'))
    expect(display.map((f) => f.path)).toEqual([])
  })
})

describe('home v4: a calm shop window', () => {
  const page = homeFiles.find((f) => f.path === 'src/app/(home)/page.tsx')!.text
  const sections = [...page.matchAll(/^\s*(?:\{[^<]*)?<Home([A-Z]\w+)/gm)].map((m) => m[1])

  it('keeps the page to nine sections, in shop-window order', () => {
    expect(sections).toEqual([
      'Hero',
      'PromiseBar',
      'Departments',
      'Stores',
      'Shelf',
      'Baskets',
      'Proof',
      'Questions',
      'Delivery',
    ])
  })

  it('drops the extra colour fields: no mango, leaf bands or pink discs', () => {
    // The page's own sections; the shell (header, chat, wordmark) keeps its small states.
    const sectionFiles = homeFiles.filter((f) =>
      /home\/(hero|promise-bar|departments|stores|shelf|baskets|proof|questions|delivery|rail|pack-shot)\.tsx$/.test(
        f.path,
      ),
    )
    expect(sectionFiles).toHaveLength(11)
    const offenders = sectionFiles.filter((f) =>
      /bg-mango|bg-leaf|leaf-soft|bg-surface-selected/.test(f.text),
    )
    expect(offenders.map((f) => f.path)).toEqual([])
  })

  it('every curated pack shot is a file in public/', () => {
    const picks = readFileSync(join(process.cwd(), 'src/lib/home-picks.ts'), 'utf8')
    const slugs = [...picks.matchAll(/shot\(\s*'([^']+)'/g)].map((m) => m[1])
    expect(slugs.length).toBeGreaterThan(20)
    const files = new Set(readdirSync(join(process.cwd(), 'public/home/products')))
    expect(slugs.filter((slug) => !files.has(`${slug}.webp`))).toEqual([])
  })
})

describe('home v3.4 colour', () => {
  it('the retired tints are gone from the tokens', () => {
    expect(css).not.toMatch(/--color-(cream-deep|mango-soft|sky-soft):/)
    expect(css).not.toMatch(/--(cream-200|mango-100|sky-100):/)
  })

  it('no home file uses cream', () => {
    const offenders = homeFiles.filter((f) => /cream/.test(f.text))
    expect(offenders.map((f) => f.path)).toEqual([])
  })
})

describe('brand: the Receipt E mark', () => {
  it('cream is retired: the role and its primitive are gone', () => {
    expect(css).not.toMatch(/--color-cream:/)
    expect(css).not.toMatch(/--cream-50:/)
  })
})
