import { NotFoundContent } from '@/components/site/not-found-content'

/** notFound() inside a (site) page: the (site) layout already draws the shell, so don't add one. */
export default function SiteNotFound() {
  return <NotFoundContent />
}
