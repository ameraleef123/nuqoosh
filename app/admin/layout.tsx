import type { Metadata } from 'next'

// Unlinked, and kept out of search engines.
export const metadata: Metadata = { title: 'نُقوش — المشرف', robots: { index: false, follow: false } }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children
}
