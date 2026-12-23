#!/usr/bin/env python3
"""学校の支出伺（.xls）から、空欄の様式を SVG にする。

使い方:
  python3 -I kaikei/tools/make_forms.py 部活動振興費支出伺.xls 生徒会費支出伺.xls

必要: LibreOffice（soffice）, poppler-utils（pdftocairo）, 日本語フォント（IPA）
出力: public/kaikei/forms/*.svg
記入例のシートは使わない（担当者名が書いてあるので、公開しない）。
様式のレイアウトが変わったら public/kaikei/form.js の座標も直すこと。
"""
import os, re, shutil, subprocess, sys, tempfile, zipfile
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "public" / "kaikei" / "forms"
# (元ファイルの番号, PDF のページ番号, 出力名)。ページはシートの順。
PAGES = [(0, 1, "bukatsu-h"), (0, 2, "bukatsu-j"), (1, 2, "seitokai-h"), (1, 3, "seitokai-j")]
FONTS = {
    "ＭＳ Ｐゴシック": "IPAPGothic", "ＭＳ ゴシック": "IPAGothic",
    "ＭＳ Ｐ明朝": "IPAPMincho", "ＭＳ 明朝": "IPAMincho",
    "ＪＳＰ明朝": "IPAPMincho", "Arial": "Liberation Sans",
}


def fit_one_page(xml):
    """各シートを A4 1枚に収める（図形はそのまま残す）。"""
    fit = '<pageSetUpPr fitToPage="true"/>'
    if re.search(r"<pageSetUpPr[^>]*/>", xml):
        xml = re.sub(r"<pageSetUpPr[^>]*/>", fit, xml)
    elif re.search(r"<sheetPr[^>]*/>", xml):
        xml = re.sub(r"<sheetPr([^>]*)/>", r"<sheetPr\1>" + fit + "</sheetPr>", xml)
    else:
        xml = re.sub(r"<sheetPr([^>]*)>", r"<sheetPr\1>" + fit, xml)

    def page_setup(m):
        attrs = re.sub(r'\s(fitToWidth|fitToHeight|scale)="[^"]*"', "", m.group(1))
        return "<pageSetup" + attrs + ' fitToWidth="1" fitToHeight="1"/>'

    return re.sub(r"<pageSetup([^>]*?)/>", page_setup, xml)


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        conf = tmp / "fonts.conf"
        body = "".join(
            f'<match target="pattern"><test name="family"><string>{a}</string></test>'
            f'<edit name="family" mode="assign" binding="strong"><string>{b}</string></edit></match>'
            for a, b in FONTS.items())
        conf.write_text('<?xml version="1.0"?><fontconfig><include ignore_missing="yes">'
                        f"/etc/fonts/fonts.conf</include>{body}</fontconfig>", encoding="utf-8")
        env = dict(os.environ, FONTCONFIG_FILE=str(conf))

        def soffice(*args):
            subprocess.run(["soffice", "--headless", *args], check=True, env=env,
                           stdout=subprocess.DEVNULL)

        pdfs = []
        for i, src in enumerate(sys.argv[1:]):
            work = tmp / f"src{i}.xls"
            shutil.copy(src, work)
            soffice("--convert-to", "xlsx", "--outdir", str(tmp / "a"), str(work))
            fitted = tmp / f"fit{i}.xlsx"
            with zipfile.ZipFile(tmp / "a" / f"src{i}.xlsx") as zi, \
                    zipfile.ZipFile(fitted, "w", zipfile.ZIP_DEFLATED) as zo:
                for name in zi.namelist():
                    data = zi.read(name)
                    if re.match(r"xl/worksheets/sheet\d+\.xml$", name):
                        data = fit_one_page(data.decode()).encode()
                    zo.writestr(name, data)
            soffice("--convert-to", "pdf", "--outdir", str(tmp), str(fitted))
            pdfs.append(tmp / f"fit{i}.pdf")

        OUT.mkdir(parents=True, exist_ok=True)
        for file_no, page, name in PAGES:
            subprocess.run(["pdftocairo", "-svg", "-f", str(page), "-l", str(page),
                            str(pdfs[file_no]), str(OUT / f"{name}.svg")], check=True)
            print("made", OUT / f"{name}.svg")


if __name__ == "__main__":
    main()
