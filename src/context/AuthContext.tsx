import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Profile } from '../types'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { Session } from '@supabase/supabase-js'

type AuthValue = { profile: Profile|null; session: Session|null; loading: boolean; signOut:()=>Promise<void>; refreshProfile:()=>Promise<void> }
const Ctx = createContext<AuthValue>({profile:null,session:null,loading:true,signOut:async()=>{},refreshProfile:async()=>{}})
export const useAuth=()=>useContext(Ctx)
export function AuthProvider({children}:{children:ReactNode}) {
 const [session,setSession]=useState<Session|null>(null), [profile,setProfile]=useState<Profile|null>(null), [loading,setLoading]=useState(true)
 async function loadProfile(userId:string) {
   if(!supabase) return
   const {data}=await supabase.from('profiles').select('id,full_name,email,role,phone').eq('id',userId).maybeSingle()
   setProfile(data as Profile|null)
 }
 useEffect(()=>{
   if(!isSupabaseConfigured||!supabase){setLoading(false);return}
   supabase.auth.getSession().then(async({data})=>{setSession(data.session);if(data.session)await loadProfile(data.session.user.id);setLoading(false)})
   const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>{setSession(s);if(s) void loadProfile(s.user.id);else setProfile(null);setLoading(false)})
   return ()=>subscription.unsubscribe()
 },[])
 async function signOut(){if(supabase)await supabase.auth.signOut();setProfile(null);setSession(null)}
 async function refreshProfile(){if(session)await loadProfile(session.user.id)}
 return <Ctx.Provider value={{profile,session,loading,signOut,refreshProfile}}>{children}</Ctx.Provider>
}