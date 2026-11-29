"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import localFont from "next/font/local";
import type { AppProps } from "next/app";
import Link from "next/link";
import checkAuth from "./components/checkAuth";
import { useEffect } from "react";
import Loader from "./components/Loader";
const myFont = localFont({
  src: "./Fonts/FontshareKit-2611003180/Satoshi/Fonts/WEB/fonts/Satoshi-Medium.woff2",
});

export default function Home() {
  const [supabase, setSupabase] = React.useState<any>(null);
  const [rendered, setRendered] = React.useState<boolean>(false);
  useEffect(() => {
    checkAuth(true).then((result?) => {
      setSupabase(result?.supabaseClient);
      if (result?.user) {
        window.location.href = "/settings";
      }
      setRendered(true);
    });
  }, []);
  return rendered ? (
    <div className={myFont.className}>
      <h1 className="text-3xl font-bold text-center mt-4">
        Welcome to ScreenZen!
      </h1>
      <Card className="w-full max-w-sm mx-auto mt-8">
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
          <CardAction>
            <Button variant="link">
              <Link href="/signup">Sign Up</Link>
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
                  placeholder="m@example.com"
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
              </div>
            </div>
          </form>
          <Button
            className="w-full mt-2"
            onClick={() => {
              supabase.auth
                .signInWithPassword({
                  email: (document.getElementById("email") as HTMLInputElement)
                    .value,
                  password: (
                    document.getElementById("password") as HTMLInputElement
                  ).value,
                })
                .then((result: any) => {
                  if (result.error) {
                    console.log(result.error);
                    alert("Error logging in: " + result.error.message);
                  } else {
                    console.log("Logged in successfully");
                    window.location.href = "/settings";
                  }
                });
            }}
          >
            Sign In
          </Button>
        </CardContent>
      </Card>
    </div>
  ) : (
    <Loader />
  );
}
