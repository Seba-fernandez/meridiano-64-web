"""Convierte una foto de obra en una 'lámina' estilo Meridiano:
trazo negro sobre terracota. Uso: python3 tools/lamina.py entrada.jpg salida.png [ancho]"""
import sys, cv2, numpy as np

src, dst = sys.argv[1], sys.argv[2]
W = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
img = cv2.imread(src)
h, w = img.shape[:2]
img = cv2.resize(img, (W, int(h * W / w)), interpolation=cv2.INTER_AREA)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
# suavizado que preserva bordes: deja las aristas de la arquitectura y borra el ruido
smooth = cv2.bilateralFilter(gray, 11, 70, 70)
smooth = cv2.bilateralFilter(smooth, 9, 50, 50)
# efecto "lápiz": división por el desenfoque (dodge)
blur = cv2.GaussianBlur(255 - smooth, (0, 0), 6)
sketch = cv2.divide(smooth, 255 - blur, scale=256)
# aristas duras para líneas de construcción
edges = cv2.Canny(smooth, 35, 100)
# quitar trazos sueltos muy cortos (follaje)
n, lab, stats, _ = cv2.connectedComponentsWithStats(edges, 8)
keep = np.zeros_like(edges)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] >= 24:
        keep[lab == i] = 255
edges = cv2.dilate(keep, np.ones((2, 2), np.uint8), 1)
# combinar: tinta = aristas + sombras del sketch
shade = np.clip((255 - sketch).astype(np.float32) * 1.1, 0, 255)
shade = np.where(shade < 50, 0, shade) * 0.8   # sombras suaves, sin manchas
ink = np.maximum(shade, edges.astype(np.float32) * 0.95)
a = (ink / 255.0)[..., None]
paper = np.array([90, 132, 196], np.float32)   # BGR de #C4845A
line = np.array([27, 27, 27], np.float32)      # #1B1B1B
out = paper * (1 - a) + line * a
# grano leve de papel
noise = np.random.default_rng(64).normal(0, 4, out.shape[:2])[..., None]
out = np.clip(out + noise, 0, 255).astype(np.uint8)
cv2.imwrite(dst, out)
print('ok', dst, out.shape)
