#!/usr/bin/env python3
"""曲のファイルを、ゲームで流す BGM に作りかえる（ffmpeg が必要）。

使い方：
    python3 tools/make-bgm.py 名前=もとの曲.mp3 [名前=もとの曲.mp3 …]
    例） python3 tools/make-bgm.py bgm1=~/Music/あたらしい曲.mp3

できるもの： ../../public/mecha-tactics/bgm/名前.mp3
どの場面でどの曲を流すかは、src/data.js の BGM で決める（名前は、ここでつけたもの）。

やること：
  - 音の大きさをそろえる（どの曲も LOUDNESS。音が割れそうな曲は、その分だけ下げる）
  - 前後の無音を切る（くり返すとき、間があかないように）
  - 曲名・作者・ジャケット画像などの情報は入れない
  - MP3（44.1kHz・ステレオ・可変ビットレート）にする
"""
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', '..', '..', 'public', 'mecha-tactics', 'bgm'))

LOUDNESS = -16.0      # そろえる音の大きさ（LUFS）
PEAK = -1.0           # いちばん大きい瞬間が、これをこえないようにする（dBFS）
QUALITY = 6           # MP3 の質（LAME の -V。小さいほど音がよく、ファイルが大きい。6 で 110kbps くらい）
HEAD_DB, TAIL_DB = -60, -50   # これより小さい音は、はじめ・おわりの「無音」として切る
TAIL_KEEP = 0.3       # おわりに残す無音（秒）


def measure(path):
    """曲ぜんたいの音の大きさ（LUFS）と、いちばん大きい瞬間（dBFS）"""
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True)
    tail = r.stderr[r.stderr.rfind('Summary:'):]
    i = re.search(r'I:\s*(-?[\d.]+) LUFS', tail)
    p = re.search(r'Peak:\s*(-?[\d.]+) dBFS', tail)
    if not i or not p:
        sys.exit('音の大きさを測れませんでした： ' + path + '\n' + r.stderr[-400:])
    return float(i.group(1)), float(p.group(1))


def make(name, src):
    if not re.fullmatch(r'[a-z0-9_-]+', name):
        sys.exit('名前は、半角の英小文字・数字・- _ だけにしてください： ' + name)
    src = os.path.expanduser(src)
    if not os.path.isfile(src):
        sys.exit('ファイルがありません： ' + src)
    loud, peak = measure(src)
    gain = min(LOUDNESS - loud, PEAK - peak)
    af = (f'silenceremove=start_periods=1:start_threshold={HEAD_DB}dB:start_silence=0.02,'
          f'areverse,silenceremove=start_periods=1:start_threshold={TAIL_DB}dB:start_silence={TAIL_KEEP},areverse,'
          f'volume={gain:.2f}dB')
    os.makedirs(OUT, exist_ok=True)
    dst = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-map', '0:a:0', '-af', af,
                    '-c:a', 'libmp3lame', '-q:a', str(QUALITY), '-ar', '44100', '-ac', '2',
                    '-map_metadata', '-1', '-id3v2_version', '0', '-write_id3v1', '0', '-fflags', '+bitexact', '-flags:a', '+bitexact', dst],
                   check=True)
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst], capture_output=True, text=True)
    sec = float(r.stdout.strip())
    print(f'{name}.mp3  {int(sec // 60)}分{int(sec % 60):02d}秒  {os.path.getsize(dst) / 1024:.0f}KB  '
          f'（もとの大きさ {loud:.1f} LUFS → {loud + gain:.1f} LUFS）')
    return os.path.getsize(dst)


def main():
    pairs = [a.split('=', 1) for a in sys.argv[1:] if '=' in a]
    if not pairs or len(pairs) != len(sys.argv) - 1:
        sys.exit(__doc__)
    total = sum(make(n, s) for n, s in pairs)
    print(f'{len(pairs)} 曲、合わせて {total / 1024 / 1024:.1f}MB  → {OUT}')


if __name__ == '__main__':
    main()
