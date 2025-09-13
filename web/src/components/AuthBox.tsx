import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function AuthBox(){
  const [email, setEmail] = useState("huy@example.com");
  const [password, setPassword] = useState("huy12345");
  const [mode, setMode] = useState<"signin"|"signup">("signin");
  const [msg, setMsg] = useState<string>("");

  async function submit(e:React.FormEvent){
    e.preventDefault();
    setMsg("");
    try {
      if (mode==="signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMsg("Signup OK. Check email if confirm is required, then Sign In.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMsg("Signed in.");
        location.reload();
      }
    } catch (e:any) {
      setMsg(e.message || "Auth error");
    }
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <input value={email} onChange={e=>setEmail(e.target.value)} className="rounded-xl border px-3 py-2 text-sm" placeholder="email@example.com" />
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="rounded-xl border px-3 py-2 text-sm" placeholder="password" />
      <button className="rounded-xl bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700">
        {mode==="signin" ? "Sign In" : "Sign Up"}
      </button>
      <button type="button" onClick={()=>setMode(m=> m==="signin"?"signup":"signin")} className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50">
        {mode==="signin" ? "Need an account?" : "Have an account?"}
      </button>
      {msg && <span className="text-xs text-gray-600 ml-2">{msg}</span>}
    </form>
  );
}
