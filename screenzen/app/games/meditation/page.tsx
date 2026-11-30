"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import checkAuth from "@/app/components/checkAuth";
import Loader from "@/app/components/Loader";

export default function Dashboard() {
  const [rendered, setRendered] = useState<boolean>(false);
  const [supabase, setSupabase] = useState<any>(null);
  const [card, setCard] = useState<any>(null);
  const [user, setUser] = useState<{
    auth_id: string;
    credit_score: number;
  } | null>(null);

  const [time, setTime] = useState(0);
  const [timeLeft, setLeft] = useState(-1);
  useEffect(() => {
    checkAuth(true, true).then(async (result?) => {
      if (!result?.user) {
        window.location.href = "/";
        return;
      }
      setUser(result?.user);
      setSupabase(result?.supabaseClient);
      setRendered(true);
      const score = result.user.credit_score;

      const seconds =
        score > 800 ? 5 : score > 600 ? 10 : score > 500 ? 20 : 30;

      const { data: gameCard } = await result.supabaseClient
        .from("gamecards")
        .select("full_url")
        .eq("auth_id", result?.user.auth_id)
        .single();
      console.log(gameCard);
      setTime(seconds);
      setLeft(seconds);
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
      <h1 className={"text-4xl text-center"}>Meditation</h1>
      <p>
        Relax, you will be meditating for{" "}
        {user.credit_score > 800
          ? 5
          : user.credit_score > 600
            ? 10
            : user.credit_score > 500
              ? 20
              : 30}{" "}
        seconds
      </p>
      {timeLeft > -1 ? <h1>Time Left: {timeLeft}</h1> : <></>}
      {timeLeft}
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
          Back to page
        </Button>
      ) : (
        <></>
      )}
    </>
  ) : (
    <>
      <Loader />
    </>
  );
}
