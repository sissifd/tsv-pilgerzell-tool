afterEach(() => vi.unstubAllEnvs())

it('nennt beim Start die fehlende Umgebungsvariable', async () => {
  vi.stubEnv('VITE_SUPABASE_URL', 'http://localhost:54321')
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
  await expect(import('./supabase')).rejects.toThrow('VITE_SUPABASE_ANON_KEY fehlt')
})
