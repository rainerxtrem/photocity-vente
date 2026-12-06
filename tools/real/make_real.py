"""Fabrique les captures et vidéos du site de vente à partir de captures réelles du back office.
Usage : python3 make_real.py <dossier_sources> <dossier_public_media>"""
import sys, os, subprocess, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]
W, H = 1280, 720
LORA = "/usr/share/fonts/truetype/google-fonts/Lora-Variable.ttf"
if not os.path.exists(LORA):
    LORA = "/usr/share/fonts/truetype/google-fonts/Lora-Italic-Variable.ttf"
INTER = "/usr/share/fonts/opentype/inter/Inter-Regular.otf"
INTERB = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"


def font(p, s):
    return ImageFont.truetype(p, s)


def load(n):
    im = Image.open(f"{SRC}/{n}.jpg").convert("RGB")
    d = ImageDraw.Draw(im)
    if n == "bo-event-photos":  # compteur 17 -> 6 : seules les 6 photos de course sont visibles
        d.rectangle((360, 315, 392, 334), fill="#ffffff")
        d.text((362, 316), "(6)", font=font(INTERB, 15), fill="#1b1b1a")
    if n in ("front-select", "front-search"):  # nom d'un coureur lisible sur le dossard : flouté
        box = (303, 464, 364, 481)
        im.paste(im.crop(box).filter(ImageFilter.GaussianBlur(6)), box)
    return im


NAMES = ["bo-dashboard", "bo-event-photos", "bo-books", "bo-invoices", "bo-links",
         "front-event", "front-search", "front-select"]
IM = {n: load(n) for n in NAMES}
ASP = 639 / 1536


def save_webp(n):
    IM[n].save(f"{OUT}/screens/{n}.webp", quality=86, method=6)


SW = 1200
SH = round(SW * ASP)
SX = (W - SW) // 2
SY = 36


def ease(t):
    return t * t * (3 - 2 * t)


def crop_for(c, t):
    (x0, y0, w0), (x1, y1, w1) = c
    e = ease(t)
    return x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, w0 + (w1 - w0) * e


def render(sc, t):
    im = IM[sc["img"]]
    x, y, w = crop_for(sc["crop"], min(max(t / sc["dur"], 0), 1))
    h = w * ASP
    x = min(max(x, 0), im.width - w)
    y = min(max(y, 0), im.height - h)
    scr = im.crop((round(x), round(y), round(x + w), round(y + h))).resize((SW, SH), Image.LANCZOS)
    f = SW / w
    ov = ImageDraw.Draw(scr, "RGBA")
    pulse = 0.65 + 0.35 * math.sin(t * 5)
    for (a, b, c, d_) in sc.get("hl", []):
        r = ((a - x) * f - 6, (b - y) * f - 6, (c - x) * f + 6, (d_ - y) * f + 6)
        for k, al in ((8, 40), (4, 90), (0, 255)):
            ov.rounded_rectangle((r[0] - k, r[1] - k, r[2] + k, r[3] + k), 10 + k,
                                 outline=(214, 166, 79, int(al * pulse)), width=3)
    can = Image.new("RGB", (W, H), "#0d0d0e")
    d = ImageDraw.Draw(can)
    mask = Image.new("L", (SW, SH), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, SW - 1, SH - 1), 14, fill=255)
    d.rounded_rectangle((SX - 1, SY - 1, SX + SW, SY + SH), 15, outline="#2b2b2d", width=1)
    can.paste(scr, (SX, SY), mask)
    ty = SY + SH + 26
    d.ellipse((SX, ty + 4, SX + 38, ty + 42), fill="#d6a64f")
    d.text((SX + 19, ty + 23), str(sc["n"]), font=font(INTERB, 20), fill="#111", anchor="mm")
    d.text((SX + 58, ty), sc["title"], font=font(LORA, 32), fill="#efe9df")
    d.text((SX + 58, ty + 44), sc["sub"], font=font(INTER, 19), fill="#a09a8f")
    return can


def video(name, scenes, poster_t):
    fps, fade = 25, 0.45
    total = sum(s["dur"] for s in scenes)
    N = int(total * fps)
    starts = [sum(s["dur"] for s in scenes[:i]) for i in range(len(scenes))]

    def frame(T):
        i = max(k for k, s0 in enumerate(starts) if s0 <= T + 1e-9)
        t = T - starts[i]
        f = render(scenes[i], t)
        if i + 1 < len(scenes) and scenes[i]["dur"] - t < fade:
            a = 1 - (scenes[i]["dur"] - t) / fade
            f = Image.blend(f, render(scenes[i + 1], 0), ease(a))
        return f

    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(fps), "-i", "-", "-c:v", "libx264",
                          "-preset", "veryfast", "-crf", "24", "-pix_fmt", "yuv420p",
                          "-movflags", "+faststart", f"{OUT}/video/{name}.mp4"], stdin=subprocess.PIPE)
    for k in range(N):
        p.stdin.write(frame(k / fps).tobytes())
    p.stdin.close()
    p.wait()
    frame(poster_t).save(f"{OUT}/video/{name}.jpg", quality=84)


tri = [
    dict(n=1, img="bo-event-photos", dur=3.2, crop=((0, 0, 1536), (120, 0, 1300)), hl=[(244, 96, 1209, 200)],
         title="Importez vos photos d'événement", sub="Glissez vos fichiers : l'envoi se fait par lots."),
    dict(n=2, img="bo-event-photos", dur=4.4, crop=((150, 260, 1200), (230, 300, 860)), hl=[(244, 440, 1070, 566)],
         title="Les dossards sont lus automatiquement", sub="Chaque photo reçoit son numéro. Aucun tri à la main."),
    dict(n=3, img="bo-event-photos", dur=3.8, crop=((244, 380, 980), (244, 330, 980)), hl=[(252, 386, 1201, 430)],
         title="Rangez et partagez en un clic", sub="Créez un lien ou ajoutez les photos cochées à une galerie."),
]
liens = [
    dict(n=1, img="bo-links", dur=3.4, crop=((0, 40, 1536), (200, 230, 1100)), hl=[(244, 350, 1209, 440)],
         title="Créez un lien d'accès", sub="Un lien par coureur, par famille, par club, ou pour tout l'événement."),
    dict(n=2, img="bo-links", dur=3.6, crop=((230, 330, 700), (230, 340, 700)),
         hl=[(244, 355, 426, 412), (439, 355, 622, 412)],
         title="Un dossard, un groupe ou toute la galerie", sub="Chaque personne ne voit que ses photos."),
    dict(n=3, img="bo-links", dur=3.2, crop=((700, 330, 560), (700, 330, 560)), hl=[(830, 355, 1013, 412)],
         title="Gratuit ou payant", sub="Mot de passe, expiration et limites en option."),
    dict(n=4, img="bo-links", dur=3.6, crop=((226, 279, 1000), (226, 279, 1000)), hl=[(239, 578, 1220, 690)],
         title="Suivez les vues et les téléchargements", sub="Copiez le lien ou partagez-le par QR code."),
]
vente = [
    dict(n=1, img="front-event", dur=3.2, crop=((0, 0, 1536), (100, 60, 1336)), hl=[],
         title="Vos clients arrivent sur la page de l'événement", sub="À votre nom, dans votre style."),
    dict(n=2, img="front-event", dur=3.4, crop=((300, 250, 900), (413, 330, 700)), hl=[(445, 570, 1076, 615)],
         title="Ils saisissent leur dossard ou leur nom", sub="Aucun compte à créer."),
    dict(n=3, img="front-search", dur=3.4, crop=((0, 0, 1536), (100, 100, 1300)), hl=[(213, 379, 481, 540)],
         title="Ils retrouvent leurs photos", sub="Aperçus filigranés, affichés tout de suite."),
    dict(n=4, img="front-select", dur=3.8, crop=((0, 0, 1536), (200, 200, 1200)),
         hl=[(213, 259, 481, 527), (1097, 566, 1277, 600)],
         title="Ils paient par carte, puis téléchargent",
         sub="Fichiers en haute définition, sans filigrane, après paiement."),
]

if __name__ == "__main__":
    for n in IM:
        save_webp(n)
    video("demo-tri", tri, 7.0)
    video("demo-liens", liens, 5.0)
    video("demo-vente", vente, 8.5)
