export default function AdminDashboard() {
  return (
    <div className="animate-fade-in">
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
        System Admin Dashboard
      </h1>
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <p>Welcome to the Course Registration System! This dashboard is currently under construction.</p>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
          Phase 4 will build out the Admin interfaces here to manage courses and users.
        </p>
      </div>
    </div>
  )
}
