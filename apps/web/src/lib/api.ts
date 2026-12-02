/**
 * Minimal client for the JK Handlooms Express API.
 *
 * Requests go to same-origin `/api/*` paths, which `next.config.ts` rewrites to the
 * API server, so the httpOnly session cookie is sent automatically.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      credentials: "same-origin",
      headers: { "content-type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError("We couldn't reach the server. Please try again.", 0);
  }

  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) {
    throw new ApiError(body?.error ?? "Something went wrong. Please try again.", response.status);
  }
  return body as T;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
}

export interface OrderItemInput {
  productSlug: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  imageUrl?: string;
}

export interface CreateOrderInput {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  paymentMethod: string;
  shippingAddress: Record<string, string>;
  items: OrderItemInput[];
}

export const api = {
  me: () => apiFetch<{ user: AuthUser }>("/auth/me"),
  login: (email: string, password: string) =>
    apiFetch<{ user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (fullName: string, email: string, password: string) =>
    apiFetch<{ user: AuthUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ fullName, email, password }),
    }),
  logout: () => apiFetch<{ ok: true }>("/auth/logout", { method: "POST" }),
  forgotPassword: (email: string) =>
    apiFetch<{ ok: true }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  resetPassword: (token: string, password: string) =>
    apiFetch<{ ok: true }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    }),
  createOrder: (order: CreateOrderInput) =>
    apiFetch<{ order: { id: string } }>("/orders", {
      method: "POST",
      body: JSON.stringify(order),
    }),
};
