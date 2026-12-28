"use client";

import { useEffect, useState } from "react";
import { MailIcon } from "@/components/icons";

// fukahorock@gmail.com を文字コード配列で保持し、ビルド後の静的HTML・JSソース上に
// 平文のメールアドレスを残さない（クローラーによる自動収集を避けるための簡易対策）
const CODES = [
  102, 117, 107, 97, 104, 111, 114, 111, 99, 107, 64, 103, 109, 97, 105, 108,
  46, 99, 111, 109,
];

export function ObfuscatedEmail() {
  const [email, setEmail] = useState("");

  useEffect(() => {
    // 静的書き出し時のHTMLに平文が残らないよう、意図的にマウント後（クライアント側）でのみ組み立てる
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEmail(String.fromCharCode(...CODES));
  }, []);

  if (!email) {
    return (
      <span className="inline-flex items-center gap-2 text-slate-300">
        <MailIcon className="h-4 w-4 shrink-0" />…
      </span>
    );
  }

  return (
    <a
      href={`mailto:${email}`}
      className="inline-flex items-center gap-2 transition hover:text-slate-500"
    >
      <MailIcon className="h-4 w-4 shrink-0" />
      <span className="underline underline-offset-4">{email}</span>
    </a>
  );
}
