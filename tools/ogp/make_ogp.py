#!/usr/bin/env python3
"""記事ごとのOGP画像（1200×630のJPEG）を作る。macOSの`sips`を使う。

  npm run ogp        （index/ から）

画像の選び方（上から優先）:
  1. 記事の front matter の `ogpImage: "/images/..."`（手動指定）
  2. 本文に最初に出てくる自前の画像（`![](/images/...)`）…旅行記の表紙イラスト、ごはん写真など
  3. 本文の <BookCard id="..."> の本の cover（自前の表紙ファイル。Amazon画像は使わない）
  （切り抜きの中心は、front matter の `ogpFocus: "50% 27%"`（横% 縦%）で指定できる。未指定は中央）
  （切り抜かず全体を収めたいとき（本の表紙など）は `ogpFit: contain`。余白は白）
  4. どれも無ければ作らない → サイト共通の `public/images/common/ogp-default.jpg` が使われる

結果は `public/images/ogp/<記事ファイル名>.jpg` と `content/ogp.json`（どの画像を使ったかの記録。確認ページが読む）。
生成物はコミットする（GitHub Actions のubuntuにはsipsが無いため、ビルド時には作らない）。
"""
import csv
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ENTRIES = os.path.join(ROOT, "content", "entries")
PUBLIC = os.path.join(ROOT, "public")
OUT_DIR = os.path.join(PUBLIC, "images", "ogp")
W, H = 1200, 630


def load_covers():
    covers = {}
    path = os.path.join(ROOT, "content", "books.csv")
    if os.path.exists(path):
        with open(path, encoding="utf-8", newline="") as f:
            for row in csv.DictReader(f):
                if row.get("cover"):
                    covers[row["id"]] = row["cover"]
    return covers


def front_matter(text):
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    return (m.group(1), text[m.end():]) if m else ("", text)


def pick(text, covers):
    fm, body = front_matter(text)
    m = re.search(r'^ogpImage:\s*"?([^"\n]+)"?\s*$', fm, re.M)
    if m:
        fit = re.search(r"^ogpFit:\s*contain\s*$", fm, re.M)
        return m.group(1).strip(), "front", "pad" if fit else "fill"
    m = re.search(r"!\[[^\]]*\]\((/images/[^)\s]+)\)", body)
    if m:
        return m.group(1), "body", "fill"
    for bid in re.findall(r'<BookCard\s+id="([^"]+)"', body):
        c = covers.get(bid)
        if c and os.path.exists(os.path.join(PUBLIC, c.lstrip("/"))):
            return c, "book", "pad"
    return None, "default", ""


def size_of(path):
    out = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", path],
                         capture_output=True, text=True, check=True).stdout
    w = int(re.search(r"pixelWidth: (\d+)", out).group(1))
    h = int(re.search(r"pixelHeight: (\d+)", out).group(1))
    return w, h


def focus_of(text):
    fm, _ = front_matter(text)
    m = re.search(r'^ogpFocus:\s*"?(\d+)%?\s+(\d+)%?"?\s*$', fm, re.M)
    return (int(m.group(1)) / 100, int(m.group(2)) / 100) if m else (0.5, 0.5)


def render(src, dest, mode, focus=(0.5, 0.5)):
    sips = lambda *a: subprocess.run(["sips", *a], check=True, capture_output=True)
    w, h = size_of(src)
    tmp = dest + ".tmp.jpg"
    sips("-s", "format", "jpeg", "-s", "formatOptions", "85", src, "--out", tmp)
    if mode == "pad":
        sips("--resampleHeight", str(H), tmp)
        sips("--padToHeightWidth", str(H), str(W), "--padColor", "FFFFFF", tmp)
    else:
        if w / h >= W / H:
            sips("--resampleHeight", str(H), tmp)
        else:
            sips("--resampleWidth", str(W), tmp)
        rw, rh = size_of(tmp)
        # 指定の点（focus）が切り抜きの中心に来るようにずらす（はみ出す分は端に寄せる）
        ox = min(max(round(rw * focus[0] - W / 2), 0), max(rw - W, 0))
        oy = min(max(round(rh * focus[1] - H / 2), 0), max(rh - H, 0))
        sips("--cropToHeightWidth", str(H), str(W), "--cropOffset", str(oy), str(ox), tmp)
    os.replace(tmp, dest)


def main():
    covers = load_covers()
    os.makedirs(OUT_DIR, exist_ok=True)
    result = {}
    for fn in sorted(os.listdir(ENTRIES)):
        if not fn.endswith(".mdx"):
            continue
        key = fn[:-4]
        text = open(os.path.join(ENTRIES, fn), encoding="utf-8").read()
        src, kind, mode = pick(text, covers)
        dest = os.path.join(OUT_DIR, key + ".jpg")
        if src is None:
            if os.path.exists(dest):
                os.remove(dest)
            result[key] = {"kind": "default"}
            continue
        path = os.path.join(PUBLIC, src.lstrip("/"))
        if not os.path.exists(path):
            print(f"画像がありません: {fn} -> {src}", file=sys.stderr)
            result[key] = {"kind": "default", "missing": src}
            continue
        render(path, dest, mode, focus_of(text))
        result[key] = {"kind": kind, "from": src}
    with open(os.path.join(ROOT, "content", "ogp.json"), "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=1)
        f.write("\n")
    n = sum(1 for v in result.values() if v["kind"] != "default")
    print(f"OGP画像: {n}本を生成、{len(result) - n}本はデフォルト画像")


if __name__ == "__main__":
    main()
