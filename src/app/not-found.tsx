import { HelpNotFound } from '@/components/pages/help/not-found'
import { SiteShell } from '@/components/site/shell'

/** Unknown URLs land here, outside the (site) layout, so this page brings its own shell. */
export default function NotFound() {
  return (
    <SiteShell>
      <HelpNotFound />
    </SiteShell>
  )
}
