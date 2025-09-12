const BASE = import.meta.env.VITE_API_BASE as string;

export function setToken(token: string) { localStorage.setItem("token", token); }
export function getToken(): string | null { return localStorage.getItem("token"); }

async function authHeader() {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

export async function apiGet(path: string) {
  const headers = { "Content-Type": "application/json", ...(await authHeader()) } as any;
  const res = await fetch(`${BASE}${path}`, { headers });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
export async function apiPost(path: string, body: any) {
  const headers = { "Content-Type": "application/json", ...(await authHeader()) } as any;
  const res = await fetch(`${BASE}${path}`, { method: "POST", headers, body: JSON.stringify(body) });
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
