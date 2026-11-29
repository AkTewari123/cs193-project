import { Spinner } from "react-bootstrap";
import localFont from "next/font/local";

const myFont = localFont({
  src: "../Fonts/FontshareKit-2611003180/Satoshi/Fonts/WEB/fonts/Satoshi-Medium.woff2",
});
export default function Loader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <h1 className={`text-4xl font-bold ${myFont.className}`}>ScreenZen...</h1>
    </div>
  );
}
