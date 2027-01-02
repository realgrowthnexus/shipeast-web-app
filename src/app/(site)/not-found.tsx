import { HelpNotFound } from '@/components/pages/help/not-found'

/** notFound() inside a (site) page: the (site) layout already draws the shell, so don't add one. */
export default function SiteNotFound() {
  return <HelpNotFound />
}
