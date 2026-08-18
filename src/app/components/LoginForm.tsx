'use client'

import { useState } from 'react'
import { User, Lock, LogIn } from 'lucide-react'
import { login } from '../actions/auth'

export default function LoginForm({ styles, role }: { styles: any, role?: string | null }) {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await login(formData)
    
    // If we reach here, there was an error (success redirects automatically)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <form action={handleSubmit} className={styles.formContainer}>
      {error && (
        <div className={styles.errorBox}>
          {error}
        </div>
      )}
      
      <div className={styles.formGroup}>
        <label className={styles.label} htmlFor="studentId">
          {role === 'Student' ? 'Student ID' : role === 'Admin' ? 'Admin ID' : 'Staff ID'}
        </label>
        <div className={styles.inputWrapper}>
          <User className={styles.inputIcon} size={20} />
          <input 
            type="text" 
            name="studentId" 
            id="studentId"
            placeholder={role === 'Student' ? 'e.g. 10912345' : 'Enter your ID'} 
            className={`input-field ${styles.inputWithIcon}`} 
            required
            autoComplete="username"
          />
        </div>
      </div>
      
      <div className={styles.formGroup}>
        <label className={styles.label} htmlFor="password">
          Password
        </label>
        <div className={styles.inputWrapper}>
          <Lock className={styles.inputIcon} size={20} />
          <input 
            type="password" 
            name="password" 
            id="password"
            placeholder="••••••••" 
            className={`input-field ${styles.inputWithIcon}`} 
            required
            autoComplete="new-password"
          />
        </div>
      </div>

      <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading}>
        {loading ? 'Authenticating...' : (
          <>
            Sign In <LogIn size={20} />
          </>
        )}
      </button>
    </form>
  )
}
