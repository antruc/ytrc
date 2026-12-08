export default async function sendKey(key: string): Promise<boolean> {
  try {
    // Relative fetch, page is served by the board itself, same origin
    await fetch('/', {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: key,
      signal: AbortSignal.timeout(3000)
    })
    // Any HTTP response counts as sent, only network errors and timeouts throw
    return true
  } catch {
    alert('Connection lost')
    return false
  }
}
