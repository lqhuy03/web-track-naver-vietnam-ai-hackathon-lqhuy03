import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Đọc ENV (có thể rỗng trên môi trường local/preview).
 * Không được nổ app chỉ vì thiếu ENV — ta gắn stub an toàn.
 */
const url  = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const anon = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const isSupabaseConfigured = Boolean(url && anon);

let supabase: SupabaseClient;

/**
 * Client thật khi ENV hợp lệ
 */
if (isSupabaseConfigured) {
  supabase = createClient(url!, anon!, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      // storage: localStorage (mặc định)
      storageKey: "cf-auth", // tránh đụng key của project khác
    },
  });
} else {
//   /**
//    * Stub an toàn khi thiếu ENV:
//    * - getSession/getUser trả null
//    * - signIn*/signUp/reset trả error có kiểm soát (không throw)
//    * - onAuthStateChange trả subscription giả (có unsubscribe)
//    * - signOut trả OK để UI không kẹt
//    */
  if (import.meta.env.DEV) {
    console.warn(
      "[Supabase] Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. " +
      "Auth features are disabled in this environment."
    );
  }

  const notConfigured = new Error("Supabase is not configured");
  const ok = { data: {}, error: null } as any;
  const fail = { data: {}, error: notConfigured } as any;
  const subscription = { unsubscribe() {/* noop */} };

  supabase = {
    // tạo stub theo interface tối thiểu mà app đang dùng
    auth: {
      async getSession() { return { data: { session: null }, error: null }; },
      async getUser()    { return { data: { user: null },    error: null }; },
      async signInWithPassword()      { return fail; },
      async signUp()                  { return fail; },
      async resetPasswordForEmail()   { return fail; },
      async signInWithOAuth()         { return fail; },
      async signOut()                 { return ok; },
      onAuthStateChange() {
        return { data: { subscription }, error: null };
      },
    },
  } as unknown as SupabaseClient;
}

export { supabase };
