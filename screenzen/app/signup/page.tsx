"use client";
import { createClient } from "@/lib/supabase/client";
import { v4 as uuidv4 } from "uuid";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import localFont from "next/font/local";
import type { AppProps } from "next/app";
import Link from "next/link";
import { toast } from "react-toastify";
import checkAuth from "../components/checkAuth";
import { useEffect, useState } from "react";
import Loader from "../components/Loader";
const myFont = localFont({
  src: "../Fonts/FontshareKit-2611003180/Satoshi/Fonts/WEB/fonts/Satoshi-Medium.woff2",
});

export default function Home() {
  const [supabase, setSupabase] = useState<any>(null);
  const [rendered, setRendered] = useState<boolean>(false);
  useEffect(() => {
    checkAuth().then((result?) => {
      setSupabase(result?.supabaseClient);
      setRendered(true);
    });
  }, []);
  return rendered ? (
    <div className={myFont.className}>
      <h1 className="text-3xl font-bold text-center mt-4">
        Welcome to ScreenZen!
      </h1>
      <Card className="w-full max-w-lg mx-auto mt-8">
        <CardHeader>
          <CardTitle>Sign up for an account</CardTitle>
          <CardDescription>
            Enter your details below to create an account
          </CardDescription>
          <CardAction>
            <Button variant="link">
              <Link href="/">Already have an account? Login</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <form>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="pete@purdue.edu"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="purdue_pete_2026"
                  required
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <a
                    href="#"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </a>
                </div>
                <Input id="password" type="password" required />
                <Button
                  type="submit"
                  className="bg-white text-black"
                  onClick={async (e) => {
                    e.preventDefault();
                    const email = (
                      document.getElementById("email") as HTMLInputElement
                    ).value;
                    const password = (
                      document.getElementById("password") as HTMLInputElement
                    ).value;
                    const username = (
                      document.getElementById("username") as HTMLInputElement
                    ).value;

                    console.log("url:", process.env.NEXT_PUBLIC_SUPABASE_URL!);
                    const { data: existingUser } = await supabase
                      .from("users")
                      .select("*")
                      .eq("username", username)
                      .single();
                    if (existingUser) {
                      toast.error(
                        "Username already exists. Please choose a different username.",
                      );
                    } else if (!email || !password || !username) {
                      // check for blank fields
                      toast.error("Please fill in all fields.");
                    } else {
                      const { data, error } = await supabase.auth.signUp({
                        email,
                        password,
                      });

                      if (error) {
                        console.error(error);
                        toast.error("Error signing up: " + error.message);
                      } else {
                        console.log(data);

                        const { error: insertError } = await supabase
                          .from("users")
                          .insert({
                            auth_id: data.user?.id || uuidv4(), // fallback to uuid if user id is null
                            email: email,
                            user_name: username,
                            created_at: new Date().toISOString(),
                          });
                        const { error: reqError } = await supabase
                          .from("friendrequests")
                          .insert({
                            email: email,
                            created_at: new Date().toISOString(),
                            requests: [],
                          });
                        if (reqError) alert(reqError.messsage);
                        if (insertError) {
                          console.error(insertError);
                          toast.error(
                            "Error creating user: " + insertError.message,
                          );
                        } else {
                          toast.success("Sign up successful (redirecting...)!");
                          setTimeout(() => {
                            window.location.href = "/settings";
                          }, 2000);
                        }
                      }
                    }
                  }}
                >
                  Sign Up
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  ) : (
    <Loader />
  );
}
