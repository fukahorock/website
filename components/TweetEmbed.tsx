"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    twttr?: { widgets: { load: (el?: HTMLElement | null) => void } };
  }
}

export default function TweetEmbed({ url }: { url: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const render = () => window.twttr?.widgets.load(ref.current);
    if (window.twttr?.widgets) {
      render();
      return;
    }
    let s = document.getElementById("twitter-wjs") as HTMLScriptElement | null;
    if (!s) {
      s = document.createElement("script");
      s.id = "twitter-wjs";
      s.src = "https://platform.twitter.com/widgets.js";
      s.async = true;
      document.body.appendChild(s);
    }
    s.addEventListener("load", render);
    return () => s?.removeEventListener("load", render);
  }, [url]);

  return (
    <div ref={ref} className="my-6">
      <blockquote className="twitter-tweet">
        <a href={url.replace("//x.com/", "//twitter.com/")}>{url}</a>
      </blockquote>
    </div>
  );
}
