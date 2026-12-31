"""Optional: locally restore the exact full-resolution material maps from your own Battleworld source ZIP."""
import base64,json,pathlib,sys,zipfile
archive=pathlib.Path(sys.argv[1])
dest=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else "private/maps")
dest.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(archive) as z:
    raw=z.read("textures.js").decode("utf-8").strip()
    prefix="window.arenaMaps="
    if not raw.startswith(prefix):raise ValueError("Unrecognized archive")
    maps=json.loads(raw[len(prefix):].rstrip(";"))
    for name in ("sand","scale","leather","cloth","rock","metal"):
        typ,data=maps[name].split(",",1)
        if typ!="data:image/png;base64":raise ValueError("Unrecognized texture format")
        (dest/(name+".png")).write_bytes(base64.b64decode(data,validate=True))
print("Original material maps restored to",dest.resolve())
