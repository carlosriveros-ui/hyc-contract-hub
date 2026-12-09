# Herramientas de audio con IA para instalar en el PC de Carlos

Dos programas que corren en el computador (necesitan tarjeta gráfica NVIDIA).
No se instalan en la nube. Esta guía deja los pasos listos.

## Antes de empezar (una sola vez)

1. **Git**: https://git-scm.com/downloads
2. **ffmpeg**: Windows `winget install Gyan.FFmpeg` (abrir terminal nueva después)
3. **Driver NVIDIA al día** y saber cuánta memoria tiene la tarjeta (Administrador de tareas → Rendimiento → GPU).

---

## 1. ACE-Step 1.5 — música de fondo (generador de música)

- Repo: https://github.com/ace-step/ACE-Step-1.5 (código MIT)
- Memoria de tarjeta: desde 4 GB; con 8 GB o más va bien.
- **Si no tienes tarjeta NVIDIA**: usar la versión en línea https://acemusic.ai (gratis, sin instalar).

### Opción fácil en Windows: paquete portátil
Descargar https://files.acemusic.ai/acemusic/win/ACE-Step-1.5.7z, descomprimir y abrir
`start_gradio_ui.bat`. (Mac: https://files.acemusic.ai/acemusic/mac/ACE-Step-1.5.zip)
Es un binario del autor que yo no revisé por dentro: descargarlo solo desde ese enlace oficial del README.

### Opción desde el código
```bash
# Windows (PowerShell): instalar uv
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
# Mac / Linux: curl -LsSf https://astral.sh/uv/install.sh | sh

git clone https://github.com/ACE-Step/ACE-Step-1.5.git
cd ACE-Step-1.5
uv sync
uv run acestep          # abre http://localhost:7860
```
La primera vez descarga los modelos solos. Se pide la música con una descripción
(estilo, ánimo, duración de 10 s a 10 min) y, si se quiere, letra.

**Antes de usar la música en videos de HYC o PLL:** revisar la licencia de los modelos en
Hugging Face (https://huggingface.co/ACE-Step/Ace-Step1.5). El código es MIT, pero eso no
garantiza que los modelos permitan uso comercial.

---

## 2. MMAudio — efectos de sonido a partir del video

- Repo: https://github.com/hkchengrex/MMAudio (código MIT)
- Mira un video (o un texto) y genera el audio sincronizado: pasos, golpes, ambiente.
- Memoria de tarjeta: unos 6 GB.

### ⚠️ Licencia
**Los modelos son CC-BY-NC 4.0: solo uso NO comercial.** No usarlo para videos de HYC ni de
Project Leader Lab. Sirve para pruebas, borradores y estudio. Para videos comerciales usar
la librería CC0 del skill `sound-effects`.

### Instalación
```bash
# 1) PyTorch con CUDA (ajustar cu118 a la versión que soporte el driver)
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118 --upgrade

# 2) Código
git clone https://github.com/hkchengrex/MMAudio.git
cd MMAudio
pip install -e .

# 3) Probar con un video de 8 segundos
python demo.py --duration=8 --video=ruta/al/video.mp4 --prompt "pasos sobre grava, ambiente de obra"
# Resultado en ./output (audio .flac y video .mp4)

# O con interfaz web (http://localhost:7860)
python gradio_demo.py
```
Los modelos se descargan solos la primera vez. Python 3.9 o superior; usar un entorno
virtual (`python -m venv .venv`).

---

## 3. Visual Style Builder — desarmar el estilo visual de un video

- Repo: https://github.com/KallawayContent/visual-style-builder (MIT)
- Le pasas un video corto (o un enlace de Instagram, TikTok o YouTube) y lo separa en 7 capas en 3D,
  midiendo del video real: formato, B-roll y dónde va, subtítulos y tipografía, ritmo de cortes,
  movimiento, encuadre de la persona, color y luz. Puedes guardar partes de varios videos y
  combinarlas en un "estilo propio", y exportar una guía de estilo (PNG en zip, o JSON).
- Todo corre en el PC, sin cuenta, sin API de pago y sin subir nada. Mac o Windows 10/11.
- Espacio: unos 3-4 GB. Un video de 47 s tarda 3-6 minutos (más rápido con tarjeta NVIDIA).
- Solo analizar videos que se tenga derecho a usar (el enlace se descarga con yt-dlp).
- Sirve para estudiar referencias y definir el estilo de Carlos Riveros / Project Leader Lab.
  Es parecido a `rea-video`, pero se centra en el estilo visual y no en cómo se hizo.

### Instalación (una línea)
Mac (Terminal):
```sh
curl -fsSL https://raw.githubusercontent.com/KallawayContent/visual-style-builder/main/install.sh | zsh
```
Windows (PowerShell):
```powershell
irm https://raw.githubusercontent.com/KallawayContent/visual-style-builder/main/install.ps1 | iex
```
Tarda 5-15 minutos y abre el sitio en el navegador. Se instala en la carpeta `visual-style-builder`
del usuario; para quitarlo se borra esa carpeta.
Más prudente: clonar el repo, leer `install.sh` o `install.ps1` y correr `setup.sh` / `setup.cmd`
y luego `start.sh` / `start.cmd`. Si algo falla, el repo trae `AGENT_SETUP.md` para que un
agente lo arregle.

---

## Cuando tengas el PC

Abre una sesión con Claude Code en `hyc-contract-hub` y dile cuál quieres usar.
Con tu PC conectado yo puedo ayudarte a instalarlo y a probarlo con un video tuyo.
