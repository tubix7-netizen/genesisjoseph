"""The verses in the game against the 개역한글 text, letter by letter (no browser, about a second).

Spaces and punctuation do not count. A verse may be cut at either end and may skip words in the middle,
but no word may be changed or added. Plain narration (해요체 · 합니다체 outside 「」) is not a quotation.
tests/data/krv.json holds only the chapters the game quotes."""
from collections import defaultdict
from difflib import SequenceMatcher
from pathlib import Path
import json, re, sys

ROOT = Path(__file__).resolve().parent.parent
K = 5
only = lambda t: re.sub(r"[^가-힣]", "", t)
STR = re.compile(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`")
# said on purpose in other words: (a piece of the text, why)
OPEN = [
    ("두 사람이 하룻밤에", "창 40:4–5 joined"), ("두 관원장이 하룻밤에", "창 40:4–5 joined"),
    ("아브라함이 눈을 들어 본즉", "the subject is named"), ("양식을 각인의 자루에 실을 수 있을 만큼", "창 44:1–2 joined"),
    ("요셉이 명하여 곡물을", "the subject is named"), ("요셉이 애굽 온 땅을 순찰하니라", "the subject is named"),
    ("야곱의 집 사람으로 애굽에 이른 자가 도합", "창 46:27"), ("아브람과 동행하는 롯도", "창 13:5–6 joined"),
    ("청지기가 그들의 뒤를 따라", "창 44:4, 6 told"), ("광야의 샘물 곁에서 하갈을 만나", "the name for 그를"),
    ("아브람의 구십구 세 때에 여호와께서 그에게", "the name once"),
    ("하나님은 내가 너와 함께 있어", "a told sentence round the verse"), ("옥중 죄수를 다 요셉의 손에 맡긴 간수장", "a heading"),
]


def load():
    data, flat, index = json.loads((ROOT / "tests/data/krv.json").read_text("utf-8")), [], defaultdict(set)
    for book, chapters in data.items():
        for c, verses in chapters.items():
            for v, text in enumerate(verses, 1):
                flat.append((book, int(c), v, only(text)))
    for i, (_, _, _, w) in enumerate(flat):
        for k in range(len(w) - K + 1):
            index[w[k:k + K]].add(i)
    return flat, index


def pieces(text):
    """(quoted, piece) of one string literal"""
    quoted = re.findall(r"「([^」]+)」", text)
    for q in quoted:
        for p in re.split(r"…|\.\.\.|\$\{[^}]*\}", q):
            yield True, p
    for p in re.split(r"…|\.\.\.|[.!?](?=\s|$)|\$\{[^}]*\}|\(.*?\)|\n|\\n", re.sub(r"「[^」]+」", "…", text)):
        yield False, p


def check(files):
    flat, index = load()
    exact, wrong = 0, []
    for f in files:
        src = re.sub(r"/\*.*?\*/", lambda m: re.sub(r"[^\n]", " ", m.group(0)), f.read_text("utf-8"), flags=re.S)
        for m in STR.finditer(src):
            for quoted, p in pieces(next((g for g in m.groups() if g), "")):
                n = only(p)
                if len(n) < 12 or (not quoted and re.search(r"(요|니다|니까)$", n)):
                    continue
                hits = defaultdict(int)
                for k in range(len(n) - K + 1):
                    for i in index.get(n[k:k + K], ()):
                        hits[i] += 1
                if not hits:
                    continue
                best = max(hits, key=hits.get)
                if hits[best] / (len(n) - K + 1) < (0.5 if quoted else 0.6) or (not quoted and len(n) < 16):
                    continue
                near = "".join(x[3] for x in flat[max(0, best - 1):best + 3])
                if n in near:
                    exact += 1
                    continue
                ops = [o for o in SequenceMatcher(None, near, n, autojunk=False).get_opcodes() if o[0] in ("replace", "insert")]
                # the matcher may pair the unused end of the verse with nothing of ours: only our own extra letters count
                extra = [(near[a:b][:16], n[c:d]) for _, a, b, c, d in ops if d > c]
                if not extra:
                    exact += 1
                    continue
                if any(only(o) in n for o, _ in OPEN):
                    continue
                b, c, v, _ = flat[best]
                line = src[:m.start()].count("\n") + 1
                wrong.append(f"{f.relative_to(ROOT)}:{line} ({b} {c}:{v}) {p.strip()[:80]} | {extra[:3]}")
    return exact, wrong


if __name__ == "__main__":
    files = sorted((ROOT / "js").glob("*.js")) + sorted((ROOT / "ep_sources/joseph").glob("*.js"))
    exact, wrong = check([f for f in files if f.name != "ep_joseph.js"])
    print("\n".join(wrong))
    assert exact > 300, exact
    if wrong:
        sys.exit(f"{len(wrong)} quotations differ from the 개역한글 text")
    print(f"{exact} quotations agree with the 개역한글 text letter by letter.")
