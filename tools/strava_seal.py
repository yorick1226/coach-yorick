#!/usr/bin/env python3
"""Versleutelt hartslaggegevens in strava.json, zodat ze niet leesbaar op de openbare site en in de repo staan.

Gebruik: python3 tools/strava_seal.py            → verzegelt hr, dec en hr per ronde; plaintext verdwijnt
         python3 tools/strava_seal.py --check    → faalt (exit 1) als er nog leesbare hartslag in strava.json staat
         python3 tools/strava_seal.py --keygen   → nieuw sleutelpaar (publiek → tools/strava_pub.txt, privé alleen op het scherm)

Methode: ECIES met P-256. Per verzegeling een tijdelijke sleutel; ECDH met de publieke sleutel van de app, HKDF-SHA256, AES-256-GCM.
Alleen de app (Meer → Instellingen → Sleutel hartslag, code YK1:…) kan het openen. Voor verzegelen is geen geheim nodig.
Per activiteit: x = lijst met verzegelde stukken, xk = welke velden verzegeld zijn (geen gevoelige info, alleen namen).
In elk stuk: {"hr": 140, "dec": 3.1, "lhr": [131, 150, …]} (lhr = HF per ronde, zelfde volgorde als laps)."""
import base64, json, os, pathlib, sys
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes, serialization

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUB = ROOT/"tools"/"strava_pub.txt"
INFO, SALT = b"coach-strava-v1", b"coach-yorick"
b64 = lambda b: base64.urlsafe_b64encode(b).decode().rstrip("=")
unb64 = lambda s: base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))

def pub_key():
    return ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), unb64(PUB.read_text().strip()))

def seal(pub, obj):
    eph = ec.generate_private_key(ec.SECP256R1())
    key = HKDF(hashes.SHA256(), 32, SALT, INFO).derive(eph.exchange(ec.ECDH(), pub))
    iv = os.urandom(12)
    ct = AESGCM(key).encrypt(iv, json.dumps(obj, separators=(",", ":")).encode(), None)
    return b64(eph.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint) + iv + ct)

def unseal(priv, blob):
    raw = unb64(blob); eph = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), raw[:65])
    key = HKDF(hashes.SHA256(), 32, SALT, INFO).derive(priv.exchange(ec.ECDH(), eph))
    return json.loads(AESGCM(key).decrypt(raw[65:77], raw[77:], None))

def plain_fields(a):
    """Leesbare hartslagvelden in één activiteit."""
    p = {}
    if a.get("hr") is not None: p["hr"] = a["hr"]
    if a.get("dec") is not None: p["dec"] = a["dec"]
    if any("hr" in l for l in a.get("laps") or []): p["lhr"] = [l.get("hr") for l in a["laps"]]
    return p

def seal_doc(d, pub):
    n = 0
    for a in d.get("activities", []):
        p = plain_fields(a)
        for k in ("hr", "dec"): a.pop(k, None)
        for l in a.get("laps") or []: l.pop("hr", None)
        if not p: continue
        a.setdefault("x", []).append(seal(pub, p))
        a["xk"] = sorted(set(a.get("xk", [])) | set(p))
        n += 1
    return n

def leaks(d):
    return [a["id"] for a in d.get("activities", []) if plain_fields(a)]

def main(argv):
    if "--keygen" in argv:
        k = ec.generate_private_key(ec.SECP256R1()); nums = k.private_numbers()
        PUB.write_text(b64(k.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)) + "\n")
        to32 = lambda i: i.to_bytes(32, "big")
        print("Publieke sleutel geschreven naar", PUB.relative_to(ROOT))
        print("Privésleutel (alleen in de app en je wachtwoordkluis, NOOIT in de repo):")
        print("YK1:" + b64(to32(nums.private_value) + to32(nums.public_numbers.x) + to32(nums.public_numbers.y)))
        return 0
    f = ROOT/"strava.json"; d = json.loads(f.read_text())
    if "--check" in argv:
        bad = leaks(d)
        if bad: print("Leesbare hartslag in strava.json bij", len(bad), "activiteiten, bv.", bad[:3], "→ draai python3 tools/strava_seal.py"); return 1
        print("strava.json bevat geen leesbare hartslag"); return 0
    n = seal_doc(d, pub_key())
    f.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    print(n, "activiteiten verzegeld;", sum(1 for a in d["activities"] if a.get("x")), "met verzegelde hartslag")
    return 0

if __name__ == "__main__": sys.exit(main(sys.argv[1:]))
