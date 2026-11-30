"use client";

import localFont from "next/font/local";
import WebsiteSelector from "../components/WebsiteSelector";
import { useEffect, useState } from "react";
import checkAuth from "../components/checkAuth";
import { Button } from "@/components/ui/button";
import DaysSelector from "../components/DaysSelector";
import { toast } from "react-toastify/unstyled";
import Loader from "../components/Loader";

const myFont = localFont({
  src: "../fonts/FontshareKit-2611003180/Satoshi/Fonts/WEB/fonts/Satoshi-Medium.woff2",
});

export default function SettingsPage() {
  const daysOfWeek = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  const [day, setDay] = useState<string>("sunday");
  const [supabase, setSupabase] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [rendered, setRendered] = useState<boolean>(false);
  useEffect(() => {
    checkAuth(true).then((result?) => {
      setSupabase(result?.supabaseClient);
      setUser(result?.user);
      setDay(
        new Date().toLocaleString("en-US", { weekday: "long" }).toLowerCase(),
      );
      setRendered(true);
    });
  }, []);
  const websites = [
    "Instagram",
    "Facebook",
    "X",
    "LinkedIn",
    "Pinterest",
    "TikTok",
    "Snapchat",
    "Slowroads.io",
    "YouTube",
  ];
  return rendered ? (
    <div
      className={`flex flex-col items-center justify-center min-h-screen py-2 ${myFont.className}`}
    >
      <h1 className={`text-3xl font-bold text-center mt-4 `}>
        Select Websites
      </h1>
      <div className="grid grid-cols-3 mt-8 gap-4">
        {websites.map((website) => (
          <WebsiteSelector key={website} website={website} />
        ))}
      </div>
      <h1 className={`text-3xl font-bold text-center mt-4 `}>
        Select Days And Times
      </h1>
      <div className="grid grid-cols-3 mt-8 gap-4">
        {daysOfWeek.map((day) => (
          <DaysSelector key={day} day={day} />
        ))}
      </div>
      <Button
        className="mt-4"
        onClick={async () => {
          const limitedWebsites = websites.filter(
            (website) => window?.localStorage?.getItem(website) === "true",
          );
          console.log("user: ", user);
          const usageArray: { [key: string]: number } = {};
          limitedWebsites.forEach((website) => {
            usageArray[website] = 0;
          });
          const times = daysOfWeek.map((day) => {
            const time = document.getElementById(day) as HTMLInputElement;
            console.log("Time for", day, ":", time.value);
            return time.value;
          });
          const perDay: { [key: string]: number } = {};
          times.forEach((time: any, index: number) => {
            perDay[daysOfWeek[index]] = parseFloat(time) * 60 || 0;
          });

          console.log("Limited websites:", limitedWebsites);

          const { error } = await supabase.from("screentime_limits").insert({
            websites: limitedWebsites,
            auth_id: user.auth_id,
            currTime: perDay[day] * 60 || 0,
            limit_schedule: perDay,
          });

          const { error: usageError } = await supabase
            .from("usage_data")
            .insert({
              num_opens: 0,
              auth_id: user.auth_id,
              minutes_used: usageArray,
            });
          if (error || usageError) {
            console.error("Error inserting data:", error || usageError);
            toast.error("Error saving preferences. Please try again.");
            return;
          } else {
            console.log("Inserted data into screentime_limits and usage_data");
            alert(
              "Preferences saved successfully! Redirecting to dashboard...",
            );
            setTimeout(() => {
              window.location.href = "/dashboard";
            }, 1000);
          }
        }}
      >
        Save Preferences
      </Button>
    </div>
  ) : (
    <Loader />
  );
}
