"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import checkAuth from "@/app/components/checkAuth";
import Loader from "@/app/components/Loader";
import localFont from "next/font/local";
const myFont = localFont({
  src: "../../Fonts/FontshareKit-2611003180/Satoshi/Fonts/WEB/fonts/Satoshi-Medium.woff2",
});

const getDifficulty = (credit: number): string => {
  return credit > 400 ? "medium" : "hard";
};

export default function Trivia() {
  const [rendered, setRendered] = useState<boolean>(false);
  const [supabase, setSupabase] = useState<any>(null);
  const [card, setCard] = useState<any>(null);
  const [task, setTask] = useState(null);
  const [origin, setOrigin] = useState(null);
  const [user, setUser] = useState<{
    auth_id: string;
    credit_score: number;
  } | null>(null);
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const params = new URLSearchParams(window.location.search);
    checkAuth(true, true).then(async (result?) => {
      if (!result?.user) {
        window.location.href = "/";
        return;
      }
      if (!params.get("origin") || !params.get("fullurl") || !params) {
        alert("Bad search parameters, redirecting you home...");
        window.location.href = "/dashboard";
        return;
      } else if (result.user.credit_score > 500) {
        alert("credit score too high, bringing you home");
        window.location.href = "/dashboard";
        return;
      }

      setOrigin(params.get("origin"));
      setUser(result?.user);
      setSupabase(result?.supabaseClient);
      setRendered(true);
      console.log(result?.user.auth_id, params.get("origin"));
      const { data: gameCard, error: cardError } = await result.supabaseClient
        .from("gamecards")
        .select("full_url")
        .eq("auth_id", result?.user.auth_id)
        .eq("for_website", params.get("origin"))
        .maybeSingle();
      if (cardError) console.log(cardError.message);
      console.log(gameCard);
      setCard(gameCard?.full_url);
      let diff = getDifficulty(result.user.credit_score);
      // get a very difficult math question
      let API = `https://opentdb.com/api.php?amount=3&category=19&difficulty=${diff}&type=multiple`;
      fetch(API)
        .then((response) => {
          if (response.status !== 200) {
            console.log(response.status);
            throw new Error("Something went wrong on API server!");
          }
          return response.json();
        })
        .then((response: { results: Array<any> }) => {
          console.log(response);
          const result = response.results;
          result.forEach((q, i) => {
            const idx = Math.floor(Math.random() * 4);
            if (idx > 0) {
              result[i]["choices"] = result[i]["incorrect_answers"].splice(
                0,
                idx,
              );
              result[i]["choices"].push(result[i]["correct_answer"]);
              result[i]["choices"].push(...result[i]["incorrect_answers"]);
            } else {
              result[i]["choices"] = [];
              result[i]["choices"].push(result[i]["correct_answer"]);
              result[i]["choices"].push(...result[i]["incorrect_answers"]);
            }
          });

          console.log(result);

          setTask(result);
        });
    });
  }, []);

  return rendered && user && task && card ? (
    <>
      <div className={myFont.className}>
        <h1 className={"text-4xl text-center"}>Trivia</h1>
        <div className="text-center mt-4">
          <p>Difficulty: {getDifficulty(user.credit_score)} </p>
          {task.map((problem: any, idx: number) => {
            console.log(problem);
            return (
              <div key={idx}>
                <p key={problem["question"]}>{problem["question"]} </p>
                <form className="grid grid-cols-1">
                  {problem["choices"].map((choice: string, i: number) => {
                    return problem["correct_answer"] == choice ? (
                      <div key={i}>
                        <input
                          name={problem["question"]}
                          type="radio"
                          id={choice}
                          className="correct"
                        />
                        <label htmlFor={choice}>{choice} </label>
                      </div>
                    ) : (
                      <div key={i}>
                        <input
                          name={problem["question"]}
                          type="radio"
                          id={choice}
                        />
                        <label htmlFor={choice}>{choice} </label>
                      </div>
                    );
                  })}
                </form>
              </div>
            );
          })}
          <Button
            onClick={async () => {
              let correct = true;
              Array.from(document.getElementsByClassName("correct")).forEach(
                (el) => {
                  if (!(el as HTMLInputElement).checked) {
                    correct = false;
                  }
                },
              );
              if (!correct) {
                alert("incorrect, redirecting you to dashboard...");
                // window.location.href = "/dashboard";
              } else {
                alert("correct!!");
                await supabase
                  .from("gamecards")
                  .update({ is_resolved: true })
                  .eq("auth_id", user.auth_id)
                  .eq("for_website", origin);
                window.location.href = card;
              }
            }}
          >
            Submit Answers
          </Button>
        </div>
      </div>
    </>
  ) : (
    <>
      <Loader />
    </>
  );
}
