import { Button } from "@/components/ui/button";

export function LogoutButton({ signOutAction }: { signOutAction: () => Promise<void> }) {
  return (
    <form action={signOutAction}>
      <Button type="submit" variant="ghost" size="sm" className="w-full justify-start">
        Cerrar sesión
      </Button>
    </form>
  );
}
