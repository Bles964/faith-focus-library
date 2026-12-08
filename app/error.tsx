'use client'

export default function Error({ error }: { error: Error }) {
  return (
    <div style={{ padding: 20 }}>
      <h2>Something broke</h2>
      <p>{error.name}: {error.message}</p>
      <button onClick={() => location.reload()}>Reload</button>
    </div>
  )
}
