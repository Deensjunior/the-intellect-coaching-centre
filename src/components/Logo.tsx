import { GraduationCap } from 'lucide-react'
export default function Logo({ compact = false }: { compact?: boolean }) {
  return <div className="brand"><span className="brand-mark"><GraduationCap size={compact ? 23 : 28}/></span>{!compact && <span><b>THE INTELLECT</b><small>COACHING CENTRE</small></span>}</div>
}