"""Gera a lista para orçamento e o modelo de estudo da mesa do Stenio."""

import base64
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "Projetos" / "Office do Stenio"

REVISAO = "07/12/2026 M · proposta para orçamento"
CONVENCAO = "Medidas acabadas, incluindo fita de 0,4 mm nas bordas marcadas."
VEIO = "Em C (primeira medida)"
MDF18 = "MDF Duratex Thera 18 mm 2F · padrão a definir"
MDF6 = "MDF Duratex Thera 6 mm · face decorativa e verso a confirmar"
FITA = "Padrão a definir, compatível com a chapa, 0,4 × 22 mm"

FICHA_FGV = "https://www.fgvtn.com.br/site/novopdf/Corredica_Unihide_slow.pdf"
BULA_FGV = ("https://www.fgvtn.com.br/site/novopdf/"
            "Instru%C3%A7%C3%A3o_de_montagem_Corredica_Oculta_UniHide_Slow_set_2024.pdf")
LOJA_CORREDICA = ("https://www.ferragensfloresta.com.br/"
                  "corredica-invisivel-50cm-com-amortecedor-extracao-total-40kg-fgv-tn/p?idsku=11734")
LOJA_BASE = "https://lojaelevate.com.br/produto/mesa-elevate-ultra-com-regulagem-de-altura/"
FICHA_DOBRADICA = "https://www.fgvtn.com.br/site/novopdf/Dobradica_TN_Click_Sloweasy.pdf"

VAO = 364
JUNTA = 3
ESP = 18
ESP_FUNDO = 6
NICHO_Z = 503          # Piso acabado do nicho e topo da frente superior.
BORDA_INFERIOR_Z = 80  # Borda inferior alinhada à face inferior da base.
VAO_ENTRE_FRENTES = 19  # Entrada dos dedos sobre a frente inferior. Hipótese para amostra.
FRENTE_H = (NICHO_Z - BORDA_INFERIOR_Z - VAO_ENTRE_FRENTES) // 2
FRENTE_W = 394
ABERTURA_FRISO = 20    # Abertura entre costas da frente e piso do nicho, para amostra.
FRISO_MEIO_H = 44     # Deixa 6 mm até a caixa inferior após regulagem de +3 mm.
FRISO_L = 50           # Régua horizontal, instalada sob o piso do nicho.
CAIXA_INT = VAO - 49  # Medida livre entre as laterais da gaveta, tolerância FGVTN +1/-0,5 mm.
CAIXA_EXT = CAIXA_INT + 2 * ESP
CAIXA_C = 500         # P na bula UniHide Slow para o trilho de 500 mm.
CAIXA_H = 131
AVANCO = 485          # Bula de setembro/2024; o catálogo comercial traz 475 mm.

# Montagem proposta: fundo encaixado nas duas laterais e na frente interna.
# A borda traseira chega à face externa da caixa, por baixo da traseira rebaixada.
ENGASTE = 7           # Reserva de orçamento. Conferir engaste, folga e rasgo com a central.
Z_FUNDO = 12          # Face inferior do fundo sobre a borda inferior das laterais, em estudo.
FUNDO_C = CAIXA_C - ESP + ENGASTE
FUNDO_L = CAIXA_INT + 2 * ENGASTE
TRASEIRA_H = CAIXA_H - Z_FUNDO - ESP_FUNDO

# Seção de cada armário, a partir da lateral compartilhada com o gaveteiro.
ARM = dict(altura=700, profundidade=700, nicho=192, prateleira_p=400,
           tecnico=120, junta_painel=2, base_z=BORDA_INFERIOR_Z, prateleiras_z=[272, 477],
           rodape_recuo=50, travessa_h=60, travessa_z=555, altura_lateral_interna=635,
           porta_base=BORDA_INFERIOR_Z, porta_inicio=3, porta_fim=345,
           testeira_topo=698, testeira_h=30, pega_vao=20, pega_recuo=20, pega_friso_h=50)
ARM["porta_topo"] = ARM["testeira_topo"] - ARM["testeira_h"] - ARM["pega_vao"]
TAMPA_Z = ARM["altura"] - ESP
FOLGA_TAMPO = 5   # Nominal de estudo. Validar com o fabricante, inclusive a zona de pinçamento.
INICIO_TAMPO = 400 + ARM["nicho"] + ESP + FOLGA_TAMPO
TAMPO_C = 3000 - 2 * INICIO_TAMPO
TAMPO_P = ARM["profundidade"] - FOLGA_TAMPO

# Grupo, peça, quantidade, comprimento no veio, largura, material, arestas com fita, observação.
PECAS = [
    ("Mesa central", "Tampo móvel entre as alas fixas", 1, TAMPO_C, TAMPO_P, MDF18, "C1 C2 L1 L2",
     "Face superior mínima a 700 mm do piso acabado. Folgas de estudo de 5 mm nas laterais e à frente do corpo dos armários. Conferir base e afastamentos."),
    ("Gaveteiros (2)", "Tampo do gaveteiro", 2, 700, 400, MDF18, "C1 C2 L1",
     "Fita na frente e nas duas laterais."),
    ("Gaveteiros (2)", "Lateral do gaveteiro", 4, 682, 700, MDF18, "C1",
     "Veio vertical. Fita na borda frontal."),
    ("Gaveteiros (2)", "Base do gaveteiro", 2, 700 - JUNTA, 364, MDF18, "",
     "Recuo frontal de 3 mm em relação à caixa. Face inferior a 80 mm do piso. Conferir niveladores e apoio."),
    ("Gaveteiros (2)", "Rodapé recuado", 2, 364, 80, MDF18, "",
     "Recuado 50 mm da frente."),
    ("Gaveteiros (2)", "Piso do nicho", 2, 680 - ABERTURA_FRISO, 364, MDF18, "L1",
     "Nicho aberto com 179 mm livres. Recuar a borda frontal 20 mm para a entrada dos dedos."),
    ("Gaveteiros (2)", "Fundo do gaveteiro", 2, 584, 364, MDF6, "",
     "ZC1. Entre as laterais, com fixadores internos fora do curso das gavetas. Face decorativa para o nicho."),
    ("Gavetas (4)", "Frente da gaveta", 4, FRENTE_W, FRENTE_H, MDF18, "C1 C2 L1 L2",
     "Frentes retas iguais. Fita nas quatro bordas, com quinas suavizadas. Pega no topo das quatro frentes. Acesso pelo nicho nas superiores e pela faixa entre gavetas nas inferiores."),
    ("Gavetas (4)", "Caixa: lateral", 8, CAIXA_C, CAIXA_H, MDF18, "C1",
     "UniHide Slow de 500 mm. Acabamento na borda superior. Conferir posição do fundo e do engate."),
    ("Gavetas (4)", "Caixa: frente interna", 4, CAIXA_INT, CAIXA_H, MDF18, "C1",
     "Entre as laterais. Vão interno nominal de 315 mm pela fórmula N − 49 para N = 364 mm."),
    ("Gavetas (4)", "Caixa: traseira rebaixada", 4, CAIXA_INT, TRASEIRA_H, MDF18, "C1",
     "Altura de orçamento. Apoiada sobre o fundo. Validar a posição dos ganchos e a altura no par fornecido."),
    ("Gavetas (4)", "Caixa: fundo", 4, FUNDO_C, FUNDO_L, MDF6, "",
     "Medidas de orçamento com 7 mm de entrada nas laterais e na frente interna. Alinha atrás, sob a traseira. Validar encaixe e folga."),
    ("Gaveteiros (2)", "Friso horizontal sob o piso do nicho", 2, VAO, FRISO_L, MDF18, "C1",
     "Face decorativa para cima, 18 mm abaixo do piso acabado do nicho. Início 3 mm atrás das costas da frente fechada. Sobreposição de 33 mm sob o piso."),
    ("Gaveteiros (2)", "Friso recuado acima da gaveta inferior", 2, VAO, FRISO_MEIO_H, MDF18, "C1",
     "Face vertical entre as laterais, 20 mm atrás das costas das frentes. Entre as cotas 256 e 300 mm. Folga nominal de 9 mm acima da caixa inferior. Conferir ferragens e pega na amostra."),
    ("Armários laterais (2)", "Divisória entre prateleiras e pé", 2, ARM["altura"]-ARM["base_z"], ARM["profundidade"], MDF18, "C1 L1",
     "Separa as prateleiras do pé atrás da porta comum. Vai do topo do rodapé ao topo do armário. Prever fixação à caixa e às travessas."),
    ("Armários laterais (2)", "Base e duas prateleiras", 6, ARM["nicho"], ARM["prateleira_p"], MDF18, "C1",
     "Três por lado. Veio paralelo à frente."),
    ("Armários laterais (2)", "Travessa do compartimento técnico", 4, ARM["tecnico"], ARM["travessa_h"], MDF18, "",
     "Uma frontal e uma traseira por lado. Posição de estudo, fora da coluna desenhada."),
    ("Armários laterais (2)", "Fundo dos nichos de prateleiras", 2, TAMPA_Z-ARM["base_z"]-ESP, ARM["nicho"], MDF6, "",
     "Fechamento traseiro só das prateleiras. Face decorativa para dentro dos nichos."),
    ("Armários laterais (2)", "Porta única das prateleiras e do pé", 2, ARM["porta_topo"]-ARM["porta_base"], ARM["porta_fim"]-ARM["porta_inicio"], MDF18, "C1 C2 L1 L2",
     "Puxador passante na borda superior com fita e quinas suavizadas. Puxar pelo lado do gaveteiro. Giro espelhado, dobradiças no lado da cadeira."),
    ("Armários laterais (2)", "Lateral interna sob o quadro móvel", 2, ARM["altura_lateral_interna"], ARM["profundidade"], MDF18, "C1 L1",
     "Recebe os calços da porta única, abaixo de 635 mm. Conferir o volume das ferragens junto à sapata, às travessas e ao quadro móvel."),
    ("Armários laterais (2)", "Tampo fixo do armário", 2, ARM["nicho"], ARM["profundidade"], MDF18, "C1",
     "Fecha as prateleiras em toda a profundidade. Face superior a 700 mm."),
    ("Armários laterais (2)", "Rodapé recuado sob a porta", 2, ARM["nicho"]+ESP+ARM["tecnico"], BORDA_INFERIOR_Z, MDF18, "",
     "Frente a 50 mm do plano dianteiro da caixa, sob a porta e entre laterais. Fixação desmontável junto às laterais, fora da sapata."),
    ("Armários laterais (2)", "Testeira fixa acima da porta", 2, ARM["porta_fim"]-ARM["porta_inicio"], ARM["testeira_h"], MDF18, "C1 C2 L1 L2",
     "Fixar à frente da ala fixa e da divisória. Borda inferior a 668 mm. Conferir a fixação da ponta sobre o canal técnico."),
    ("Armários laterais (2)", "Friso da pega no lado das prateleiras", 2, ARM["nicho"], ARM["pega_friso_h"], MDF18, "C1",
     "Face decorativa voltada para a frente. Fecha o fundo da pega a 20 mm das costas da porta. Fixação à caixa."),
    ("Armários laterais (2)", "Friso da pega no lado do pé", 2, ARM["tecnico"], ARM["pega_friso_h"], MDF18, "C1",
     "Continuação do friso além da divisória. Fixar à marcenaria fixa e conferir afastamentos do quadro móvel."),
]

# A frente técnica MB-17 foi retirada na revisão J. Os demais códigos continuam nas etiquetas.
PECAS_POR_CODIGO = dict(zip((*range(1, 17), *range(18, 27)), PECAS, strict=True))

CHAPAS = [
    (MDF18, 2, 695.90, "Tampo, gaveteiros, caixas e dois armários laterais. Confirmar o mapa na central."),
    (MDF6, 1, 413.90, "Dois fundos de gaveteiro, quatro de gaveta e dois de nichos. Confirmar face e padrão."),
]


def fita_m():
    comprimento = 0
    for _, _, qtd, c, l, _, fitas, _ in PECAS:
        comprimento += qtd * sum(c if lado.startswith("C") else l for lado in fitas.split())
    return comprimento / 1000


# Item, quantidade, unidade, preço unitário consultado, anúncio, observação e grupo de compra.
FERRAGENS = [
    ("FGVTN TN Click Slow Easy reta completa · 51MX15TN1200B10", 4, "conj.", None, FICHA_DOBRADICA,
     "Proposta para cotação. Duas por folha de 568 × 342 × 18 mm. Calço 0 mm e K de 5 mm para recobrimento de 15 mm. Confirmar peso e posição dos calços.", "Montagem"),
    ("Fixações das testeiras e dos frisos das portas", 2, "conj.", None, "",
     "Um conjunto por armário. Considerar a testeira e os dois segmentos de friso. Usar os pontos da marcenaria fixa.", "Montagem"),
    ("Uniões dos dois armários e fixação dos fundos dos nichos", 2, "conj.", None, "",
     "Cotar por módulo as fixações da base, prateleiras, tampa, travessas e fundo e a união com a lateral do gaveteiro. Verificar interferência com as gavetas.", "Montagem"),
    ("Corrediça oculta FGVTN UniHide Slowmotion 500 mm · 54OC1812500TSX0",
     4, "par", 76.88, LOJA_CORREDICA,
     "Ferragens Floresta, Pix. Extração total, amortecimento, 40 kg por par. Cada par inclui um engate direito e um esquerdo.",
     "Corrediças"),
    ("Base elétrica Elevate Ultra, dois motores", 1, "un", 3490.00, LOJA_BASE,
     "Candidata. Exigir limite inferior efetivo de 700 mm no topo acabado. Confirmar calibração, comportamento no reset e pontos de fixação no tampo de 1770 × 695 mm.",
     "Base candidata"),
    ("Minifix Ø15 completo", 24, "conj.", None, "",
     "Estimativa de 12 conjuntos por gaveteiro para tampo, base e piso do nicho.", "Montagem"),
    ("Cavilha 8 × 30 mm", 24, "un", None, "",
     "Estimativa de 12 por gaveteiro para as uniões com minifix.", "Montagem"),
    ("Parafuso de união da caixa da gaveta, 3,5 × 40 mm", 32, "un", None, "",
     "Oito por caixa na proposta. Compatibilizar a posição com os canais do fundo e a ferragem.", "Montagem"),
    ("Parafuso de fixação da frente decorativa", 16, "un", None, "",
     "Quatro por gaveta, pelo interior, em duas camadas de 18 mm. Conferir comprimento útil.", "Montagem"),
    ("Parafusos para corrediças e engates", None, "un", None, "",
     "Conferir o conteúdo de quatro pares e os pontos de fixação da versão entregue. Cotar somente o complemento.", "Montagem"),
    ("Fixadores internos de fundo de 6 mm", None, "un", None, "",
     "Dois fundos de gaveteiro, entre as laterais. Incluir os parafusos dos suportes e definir quantidade fora do curso das gavetas.", "Montagem"),
    ("Fixações do fundo sob a traseira da gaveta", None, "un", None, "",
     "Para quatro fundos de 6 mm. Escolher com o montador após conferir o rebaixo, os ganchos e o trajeto da corrediça.", "Montagem"),
    ("Fixações dos frisos superiores e intermediários", 8, "pontos", None, "",
     "Dois pontos por friso como estimativa. Cotar fixação sob o piso do nicho e entre laterais no meio do módulo. Conferir posição dos trilhos.", "Montagem"),
    ("Fixadores dos rodapés", None, "un", None, "",
     "Dois rodapés de gaveteiro e dois de armário. Prever fixação desmontável nos armários para acesso às sapatas; dimensionar com as ferragens reais.", "Montagem"),
    ("Sapata niveladora para gaveteiro", 8, "un", None, "",
     "Quatro por módulo como estimativa. Compatibilizar altura de montagem e rodapé de 80 mm.", "Montagem"),
    ("Fixação do tampo à base elétrica", None, "conj.", None, "",
     "Verificar parafusos fornecidos e comprimentos para a espessura aprovada pela Elevate.", "Montagem"),
    ("Fita de borda do padrão escolhido 0,4 × 22 mm", round(fita_m(), 3), "m", None, "",
     "Metragem líquida para cotar aplicação na central. Confirmar cor e eventual perda de serviço.", "Serviço"),
    ("Serviço de corte e usinagem na GMAD RV", 1, "orçamento", None, "",
     "Cotar cortes, canais dos fundos das gavetas e operações compatíveis com a máquina. Ferragens e peças de amostra orientam a usinagem.", "Serviço"),
]


def write_csv():
    path = OUT / "Mesa - peças rev 07dez.csv"
    with path.open("w", encoding="utf-8-sig", newline="") as fh:
        writer = csv.writer(fh, delimiter=";")
        writer.writerow(["Grupo", "Peça", "Qtd", "C (mm)", "L (mm)", "Material",
                         "Fita C1", "Fita C2", "Fita L1", "Fita L2", "Observação",
                         "Código", "Veio", "Convenção", "Revisão e uso"])
        for index, (grupo, peca, qtd, c, l, material, fitas, obs) in PECAS_POR_CODIGO.items():
            lados = fitas.split()
            bordas = [FITA if lado in lados else "" for lado in ("C1", "C2", "L1", "L2")]
            writer.writerow([grupo, peca, qtd, c, l, material, *bordas, obs,
                             f"MB-{index:02d}", VEIO, CONVENCAO, REVISAO])
    return path


def write_html():
    ferragens = [
        dict(zip(("item", "qtd", "un", "preco", "url", "obs", "categoria"), linha))
        for linha in FERRAGENS
    ]
    precos = {f["categoria"]: round(f["preco"] * f["qtd"], 2)
              for f in ferragens if f["preco"] is not None}
    data = {
        "revisao": REVISAO,
        "amostra": "data:image/jpeg;base64," + base64.b64encode(
            (OUT / "viewer" / "Carvalho Brun - Duratex.jpg").read_bytes()
        ).decode("ascii"),
        "pecas": [dict(zip(("grupo", "peca", "qtd", "c", "l", "mat", "fitas", "obs"), p),
                       veio=VEIO, codigo=i, espessura=18 if p[5] == MDF18 else 6)
                  for i,p in PECAS_POR_CODIGO.items()],
        "ferragens": ferragens,
        "chapas": [dict(zip(("mat", "qtd", "preco", "obs"), c)) for c in CHAPAS],
        "fita_m": round(fita_m(), 3),
        "precos": {"corredicas": precos["Corrediças"], "base": precos["Base candidata"],
                   "subtotal": round(sum(precos.values()), 2)},
        "fontes": {"catalogo_fgv": FICHA_FGV, "bula_fgv": BULA_FGV, "dobradica": FICHA_DOBRADICA, "base": LOJA_BASE},
        "geo": {"armario": ARM, "inicio_tampo": INICIO_TAMPO, "recuo_tampo": FOLGA_TAMPO,
                "vao": VAO, "gap": JUNTA, "frente_h": FRENTE_H, "frente_w": FRENTE_W,
                "nicho_z": NICHO_Z, "abertura_friso": ABERTURA_FRISO, "vao_entre_frentes": VAO_ENTRE_FRENTES, "friso_l": FRISO_L, "friso_meio_h": FRISO_MEIO_H,
                "caixa_ext": CAIXA_EXT, "caixa_int": CAIXA_INT, "caixa_c": CAIXA_C,
                "caixa_h": CAIXA_H, "esp": ESP, "avanco": AVANCO, "fundo_c": FUNDO_C,
                "fundo_l": FUNDO_L, "z_fundo": Z_FUNDO, "traseira_h": TRASEIRA_H},
    }
    scripts = ROOT / "scripts"
    geometria = (scripts / "mesa_geometria.js").read_text(encoding="utf-8")
    dados = json.dumps(data, ensure_ascii=False)
    for template, nome in [("mesa_office_template.html", "Mesa do office - 3D.html"),
                           ("mesa_montagem.html", "Mesa - montagem interativa.html"),
                           ("mesa_comparativo.html", "Mesa - comparativo de tampos.html")]:
        html = (scripts / template).read_text(encoding="utf-8")
        html = html.replace("/*GEOMETRIA*/", geometria).replace("/*DATA*/null", dados)
        if "/*VISTA*/" in html:
            html = html.replace("/*VISTA*/", (scripts / "mesa_vista.js").read_text(encoding="utf-8"))
        if "/*MONTAGEM*/" in html:
            html = html.replace("/*MONTAGEM*/", (scripts / "mesa_montagem.js").read_text(encoding="utf-8"))
        (OUT / nome).write_text(html, encoding="utf-8")
    return OUT


if __name__ == "__main__":
    print(write_csv())
    print(write_html())
    print(f"Fita líquida: {fita_m():.3f} m líquidos")
