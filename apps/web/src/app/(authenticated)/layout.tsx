import type { ReactNode } from "react";
import { RequireAuth } from "./RequireAuth";

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  return <RequireAuth>{children}</RequireAuth>;
}
