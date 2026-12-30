"""Local word alignment for ClipsVi. Audio stays on this computer."""
import base64
import json
import re
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ALLOWED_ORIGINS = {
    "https://bahmetevdanil2005-dev.github.io",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
}
MAX_BODY = 15_000_000
LOCK = threading.Lock()
MODEL = None
BRANDS = {"iphone": "айфон", "ipad": "айпад", "samsung": "самсунг", "xiaomi": "сяоми", "redmi": "редми", "pixel": "пиксель", "google": "гугл", "apple": "эпл", "youtube": "ютуб", "instagram": "инстаграм", "tiktok": "тикток", "macbook": "макбук"}


def expand_words(text):
    from num2words import num2words
    tokens = text.split()
    expanded, sizes = [], []
    for token in tokens:
        clean = re.sub(r"^[^\w]+|[^\w%]+$", "", token.lower().replace("ё", "е"))
        if re.fullmatch(r"\d+", clean):
            value = num2words(int(clean), lang="ru")
        elif re.fullmatch(r"\d+%", clean):
            value = num2words(int(clean[:-1]), lang="ru") + " процентов"
        else:
            value = BRANDS.get(clean, clean)
        parts = re.findall(r"[а-я]+", value.lower().replace("ё", "е"))
        if not parts or re.search(r"[a-z]", value):
            raise ValueError(f"Не удалось подготовить слово «{token}» к синхронизации. Напишите его русскими буквами.")
        expanded.extend(parts)
        sizes.append(len(parts))
    return tokens, expanded, sizes


def align_audio(data):
    import numpy as np
    import torch
    import whisperx
    global MODEL
    text = str(data.get("text", "")).strip()
    encoded = data.get("audio", "")
    if not text or len(text) > 12000 or not isinstance(encoded, str):
        raise ValueError("Нужны сценарий до 12 000 символов и аудиозапись.")
    try:
        pcm = base64.b64decode(encoded, validate=True)
    except Exception as exc:
        raise ValueError("Некорректная аудиозапись.") from exc
    if not pcm or len(pcm) % 2 or len(pcm) > 24000 * 2 * 180:
        raise ValueError("Длительность записи должна быть не более трёх минут.")
    if int(data.get("sampleRate", 0)) != 24000:
        raise ValueError("Ожидается моно PCM с частотой 24 кГц.")
    tokens, expanded, sizes = expand_words(text)
    samples = np.frombuffer(pcm, dtype="<i2").astype(np.float32) / 32768.0
    duration = len(samples) / 24000
    # WhisperX expects mono 16 kHz audio; interpolation preserves the time axis.
    count = int(round(duration * 16000))
    audio = np.interp(np.arange(count) / 16000, np.arange(len(samples)) / 24000, samples).astype(np.float32)
    with LOCK:
        if MODEL is None:
            device = "cuda" if torch.cuda.is_available() else "cpu"
            model, metadata = whisperx.load_align_model(language_code="ru", device=device)
            MODEL = (model, metadata, device)
        model, metadata, device = MODEL
        result = whisperx.align([{"start": 0.0, "end": duration, "text": " ".join(expanded)}], model, metadata, audio, device, interpolate_method="ignore", return_char_alignments=False)
    aligned = result.get("word_segments", [])
    if len(aligned) != len(expanded) or any(re.sub(r"[^а-я]", "", str(item.get("word", "")).lower().replace("ё", "е")) != word for item, word in zip(aligned, expanded)):
        raise ValueError("Модель не смогла сопоставить все слова. Проверьте числа, сокращения и произношение в сценарии.")
    words, index, previous = [], 0, 0.0
    for token, count in zip(tokens, sizes):
        selected = aligned[index:index + count]
        if any("start" not in part or "end" not in part for part in selected):
            raise ValueError(f"Не удалось определить время слова «{token}». Проверьте его произношение.")
        start, end = float(selected[0]["start"]), float(selected[-1]["end"])
        if not (previous <= start < end <= duration + .03):
            raise ValueError(f"Модель вернула некорректное время слова «{token}».")
        words.append({"text": token, "start": start, "end": min(duration, end)})
        previous = end
        index += count
    return {"words": words, "method": "whisperx-local"}


class Handler(BaseHTTPRequestHandler):
    def origin_ok(self):
        return self.headers.get("Origin") in ALLOWED_ORIGINS and self.headers.get("Host") in ("127.0.0.1:8765", "localhost:8765")

    def reply(self, status, body):
        payload = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        if self.origin_ok():
            self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Private-Network", "true")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_OPTIONS(self):
        self.reply(200 if self.origin_ok() else 403, {})

    def do_GET(self):
        if not self.origin_ok():
            return self.reply(403, {"error": "Origin not allowed"})
        self.reply(200 if self.path == "/health" else 404, {"ok": self.path == "/health"})

    def do_POST(self):
        if not self.origin_ok() or self.path != "/align":
            return self.reply(403, {"error": "Origin not allowed"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > MAX_BODY:
                raise ValueError("Слишком большой запрос.")
            data = json.loads(self.rfile.read(length))
            self.reply(200, align_audio(data))
        except Exception as exc:
            self.reply(400, {"error": str(exc)[:300]})

    def log_message(self, fmt, *args):
        pass


if __name__ == "__main__":
    print("ClipsVi: локальная синхронизация запущена на 127.0.0.1:8765. Оставьте это окно открытым.", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8765), Handler).serve_forever()
