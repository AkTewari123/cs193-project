"use client";

import checkAuth from "@/app/components/checkAuth";
import Loader from "@/app/components/Loader";
import { useEffect, useRef } from "react";
import { determineGame } from "@/app/components/determineGame";
export default function GameRouter() {
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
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

      const { data: gameCard, error: cardError } = await result.supabaseClient
        .from("gamecards")
        .select("full_url, num_attempts, last_updated")
        .eq("auth_id", result?.user.auth_id)
        .eq("for_website", params.get("origin"))
        .single();
      if (cardError) {
        alert(cardError?.message);
      }
      if (gameCard) {
        // calculates time difference in ms & compares them
        const twoHoursInMs = 2 * 60 * 60 * 1000;
        const isWithinTwoHours =
          Math.abs(Date.now() - new Date(gameCard["last_updated"]).getTime()) <=
          twoHoursInMs;
        // check the amount of opens & timespan of attempts
        if (gameCard["num_attempts"] >= 3 && isWithinTwoHours) {
          alert("You've tried too many times... Redirecting you to the start");
          window.location.href = "/dashboard";
          return;
        }
        await result.supabaseClient
          .from("gamecards")
          .update({
            num_attempts: gameCard["num_attempts"] + 1,
            last_updated: new Date().toISOString(),
          })
          .eq("auth_id", result?.user.auth_id)
          .eq("for_website", params.get("origin"));
        const game = determineGame(result.user.credit_score);

        window.location.href = `/games/${game}?${params.toString()}`;
      } else {
        // if they try to go here but there's no
        alert("Gamecard not found, redirecting...");

        window.location.href = "/dashboard";
      }
    });
  }, []);
  return (
    <>
      <Loader></Loader>
    </>
  );
}
