import { NextResponse } from "next/server";
import {
  EditorError,
  addTag,
  loadEntry,
  saveDraft,
  saveEntry,
  saveImage,
  type SaveInput,
} from "@/lib/editorServer";

// 記事エディタ用の書き込みAPI。開発時だけ有効（route.dev.ts は next.config.ts の pageExtensions で本番ビルドから外れる）。
// 他のサイトのページから localhost を叩かれても動かないよう、同じオリジンからの呼び出しだけ受け付ける。
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return false;
  try {
    const u = new URL(origin);
    return u.host === host && ["localhost", "127.0.0.1"].includes(u.hostname);
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production" || !sameOrigin(req)) {
    return NextResponse.json({ error: "このAPIは開発時だけ使えます" }, { status: 403 });
  }
  try {
    const type = req.headers.get("content-type") ?? "";
    if (type.startsWith("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!(file instanceof File)) throw new EditorError("画像ファイルがありません");
      return NextResponse.json(
        await saveImage(file, String(form.get("date") ?? ""), String(form.get("slug") ?? "")),
      );
    }

    const body = (await req.json()) as { action: string } & Record<string, unknown>;
    switch (body.action) {
      case "draft":
        saveDraft(body as never);
        return NextResponse.json({ ok: true });
      case "load":
        return NextResponse.json(loadEntry(String(body.filename)));
      case "save":
        return NextResponse.json(await saveEntry(body as unknown as SaveInput));
      case "addTag":
        addTag(String(body.slug), String(body.label), body.kind === "work" ? "work" : "general");
        return NextResponse.json({ ok: true });
      default:
        throw new EditorError("不明な操作です");
    }
  } catch (e) {
    const status = e instanceof EditorError ? e.status : 500;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }
}
