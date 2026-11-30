"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import checkAuth from "@/app/components/checkAuth";
import Loader from "@/app/components/Loader";
import localFont from "next/font/local";
const myFont = localFont({
  src: "../../Fonts/FontshareKit-2611003180/Satoshi/Fonts/WEB/fonts/Satoshi-Medium.woff2",
});

const getTime = (credit: number): number => {
  return credit > 800 ? 5 : credit > 700 ? 10 : credit > 600 ? 20 : 30;
};
export default function Dashboard() {
  const [rendered, setRendered] = useState<boolean>(false);
  const [supabase, setSupabase] = useState<any>(null);
  const [card, setCard] = useState<any>(null);
  const [site, setSite] = useState("");
  const [user, setUser] = useState<{
    auth_id: string;
    credit_score: number;
  } | null>(null);

  const [timeLeft, setLeft] = useState(-1);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    checkAuth(true, true).then(async (result?) => {
      if (!result?.user) {
        window.location.href = "/";
        return;
      }
      if (!params.get("origin") || !params.get("fullurl") || !params) {
        alert("Bad search parameters, redirecting you home...");
        // window.location.href = "/dashboard";
        return;
      } else if (result.user.credit_score < 500) {
        alert("credit score too high, bringing you home");
        window.location.href = "/dashboard";
        return;
      }
      setUser(result?.user);
      setSupabase(result?.supabaseClient);
      setRendered(true);

      const { data: gameCard } = await result.supabaseClient
        .from("gamecards")
        .select("full_url")
        .eq("auth_id", result?.user.auth_id)
        .single();
      console.log(gameCard);
      setLeft(getTime(result.user.credit_score as number));
      setSite(params.get("origin") || "");
      setCard(gameCard?.full_url);
      setInterval(() => {
        setLeft((prev) => {
          if (prev > 0) {
            prev -= 0.5;
          }
          return prev;
        });
      }, 500);
    });
  }, []);

  return rendered && user ? (
    <>
      <div className={myFont.className}>
        <h1 className={"text-4xl text-center"}>Meditation</h1>
        <div className="text-center mt-4">
          <p>Wait {getTime(user.credit_score)} seconds to access your site</p>
          {timeLeft > -1 ? <h1>Time Left: {timeLeft}</h1> : <></>}
          {timeLeft == 0 ? (
            <Button
              onClick={async () => {
                await supabase
                  .from("gamecards")
                  .update({
                    is_resolved: true,
                  })
                  .eq("auth_id", user?.auth_id);
                console.log(card);
                window.location.href = card;
              }}
            >
              Back to {site}
            </Button>
          ) : (
            <></>
          )}
        </div>
      </div>
    </>
  ) : (
    <>
      <Loader />
    </>
  );
}
