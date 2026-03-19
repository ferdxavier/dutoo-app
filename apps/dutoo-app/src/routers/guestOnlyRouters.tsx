// routers/GuestOnlyRouter.tsx
import { Navigate } from "react-router-dom";
import { isAuthenticated } from "../lib/pocketbase";

interface GuestOnlyProps {
  children: React.ReactNode;
}

export function GuestOnlyRouters({ children }: GuestOnlyProps) {
  // Se já está autenticado, não faz sentido ver o Login
  if (isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
