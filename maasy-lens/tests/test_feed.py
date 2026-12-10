#!/usr/bin/env python3
"""Pruebas de lo que bin/actualizar exige a latest.json antes de instalar: firma de Believe, que no esté vencido, solo
https a files.believe-global.com y ninguna redirección.

  python3 -B maasy-lens/tests/test_feed.py

Sin red ni producción: las llaves de prueba se generan en un temporal con el openssl de macOS, el feed se sirve desde
memoria y la prueba de redirecciones usa un servidor HTTP en 127.0.0.1.
"""
import base64, json, os, shutil, subprocess, sys, tempfile, threading, time, unittest, urllib.error
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_transaccion import modulo  # noqa: E402

PLUGIN = Path(__file__).resolve().parent.parent
OPENSSL = "/usr/bin/openssl"
SHA = "0" * 64


def llave(d: Path, nombre: str) -> tuple:
    """Un par ECDSA P-256 de prueba: (privada, pública)."""
    priv, pub = d / f"{nombre}.key", d / f"feed-firma-{nombre}.pem"
    subprocess.run([OPENSSL, "ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out", str(priv)], check=True,
                   capture_output=True)
    subprocess.run([OPENSSL, "ec", "-in", str(priv), "-pubout", "-out", str(pub)], check=True, capture_output=True)
    return priv, pub


def firmar(priv: Path, datos: bytes) -> bytes:
    r = subprocess.run([OPENSSL, "dgst", "-sha256", "-sign", str(priv)], input=datos, check=True, capture_output=True)
    return base64.b64encode(r.stdout)


class Feed(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp(prefix="lens-feed-"))
        cls.buena, cls.pub_buena = llave(cls.tmp, "buena")
        cls.otra, _ = llave(cls.tmp, "otra")

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp, ignore_errors=True)

    def setUp(self):
        self.D = self.tmp / "home/.maasy-lens"
        self.D.mkdir(parents=True, exist_ok=True)
        (self.D / "VERSION").write_text("1.0.0\n")
        self.m = modulo(PLUGIN, self.D)
        self.m.LLAVES = [self.pub_buena]  # la llave fijada en el plugin, para estas pruebas
        self.pedidos = []

    def servir(self, feed: bytes, firma: bytes):
        """bajar() desde memoria: latest.json y latest.json.sig; cualquier otra URL falla."""
        def bajar(url, timeout):
            self.m.fijada(url)
            self.pedidos.append(url)
            return {self.m.FEED: feed, self.m.FEED + ".sig": firma}[url]
        self.m.bajar = bajar

    def feed(self, **cambios) -> bytes:
        f = {"version": "2.0.0", "expira": time.time() + 3600,
             "belens": {"url": f"https://{self.m.HOST}/apps/maasy-lens/2.0.0/belens.py", "sha256": SHA},
             "lock": {"url": f"https://{self.m.HOST}/apps/maasy-lens/2.0.0/requirements.lock", "sha256": SHA}}
        f.update(cambios)
        return json.dumps({k: v for k, v in f.items() if v is not None}).encode()

    def test_firma_valida_se_acepta(self):  # el control: sin esto, los rechazos de abajo no prueban nada
        datos = self.feed()
        self.servir(datos, firmar(self.buena, datos))
        self.assertIn("hay 2.0.0", self.m.actualizar(seco=True))

    def test_firma_de_otros_bytes_se_rechaza(self):
        datos = self.feed()
        self.servir(self.feed(version="9.9.9"), firmar(self.buena, datos))  # firma buena de otro contenido
        with self.assertRaisesRegex(ValueError, "firma"):
            self.m.actualizar(seco=True)

    def test_firma_rota_o_vacia_se_rechaza(self):
        datos = self.feed()
        for firma in (b"", b"no es base64!", base64.b64encode(b"\x30\x06\x02\x01\x01\x02\x01\x01")):
            with self.subTest(firma=firma):
                self.servir(datos, firma)
                with self.assertRaisesRegex(ValueError, "firma"):
                    self.m.actualizar(seco=True)

    def test_clave_incorrecta_se_rechaza(self):
        datos = self.feed()
        self.servir(datos, firmar(self.otra, datos))  # firmado con una llave que el plugin no tiene fijada
        with self.assertRaisesRegex(ValueError, "firma"):
            self.m.actualizar(seco=True)

    def test_llaves_del_plugin_no_aceptan_una_firma_de_prueba(self):
        self.m.LLAVES = sorted((PLUGIN / "bin").glob("feed-firma-*.pem"))
        self.assertTrue(self.m.LLAVES, "el plugin no trae llaves fijadas")
        datos = self.feed()
        self.servir(datos, firmar(self.buena, datos))
        with self.assertRaisesRegex(ValueError, "firma"):
            self.m.actualizar(seco=True)

    def test_feed_vencido_se_rechaza(self):
        for expira in (time.time() - 1, None, "2099-01-01"):
            with self.subTest(expira=expira):
                datos = self.feed(expira=expira)
                self.servir(datos, firmar(self.buena, datos))
                with self.assertRaisesRegex(ValueError, "vencido"):
                    self.m.actualizar(seco=True)

    def test_urls_del_feed_fuera_del_dominio_se_rechazan(self):
        for url in (f"http://{self.m.HOST}/x", "https://otro.com/x", f"https://{self.m.HOST}.otro.com/x",
                    f"https://{self.m.HOST}:8443/x", f"https://u@{self.m.HOST}/x"):
            with self.subTest(url=url):
                datos = self.feed(belens={"url": url, "sha256": SHA})
                self.servir(datos, firmar(self.buena, datos))
                with self.assertRaisesRegex(ValueError, "no es https"):
                    self.m.actualizar(seco=True)


class Redireccion(unittest.TestCase):
    """bajar() no sigue redirecciones: podrían sacar la descarga del dominio fijado."""

    def setUp(self):
        pedidos = self.pedidos = []

        class Servidor(BaseHTTPRequestHandler):
            def do_GET(self):
                pedidos.append(self.path)
                if self.path.endswith("latest.json"):
                    self.send_response(302)
                    self.send_header("Location", f"http://127.0.0.1:{self.server.server_port}/afuera")
                else:
                    self.send_response(200)
                self.send_header("Content-Length", "0")
                self.end_headers()

            def log_message(self, *a):
                pass

        self.srv = HTTPServer(("127.0.0.1", 0), Servidor)
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.D = Path(tempfile.mkdtemp(prefix="lens-redir-"))
        self.m = modulo(PLUGIN, self.D)
        self.m.ESPEJO = f"http://127.0.0.1:{self.srv.server_port}"

    def tearDown(self):
        self.srv.shutdown()
        self.srv.server_close()
        shutil.rmtree(self.D, ignore_errors=True)

    def test_redireccion_no_se_sigue(self):
        with self.assertRaises(urllib.error.HTTPError) as e:
            self.m.bajar(self.m.FEED, 5)
        e.exception.close()
        self.assertEqual(e.exception.code, 302)
        self.assertEqual(self.pedidos, ["/apps/maasy-lens/latest.json"], "siguió la redirección")

    def test_actualizar_con_redireccion_no_instala(self):
        with self.assertRaises(urllib.error.HTTPError) as e:
            self.m.actualizar(seco=True)
        e.exception.close()
        self.assertNotIn("/afuera", self.pedidos)


if __name__ == "__main__":
    unittest.main(verbosity=2)
