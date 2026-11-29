"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import localFont from "next/dist/compiled/@next/font/dist/local";

export default function WebsiteSelector(Props: { website: string }) {
  if (typeof window !== "undefined") {
    window?.localStorage?.setItem(Props.website, "false");
  }
  return (
    <div className="flex gap-4 border border-blue-600 rounded-sm items-center p-2">
      <Checkbox
        id={Props.website}
        onCheckedChange={(checked) =>
          window?.localStorage?.setItem(
            Props.website,
            checked ? "true" : "false",
          )
        }
      />
      <Label htmlFor={Props.website} className="w-full">
        {Props.website}
      </Label>
    </div>
  );
}
