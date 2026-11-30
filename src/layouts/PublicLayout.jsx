import { BrandMark } from '../components/BrandMark.jsx'
import { Link } from 'react-router-dom'
import ThemeToggle from '../components/ThemeToggle.jsx'

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-bg text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6 border-b border-border">
        <Link to="/" className="flex items-center gap-3 text-lg font-semibold tracking-tight">
          <BrandMark className="tm-brand-mark-header" />
        </Link>
        <ThemeToggle />
      </header>
      <main className="mx-auto flex max-w-5xl justify-center px-6 py-10">{children}</main>
    </div>
  )
}