"use client";

import { useEffect, useState } from "react";
import checkAuth from "../components/checkAuth";
import { Button } from "@/components/ui/button";
import Loader from "../components/Loader";
declare const chrome: any;

export default function Dashboard() {
  const [rendered, setRendered] = useState<boolean>(false);
  const [supabase, setSupabase] = useState<any>(null);
  const [status, setStatus] = useState<{ msg: string; type: string }>({
    msg: "",
    type: "",
  });
  useEffect(() => {
    checkAuth(true, true).then((result?) => {
      if (!result?.user) {
        window.location.href = "/";
      }
      setSupabase(result?.supabaseClient);
      setRendered(true);
    });
  }, []);
  const callback = async () => {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();
    if (error || !session) return;

    if (typeof chrome !== "undefined" && chrome.runtime) {
      try {
        // extension id
        const id = "dpelghddfflmgdbmjoeimkoaclahloej";
        chrome.runtime.sendMessage(id, { type: "SET_SESSION", session }, () => {
          if (chrome.runtime.lastError) {
            console.error(
              "Error connecting to extension:",
              chrome.runtime.lastError,
            );
          } else {
            setStatus({
              msg: "Extension connected! You can close this tab.",
              type: "success",
            });
          }
        });
      } catch {
        setStatus({ msg: "Signed in successfully!", type: "success" });
      }
    } else {
      setStatus({ msg: "Signed in successfully!", type: "success" });
    }
  };

  return rendered ? (
    <>
      <Button onClick={() => callback()}>Connect Extension</Button>
    </>
  ) : (
    <>
      <Loader />
    </>
  );
}
