---
name: marcenaria-do-ape
description: Revisa os móveis do apartamento por ambiente e módulo. Use para compatibilizar arquitetura, desenhos, ferragens, listas de peças e preparação de arquivos CorteCloud do apê.
---

# Marcenaria do apê

Comece por `Planejados do apê.md`, na raiz do projeto. Abra a ficha do ambiente e identifique a referência de cada módulo. Um desenho mais recente de uma porta pode conviver com uma planta anterior válida para o restante da parede. Registre na ficha qual revisão governa cada parte e quais cotas ainda divergem.

## Arquitetura e marcenaria

- Use `marcenaria-planejados` para implantação e peças. Confira medidas no local, circulação com frentes abertas, interferência entre móveis, tomadas, viga, rodapé, equipamentos e acesso para manutenção. Associe cada medida à sua origem (obra, prancha, modelo ou estimativa).
- Use `marcenaria-tecnica` para compatibilizar portas, gavetas e ferragens. Descreva por frente como a mão abre a peça, como ela se move e como termina o fechamento. Registre lado de abertura, modelo da ferragem, quantidade, capacidade e gabarito quando disponíveis.
- Neste projeto, **puxador passado** é o vão entre a frente e o móvel onde entram os dedos para puxar pela borda. Cote a abertura e o recuo na vista em corte. **Puxador curvado** pede referência de forma e fixação. Verifique se é uma alça aplicada ou um perfil integrado antes de indicar furos ou mudar a fita.
- Para gaveta com corrediça oculta e amortecimento, confira comprimento, carga, largura admitida, posição do fundo e medidas da caixa na ficha do modelo. Em porta de abrir, verifique dobradiça e calço. Em folha de correr, confira trilho, guias e amortecedor. Em porta pivotante, consulte o conjunto de pivô. Conserve a configuração documentada e identifique o que precisa mudar para atender à preferência nova.
- Consulte `marcenaria-render-3d` quando o pedido incluir uma vista ou alteração do modelo. Depois de alterar uma frente ou caixa, revise as peças vizinhas e os desenhos dependentes.

## Plano de corte e usinagem

Use `marcenaria-cortecloud`. Relacione cada peça a módulo, código, quantidade, material, espessura, dimensões em mm, sentido do veio e fita por aresta. Identifique a convenção de medidas (acabadas ou MDF nu) e valide a compensação de borda da central. Verifique se a soma por material fecha com as quantidades por módulo e se as etiquetas no mapa correspondem à revisão ativa.

Para uma operação, registre peça e mão, face de referência, posição, dimensões, profundidade ou indicação de furo passante e a fonte da geometria. Nas peças espelhadas, confira as duas faces no desenho. Um recorte de contorno em L, uma pega curva e um rasgo de fundo são operações diferentes. Marque o processo adequado e a capacidade da central. Quando faltar uma cota, prepare a lista para orçamento e deixe a operação pendente na ficha. Confira o arquivo com o [formato de importação](https://apis.cortecloud.com.br/docs/guias/importacao-json/) e as [funções disponíveis por central](https://ajuda.cortecloud.com.br/help/entendo-funcoes-de-pecas-e-usinagens).

## Revisões

Use `marcenaria-continuidade` para registrar a escolha, a data, a fonte e os módulos afetados. No índice, distinga estudo, lista para conferência, mapa de chapas e projeto validado para produção. Uma atualização de modelo de ferragem pode invalidar só as caixas das gavetas. Antes de retirar a revisão substituída da pasta de trabalho, confirme que as partes vigentes foram preservadas e que o histórico permite recuperar o original.
