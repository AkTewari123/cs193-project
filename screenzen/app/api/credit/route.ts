import { updateUser } from "@/app/components/updateUser";
import { createClient } from "@/lib/supabase/client";

export async function GET(request: Request) {
  const supabase = createClient();
  const { data: users, error } = await supabase.from("users").select("auth_id");

  if (error) console.log(error.message);

  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    // use abstraction to update all the records
    try {
      await updateUser(user["auth_id"], supabase);
    } catch (e) {
      console.log(e);
      console.log(user["auth_id"]);
    }
  }
  return Response.json({ message: "Updated Users" });
}
