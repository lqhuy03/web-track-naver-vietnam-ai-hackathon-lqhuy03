import { createContext, useContext, useMemo, useState } from "react";
const Ctx = createContext<{search:string; setSearch:(s:string)=>void}>({search:"", setSearch:()=>{}});
export function SearchProvider({children}:{children:React.ReactNode}) {
  const [search, setSearch] = useState("");
  const v = useMemo(()=>({search, setSearch}), [search]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
export const useSearch = () => useContext(Ctx);