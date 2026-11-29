"use client";

import { useEffect, useState } from "react";
import checkAuth from "../components/checkAuth";
import Loader from "../components/Loader";

export default function Dashboard() {
  const [rendered, setRendered] = useState<boolean>(false);
  useEffect(() => {
    checkAuth(true, true).then((result?) => {
      if (!result?.user) {
        window.location.href = "/";
      }
      setRendered(true);
    });
  }, []);
  return rendered ? <></> : <Loader />;
}
