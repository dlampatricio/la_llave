import { LoginForm } from "@/components/admin/login-form";
import { Card } from "@/components/ui/card";

export const metadata = {
  title: "Iniciar sesión — La Llave",
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="font-display text-3xl font-black uppercase tracking-tight">
            La Llave
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Panel de administración
          </p>
        </div>

        <Card className="p-6">
          <h1 className="font-display mb-4 text-xl font-extrabold uppercase tracking-tight">
            Iniciar sesión
          </h1>
          <LoginForm />
        </Card>
      </div>
    </div>
  );
}
