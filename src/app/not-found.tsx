import { NotFoundContent } from '@/components/site/not-found-content'
import { SiteShell } from '@/components/site/shell'

/** Unknown URLs land here, outside the (site) layout, so this page brings its own shell. */
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundContent />
    </SiteShell>
  )
}
