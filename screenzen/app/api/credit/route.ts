import { createClient } from "@/lib/supabase/client";

export async function GET(request: Request) {
  const { auth_id } = await request.json();
  const supabase = createClient();
  const { data: userData } = await supabase
    .from("users")
    .select("*")
    .eq("auth_id", auth_id)
    .single();
  const credit_score = userData.credit_score;
  const { data: usageData } = await supabase
    .from("usage_data")
    .select("minutes_used")
    .eq("auth_id", auth_id)
    .single();
  const { data: limitData } = await supabase
    .from("screentime_limits")
    .select("limit_schedule")
    .eq("auth_id", auth_id)
    .single();
  const minutes_used: { string: number } = usageData["minutes_used"];
  const day = new Date().toLocaleDateString("en-US", {
    weekday: "long",
  });
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  // This is running after 12:00am so get the PREVIOUS day, not today
  const previousDay = days[(days.indexOf(day) - 1 + 7) % 7];
  const limit = limitData["limit_schedule"][previousDay];
  let offset = 0;
  for (const [site, time] of Object.entries(minutes_used)) {
    console.log("time: " + time);
    console.log("site: " + site);
    if (limit - time > 15) {
      offset += 15;
    } else if (limit - time > 0) {
      offset += 5;
    } else if (limit - time > -15) {
      offset -= 5;
    } else {
      offset -= 15;
    }
    minutes_used["site"] = 0;
  }
  await supabase
    .from("users")
    .update({
      credit_score: Math.min(Math.max(credit_score + offset, 0), 900),
    })
    .eq("auth_id", auth_id);
  await supabase
    .from("usage_data")
    .update({
      minutes_used: minutes_used,
    })
    .eq("auth_id", auth_id);
  return Response.json({ message: "Hello World" });
}
