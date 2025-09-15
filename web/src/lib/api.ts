import { supabase } from "./supabase";

/** ===== Base URL =====
 * Ưu tiên VITE_API_URL; fallback VITE_API_BASE
 * Ví dụ: http://localhost:4000  |  https://your-api.onrender.com
 */
const envBase =
  (import.meta.env.VITE_API_URL ?? import.meta.env.VITE_API_BASE ?? "").toString().trim();
const BASE = envBase ? envBase.replace(/\/+$/, "") : ""; // rỗng => same-origin

/** ===== Error type để xử lý gọn ở UI ===== */
export class ApiError<D = any> extends Error {
  status: number;
  data?: D;
  constructor(status: number, data?: D, msg?: string) {
    super(msg || (data as any)?.error || (data as any)?.message || `HTTP ${status}`);
    this.status = status;
    this.data = data;
  }
}

/** Lấy header auth:
 * - Có Supabase session → Bearer
 * - Nếu không: dùng VITE_DEV_USER_ID (nếu set) hoặc DEV fallback x-user-id: demo
 */
async function authHeader(): Promise<Record<string, string>> {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) return { Authorization: `Bearer ${token}` };
  } catch {
    /* ignore */
  }
  const devUser = (import.meta.env.VITE_DEV_USER_ID ?? "").toString().trim();
  if (devUser) return { "x-user-id": devUser };
  if (import.meta.env.DEV) return { "x-user-id": "demo" };
  return {};
}

/** Build URL với query params an toàn */
function buildURL(path: string, query?: Record<string, any>): string {
  const base = BASE || "";
  const u = path.startsWith("http")
    ? new URL(path)
    : new URL(path, base || window.location.origin);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null || v === "") continue;
      if (Array.isArray(v)) v.forEach((vv) => u.searchParams.append(k, String(vv)));
      else u.searchParams.set(k, String(v));
    }
  }
  return u.toString();
}

/** Core request: timeout + JSON auto + lỗi chuẩn hóa */
type RequestOpts = {
  path: string;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: any; // object hoặc FormData
  query?: Record<string, any>;
  headers?: Record<string, string>;
  timeoutMs?: number;
};
export async function request<T = any>(opts: RequestOpts): Promise<T> {
  const {
    path,
    method = "GET",
    body,
    query,
    headers = {},
    timeoutMs = 15000,
  } = opts;

  const url = buildURL(path, query);
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), timeoutMs);

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      signal: ctrl.signal,
      headers: {
        ...(isFormData || body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(await authHeader()),
        ...headers,
      },
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      // credentials: "include", // nếu server cần cookie
    });
  } catch (e: any) {
    clearTimeout(to);
    if (e?.name === "AbortError") throw new ApiError(0, null, "Request timeout");
    throw e;
  } finally {
    clearTimeout(to);
  }

  if (res.status === 204) {
    return undefined as unknown as T;
  }

  const ctype = res.headers.get("content-type") || "";
  const isJson = ctype.includes("application/json");
  const payload = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && import.meta.env.DEV) {
      console.warn("[api] 401 Unauthorized. In dev, set VITE_DEV_USER_ID or ensure server accepts x-user-id fallback.");
    }
    throw new ApiError(res.status, payload);
  }

  return payload as T;
}

/** ===== Shortcut helpers ===== */
export const api = {
  get:  <T = any>(path: string, query?: Record<string, any>, headers?: Record<string, string>) =>
    request<T>({ path, method: "GET", query, headers }),
  post: <T = any>(path: string, body?: any, headers?: Record<string, string>) =>
    request<T>({ path, method: "POST", body, headers }),
  patch:<T = any>(path: string, body?: any, headers?: Record<string, string>) =>
    request<T>({ path, method: "PATCH", body, headers }),
  delete:<T = any>(path: string, headers?: Record<string, string>) =>
    request<T>({ path, method: "DELETE", headers }),
};

/** ===== Backwards-compat (giữ API cũ) =====
 * Trả về Response thật (để code cũ .json()/.text() vẫn chạy)
 */
export async function apiFetch(path: string, opts: RequestInit = {}) {
  const url = buildURL(path);
  const hdr = new Headers(opts.headers || {});
  const auth = await authHeader();
  Object.entries(auth).forEach(([k, v]) => hdr.set(k, v));

  const isFormData = typeof FormData !== "undefined" && opts.body instanceof FormData;
  if (!isFormData && opts.body && !hdr.has("Content-Type")) {
    hdr.set("Content-Type", "application/json");
  }

  return fetch(url, { ...opts, headers: hdr });
}

export const apiPost = (path: string, body: any) => api.post(path, body);
export const apiGet  = <T = any>(path: string, query?: Record<string, any>) => api.get<T>(path, query);
export const apiPatch = (path: string, body: any) => api.patch(path, body);
export const apiDelete = (path: string) => api.delete(path);

/** ===== Domain services (Tasks) ===== */
export type Task = {
  id: string;
  title: string;
  note?: string | null;
  priority?: "LOW" | "MEDIUM" | "HIGH";
  estimateMin?: number | null;
  dueDate?: string | null;
  completedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export const TasksAPI = {
  list: (params?: { q?: string; status?: "open" | "done" | "all"; page?: number; size?: number }) =>
    api.get<{ items: Task[]; total?: number; page?: number; size?: number }>("/tasks", params),
  create: (data: { title: string; note?: string; priority?: Task["priority"]; estimateMin?: number; dueDate?: string }) =>
    api.post<Task>("/tasks", data),
  update: (id: string, data: Partial<Omit<Task, "id" | "createdAt" | "updatedAt">> & { completed?: boolean }) =>
    api.patch<Task>(`/tasks/${id}`, data),
  remove: (id: string) => api.delete<{ ok: true }>(`/tasks/${id}`),
};

/** ===== Health check ===== */
export async function apiHealth(): Promise<boolean> {
  try {
    await api.get("/health");
    return true;
  } catch (e) {
    console.warn("[api] health check failed:", e);
    return false;
  }
}

if (!BASE && import.meta.env.DEV) {
  console.warn("[api] VITE_API_URL/VITE_API_BASE is empty. Using same-origin. Set it in .env if your API runs elsewhere.");
}
