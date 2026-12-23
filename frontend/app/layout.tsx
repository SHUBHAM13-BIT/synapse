import './styles.css';
import { SupabaseProvider } from './supabase-provider';

export const metadata = { title: 'SYNAPSE — Chromatic Intelligence', description: 'A personal knowledge intelligence instrument.' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SupabaseProvider>{children}</SupabaseProvider></body></html>;
}
