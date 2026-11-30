"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/types";

/** Signed-in user + profile. Sends visitors to /login, or to /welcome to pick a username. */
export function useUser() {
  const router = useRouter();
  const path = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load(u: User) {
      const { data } = await supabase.from("profiles").select("*").eq("id", u.id).maybeSingle();
      if (!active) return;
      setUser(u);
      setProfile((data as Profile | null) ?? null);
      if (!data && path !== "/welcome") router.replace("/welcome");
      setLoading(false);
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session) load(data.session.user);
      else { router.replace("/login"); setLoading(false); }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") { setUser(null); setProfile(null); router.replace("/login"); }
    });

    return () => { active = false; sub.subscription.unsubscribe(); };
  }, [router, path]);

  return { user, profile, loading };
}
