'use client'

import { Printer, FileDown } from 'lucide-react'

export default function PrintButton({ label = "Print Registration Slip", icon = "printer" }: { label?: string, icon?: string }) {
  return (
    <button 
      onClick={() => window.print()} 
      className="btn btn-secondary print-hide" 
      style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
    >
      {icon === "printer" ? <Printer size={16} /> : <FileDown size={18} />}
      {label}
    </button>
  )
}
