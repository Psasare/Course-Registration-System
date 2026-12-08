'use client'

import { useState, useTransition } from 'react'
import { createUser, deleteUser } from '@/actions/user'
import { updateUser } from '@/actions/admin'
import { Trash2, UserPlus, Edit2, X } from 'lucide-react'
import AnimatedDropdown from '@/components/ui/AnimatedDropdown'

type User = {
  id: string
  name: string
  studentId: string | null
  role: string
  level: number | null
  program: string | null
  advisorId?: string | null
}

export default function AdminUserManager({ users, advisors }: { users: User[], advisors: User[] }) {
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null)
  
  const [selectedRole, setSelectedRole] = useState('STUDENT')
  
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editMessage, setEditMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null)
  const [userToDelete, setUserToDelete] = useState<string | null>(null)

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    
    startTransition(async () => {
      setMessage(null)
      const res = await createUser(formData)
      if (res.error) {
        setMessage({ text: res.error, type: 'error' })
      } else {
        setMessage({ text: 'User created successfully!', type: 'success' })
        // @ts-ignore
        e.target.reset()
      }
    })
  }

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingUser) return
    const formData = new FormData(e.currentTarget)
    
    startTransition(async () => {
      setEditMessage(null)
      const res = await updateUser(editingUser.id, formData)
      if (res.error) {
        setEditMessage({ text: res.error, type: 'error' })
      } else {
        setEditMessage({ text: 'User updated successfully!', type: 'success' })
        setTimeout(() => {
          setEditingUser(null)
          setEditMessage(null)
        }, 1500)
      }
    })
  }

  const handleDelete = async () => {
    if (!userToDelete) return

    startTransition(async () => {
      setMessage(null)
      const res = await deleteUser(userToDelete)
      if (res.error) {
        setMessage({ text: res.error, type: 'error' })
      } else {
        setMessage({ text: 'User deleted successfully.', type: 'success' })
      }
      setUserToDelete(null)
    })
  }

  const programsList = [
    "BSc Computer Science", "BA Information Studies", "BSc Business Administration", 
    "BSc Information Technology", "BSc Engineering", "LLB Law", "BA Political Science", 
    "BSc Nursing", "BA Economics", "BSc Psychology"
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: '0.5rem' }}>
      
      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="animate-spring" style={{ background: 'var(--glass-bg)', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', width: '400px', maxWidth: '90vw' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, color: 'var(--danger)' }}>Confirm Deletion</h3>
              <button onClick={() => setUserToDelete(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              Are you sure you want to delete this user? This action cannot be undone and will permanently erase all of their course registrations and history.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setUserToDelete(null)} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                Cancel
              </button>
              <button onClick={handleDelete} disabled={isPending} className="btn" style={{ padding: '0.5rem 1rem', background: 'var(--danger)', color: 'white', border: 'none' }}>
                {isPending ? 'Deleting...' : 'Yes, Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--glass-bg)', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', width: '400px', maxWidth: '90vw' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0 }}>Edit {editingUser.name}</h3>
              <button onClick={() => setEditingUser(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {editMessage && (
              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', background: editMessage.type === 'success' ? 'var(--success-light, #d1fae5)' : 'var(--danger-light, #fee2e2)', color: editMessage.type === 'success' ? 'var(--success, #065f46)' : 'var(--danger, #991b1b)', fontSize: '0.9rem' }}>
                {editMessage.text}
              </div>
            )}

            <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Academic Program</label>
                <AnimatedDropdown 
                  name="program" 
                  value={editingUser.program || ''}
                  placeholder="-- No Program --"
                  options={[
                    { label: "-- No Program --", value: "" },
                    ...programsList.map(prog => ({ label: prog, value: prog }))
                  ]}
                />
              </div>

              {editingUser.role === 'STUDENT' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Level</label>
                    <AnimatedDropdown 
                      name="level" 
                      value={editingUser.level ? editingUser.level.toString() : ''}
                      options={[
                        { label: "Level 100", value: "100" },
                        { label: "Level 200", value: "200" },
                        { label: "Level 300", value: "300" },
                        { label: "Level 400", value: "400" }
                      ]}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Assign Advisor</label>
                    <AnimatedDropdown 
                      name="advisorId" 
                      value={editingUser.advisorId || ''}
                      placeholder="-- No Advisor --"
                      options={[
                        { label: "-- No Advisor --", value: "" },
                        ...advisors.map(adv => ({ label: adv.name, value: adv.id }))
                      ]}
                    />
                  </div>
                </>
              )}

              <button type="submit" disabled={isPending} className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }}>
                {isPending ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create User Form */}
      <div style={{ background: 'var(--glass-bg)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', height: 'fit-content' }}>
        <h3 style={{ marginBottom: '1.5rem' }}>Add New User</h3>
        
        {message && (
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', background: message.type === 'success' ? 'var(--success-light, #d1fae5)' : 'var(--danger-light, #fee2e2)', color: message.type === 'success' ? 'var(--success, #065f46)' : 'var(--danger, #991b1b)', fontSize: '0.9rem' }}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Full Name</label>
            <input name="name" required placeholder="e.g. John Doe" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
          </div>
          
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>ID Number</label>
            <input name="studentId" required placeholder="e.g. 10999999 or adv2" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Password</label>
            <input name="password" type="password" required style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Role</label>
              <AnimatedDropdown 
                name="role" 
                required 
                value={selectedRole} 
                onChange={(val) => setSelectedRole(val)} 
                options={[
                  { label: "STUDENT", value: "STUDENT" },
                  { label: "ADVISOR / LECTURER", value: "ADVISOR" },
                  { label: "ADMIN", value: "ADMIN" }
                ]} 
              />
            </div>
            
            {selectedRole === 'STUDENT' && (
              <div style={{ flex: '1 1 200px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Level</label>
                <AnimatedDropdown 
                  name="level" 
                  options={[
                    { label: "Level 100", value: "100" },
                    { label: "Level 200", value: "200" },
                    { label: "Level 300", value: "300" },
                    { label: "Level 400", value: "400" }
                  ]}
                />
              </div>
            )}
          </div>

          {(selectedRole === 'STUDENT' || selectedRole === 'ADVISOR') && (
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Academic Program</label>
              <AnimatedDropdown 
                name="program" 
                options={programsList.map(prog => ({ label: prog, value: prog }))}
              />
            </div>
          )}

          {selectedRole === 'STUDENT' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Assign Advisor</label>
              <AnimatedDropdown 
                name="advisorId" 
                placeholder="-- No Advisor --"
                options={[
                  { label: "-- No Advisor --", value: "" },
                  ...advisors.map(adv => ({ label: adv.name, value: adv.id }))
                ]}
              />
            </div>
          )}

          <button type="submit" disabled={isPending} className="btn btn-primary" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '0.5rem', alignItems: 'center' }}>
            <UserPlus size={18} />
            {isPending ? 'Creating...' : 'Create User'}
          </button>
        </form>
      </div>

      {/* User Table */}
      <div style={{ background: 'var(--glass-bg)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', overflowX: 'auto' }}>
        <h3 style={{ marginBottom: '1.5rem' }}>User Directory</h3>
        
        {users.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No users found.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                <th style={{ padding: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Name</th>
                <th style={{ padding: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>ID Number</th>
                <th style={{ padding: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Role</th>
                <th style={{ padding: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Level</th>
                <th style={{ padding: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Program</th>
                <th style={{ padding: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s ease' }}>
                  <td style={{ padding: '1rem 0.75rem', fontWeight: 600 }}>{user.name}</td>
                  <td style={{ padding: '1rem 0.75rem' }}>{user.studentId}</td>
                  <td style={{ padding: '1rem 0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-pill)', color: user.role === 'ADMIN' ? 'var(--danger)' : user.role === 'ADVISOR' ? 'var(--warning)' : 'var(--success)' }}>
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0.75rem' }}>{user.level || '-'}</td>
                  <td style={{ padding: '1rem 0.75rem' }}>
                    {user.program ? (
                      <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: 'var(--border-color)', borderRadius: 'var(--radius-pill)', color: 'var(--text-primary)' }}>
                        {user.program}
                      </span>
                    ) : '-'}
                  </td>
                  <td style={{ padding: '1rem 0.75rem', display: 'flex', gap: '0.5rem' }}>
                    {user.role !== 'ADMIN' && (
                      <button 
                        onClick={() => setEditingUser(user)}
                        disabled={isPending}
                        style={{ background: 'transparent', border: 'none', color: 'var(--brand-primary)', cursor: isPending ? 'wait' : 'pointer' }}
                        title="Edit User"
                      >
                        <Edit2 size={18} />
                      </button>
                    )}
                    <button 
                      onClick={() => setUserToDelete(user.id)}
                      disabled={isPending}
                      style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: isPending ? 'wait' : 'pointer' }}
                      title="Delete User"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  )
}
