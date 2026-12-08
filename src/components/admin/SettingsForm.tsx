'use client'

import { useState, useTransition } from 'react'
import { updateSettings } from '@/actions/settings'
import { Save } from 'lucide-react'
import AnimatedDropdown from '@/components/ui/AnimatedDropdown'

type Settings = {
  registrationOpen: boolean
  advisorApprovalsOpen: boolean
  activeSemester: string
  maxCreditsPerSemester: number
}

export default function SettingsForm({ settings }: { settings: Settings }) {
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null)

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    
    startTransition(async () => {
      setMessage(null)
      const res = await updateSettings(formData)
      if (res.error) {
        setMessage({ text: res.error, type: 'error' })
      } else {
        setMessage({ text: 'Settings successfully updated!', type: 'success' })
      }
    })
  }

  return (
    <form onSubmit={handleSave} className="bento-grid" style={{ gridTemplateColumns: '1fr', maxWidth: '800px', margin: '0 auto' }}>
      
      {message && (
        <div style={{ padding: '1rem', borderRadius: 'var(--radius-md)', background: message.type === 'success' ? 'var(--success-light, #d1fae5)' : 'var(--danger-light, #fee2e2)', color: message.type === 'success' ? 'var(--success, #065f46)' : 'var(--danger, #991b1b)', fontWeight: 500, display: 'flex', justifyContent: 'center' }}>
          {message.text}
        </div>
      )}

      {/* Registration Control */}
      <div className="bento-item glass-panel">
        <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Registration Lifecycle</h3>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Course Registration Window</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Allow students to register for courses.</p>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <input type="checkbox" name="registrationOpen" defaultChecked={settings.registrationOpen} className="toggle-switch" />
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Advisor Approvals</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Allow advisors to approve/reject pending registrations.</p>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <input type="checkbox" name="advisorApprovalsOpen" defaultChecked={settings.advisorApprovalsOpen} className="toggle-switch" />
          </label>
        </div>
      </div>

      {/* Academic Rules */}
      <div className="bento-item glass-panel">
        <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Academic Rules</h3>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>Current Semester</label>
          <AnimatedDropdown 
            name="activeSemester" 
            value={settings.activeSemester}
            options={[
              { label: "First Semester 2026/2027", value: "First Semester 2026/2027" },
              { label: "Second Semester 2026/2027", value: "Second Semester 2026/2027" }
            ]}
          />
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>The active semester applied to all new registrations.</p>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>Maximum Credits Per Semester</label>
          <input type="number" name="maxCreditsPerSemester" className="input-field" defaultValue={settings.maxCreditsPerSemester} min="1" max="30" />
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Students cannot register for more than this limit without special Dean approval.</p>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
        <button type="submit" className="btn btn-primary" disabled={isPending}>
          <Save size={20} />
          {isPending ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

    </form>
  )
}
