"use client";

import checkAuth from "@/app/components/checkAuth";
import Loader from "@/app/components/Loader";
import { useEffect, useState } from "react";
import { Button } from "react-bootstrap";

import localFont from "next/font/local";
const myFont = localFont({
  src: "../../Fonts/FontshareKit-2611003180/Satoshi/Fonts/WEB/fonts/Satoshi-Medium.woff2",
});

const getThresh = (credit: number) => {
  return credit > 600 ? 800 : credit > 500 ? 600 : credit > 400 ? 400 : 300;
};
export default function ReactionPage() {
  const [msg, setMsg] = useState("Click me when I turn blue (next 10 seconds)");
  const [time, setTime] = useState(null);
  const [user, setUser] = useState(null);
  const [card, setCard] = useState(null);
  const [supabase, setSupabase] = useState(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    checkAuth(true, true).then(async (result?) => {
      if (!params.get("origin") || !params.get("fullurl")) {
        alert("Bad search parameters, redirecting you home...");
        // window.location.href = "/dashboard";
        return;
      }
      if (!result?.user) {
        window.location.href = "/";
        return;
      }

      setUser(result.user);
      setSupabase(result.supabaseClient);

      const { data: gameCard, error: cardError } = await result.supabaseClient
        .from("gamecards")
        .select("full_url, num_attempts, last_updated")
        .eq("auth_id", result?.user.auth_id)
        .eq("for_website", params.get("origin"))
        .single();
      if (cardError) {
        alert(cardError?.message);
      }
      setCard(gameCard["full_url"]);
      const rand = Math.floor(Math.random() * 10) + 2;
      //   alert("time before offset: " + rand);

      setTimeout(() => {
        document.getElementById("rxn").style.backgroundColor = "blue";
        setMsg("Click me!");
        setTime(Date.now());
      }, rand * 1000);
    });
  }, []);
  return user && card ? (
    <div className={`${myFont.className} w-full`}>
      <h1 className="text-center">Reaction Time Test</h1>
      <Button
        id="rxn"
        className="w-1/2 bg-black text-white mx-auto rounded-lg p-4"
        onClick={async () => {
          if (time == null) {
            setMsg("Too early! Redirecting you to dashboard...");
            window.location.href = "/dashboard";
          } else {
            const now = Date.now();
            let thresh = getThresh(user.credit_score);
            let diff = now - time;
            // alert("diff: " + diff);
            // alert("thresh: " + thresh);
            if (diff < thresh) {
              setMsg("nice! redirecting you back to the site...");
              await supabase
                .from("gamecards")
                .update({
                  is_resolved: true,
                })
                .eq("auth_id", user?.auth_id);
              window.location.href = card;
            } else {
              setMsg("too slow, redirecting you back to dashboard...");
              setTimeout(() => {
                window.location.href = "/dashboard";
              }, 3000);
            }
          }
        }}
      >
        {msg}
      </Button>
    </div>
  ) : (
    <>
      <Loader></Loader>
    </>
  );
}
