# ÔnibusRota Escolar

Sistema web demonstrativo para organizar, centralizar e acompanhar o transporte escolar do município de Arcoverde — PE.

Projeto acadêmico da **ETE Arcoverde** — Escola Técnica Estadual, sob orientação do **Prof. Wellygton Carvalho**, desenvolvido pela equipe **Daniel · Gabriela · Matheus · Nicolas · Paulo Kayko**.

> **Seu ônibus escolar. Na rota, no horário.**

---

## 1. O que é

O ÔnibusRota Escolar reúne, em uma única interface, os cadastros que normalmente vivem em planilhas e papéis: alunos, escolas, motoristas, veículos e rotas. Sobre essa base, o sistema desenha as rotas no mapa de Arcoverde e permite acompanhar o deslocamento dos ônibus com previsão de chegada e situação do ponto de embarque.

A versão atual é uma **recriação com melhorias** do projeto original: mesma proposta, mesma identidade visual (azul-marinho institucional, âmbar escolar e ciano) e mesmas funcionalidades centrais, agora com arquitetura mais organizada, novos módulos, validações mais completas e uma apresentação em slides integrada.

## 2. Como executar

Não há build, dependência instalada ou servidor de aplicação. Basta abrir o arquivo `index.html` em um navegador moderno.

Para servir localmente (recomendado, porque o mapa carrega via CDN):

```bash
# dentro da pasta do projeto
python3 -m http.server 8080
# depois acesse http://localhost:8080/index.html
```

É necessário acesso à internet apenas para o mapa (Leaflet + OpenStreetMap) e para as fontes do Google Fonts. Sem conexão, o restante do sistema continua funcionando.

## 3. Estrutura de arquivos

```
onibusrota/
├── index.html          # todas as telas do sistema (SPA com views ocultas)
├── style.css           # design system, componentes, responsividade e impressão
├── app.js              # estado, persistência, CRUD, mapa, simulação e eventos
├── apresentacao.html   # apresentação em slides (21 telas) com controles próprios
├── apresentacao.pdf    # mesma apresentação em PDF (A4 paisagem)
├── favicon.ico
├── assets/             # capturas reais usadas na apresentação
│   ├── tela-inicio.png
│   ├── tela-acompanhar.png
│   ├── tela-mapa.png
│   ├── tela-motorista.png
│   ├── tela-painel.png
│   ├── tela-veiculos.png
│   ├── tela-rotas.png
│   ├── tela-mobile.png
│   └── referencia-hero.png
└── README.md
```

Tudo é HTML, CSS e JavaScript puro — sem frameworks, sem etapa de compilação.

## 4. Telas do sistema

| Tela | O que faz |
| --- | --- |
| **Acompanhar** | Área pública do aluno/responsável: seleção de aluno, bairro, ônibus e ponto de embarque; status do ônibus, percentual do trajeto, distância, ETA, linha do tempo das paradas, mini-mapa e alternativas de embarque. |
| **Linhas e horários** | Mapa interativo de Arcoverde com rotas, paradas, escolas e ônibus em movimento; camadas ligáveis, filtro por rota, legenda e painel da frota. |
| **Área do motorista** | Roteiro do dia: viagem atual, próximas paradas, lista de embarques, marcação de presença e GPS simulado. |
| **Gestão (ADM)** | Login demonstrativo e painel com indicadores, além dos módulos de rotas, veículos, motoristas, alunos, escolas, relatórios e configurações. |

### Módulos administrativos

- **Painel:** totais de alunos, escolas, motoristas e veículos; ocupação por rota; alertas de vistoria e situação da operação.
- **Rotas:** código, turno, origem, destino, cor e construtor de paradas (adicionar, reordenar e remover pontos com coordenadas).
- **Veículos:** código, placa, modelo, ano, capacidade, validade da vistoria, situação, motorista e rota vinculados.
- **Motoristas:** nome, CPF, CNH, categoria, validade, telefone, status, veículo e rota.
- **Alunos:** matrícula, escola, turma, endereço, bairro, responsável, telefone, rota e ponto de embarque, com ficha individual.
- **Escolas:** nome, endereço, bairro, coordenadas (com sugestão automática de Arcoverde), gestor e telefone.
- **Relatórios:** distribuição de alunos por rota, ocupação da frota, vistorias e pendências, com versão para impressão.
- **Configurações:** velocidade da simulação, provedor do mapa, exportação e importação em JSON, restauração da base de exemplo e limpeza dos dados.

### Recursos transversais

- Busca global com `Ctrl + K` (ou `Cmd + K`) por alunos, escolas, motoristas, veículos e rotas.
- Validação de formulários com máscaras (CPF, telefone, placa) e mensagens por campo.
- Modais acessíveis, notificações (toasts) e navegação por teclado.
- Menu em gaveta e layout adaptado para tablet e celular.

## 5. Acesso de demonstração

| Perfil | Credenciais |
| --- | --- |
| Gestão | `admin@arcorota.demo` / `adm2026` |

O login é **local e demonstrativo**: serve para apresentar a área administrativa, não para proteger dados reais. O botão *Entrar com acesso exemplo* preenche as credenciais automaticamente.

A base inicial traz 4 escolas, 5 veículos, 5 motoristas, 4 rotas (ARC-01 a ARC-04) e 8 alunos fictícios.

## 6. Apresentação do projeto

O botão **Apresentação** no cabeçalho (e os links do rodapé) abre `apresentacao.html` em uma nova aba. A apresentação percorre os 20 tópicos definidos para a defesa:

1. Introdução ao projeto
2. Problema identificado
3. Justificativa
4. Objetivo geral e específicos
5. Público-alvo
6. Funcionamento do site
7. Painel administrativo
8. Cadastro de alunos
9. Cadastro de motoristas
10. Cadastro de escolas
11. Cadastro de veículos
12. Mapa de Arcoverde – PE
13. Rotas escolares
14. Tecnologias utilizadas
15. Design e responsividade
16. Segurança e proteção de dados
17. Benefícios do projeto
18. Limitações atuais
19. Melhorias futuras
20. Conclusão

O arquivo `apresentacao.pdf` traz a mesma sequência de slides em PDF (A4 paisagem), útil para imprimir ou projetar sem navegador.

**Controles:** setas `←`/`→` (ou espaço) navegam, `Home`/`End` vão ao início e ao fim, `O` abre a visão geral, `G` mostra as notas do apresentador, `P` imprime, `F` entra em tela cheia e `Esc` fecha as camadas. O número do slide fica na URL (`#7`), o que permite retomar a apresentação exatamente no ponto desejado. Em celulares, o deslize horizontal também troca de slide.

## 7. Tecnologias

- **HTML5** — estrutura semântica e formulários com validação nativa.
- **CSS3** — Grid, Flexbox, variáveis, transições, `@media` e `@media print`.
- **JavaScript (ES6+, sem frameworks)** — estado da aplicação, persistência, CRUD, simulação e navegação.
- **Leaflet 1.9.4 + OpenStreetMap** — mapa interativo, marcadores personalizados e polylines.
- **Google Maps (embed)** — alternativa de visualização quando o OSM falha.
- **LocalStorage** — persistência demonstrativa no navegador.
- **Google Fonts** — Plus Jakarta Sans, Public Sans e JetBrains Mono.

## 8. Identidade visual

- Azul-marinho `#0B2244` / `#0F3264` — confiança e contexto institucional.
- Âmbar escolar `#F5B92B` / `#FFC833` — o veículo e a sinalização escolar.
- Ciano `#4FD1F9` — acento e estados de destaque.
- Tipografia: Plus Jakarta Sans (títulos), Public Sans (texto), JetBrains Mono (dados).
- Breakpoints principais: 1100 px, 860 px e 620 px.

## 9. Limitações

- Não há back-end: os dados ficam no LocalStorage do navegador e não são compartilhados entre dispositivos.
- O deslocamento dos ônibus é **simulado** no navegador, não vem de GPS real.
- O login é demonstrativo e não implementa autenticação de produção.
- O mapa depende de internet para carregar o OpenStreetMap.
- Todas as informações são fictícias, sem vínculo com dados oficiais da prefeitura.

## 10. Melhorias futuras

GPS em tempo real a partir do celular do motorista, notificações de saída e proximidade da parada, aplicativo para responsáveis, back-end com banco de dados e autenticação real, integração com as secretarias de Educação e Transporte e painéis analíticos com indicadores de acessibilidade.

## 11. Créditos

- **Instituição:** ETE Arcoverde — Pernambuco
- **Orientação:** Prof. Wellygton Carvalho
- **Equipe:** Daniel · Gabriela · Matheus · Nicolas · Paulo Kayko
- **Projeto original:** "ÔnibusRota Escolar" — recriado com melhorias, preservando conceito e identidade.
