"""Mapa da revisão M. Posições na área refilada, em mm, com C no sentido do veio."""

from collections import Counter
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfgen.canvas import Canvas

from gerar_mesa_office import OUT, PECAS_POR_CODIGO, MDF18, MDF6


# Cantos das peças na área útil das duas chapas de 18 mm; veio horizontal.
CHAPA_1 = [
    (3, 0, 0), (22, 686, 0), (3, 882, 0), (22, 1568, 0), (21, 1764, 0),
    (21, 0, 704), (3, 639, 704), (3, 1325, 704), (15, 2011, 704), (16, 0, 1408),
    (2, 2011, 1408), (16, 639, 1408), (16, 835, 1408), (16, 1031, 1408), (16, 1325, 1408),
    (8, 196, 1408), (8, 196, 1614), (10, 2403, 0), (11, 2403, 135), (11, 2403, 252),
    (11, 2403, 369), (11, 2403, 486), (13, 1521, 1408), (14, 1521, 1462), (14, 1521, 1516),
    (13, 1521, 1570), (25, 2403, 603), (24, 1521, 1624), (24, 1521, 1658),
]
CHAPA_2 = [
    (1, 0, 0), (15, 0, 699), (2, 1774, 0), (16, 2478, 0), (4, 624, 699),
    (4, 1325, 699), (20, 2026, 699), (6, 624, 1067), (6, 624, 1435), (20, 0, 1403),
    (8, 1774, 404), (8, 2172, 404), (9, 1288, 1067), (9, 1792, 1067), (9, 1288, 1202),
    (9, 1792, 1202), (9, 1288, 1337), (9, 1792, 1337), (10, 2296, 1067), (10, 2296, 1202),
    (10, 2296, 1337), (9, 1288, 1472), (9, 1288, 1607), (23, 0, 1749), (5, 1774, 610),
    (5, 2172, 610), (23, 1288, 1742), (18, 2598, 699), (18, 2598, 763), (18, 2598, 827),
    (26, 2598, 891), (18, 2598, 945), (25, 334, 1749), (26, 2598, 1009),
]
CHAPA_3 = [(12,x,0) for x in (0,504,1008,1512)] + [(7,2016,0),(7,0,374),
                                                      (19,600,374),(19,1210,374)]


def gerar():
    destino = OUT / "Mapa de aproveitamento da mesa - revisão M.pdf"
    pdf = Canvas(str(destino), pagesize=landscape(A4))
    pdf.setTitle("Mesa do office | Mapa para orçamento | Revisão M")
    folhas = [CHAPA_1, CHAPA_2, CHAPA_3]
    assert Counter(id for folha in folhas for id, _, _ in folha) == {
        i: p[2] for i,p in PECAS_POR_CODIGO.items()}
    for n, folha in enumerate(folhas, 1):
        material = MDF6 if n == 3 else MDF18
        retangulos = []
        for id, x, y in folha:
            _, _, _, c, l, mat, _, _ = PECAS_POR_CODIGO[id]
            assert mat == material
            retangulos.append((x,y,c,l,f"MB-{id:02d}"))
        if n == 3:
            retangulos.append((0,742,2730,1088,"Retalho"))
        for i,(x,y,c,l,_) in enumerate(retangulos):
            assert 0 <= x <= 2730-c and 0 <= y <= 1830-l
            for a,b,w,h,_ in retangulos[:i]:
                assert x+c+4 <= a or a+w+4 <= x or y+l+4 <= b or b+h+4 <= y
        pdf.setFont("Helvetica-Bold", 17)
        pdf.drawString(30,557, f"Mesa do office   /   Chapa {n} de 3   /   MDF {6 if n == 3 else 18} mm")
        pdf.setFont("Helvetica",10)
        pdf.drawString(30,535,"Revisão M  |  Orçamento  |  2750 × 1850 mm  |  Refile de 10 mm em cada borda  |  Serra de 4 mm")
        pdf.drawString(30,518,"Veio na horizontal. Os códigos MB correspondem à lista de peças da mesa.")
        escala = .25
        topo = 498
        pdf.setStrokeColor(colors.HexColor("#665e50"))
        pdf.rect(30,topo-1830*escala,2730*escala,1830*escala)
        for x,y,c,l,codigo in retangulos:
            px,py = 30+x*escala, topo-(y+l)*escala
            pdf.setFillColor(colors.HexColor("#dbe5dc" if codigo == "Retalho" else "#dfcbb2"))
            pdf.rect(px,py,c*escala,l*escala,stroke=1,fill=1)
            pdf.setFillColor(colors.HexColor("#342d23"))
            pdf.setFont("Helvetica",8)
            pdf.drawString(px+3,py+4, codigo if codigo != "Retalho" else "Reserva de 6 mm   |   2730 × 1088 mm")
        pdf.setFont("Helvetica",9)
        pdf.drawString(30,22,f"{len(folha)} peças nesta chapa. Confirmar o encaixe e os retalhos devolvidos pela GMAD RV.")
        pdf.showPage()
    pdf.save()


if __name__ == "__main__":
    gerar()
