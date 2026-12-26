export type AppRole = 'student' | 'teacher' | 'admin'
export type Profile = { id: string; full_name: string; email: string | null; role: AppRole; phone: string | null }
export type Programme = { id: string; name: string; slug: string; description: string; active: boolean }
