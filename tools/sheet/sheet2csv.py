#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""作品データ管理シート（xlsx）から books / series / others の3シートを
content/*.csv に一括で書き出す。

使い方（index/ で実行）:
  npm run sheet -- ~/Downloads/作品データ管理シート.xlsx
  npm run sheet                      # 引数なし: ../docs/作品管理.xlsx
"""
import csv, datetime, os, sys
import openpyxl

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DEFAULT = os.path.join(ROOT, "..", "docs", "作品管理.xlsx")
SHEETS = ["books", "series", "others"]
# 日付に自動変換されがちな列（YYYY-MM に戻す）
DATE_COLS = {"released", "year"}


def cell_text(v, col):
    if v is None:
        return ""
    if isinstance(v, (datetime.datetime, datetime.date)):
        return v.strftime("%Y-%m") if v.day == 1 else v.strftime("%Y-%m-%d")
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v).strip()


def main():
    src = os.path.expanduser(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT
    if not os.path.exists(src):
        sys.exit(f"ファイルが見つかりません: {src}")
    wb = openpyxl.load_workbook(src, data_only=True)
    missing = [s for s in SHEETS if s not in wb.sheetnames]
    if missing:
        sys.exit(f"シートがありません: {', '.join(missing)}（シート名は books / series / others）")
    for name in SHEETS:
        ws = wb[name]
        header = [cell_text(c.value, "") for c in ws[1]]
        while header and header[-1] == "":
            header.pop()
        rows = []
        for r in ws.iter_rows(min_row=2, max_col=len(header)):
            vals = [cell_text(c.value, header[i]) for i, c in enumerate(r)]
            if any(vals):
                rows.append(vals)
        out = os.path.join(ROOT, "content", f"{name}.csv")
        with open(out, "w", encoding="utf-8", newline="") as f:
            w = csv.writer(f, lineterminator="\n")
            w.writerow(header)
            w.writerows(rows)
        print(f"{name}.csv: {len(rows)}行")
    print("書き出しました。npm run build で内容を検証してください。")


main()
