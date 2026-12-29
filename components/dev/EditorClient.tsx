"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { withBasePath } from "@/lib/basePath";
import { PARTS, type Field, type Part, type WorkOption } from "./editorParts";

// 記事エディタの画面（開発時だけ）。仕様は docs/記事エディタ仕様書.md
interface EntryItem {
  filename: string;
  title: string;
  date: string;
}
interface TagItem {
  slug: string;
  label: string;
}

// 書きかけの自動バックアップ（ブラウザのlocalStorage）。保存すると消える
const BACKUP_KEY = "rock54-editor-backup-v1";
interface Backup {
  mode: "new" | "edit";
  date: string;
  slug: string;
  title: string;
  tags: string[];
  ogpImage: string;
  extra: Record<string, unknown>;
  content: string;
  savedAt: number;
}

function readBackup(): Backup | null {
  try {
    const raw = window.localStorage.getItem(BACKUP_KEY);
    return raw ? (JSON.parse(raw) as Backup) : null;
  } catch {
    return null;
  }
}
function clearBackup() {
  try {
    window.localStorage.removeItem(BACKUP_KEY);
  } catch {
    /* 無視 */
  }
}

const API = withBasePath("/dev/api/editor/");
const PREVIEW = withBasePath("/dev/preview/");

async function post<T>(body: unknown): Promise<T> {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? `エラー（${res.status}）`);
  return json as T;
}

const inputCls =
  "w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm disabled:bg-slate-100 disabled:text-slate-500";
const btnCls =
  "rounded border border-cyan-900 bg-cyan-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-cyan-700 disabled:opacity-50";
const subBtnCls =
  "rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700 transition hover:bg-slate-100";

export function EditorClient({
  entries: initialEntries,
  series,
  books,
  tags: initialTags,
  today,
}: {
  entries: EntryItem[];
  series: WorkOption[];
  books: WorkOption[];
  tags: TagItem[];
  today: string;
}) {
  const [entries, setEntries] = useState(initialEntries);
  const [tagList, setTagList] = useState(initialTags);
  const [mode, setMode] = useState<"new" | "edit">("new");
  const [date, setDate] = useState(today);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [ogpImage, setOgpImage] = useState("");
  const [extra, setExtra] = useState<Record<string, unknown>>({});
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<{ kind: "ok" | "error" | "info"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<Backup | null>(null);
  const [openPart, setOpenPart] = useState<Part | null>(null);
  const [partValues, setPartValues] = useState<Record<string, string>>({});
  const [newTag, setNewTag] = useState({ slug: "", label: "", kind: "general" as "work" | "general" });

  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // プレビューは別タブで開き、ボタン（か ⌘/Ctrl+Enter）で手動更新する。
  // 同じ画面に埋め込んだり、入力のたびに自動で描き直したりすると、日本語変換中にフォーカスが乱れ、画面もチラつくため。
  // 押した時点の入力を下書きに書き出し、開いているプレビューのタブを読み込み直す（なければ新しく開く）
  const previewWin = useRef<Window | null>(null);
  const [renderedKey, setRenderedKey] = useState("");
  const refreshPreview = async () => {
    // ポップアップとして拒否されないよう、ボタンを押した直後に、先にタブを開いておく
    let win = previewWin.current;
    const fresh = !win || win.closed;
    if (fresh) {
      win = window.open("about:blank", "rock54-preview");
      previewWin.current = win;
    }
    if (!win) {
      setStatus({ kind: "error", text: "プレビューのタブを開けませんでした（ポップアップがブロックされているかもしれません）" });
      return;
    }
    try {
      await post({ action: "draft", title, date, tags, content });
      setRenderedKey(JSON.stringify({ title, date, tags, content }));
      if (fresh) win.location.href = PREVIEW;
      else win.location.reload();
    } catch (e) {
      setStatus({ kind: "error", text: `プレビューの更新に失敗: ${(e as Error).message}` });
    }
  };
  // 一度もプレビューを開いていないときは「未反映」を出さない
  const previewStale =
    renderedKey !== "" && JSON.stringify({ title, date, tags, content }) !== renderedKey;

  // 未保存のまま閉じようとしたら確認する
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // 開いたとき、前回の書きかけが残っていれば知らせる
  useEffect(() => {
    const timer = setTimeout(() => {
      const b = readBackup();
      if (b && (b.title.trim() || b.content.trim())) setPendingBackup(b);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // 未保存の変更があるあいだ、入力を自動でブラウザに控える
  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => {
      const b: Backup = { mode, date, slug, title, tags, ogpImage, extra, content, savedAt: Date.now() };
      try {
        window.localStorage.setItem(BACKUP_KEY, JSON.stringify(b));
      } catch {
        /* 容量オーバーなどは無視 */
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [dirty, mode, date, slug, title, tags, ogpImage, extra, content]);

  const restoreBackup = () => {
    if (!pendingBackup) return;
    const b = pendingBackup;
    setMode(b.mode);
    setDate(b.date);
    setSlug(b.slug);
    setTitle(b.title);
    setTags(b.tags);
    setOgpImage(b.ogpImage);
    setExtra(b.extra);
    setContent(b.content);
    setDirty(true);
    setPendingBackup(null);
    setStatus({ kind: "info", text: "書きかけを復元しました" });
  };

  const discardBackup = () => {
    clearBackup();
    setPendingBackup(null);
  };

  const edit = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setDirty(true);
  };

  const insertAtCursor = useCallback((text: string, block = true) => {
    const ta = textRef.current;
    const start = ta?.selectionStart ?? content.length;
    const end = ta?.selectionEnd ?? content.length;
    setContent((prev) => {
      const before = prev.slice(0, start);
      const after = prev.slice(end);
      // ブロックは、前後を空行で挟む
      const pre = block && before && !before.endsWith("\n\n") ? (before.endsWith("\n") ? "\n" : "\n\n") : "";
      const post = block && after && !after.startsWith("\n\n") ? (after.startsWith("\n") ? "\n" : "\n\n") : "";
      return before + pre + text + post + after;
    });
    setDirty(true);
    requestAnimationFrame(() => ta?.focus());
  }, [content.length]);

  const resetForNew = () => {
    if (dirty && !window.confirm("保存していない変更があります。新規作成に切り替えますか？")) return;
    setMode("new");
    setDate(today);
    setSlug("");
    setTitle("");
    setTags([]);
    setOgpImage("");
    setExtra({});
    setContent("");
    setDirty(false);
    clearBackup();
    setStatus(null);
  };

  const loadEntry = async (filename: string) => {
    if (!filename) return resetForNew();
    if (dirty && !window.confirm("保存していない変更があります。別の記事を開きますか？")) return;
    try {
      const e = await post<{
        date: string;
        slug: string;
        title: string;
        tags: string[];
        extra: Record<string, unknown>;
        content: string;
      }>({ action: "load", filename });
      const { ogpImage: og, ...rest } = e.extra;
      setMode("edit");
      setDate(e.date);
      setSlug(e.slug);
      setTitle(e.title);
      setTags(e.tags);
      setOgpImage(typeof og === "string" ? og : "");
      setExtra(rest);
      setContent(e.content);
      setDirty(false);
      clearBackup();
      setStatus({ kind: "info", text: `「${e.title}」を開きました` });
    } catch (err) {
      setStatus({ kind: "error", text: (err as Error).message });
    }
  };

  const save = async () => {
    setBusy(true);
    setStatus({ kind: "info", text: "保存しています…（OGP画像も作り直します）" });
    try {
      const r = await post<{ filename: string; ogp: string }>({
        action: "save",
        mode,
        date,
        slug,
        title,
        tags,
        extra: { ...extra, ogpImage: ogpImage.trim() || undefined },
        content,
      });
      setDirty(false);
      clearBackup();
      if (mode === "new") {
        setMode("edit");
        setEntries((prev) => [{ filename: r.filename, title, date }, ...prev]);
      }
      setStatus({
        kind: "ok",
        text: `保存しました: content/entries/${r.filename}${r.ogp ? `\n${r.ogp}` : ""}\n（公開はしていません。公開するときは、確認してからpushします）`,
      });
    } catch (err) {
      setStatus({ kind: "error", text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const uploadImages = async (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (!images.length) return;
    if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
      setStatus({ kind: "error", text: "画像を入れる前に、スラッグ（半角の英小文字・数字・ハイフン）を入れてください" });
      return;
    }
    for (const file of images) {
      setStatus({ kind: "info", text: `画像を縮小して保存しています…（${file.name}）` });
      try {
        const form = new FormData();
        form.append("file", file);
        form.append("date", date);
        form.append("slug", slug);
        const res = await fetch(API, { method: "POST", body: form });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? `エラー（${res.status}）`);
        insertAtCursor(json.markdown);
        setStatus({ kind: "ok", text: `画像を入れました: ${json.src}（${json.kb}KB）` });
      } catch (err) {
        setStatus({ kind: "error", text: (err as Error).message });
        return;
      }
    }
  };

  const toggleTag = (slugValue: string) => {
    setTags((prev) => (prev.includes(slugValue) ? prev.filter((t) => t !== slugValue) : [...prev, slugValue]));
    setDirty(true);
  };

  const addNewTag = async () => {
    try {
      await post({ action: "addTag", ...newTag });
      // 並び順（作品が先）は、辞書の並びで決まる。ここでは末尾に足し、再読み込みで正しい順になる
      setTagList((prev) => [...prev, { slug: newTag.slug, label: newTag.label.trim() }]);
      setTags((prev) => [...prev, newTag.slug]);
      setDirty(true);
      setNewTag({ slug: "", label: "", kind: "general" });
      setStatus({ kind: "ok", text: "カテゴリを lib/tags.ts に追加しました" });
    } catch (err) {
      setStatus({ kind: "error", text: (err as Error).message });
    }
  };

  const openPartForm = (part: Part) => {
    const initial: Record<string, string> = {};
    for (const f of part.fields) {
      if (f.kind === "select") initial[f.key] = f.options[0]?.value ?? "";
    }
    setPartValues(initial);
    setOpenPart(part);
  };

  const partReady =
    openPart && openPart.fields.every((f) => !f.required || (partValues[f.key] ?? "").trim() !== "");

  const fieldInput = (f: Field) => {
    const value = partValues[f.key] ?? "";
    const set = (v: string) => setPartValues((prev) => ({ ...prev, [f.key]: v }));
    if (f.kind === "select" || f.kind === "series" || f.kind === "book") {
      const options =
        f.kind === "select" ? f.options : f.kind === "series" ? series : books;
      return (
        <select className={inputCls} value={value} onChange={(e) => set(e.target.value)}>
          {f.kind !== "select" && <option value="">選んでください</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    }
    return (
      <input
        className={inputCls}
        value={value}
        placeholder={"placeholder" in f ? f.placeholder : undefined}
        onChange={(e) => set(e.target.value)}
      />
    );
  };

  return (
    <div className="mx-auto max-w-[1700px] px-3 py-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-lg font-bold">記事エディタ</h1>
        <button type="button" className={btnCls} disabled={busy} onClick={save}>
          {mode === "new" ? "保存して新規作成" : "上書き保存"}
        </button>
        {dirty && <span className="text-xs text-amber-700">未保存の変更があります</span>}
        <span className="text-xs text-slate-500">開発時だけ使える画面。保存は content/entries/ に書き出すだけで、公開（push）はしません</span>
      </div>
      {status && (
        <p
          className={`mt-2 whitespace-pre-line rounded px-3 py-2 text-xs ${
            status.kind === "error"
              ? "bg-red-50 text-red-800"
              : status.kind === "ok"
                ? "bg-green-50 text-green-900"
                : "bg-slate-100 text-slate-700"
          }`}
        >
          {status.text}
        </p>
      )}

      {pendingBackup && (
        <div className="mt-2 flex flex-wrap items-center gap-3 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <span>
            前回の書きかけがあります（
            {new Date(pendingBackup.savedAt).toLocaleString("ja-JP")}
            ）：{pendingBackup.title || "（タイトルなし）"}
          </span>
          <button type="button" className={btnCls} onClick={restoreBackup}>
            復元する
          </button>
          <button type="button" className={subBtnCls} onClick={discardBackup}>
            捨てる
          </button>
        </div>
      )}

      {/* メタ情報 */}
      <section className="mt-3 grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 lg:grid-cols-[14rem_9rem_14rem_1fr]">
        <label className="text-xs text-slate-600">
          記事
          <select
            className={`${inputCls} mt-1`}
            value={mode === "edit" ? `${date}-${slug}.mdx` : ""}
            onChange={(e) => loadEntry(e.target.value)}
          >
            <option value="">＋ 新規作成</option>
            {entries.map((e) => (
              <option key={e.filename} value={e.filename}>
                {e.date} {e.title}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-slate-600">
          日付
          <input
            type="date"
            className={`${inputCls} mt-1`}
            value={date}
            disabled={mode === "edit"}
            onChange={(e) => edit(setDate)(e.target.value)}
          />
        </label>
        <label className="text-xs text-slate-600">
          スラッグ（URLの末尾）
          <input
            className={`${inputCls} mt-1`}
            value={slug}
            disabled={mode === "edit"}
            placeholder="year-end-2026"
            onChange={(e) => edit(setSlug)(e.target.value.toLowerCase())}
          />
        </label>
        <label className="text-xs text-slate-600">
          タイトル
          <input
            className={`${inputCls} mt-1`}
            value={title}
            onChange={(e) => edit(setTitle)(e.target.value)}
          />
        </label>

        <div className="lg:col-span-4">
          <p className="text-xs text-slate-600">カテゴリ</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
            {tagList.map((t) => (
              <label key={t.slug} className="flex items-center gap-1 text-sm">
                <input
                  type="checkbox"
                  checked={tags.includes(t.slug)}
                  onChange={() => toggleTag(t.slug)}
                />
                {t.label}
              </label>
            ))}
            <details className="text-xs">
              <summary className="cursor-pointer text-cyan-800">＋ カテゴリを追加</summary>
              <div className="mt-2 flex flex-wrap items-end gap-2">
                <input
                  className={`${inputCls} !w-32`}
                  placeholder="slug（英小文字）"
                  value={newTag.slug}
                  onChange={(e) => setNewTag({ ...newTag, slug: e.target.value.toLowerCase() })}
                />
                <input
                  className={`${inputCls} !w-36`}
                  placeholder="表示名"
                  value={newTag.label}
                  onChange={(e) => setNewTag({ ...newTag, label: e.target.value })}
                />
                <select
                  className={`${inputCls} !w-32`}
                  value={newTag.kind}
                  onChange={(e) => setNewTag({ ...newTag, kind: e.target.value as "work" | "general" })}
                >
                  <option value="general">一般</option>
                  <option value="work">作品（先頭側）</option>
                </select>
                <button type="button" className={subBtnCls} onClick={addNewTag}>
                  追加
                </button>
              </div>
            </details>
          </div>
        </div>

        <label className="text-xs text-slate-600 lg:col-span-4">
          OGP画像（任意。未指定なら本文の最初の画像などから自動で選びます）
          <input
            className={`${inputCls} mt-1`}
            value={ogpImage}
            placeholder="/images/entries/…"
            onChange={(e) => edit(setOgpImage)(e.target.value)}
          />
        </label>
      </section>

      {/* パレット */}
      <section className="mt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-600">挿入:</span>
          <button type="button" className={subBtnCls} onClick={() => insertAtCursor("### 見出し")}>
            大見出し
          </button>
          <button type="button" className={subBtnCls} onClick={() => insertAtCursor("#### 小見出し")}>
            小見出し
          </button>
          <button type="button" className={subBtnCls} onClick={() => fileRef.current?.click()}>
            画像…
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              uploadImages(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
          />
          <span className="mx-1 h-4 border-l border-slate-300" />
          {PARTS.map((p) => (
            <button
              key={p.id}
              type="button"
              title={p.hint}
              className={`${subBtnCls} ${openPart?.id === p.id ? "!border-cyan-900 !bg-cyan-50" : ""}`}
              onClick={() => (openPart?.id === p.id ? setOpenPart(null) : openPartForm(p))}
            >
              {p.label}
            </button>
          ))}
        </div>

        {openPart && (
          <div className="mt-2 rounded-lg border border-cyan-900/30 bg-cyan-50/50 p-3">
            <p className="text-sm font-bold text-cyan-950">{openPart.label}</p>
            <p className="text-xs text-slate-600">{openPart.hint}</p>
            <div className="mt-2 grid gap-2 md:grid-cols-2 xl:grid-cols-4">
              {openPart.fields.map((f) => (
                <label key={f.key} className="text-xs text-slate-600">
                  {f.label}
                  {f.required && <span className="text-red-600"> *</span>}
                  <div className="mt-1">{fieldInput(f)}</div>
                </label>
              ))}
            </div>
            <p className="mt-2 break-all font-mono text-xs text-slate-500">
              {partReady ? openPart.build(partValues) : "必須の項目（*）を入れてください"}
            </p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                className={btnCls}
                disabled={!partReady}
                onClick={() => {
                  insertAtCursor(openPart.build(partValues));
                  setOpenPart(null);
                }}
              >
                本文に入れる
              </button>
              <button type="button" className={subBtnCls} onClick={() => setOpenPart(null)}>
                閉じる
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 本文 */}
      <section className="mt-3">
        <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <button type="button" className={btnCls} onClick={() => void refreshPreview()}>
            プレビューを別タブで開く／更新
          </button>
          <span className="text-slate-400">本文の中で ⌘+Enter / Ctrl+Enter でも更新（公開ページと同じ描画）</span>
          {previewStale && <span className="text-amber-700">プレビューに未反映の変更があります</span>}
        </div>
        <textarea
          ref={textRef}
          value={content}
          onChange={(e) => edit(setContent)(e.target.value)}
          onKeyDown={(e) => {
            // 日本語変換の確定のEnterでは動かさない
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void refreshPreview();
            }
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            uploadImages(Array.from(e.dataTransfer.files));
          }}
          onPaste={(e) => {
            const files = Array.from(e.clipboardData.files);
            if (files.some((f) => f.type.startsWith("image/"))) {
              e.preventDefault();
              uploadImages(files);
            }
          }}
          placeholder="ここに本文（MDX）を書きます。画像はドラッグ＆ドロップか貼り付けで入れられます"
          className="h-[calc(100vh-20rem)] min-h-[26rem] w-full max-w-5xl resize-y rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm leading-relaxed"
        />
      </section>

    </div>
  );
}
