"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

export default function InstagramEmbed({ url }: { url: string }) {
  useEffect(() => {
    const process = () => window.instgrm?.Embeds.process();
    if (window.instgrm) {
      process();
      return;
    }
    let s = document.getElementById(
      "instagram-embed-js",
    ) as HTMLScriptElement | null;
    if (!s) {
      s = document.createElement("script");
      s.id = "instagram-embed-js";
      s.src = "https://www.instagram.com/embed.js";
      s.async = true;
      document.body.appendChild(s);
    }
    s.addEventListener("load", process);
    return () => s?.removeEventListener("load", process);
  }, [url]);

  return (
    <div className="my-6 flex justify-center">
      <blockquote
        className="instagram-media"
        data-instgrm-permalink={url}
        data-instgrm-version="14"
        style={{ maxWidth: 540, width: "100%" }}
      />
    </div>
  );
}
