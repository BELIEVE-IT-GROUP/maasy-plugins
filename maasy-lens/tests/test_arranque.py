#!/usr/bin/env python3
"""Pruebas de bin/lens cuando una instalación o actualización quedó a medias (diario .cambio).

  python3 -B maasy-lens/tests/test_arranque.py

Si hay diario, bin/lens solo arranca Lens cuando la recuperación termina bien y el diario desapareció. Si no, sale con
error y deja el diario y .anterior como estaban. Todo pasa en un HOME temporal con un servidor de Lens falso que anota
si lo arrancaron; no baja nada ni toca ~/.maasy-lens.
"""
import json, os, shutil, stat, subprocess, sys, tempfile, unittest
from pathlib import Path

sys.dont_write_bytecode = True
PLUGIN = Path(__file__).resolve().parent.parent
PY = os.path.realpath(sys.executable)


class Arranque(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="lens-arranque-"))
        self.home = self.tmp / "home"
        self.D = self.home / ".maasy-lens"
        self.arranco = self.tmp / "arranco"
        (self.D / "venv/bin").mkdir(parents=True)
        # El "servidor de verdad": anota los argumentos si lo lanzan con belens.py (el actualizador en segundo plano
        # también usa este python; eso no cuenta como arranque).
        py = self.D / "venv/bin/python"
        py.write_text(f'#!/bin/sh\ncase "$1" in */belens.py) echo "$@" >> "{self.arranco}" ;; esac\nexit 0\n')
        py.chmod(0o755)
        (self.D / "belens.py").write_text("# belens viejo\n")
        (self.D / "VERSION").write_text("1.0.0\n")
        cp = self.D / "python/cpython-prueba/bin"  # el Python de uv con el que bin/lens recupera
        cp.mkdir(parents=True)
        (cp / "python3").symlink_to(PY)
        self.trabados = []

    def tearDown(self):
        for p in self.trabados:
            p.chmod(stat.S_IRWXU)
        shutil.rmtree(self.tmp, ignore_errors=True)

    def lens(self, *args):
        env = {k: v for k, v in os.environ.items() if not k.startswith(("MAASY_LENS", "BELENS"))}
        env.update(HOME=str(self.home), PYTHONDONTWRITEBYTECODE="1", MAASY_LENS_ESPEJO_LOCAL="http://127.0.0.1:9")
        return subprocess.run(["bash", str(PLUGIN / "bin/lens"), *args], env=env, capture_output=True, text=True,
                              timeout=60)

    def diario(self, nombres, antes):
        (self.D / ".cambio").write_text(json.dumps({"nombres": nombres, "antes": antes}))

    def no_arranca(self, r):
        self.assertNotEqual(r.returncode, 0, r.stderr)
        self.assertIn("no se pudo deshacer", r.stderr)
        self.assertFalse(self.arranco.exists(), "lanzó el servidor de Lens con un cambio sin deshacer")
        self.assertTrue((self.D / ".cambio").exists(), "borró el diario")

    def test_diario_invalido_no_arranca(self):
        (self.D / ".cambio").write_text('{"nombres": ["venv", ')  # JSON cortado
        r = self.lens("mcp")
        self.no_arranca(r)
        self.assertIn("JSONDecodeError", (self.D / "actualizar.log").read_text())

    def test_diario_sin_permiso_no_arranca(self):
        self.diario(["belens.py"], ["belens.py"])
        (self.D / ".cambio").chmod(0)
        self.trabados.append(self.D / ".cambio")
        self.no_arranca(self.lens("mcp"))
        self.assertIn("PermissionError", (self.D / "actualizar.log").read_text())

    def test_falla_al_restaurar_no_arranca(self):
        # Lo anterior está en .anterior, pero lo nuevo no se puede sacar: un directorio que no se deja borrar.
        (self.D / ".anterior/belens.py").parent.mkdir()
        (self.D / ".anterior/belens.py").write_text("# belens anterior\n")
        (self.D / "belens.py").unlink()
        trabado = self.D / "belens.py/trabado"
        trabado.mkdir(parents=True)
        (trabado / "f").write_text("x")
        trabado.chmod(stat.S_IRUSR | stat.S_IXUSR)
        self.trabados.append(trabado)
        self.diario(["belens.py"], ["belens.py"])
        self.no_arranca(self.lens("mcp"))
        self.assertTrue((self.D / ".anterior/belens.py").exists(), "borró lo anterior")

    def test_recuperador_que_no_borra_el_diario_no_arranca(self):
        falso = self.D / "python/cpython-prueba/bin/python3"
        falso.unlink()
        falso.write_text("#!/bin/sh\nexit 0\n")  # dice que salió bien pero el diario sigue ahí
        falso.chmod(0o755)
        self.diario(["belens.py"], ["belens.py"])
        self.no_arranca(self.lens("mcp"))

    def test_sin_python_para_recuperar_no_arranca(self):
        shutil.rmtree(self.D / "python")
        self.diario(["belens.py"], ["belens.py"])
        self.no_arranca(self.lens("mcp"))

    def test_recuperacion_correcta_arranca(self):
        # Murió con belens.py nuevo puesto y el viejo en .anterior: se vuelve al viejo y Lens arranca.
        (self.D / ".anterior").mkdir()
        (self.D / "belens.py").rename(self.D / ".anterior/belens.py")
        (self.D / "belens.py").write_text("# belens nuevo\n")
        self.diario(["belens.py", "VERSION"], ["belens.py", "VERSION"])
        r = self.lens("mcp")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertTrue(self.arranco.exists(), "no arrancó tras recuperar bien")
        self.assertIn("belens.py mcp", self.arranco.read_text())
        self.assertEqual((self.D / "belens.py").read_text(), "# belens viejo\n")
        self.assertFalse((self.D / ".cambio").exists())
        self.assertFalse((self.D / ".anterior").exists())

    def test_sin_diario_arranca(self):
        r = self.lens("mcp")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertTrue(self.arranco.exists())


if __name__ == "__main__":
    unittest.main(verbosity=2)
