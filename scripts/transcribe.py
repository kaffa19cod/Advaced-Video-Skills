"""Transcribe un audio con Whisper y escribe el audio.json de un video.

Uso:
  python scripts/transcribe.py public/tema/audio.mp3 src/videos/tema/audio.json --prompt "Términos del tema"

Si el audio.json ya existe, conserva sus "cues". Imprime cada palabra con su índice para
elegir los momentos clave, que se añaden a mano en "cues" con el segundo de la palabra.
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

MODEL = "deepdml/faster-whisper-large-v3-turbo-ct2"
SAMPLE_RATE = 16000

parser = argparse.ArgumentParser()
parser.add_argument("audio")
parser.add_argument("output")
parser.add_argument("--language", default="es")
parser.add_argument("--prompt", help="Nombres propios y términos técnicos del guion")
parser.add_argument("--model", default=MODEL)
args = parser.parse_args()


def run(*command):
    return subprocess.run(command, check=True, capture_output=True).stdout


# Se decodifica con ffmpeg porque el PyAV instalado no es compatible con faster-whisper
samples = np.frombuffer(
    run("ffmpeg", "-v", "error", "-i", args.audio, "-ar", str(SAMPLE_RATE), "-ac", "1", "-f", "f32le", "-"),
    dtype=np.float32,
)
duration = float(
    run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", args.audio)
)

# Solo modelos ya descargados: la descarga de large-v3 se quedó colgada en este equipo
model = WhisperModel(args.model, device="cpu", compute_type="int8", local_files_only=True)
segments, _ = model.transcribe(
    samples,
    language=args.language,
    word_timestamps=True,
    beam_size=5,
    vad_filter=False,
    initial_prompt=args.prompt,
)

result_segments = []
words = []
for segment in segments:
    # Avance para quien lo ejecute desde Local AI Studio (va a stderr, no ensucia la lista de palabras)
    print(f"progreso {segment.end:.1f} {duration:.1f}", file=sys.stderr, flush=True)
    result_segments.append(
        {"startSec": round(segment.start, 3), "endSec": round(segment.end, 3), "text": segment.text.strip()}
    )
    for word in segment.words:
        text = word.word.strip()
        start, end, confidence = round(word.start, 3), round(word.end, 3), round(word.probability, 3)
        # Whisper parte "4.000" en "4" + ".000"
        if text.startswith(".") and words:
            words[-1]["word"] += text
            words[-1]["endSec"] = end
            words[-1]["confidence"] = min(words[-1]["confidence"], confidence)
        else:
            words.append({"word": text, "startSec": start, "endSec": end, "confidence": confidence})

cues = {}
if os.path.exists(args.output):
    with open(args.output, encoding="utf-8") as existing:
        cues = json.load(existing).get("cues", {})

os.makedirs(os.path.dirname(args.output), exist_ok=True)
with open(args.output, "w", encoding="utf-8", newline="\n") as output:
    json.dump(
        {
            "source": os.path.basename(args.audio),
            "language": args.language,
            "model": args.model,
            "durationSec": duration,
            "cues": cues,
            "segments": result_segments,
            "words": words,
        },
        output,
        ensure_ascii=False,
        indent=2,
    )
    output.write("\n")

for index, word in enumerate(words):
    print(f"{index} {word['startSec']:.2f} {word['word']} ({word['confidence']:.2f})")
print(f"{len(words)} palabras en {duration:.1f} s -> {args.output}")
