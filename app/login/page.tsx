import type { Metadata } from 'next'

import { LoginScreen } from '@/components/auth/login-screen'

export const metadata: Metadata = {
  title: 'Admin Login | NITER Girls Hostel',
  description: 'Secure administrator sign-in for NITER Girls Hostel residence management.',
}

export default function LoginPage() {
  return <LoginScreen />
}
