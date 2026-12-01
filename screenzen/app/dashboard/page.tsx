"use client";

import { useEffect, useState } from "react";
import checkAuth from "../components/checkAuth";
import { Button } from "@/components/ui/button";
import Loader from "../components/Loader";
declare const chrome: any;
import localFont from "next/font/local";
const myFont = localFont({
  src: "../Fonts/FontshareKit-2611003180/Satoshi/Fonts/WEB/fonts/Satoshi-Medium.woff2",
});

export default function Dashboard() {
  const [rendered, setRendered] = useState<boolean>(false);
  const [supabase, setSupabase] = useState<any>(null);
  const [requests, setRequests] = useState([]);
  const [user, setUser] = useState(null);
  const [myFriends, setFriends] = useState(null);
  const [best, setBest] = useState(false);
  const [websites, setWebsites] = useState(null);
  useEffect(() => {
    checkAuth(true, true).then(async (result?) => {
      if (!result?.user) {
        window.location.href = "/";
      }
      // get variables from "result"
      setUser(result.user);
      setSupabase(result?.supabaseClient);
      setRendered(true);
      const { data: webData } = await result.supabaseClient
        .from("screentime_limits")
        .select("websites, limit_schedule")
        .eq("auth_id", result.user["auth_id"])
        .single();
      setWebsites(webData);
      console.log(result.user);
      const { data: reqData, error: reqError } = await result.supabaseClient
        .from("friendrequests")
        .select("*")
        .eq("email", result.user.email)
        .single();
      if (reqError) {
        console.log(reqError);
      }

      const friendMap = {};
      if (result.user.friends) {
        let bool = true;
        for (let i = 0; i < result.user.friends.length; i++) {
          let friend = result.user.friends[i];
          console.log(friend);
          const { data: creditData, error: credError } =
            await result.supabaseClient
              .from("users")
              .select("credit_score")
              .eq("email", friend)
              .single();
          if (credError) console.error(credError.message);
          friendMap[friend] = creditData["credit_score"];

          // the moment someone has a equal/higher credit score you're not the best
          if (creditData["credit_score"] >= result.user["credit_score"]) {
            bool = false;
          }
        }
        setBest(bool);

        setFriends(friendMap);
        console.log(reqData);
        setRequests(reqData["requests"]);
      }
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
          }
        });
      } catch {}
    } else {
    }
  };

  return rendered && requests && user && best != null ? (
    <>
      <div className={`${myFont.className} grid grid-cols-3 p-4 gap-2`}>
        <div className="border rounded-sm p-2">
          <h1 className="text-2xl font-bold">Welcome {user["email"]}!</h1>
          <Button className="mx-auto" onClick={() => callback()}>
            Connect Extension
          </Button>
        </div>
        <div className=" flex flex-col items-center justify-center border rounded-sm p-2">
          <h1 className="text-2xl font-bold">
            Your Credit Score is {user["credit_score"] || "undefined"}
          </h1>
          {websites ? (
            <div>You have limits for {websites["websites"].join(", ")}</div>
          ) : (
            <></>
          )}
        </div>
        <div className="border rounded-sm p-2">
          <h1 className="text-2xl font-bold">Friend Requests</h1>
          {requests.length > 0 ? (
            requests.map((q, idx: number) => (
              <button
                key={idx}
                className="bg-black text-white p-1 rounded-sm"
                onClick={async () => {
                  let friends = user["friends"];
                  if (user["friends"] != null) {
                    friends.push(q);
                    console.log("my friends (not null): " + friends);
                  } else {
                    friends = [q];
                    console.log("my friends: " + friends);
                  }

                  await supabase
                    .from("users")
                    .update({
                      friends: friends,
                    })
                    .eq("auth_id", user["auth_id"]);
                  let setMyRequests = requests;
                  setMyRequests = setMyRequests.filter((el) => {
                    return el != q;
                  });
                  await supabase
                    .from("friendrequests")
                    .update({
                      requests: setMyRequests,
                    })
                    .eq("email", user["email"]);
                  console.log("my requests: ", setMyRequests);
                  setRequests(setMyRequests);
                  const { data: qFriends } = await supabase
                    .from("users")
                    .select("friends")
                    .eq("email", q)
                    .single();
                  let ret = [];
                  if (qFriends["friends"] == null) {
                    console.log("qFriends null");
                    ret.push(user["email"]);
                    console.log("ret: (null)" + ret);
                  } else {
                    console.log("qFriends not null");
                    if (!qFriends["friends"].includes(user["email"]))
                      qFriends["friends"].push(user["email"]);
                    ret = qFriends["friends"];
                    console.log("ret: (not null)" + ret);
                    console.log("qFriends" + qFriends["friends"]);
                  }
                  await supabase
                    .from("users")
                    .update({
                      friends: ret,
                    })
                    .eq("email", q);
                  console.log("ret: ", ret);

                  alert("Friend Request accept! Refresh the page!");
                }}
              >
                Friend Request from: {q}, click to accept
              </button>
            ))
          ) : (
            <>
              <p>No Requests in Inbox (refresh to update)</p>
            </>
          )}
        </div>
        <div className="flex flex-col">
          <input
            type="text"
            id="send"
            placeholder="Type in a user's email address to add them"
            className="max-h-8 border mb-2 border-black p-2 rounded-sm"
          />
          <Button
            onClick={async () => {
              const el = (document.getElementById("send") as HTMLFormElement)
                .value;
              const { data: fqData } = await supabase
                .from("friendrequests")
                .select("*")
                .eq("email", el)
                .single();
              fqData["requests"].push(user.email);
              await supabase
                .from("friendrequests")
                .update({
                  requests: fqData["requests"],
                })
                .eq("email", el);
              alert("friend request sent!");
            }}
          >
            Send Request
          </Button>
        </div>
        <div className="border rounded-sm p-2">
          {myFriends && (
            <div className="grid grid-cols-2 max-w-sm">
              <p className="font-bold">Friend Username</p>
              <p className="font-bold">Credit Score</p>
            </div>
          )}
          {myFriends &&
            Object.entries(myFriends).map(([friend, credit]) => (
              <div className="grid grid-cols-2 max-w-sm" key={friend}>
                <p>{friend}</p>
                <p>{myFriends[friend]}</p>
              </div>
            ))}
        </div>

        {best && myFriends ? (
          <div className="border rounded-sm p-2">
            <p>You have the highest score in your friend group!</p>
            <div>Here's a beautiful image as a reward:</div>
            <img src={`beautiful_${Math.floor(Math.random() * 4)}.jpeg`}></img>
          </div>
        ) : (
          <div className="border rounded-sm p-2">
            <h3>
              Unfortunately you don't have the highest score in your friend
              group
            </h3>
          </div>
        )}
        <Button
          className="col-span-3 py-8 text-2xl"
          onClick={async () => {
            await supabase.auth.signOut();
            alert("signed out");
            window.location.href = "/";
          }}
        >
          Sign Out
        </Button>
      </div>
    </>
  ) : (
    <>
      <Loader />
    </>
  );
}
