import { LoginForm } from '@/components/admin/login-form';
import { Card } from '@/components/ui/card';
import { KeyRound } from 'lucide-react';

export const metadata = {
  title: 'Iniciar sesión — La Llave',
};

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-muted px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center border-4 border-primary bg-card shadow-card-hover">
            <KeyRound className="h-8 w-8 text-primary" aria-hidden="true" />
          </div>
          <div className="font-display text-4xl font-black uppercase tracking-tight">La Llave</div>
          <div className="mt-1 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Ferretería · Panel de administración
          </div>
        </div>

        <Card className="p-6 shadow-card-hover">
          <h1 className="font-display mb-1 flex items-center gap-2 text-xl font-extrabold uppercase tracking-tight">
            Iniciar sesión
          </h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Ingresa tus credenciales para gestionar tu catálogo.
          </p>
          <LoginForm />
        </Card>
      </div>
    </div>
  );
}
