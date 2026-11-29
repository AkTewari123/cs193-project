import { createClient } from "@/lib/supabase/client";

async function checkAuth(signedInOnly = false, afterSetup = false) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  console.log("Supabase user:", user);
  const session = user ? { user } : null;
  if (session && !signedInOnly) {
    console.log("Active session found, redirecting");
    window.location.href = "/dashboard";
  } else if (signedInOnly && !session) {
    console.log("No active session, redirecting to login");
    window.location.href = "/login";
  } else if (session && signedInOnly) {
    const { data: signedInUser } = await supabase
      .from("users")
      .select("*")
      .eq("auth_id", user!.id)
      .single();
    const { data: limits } = await supabase
      .from("screentime_limits")
      .select("*")
      .eq("auth_id", user!.id);
    if (afterSetup) {
      if (!limits || limits.length === 0) {
        // alert("No screentime limits found, redirecting to settings");
        window.location.href = "/settings";
      }
    } else if (!afterSetup) {
      if (limits && limits.length > 0) {
        // alert("Screentime limits found, redirecting to dashboard");
        window.location.href = "/dashboard";
      }
    }
    const { data: usage } = await supabase
      .from("usage_data")
      .select("*")
      .eq("auth_id", user!.id);
    console.log("Signed in user data:", signedInUser);
    console.log("Screentime limits data:", limits);
    console.log("Usage data:", usage);
    return {
      session: session,
      user: signedInUser,
      supabaseClient: supabase,
      limits: limits,
      usage: usage,
    };
  } else {
    console.log("No active session, correct page shown.");
    return { session: null, user: null, supabaseClient: supabase };
  }
}

export default checkAuth;
