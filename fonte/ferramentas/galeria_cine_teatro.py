#!/usr/bin/env python3
"""Galeria do Cine Teatro à Biblioteca Central (Teresina) como prédio com salas (fonte/campi/teresina/indoor.json).

Ordem do sul para o norte informada pelo coordenador (dez/2026): Cine Teatro, FADEX, Avexa Hub, Santander, NINTEC,
Farmácia Escola, Sala, Espaço Rosa dos Ventos, NAF (pequena parte) e RU II; no bloco do norte, uma área aberta
(até os caminhos) e a Biblioteca Central. Salas do lado oeste, passagem coberta do lado leste. Tamanhos aproximados.
O contorno é o prédio do OpenStreetMap que já está no mapa. Uso: python3 fonte/ferramentas/galeria_cine_teatro.py
"""
import json, math, os
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "campi", "teresina")
SW, SE, NE, NW = (1396.4, 1215.1), (1435.9, 1220.8), (1460.9, 1047.0), (1420.6, 1047.1)
lerp = lambda a, b, t: (a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t)
r2 = lambda p: [round(p[0], 2), round(p[1], 2)]
cen = lambda P: [round(sum(x for x, _ in P)/len(P), 2), round(sum(y for _, y in P)/len(P), 2)]
SEQ = [("Cine Teatro", "Cine Teatro", "e", 28, "cine", None),
       ("FADEX", "FADEX", "e", 14, None, None),
       ("Avexa Hub", "Avexa Hub", "e", 16, None, "Espaço de empreendedorismo e inovação."),
       ("Santander", "Santander", "e", 14, None, "Agência bancária."),
       ("NINTEC · Núcleo de Inovação e Transferência de Tecnologia", "NINTEC", "e", 12, None,
        "Núcleo de Inovação e Transferência de Tecnologia da UFPI: patentes, registro de software e parcerias com empresas."),
       ("Farmácia Escola", "Farmácia Escola", "e", 16, None, None),
       ("Sala", "Sala", "x", 10, None, None),
       ("Espaço Rosa dos Ventos", "Rosa dos Ventos", "e", 34, "rosa", "Área coberta de convivência e feiras."),
       ("NAF · Núcleo de Apoio Contábil e Fiscal", "NAF", "e", 4, None,
        "Atendimento gratuito de orientação contábil e fiscal, em parceria com a Receita Federal."),
       ("Restaurante Universitário II", "RU II", "e", 8, "ru2", None)]
L = sum(s[3] for s in SEQ); acc = 0; rooms = []
for i, (n, lbl, k, s, place, info) in enumerate(SEQ):
    t0, t1 = acc/L, (acc + s)/L; acc += s
    a, b = lerp(SW, NW, t0), lerp(SW, NW, t1); e0, e1 = lerp(SE, NE, t0), lerp(SE, NE, t1)
    m0, m1 = lerp(a, e0, .62), lerp(b, e1, .62)
    P = [r2(a), r2(m0), r2(m1), r2(b)]
    r = {"id": f"gal-T-{i}", "f": "T", "n": n, "lbl": lbl, "k": k, "p": P, "c": cen(P),
         "w": round(math.dist(a, m0), 2), "h": round(math.dist(a, b), 2), "aprox": True, "lblCurto": True}
    if place: r["place"] = place
    if info: r["info"] = info
    rooms.append(r)
aberto = [(1415.6, 1017.4), (1437.4, 1020.4), (1464.4, 1023.0), (1460.9, 1047.0), (1420.6, 1047.1), (1413.3, 1046.1)]
bccb = [(1382.1, 976.6), (1469.2, 989.2), (1464.4, 1023.0), (1437.4, 1020.4), (1415.6, 1017.4), (1413.3, 1046.1), (1372.9, 1040.2)]
rooms.append({"id": "gal-T-10", "f": "T", "n": "Área aberta", "lbl": "Área aberta", "k": "x", "p": [r2(p) for p in aberto],
              "c": cen(aberto), "w": 40, "h": 26, "aprox": True, "lblCurto": True})
rooms.append({"id": "gal-T-11", "f": "T", "n": "Biblioteca Central (BCCB)", "lbl": "Biblioteca Central", "k": "e",
              "p": [r2(p) for p in bccb], "c": [1405.0, 1005.0], "w": 60, "h": 50, "aprox": True, "lblCurto": True, "place": "bccb"})
poly = [[1382.1, 976.6], [1372.9, 1040.2], [1420.6, 1047.1], [1396.4, 1215.1], [1435.9, 1220.8], [1469.2, 989.2]]
gal = {"id": "gal", "nome": "Galeria do Cine Teatro à Biblioteca Central", "short": "Galeria do Cine Teatro", "centro": "", "ang": 8.2,
       "poly": poly, "c": cen(poly), "wl": [1396.4, 1215.1], "floors": [{"id": "T", "nome": "Térreo"}], "dflt": "T",
       "note": "Do Cine Teatro, ao sul, até a Biblioteca Central, ao norte, sob a mesma cobertura; as salas ficam do lado oeste e a passagem coberta do lado leste. Tamanhos aproximados.",
       "src": "descrição do coordenador do projeto (dez/2026)", "aproxTxt": "A ordem dos espaços segue fotos e descrição do coordenador do projeto; o tamanho de cada um no desenho é estimado.", "rooms": rooms}
p = os.path.join(D, "indoor.json"); I = [b for b in json.load(open(p, encoding="utf-8")) if b["id"] != "gal"] + [gal]
open(p, "w", encoding="utf-8").write(json.dumps(I, ensure_ascii=False, separators=(",", ":")))
p = os.path.join(D, "named.json"); N = json.load(open(p, encoding="utf-8"))
for r in rooms:
    if r.get("place"): N["places"][r["place"]] = r["c"]
open(p, "w", encoding="utf-8").write(json.dumps(N, ensure_ascii=False, separators=(",", ":")))
print("galeria:", len(rooms), "espaços")
