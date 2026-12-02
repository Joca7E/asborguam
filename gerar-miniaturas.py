from pathlib import Path
from PIL import Image, ImageOps

ORIGEM = Path("assets/images/historia")
DESTINO = Path("assets/images/miniaturas")
LARGURA = 640

DESTINO.mkdir(parents=True, exist_ok=True)
total = 0
for arq in sorted(ORIGEM.glob("*.jpg")):
    with Image.open(arq) as img:
        img = ImageOps.exif_transpose(img).convert("RGB")
        if img.width > LARGURA:
            altura = round(img.height * LARGURA / img.width)
            img = img.resize((LARGURA, altura), Image.LANCZOS)
        img.save(DESTINO / arq.name, "JPEG", quality=80, optimize=True, progressive=True)
        total += 1
print("Miniaturas geradas:", total)