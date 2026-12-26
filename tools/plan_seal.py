#!/usr/bin/env python3
"""Versleutelt het trainingsschema voor de openbare site (v4.65, R2).

Gebruik: python3 tools/plan_seal.py [bron.json]   → schrijft plan.sealed.json in de repo-root
         python3 tools/plan_seal.py --check [bron.json] → faalt (exit 1) als plan.sealed.json niet bij de bron hoort

Bron: standaard plan.json in deze repo (tijdelijk, als openbare reserve). Na de overstap staat de bron in de privé repo
en geef je dat pad mee. Methode: dezelfde als de hartslag (tools/strava_seal.py, ECIES P-256 + AES-256-GCM), met een
eigen label 'coach-plan-v1'. Voor verzegelen is geen geheim nodig; alleen de app met je sleutel (YK1:…) kan het openen.
In plan.sealed.json staat naast het versleutelde stuk alleen h: de SHA-256 van de bron, zodat de releasetest ziet of
het versleutelde schema bij de bron hoort. Draai dit na elke wijziging van het plan."""
import hashlib, json, os, pathlib, sys
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes, serialization

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import strava_seal as ss

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "plan.sealed.json"
INFO = b"coach-plan-v1"

def seal(pub, obj):
    eph = ec.generate_private_key(ec.SECP256R1())
    key = HKDF(hashes.SHA256(), 32, ss.SALT, INFO).derive(eph.exchange(ec.ECDH(), pub))
    iv = os.urandom(12)
    ct = AESGCM(key).encrypt(iv, json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode(), None)
    return ss.b64(eph.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint) + iv + ct)

def unseal(priv, blob):
    raw = ss.unb64(blob); eph = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), raw[:65])
    key = HKDF(hashes.SHA256(), 32, ss.SALT, INFO).derive(priv.exchange(ec.ECDH(), eph))
    return json.loads(AESGCM(key).decrypt(raw[65:77], raw[77:], None))

def digest(path):
    return hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()

def build(src, pub=None, out=OUT):
    data = json.loads(pathlib.Path(src).read_text())
    doc = {"v": 1, "h": digest(src), "x": seal(pub or ss.pub_key(), data)}
    pathlib.Path(out).write_text(json.dumps(doc, separators=(",", ":")) + "\n")
    return doc

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    src = pathlib.Path(args[0]) if args else ROOT / "plan.json"
    if "--check" in sys.argv:
        if not OUT.exists(): sys.exit("plan.sealed.json ontbreekt: draai python3 tools/plan_seal.py")
        if json.loads(OUT.read_text()).get("h") != digest(src): sys.exit("plan.sealed.json hoort niet bij " + str(src) + ": draai python3 tools/plan_seal.py")
        print("ok"); sys.exit(0)
    build(src); print("plan.sealed.json geschreven uit", src)
