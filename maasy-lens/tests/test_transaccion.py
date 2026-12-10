#!/usr/bin/env python3
"""Pruebas de la instalación y actualización transaccional de Maasy Lens (auditoría H04 y H2).

  python3 -B maasy-lens/tests/test_transaccion.py

Todo pasa en directorios temporales: HOME falso, un espejo con file:// en vez de files.believe-global.com, un uv falso
que arma un venv mínimo y binarios de mentira. No baja nada de internet ni toca ~/.maasy-lens ni ~/.belens.
"""
import hashlib, importlib.machinery, importlib.util, io, os, shutil, subprocess, sys, tarfile, tempfile, time
import unittest, zipfile
from pathlib import Path

sys.dont_write_bytecode = True
PLUGIN = Path(__file__).resolve().parent.parent
PY = os.path.realpath(sys.executable)
BINS = ("whisper-cli", "ffmpeg", "ffprobe", "deno")


def sha(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def venv_falso(d: Path, marca: str) -> None:
    """Un venv mínimo que pasa probar(): python con yt_dlp y mcp importables, y bin/yt-dlp. Se puede mover (rutas relativas)."""
    (d / "bin").mkdir(parents=True, exist_ok=True)
    (d / "site").mkdir(exist_ok=True)
    (d / "bin/python").write_text(f'#!/bin/bash\nd="$(cd "$(dirname "$0")/.." && pwd)"\nPYTHONPATH="$d/site" exec {PY} "$@"\n')
    (d / "bin/yt-dlp").write_text("#!/bin/sh\necho 2026.1\n")
    for m in ("yt_dlp", "mcp"):
        (d / "site" / f"{m}.py").write_text("")
    (d / "marca").write_text(marca)
    for f in ("bin/python", "bin/yt-dlp"):
        (d / f).chmod(0o755)


UV_FALSO = f'''#!/bin/bash
# uv falso: "venv ... <dir>" arma un venv mínimo; "pip install --python <venv>/bin/python" deja yt_dlp y mcp.
set -e
case "$1" in
  venv) dir="${{@: -1}}"; "{PY}" -B -c "import sys; sys.path.insert(0, '{Path(__file__).resolve().parent}'); \\
from pathlib import Path; from test_transaccion import venv_falso; venv_falso(Path(sys.argv[1]), sys.argv[2])" "$dir" "${{FALSO_MARCA:-}}" ;;
  pip) [ -z "${{FALSO_PIP_DORMIR:-}}" ] || sleep "$FALSO_PIP_DORMIR"
       [ -z "${{FALSO_PIP_FALLA:-}}" ] || {{ echo "pip falló (a propósito)" >&2; exit 1; }} ;;
esac
'''


class Banco:
    """Un plugin copiado a un temporal, con bin/versiones apuntando a un espejo file:// de esta versión."""

    def __init__(self, raiz: Path, version: str):
        self.raiz, self.home = raiz, raiz / "home"
        self.D = self.home / ".maasy-lens"
        self.home.mkdir(parents=True, exist_ok=True)
        self.R = raiz / f"plugin-{version}"
        shutil.copytree(PLUGIN / "bin", self.R / "bin", ignore=shutil.ignore_patterns("__pycache__"))
        shutil.copy(PLUGIN / "requirements.lock", self.R)
        F, s = raiz / f"espejo-{version}", {}

        def poner(rel: str, datos: bytes) -> str:
            (F / rel).parent.mkdir(parents=True, exist_ok=True)
            (F / rel).write_bytes(datos)
            return sha(datos)

        for n in BINS:
            s[n] = sha(self.binario(n, version))
        s["whisper-cli"] = poner("bin/w/whisper-cli", self.binario("whisper-cli", version))
        s["ffmpeg"] = poner("bin/f/ffmpeg", self.binario("ffmpeg", version))
        s["ffprobe"] = poner("bin/f/ffprobe", self.binario("ffprobe", version))
        for rel in ("bin/w/LICENSE", "bin/f/LICENSE", "bin/f/LICENSE-dav1d", "bin/f/FUENTES.txt", "bin/d/LICENSE"):
            s[rel] = poner(rel, f"licencia {rel}\n".encode())
        z = io.BytesIO()
        with zipfile.ZipFile(z, "w") as zf:
            zf.writestr("deno", self.binario("deno", version))
        s["deno.zip"] = poner("bin/d/deno-aarch64-apple-darwin.zip", z.getvalue())
        s["belens"] = poner("belens.py", f"# belens {version}\n".encode())
        s["modelo"] = poner("modelo.bin", b"modelo de prueba\n")
        t = io.BytesIO()
        with tarfile.open(fileobj=t, mode="w:gz") as tf:
            i = tarfile.TarInfo("uv-falso/uv")
            datos = UV_FALSO.encode()
            i.size, i.mode = len(datos), 0o755
            tf.addfile(i, io.BytesIO(datos))
        s["uv"] = poner("uv.tar.gz", t.getvalue())
        u = f"file://{F}"
        extra = f'''
# --- espejo de prueba ---
UV_URL="{u}/uv.tar.gz"; UV_SHA256="{s['uv']}"; PYTHON_VERSION="3.12"; BELENS_VERSION="{version}"
BELENS_URL="{u}/belens.py"; BELENS_SHA256="{s['belens']}"
MODELO="modelo.bin"; MODELO_URL="{u}/modelo.bin"; MODELO_SHA256="{s['modelo']}"
BIN_URL="{u}/bin"; WHISPER_VERSION=x; FFMPEG_VERSION=x; DENO_VERSION=x
WHISPER_CLI_SHA256="{s['whisper-cli']}"; WHISPER_LICENSE_SHA256="{s['bin/w/LICENSE']}"
FFMPEG_SHA256="{s['ffmpeg']}"; FFPROBE_SHA256="{s['ffprobe']}"; FFMPEG_LICENSE_SHA256="{s['bin/f/LICENSE']}"
DAV1D_LICENSE_SHA256="{s['bin/f/LICENSE-dav1d']}"; FUENTES_SHA256="{s['bin/f/FUENTES.txt']}"
DENO_ZIP_SHA256="{s['deno.zip']}"; DENO_SHA256="{s['deno']}"; DENO_LICENSE_SHA256="{s['bin/d/LICENSE']}"
'''
        versiones = (PLUGIN / "bin/versiones").read_text() + extra
        (self.R / "bin/versiones").write_text(versiones)
        # bin/instalar arma las URLs con <carpeta>-<versión>: en el espejo de prueba son w, f y d.
        ins = (self.R / "bin/instalar").read_text()
        for a, b in (("whisper-cli-$WHISPER_VERSION", "w"), ("ffmpeg-$FFMPEG_VERSION", "f"), ("deno-$DENO_VERSION", "d")):
            ins = ins.replace(a, b)
        (self.R / "bin/instalar").write_text(ins)

    @staticmethod
    def binario(n: str, version: str) -> bytes:
        return f"#!/bin/sh\n# {n} {version}\nexit 0\n".encode()

    def env(self, **extra) -> dict:
        e = {k: v for k, v in os.environ.items() if not k.startswith(("MAASY_LENS", "BELENS", "UV_", "FALSO_"))}
        return {**e, "HOME": str(self.home), "PYTHONDONTWRITEBYTECODE": "1", **extra}

    def instalar(self, **extra) -> subprocess.Popen:
        return subprocess.Popen(["bash", str(self.R / "bin/instalar"), "--si"], env=self.env(**extra),
                                stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)


def correr(p: subprocess.Popen):
    out, _ = p.communicate(timeout=120)
    return p.returncode, out


def modulo(R: Path, D: Path):
    """bin/actualizar importado como módulo, apuntando a D."""
    os.environ["BELENS_HOME"] = str(D)
    cargador = importlib.machinery.SourceFileLoader("actualizar_prueba", str(R / "bin/actualizar"))
    spec = importlib.util.spec_from_loader("actualizar_prueba", cargador)
    m = importlib.util.module_from_spec(spec)
    cargador.exec_module(m)
    m.D = D
    return m


def estado(D: Path) -> dict:
    """Lo que importa de una instalación: versión, belens.py, marca del venv, un binario y si arranca."""
    def leer(p):
        return (D / p).read_text() if (D / p).exists() else None
    arranca = (D / "venv/bin/python").exists() and subprocess.run(
        [str(D / "venv/bin/python"), "-c", "import yt_dlp, mcp"], capture_output=True).returncode == 0
    return {"VERSION": leer("VERSION"), "belens": leer("belens.py"), "venv": leer("venv/marca"),
            "ffmpeg": leer("bin/ffmpeg"), "arranca": arranca}


def sin_restos(t: unittest.TestCase, D: Path) -> None:
    restos = [p.name for p in D.iterdir() if p.name.startswith((".cambio", ".anterior", ".bajando", ".nuevo-"))]
    t.assertEqual(restos, [], "quedaron temporales o un cambio a medias")


class Instalador(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="lens-prueba-"))

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_instala_desde_cero(self):
        b = Banco(self.tmp, "1.0.0")
        code, out = correr(b.instalar(FALSO_MARCA="v1"))
        self.assertEqual(code, 0, out)
        self.assertEqual(estado(b.D), {"VERSION": "1.0.0\n", "belens": "# belens 1.0.0\n", "venv": "v1",
                                       "ffmpeg": Banco.binario("ffmpeg", "1.0.0").decode(), "arranca": True})
        self.assertTrue(os.access(b.D / "bin/deno", os.X_OK))
        self.assertTrue((b.D / "models/modelo.bin").exists() and (b.D / "uv").exists())
        sin_restos(self, b.D)

    def test_dos_instalaciones_a_la_vez(self):
        b = Banco(self.tmp, "1.0.0")
        a = b.instalar(FALSO_MARCA="a", FALSO_PIP_DORMIR="3")
        for _ in range(200):  # espera a que la primera tenga el candado y esté bajando
            if b.D.exists() and any(p.name.startswith(".bajando.") for p in b.D.iterdir()):
                break
            time.sleep(0.05)
        code_b, out_b = correr(b.instalar(FALSO_MARCA="b"))
        code_a, out_a = correr(a)
        self.assertEqual(code_b, 5, out_b)
        self.assertIn("Otra instalación o actualización", out_b)
        self.assertEqual(code_a, 0, out_a)
        self.assertEqual(estado(b.D)["venv"], "a")
        self.assertTrue(estado(b.D)["arranca"])
        sin_restos(self, b.D)

    def test_instalador_y_actualizador_comparten_candado(self):
        b = Banco(self.tmp, "1.0.0")
        b.D.mkdir(parents=True)
        m = modulo(b.R, b.D)
        yo = m.candado(".actualizando")  # como lo toma bin/actualizar
        try:
            code, out = correr(b.instalar())
        finally:
            yo.close()
        self.assertEqual(code, 5, out)
        self.assertFalse((b.D / "VERSION").exists())
        a = b.instalar(FALSO_PIP_DORMIR="2")  # y al revés: con el instalador corriendo, el actualizador no entra
        for _ in range(200):
            if any(p.name.startswith(".bajando.") for p in b.D.iterdir()):
                break
            time.sleep(0.05)
        self.assertIsNone(m.candado(".actualizando"))
        self.assertEqual(correr(a)[0], 0)

    def test_falla_pip_no_toca_lo_instalado(self):
        v1 = Banco(self.tmp, "1.0.0")
        self.assertEqual(correr(v1.instalar(FALSO_MARCA="v1"))[0], 0)
        antes = estado(v1.D)
        v2 = Banco(self.tmp, "2.0.0")  # mismo HOME, versión nueva
        code, out = correr(v2.instalar(FALSO_MARCA="v2", FALSO_PIP_FALLA="1"))
        self.assertEqual(code, 3, out)
        self.assertIn("quedó lo que había", out)
        self.assertEqual(estado(v1.D), antes)
        sin_restos(self, v1.D)
        code, out = correr(v2.instalar(FALSO_MARCA="v2"))  # y la reinstalación buena cambia todo
        self.assertEqual(code, 0, out)
        self.assertEqual(estado(v1.D)["VERSION"], "2.0.0\n")
        self.assertEqual(estado(v1.D)["ffmpeg"], Banco.binario("ffmpeg", "2.0.0").decode())
        self.assertEqual((v1.D / "bin/licencias/ffmpeg-LICENSE").read_text(), "licencia bin/f/LICENSE\n")
        sin_restos(self, v1.D)

    def test_quedo_a_medias_se_limpia_al_reintentar(self):
        b = Banco(self.tmp, "1.0.0")
        (b.D / ".bajando.viejo").mkdir(parents=True)  # una instalación que murió bajando
        (b.D / ".bajando").mkdir()  # el nombre fijo de antes
        self.assertEqual(correr(b.instalar())[0], 0)
        sin_restos(self, b.D)


class Cambio(unittest.TestCase):
    """cambiar() con una instalación vieja en D y una nueva armada en nuevo/."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="lens-cambio-"))
        self.R = self.tmp / "plugin"
        shutil.copytree(PLUGIN / "bin", self.R / "bin", ignore=shutil.ignore_patterns("__pycache__"))
        self.D = self.tmp / "home/.maasy-lens"
        self.armar(self.D, "viejo", "1.0.0")
        self.nuevo = self.tmp / "home/nuevo"  # lo arma quien llama (bin/actualizar o bin/instalar) y lo borra él
        self.armar(self.nuevo, "nuevo", "2.0.0")
        py = self.D / "python/cpython-prueba/bin"  # el Python que uv instala y bin/lens usa para recuperar
        py.mkdir(parents=True)
        (py / "python3").symlink_to(PY)
        self.viejo = estado(self.D)

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    @staticmethod
    def armar(d: Path, marca: str, version: str):
        venv_falso(d / "venv", marca)
        (d / "belens.py").write_text(f"# belens {marca}\n")
        (d / "VERSION").write_text(version + "\n")
        (d / "bin").mkdir()
        for n in BINS:
            (d / "bin" / n).write_text(f"#!/bin/sh\n# {marca}\nexit 0\n")
            (d / "bin" / n).chmod(0o755)

    def test_cambio_completo(self):
        m = modulo(self.R, self.D)
        m.cambiar(self.nuevo)
        self.assertEqual(estado(self.D)["VERSION"], "2.0.0\n")
        self.assertEqual(estado(self.D)["venv"], "nuevo")
        self.assertTrue(estado(self.D)["arranca"])
        sin_restos(self, self.D)

    def test_falla_al_guardar_version_vuelve_todo(self):
        m = modulo(self.R, self.D)
        original = Path.rename

        def rename(p, destino):
            if Path(destino).name == "VERSION" and p.parent == self.nuevo:
                raise OSError(28, "No queda espacio (a propósito)")
            return original(p, destino)

        Path.rename = rename
        try:
            with self.assertRaises(OSError):
                m.cambiar(self.nuevo)
        finally:
            Path.rename = original
        self.assertEqual(estado(self.D), self.viejo)
        sin_restos(self, self.D)

    def test_falla_la_prueba_de_arranque_vuelve_todo(self):
        (self.nuevo / "venv/site/mcp.py").unlink()  # el venv nuevo no arranca
        m = modulo(self.R, self.D)
        with self.assertRaises(subprocess.CalledProcessError):
            m.cambiar(self.nuevo)
        self.assertEqual(estado(self.D), self.viejo)
        sin_restos(self, self.D)

    def interrumpir(self, modo: str, k: int = 0) -> None:
        """Corre cambiar() en otro proceso y lo mata (os._exit, sin finally ni except) en el punto pedido."""
        guion = self.tmp / "matar.py"
        guion.write_text(f'''
import os, shutil, subprocess, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, {str(Path(__file__).resolve().parent)!r})
from test_transaccion import modulo
m = modulo(Path({str(self.R)!r}), Path({str(self.D)!r}))
modo, k, n = {modo!r}, {k}, [0]
if modo == "mv":  # muere justo antes del k-ésimo rename
    original = Path.rename
    def rename(p, d):
        n[0] += 1
        if n[0] == k:
            os._exit(9)
        return original(p, d)
    Path.rename = rename
elif modo == "prueba":  # muere en la prueba de arranque, con todo lo nuevo ya en su lugar
    m.probar = lambda *a: os._exit(9)
elif modo == "commit":  # muere después del commit, antes de borrar .anterior
    original = shutil.rmtree
    def rmtree(p, *a, **kw):
        if Path(p).name == ".anterior" and Path(p).exists() and not (m.D / ".cambio").exists():
            os._exit(9)
        return original(p, *a, **kw)
    m.shutil.rmtree = rmtree
m.cambiar(Path({str(self.nuevo)!r}))
''')
        r = subprocess.run([PY, "-B", str(guion)], capture_output=True, text=True)
        self.assertEqual(r.returncode, 9, r.stderr)

    def arrancar(self):
        """bin/lens hace la recuperación al arrancar; `actualizar --seco` no levanta el MCP (el feed no responde)."""
        env = {k: v for k, v in os.environ.items() if not k.startswith(("MAASY_LENS", "BELENS"))}
        env.update(HOME=str(self.tmp / "home"), PYTHONDONTWRITEBYTECODE="1",
                   MAASY_LENS_ESPEJO_LOCAL="http://127.0.0.1:9")
        subprocess.run(["bash", str(self.R / "bin/lens"), "actualizar", "--seco"], env=env, capture_output=True,
                       timeout=60)

    def test_interrupcion_en_cada_mv_se_recupera_al_arrancar(self):
        movimientos = 1 + 2 * 4  # el diario y, por cada componente (venv, belens.py, bin, VERSION), sacar y poner
        for k in range(1, movimientos + 1):
            with self.subTest(k=k):
                self.interrumpir("mv", k)
                self.assertTrue(self.nuevo.exists())
                self.arrancar()
                self.assertEqual(estado(self.D), self.viejo)
                self.assertFalse((self.D / ".cambio").exists())
                self.assertFalse((self.D / ".anterior").exists())
                shutil.rmtree(self.nuevo)  # deja lo nuevo como estaba para la próxima vuelta
                self.armar(self.nuevo, "nuevo", "2.0.0")

    def test_interrupcion_en_la_prueba_de_arranque(self):
        self.interrumpir("prueba")
        self.assertTrue((self.D / ".cambio").exists())
        self.arrancar()
        self.assertEqual(estado(self.D), self.viejo)
        sin_restos(self, self.D)

    def test_interrupcion_despues_del_commit_queda_lo_nuevo(self):
        self.interrumpir("commit")
        self.arrancar()
        self.assertEqual(estado(self.D)["VERSION"], "2.0.0\n")
        self.assertTrue(estado(self.D)["arranca"])
        m = modulo(self.R, self.D)
        m.deshacer()  # la próxima actualización borra el .anterior que quedó, sin tocar lo nuevo
        self.assertEqual(estado(self.D)["VERSION"], "2.0.0\n")
        self.assertFalse((self.D / ".anterior").exists())

    def test_recuperar_espera_al_que_esta_cambiando(self):
        self.interrumpir("mv", 4)  # a medias, con diario
        m = modulo(self.R, self.D)
        yo = m.candado(".actualizando")  # alguien tiene el candado: está en medio del cambio
        env = {**os.environ, "BELENS_HOME": str(self.D), "PYTHONDONTWRITEBYTECODE": "1"}
        env.pop("MAASY_LENS_CON_CANDADO", None)
        p = subprocess.Popen([PY, "-B", str(self.R / "bin/actualizar"), "--recuperar"], env=env,
                             stderr=subprocess.PIPE, text=True)
        time.sleep(1)
        self.assertIsNone(p.poll(), "recuperó sin el candado")
        self.assertTrue((self.D / ".cambio").exists())
        yo.close()
        p.communicate(timeout=30)
        self.assertEqual(p.returncode, 0)
        self.assertEqual(estado(self.D), self.viejo)


if __name__ == "__main__":
    unittest.main(verbosity=2)
