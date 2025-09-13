import { supabase } from "./supabase";

const BASE = import.meta.env.VITE_API_BASE as string;

export async function apiFetch(path: string, opts: RequestInit = {}) {
  const session = (await supabase.auth.getSession()).data.session;
  const token = session?.access_token;

  return fetch(`${import.meta.env.VITE_API_BASE}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {}),
    },
  });
}

export const apiPost = (path: string, body: any) =>
  apiFetch(path, {
    method: "POST",
    body: JSON.stringify(body),
  });

async function authHeader() {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiGet(path: string) {
  const headers = { "Content-Type": "application/json", ...(await authHeader()) } as any;
  const res = await fetch(`${BASE}${path}`, { headers });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function apiPatch(path: string, body: any) {
  const headers = { "Content-Type": "application/json", ...(await authHeader()) } as any;
  const res = await fetch(`${BASE}${path}`, { method: "PATCH", headers, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
export async function apiDelete(path: string) {
  const headers = { ...(await authHeader()) } as any;
  const res = await fetch(`${BASE}${path}`, { method: "DELETE", headers });
  if (!res.ok) throw new Error(await res.text());
}
