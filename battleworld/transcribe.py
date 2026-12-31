"""Local CPU transcription. First run downloads the selected open Whisper model."""
import argparse, json, pathlib, subprocess
from faster_whisper import WhisperModel

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("audio",type=pathlib.Path)
    ap.add_argument("output",type=pathlib.Path)
    ap.add_argument("--model",default="base")
    ap.add_argument("--language",default=None)
    args=ap.parse_args()
    audio=args.audio.resolve(strict=True)
    duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(audio)],text=True).strip())
    if not (0.5<=duration<=300):
        raise SystemExit("Provide a voiceover 0.5–300 seconds long.")
    model=WhisperModel(args.model,device="cpu",compute_type="int8",cpu_threads=4)
    segments,info=model.transcribe(str(audio),language=args.language,word_timestamps=True,vad_filter=True,beam_size=3)
    cues=[]; words=[]; group=[]; group_start=0
    def emit():
        nonlocal group
        if not group: return
        start=max(0,round(group[0]["start"],3),cues[-1][1] if cues else 0)
        end=min(duration,round(group[-1]["end"]+.08,3))
        if end>start:
            cues.append([start,end," ".join(w["word"].strip() for w in group).strip(),"white"])
        group=[]
    for segment in segments:
        for w in segment.words or []:
            word={"start":float(w.start),"end":float(w.end),"word":w.word}
            if group and (len(group)>=6 or len(" ".join(x["word"] for x in group))+len(w.word)>44 or word["end"]-group[0]["start"]>2.6 or word["start"]-group[-1]["end"]>.55):
                emit()
            group.append(word);words.append(word)
            if w.word.strip().endswith((".","?","!","।")): emit()
    emit()
    if not cues: raise SystemExit("No speech detected. Check the recording before proceeding.")
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_text(json.dumps({"voice":str(audio),"duration":duration,"language":info.language,"language_probability":info.language_probability,"text":" ".join(w["word"].strip() for w in words),"words":words,"captions":cues},ensure_ascii=False,indent=2),encoding="utf-8")
    print("Saved",args.output,"duration",duration,"language",info.language)
if __name__=="__main__":main()
