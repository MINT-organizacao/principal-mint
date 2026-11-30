# AGENTS.md

Node.js/Express + MySQL API for monitoring X-ray console hardware (MINT — Monitoring & Infrastructure Technology, linha Apolo D / VMI Médica). Static HTML/CSS/JS is served from `public/`; there is no view engine or SSR.

## Commands
- `npm start` runs `app.js`; `npm run dev` uses nodemon.
- `npm test` runs Jest; `npm test -- --runInBand` avoids worker contention. Focus: `npm test -- tests/usuarioController.test.js -t autenticar`.
- No lint, typecheck, build, or codegen scripts. `package-lock.json` is gitignored, so dependency versions float.

## Environment and database (main gotchas)
- `app.js:1-4` hardcodes `ambiente_processo = 'desenvolvimento'`, so `.env.dev` is always loaded. To use `.env` you must edit that line to `'producao'`; env vars alone do not switch it.
- `src/database/config.js:14` rejects every query unless `AMBIENTE_PROCESSO` is exactly `producao` or `desenvolvimento` (unaccented).
- `.env` and `.env.dev` are tracked in git despite being listed in `.gitignore`; `.env` still contains `seusDadosAqui` placeholders. Do not rely on `.gitignore` to protect credentials.
- DB setup: `src/database/compose.yaml` (mysql:8.0, host `3307` -> container `3306`, placeholder credentials) and `src/database/script-bd.sql` (schema + seed data). `.env.dev` sets `DB_PORT=3306`, so align it with the port actually published. `.mwb` files are the Workbench source models.

## Architecture and conventions
- Flow: `app.js` mounts routers -> `src/routes/*.js` -> `src/controllers/*.js` -> `src/models/*.js` -> `src/database/config.js`.
- Mount prefixes are literal and partly singular: `/usuarios`, `/empresas`, `/equipamento`, `/hospitais`, `/equipComps`, `/enderecos`, `/componentesMonitorados`.
- Frontend fields use a `Server` suffix (`emailServer`, `fkEmpresaServer`, `idServer`); controllers read `req.body.<name>Server`. Keep this when adding endpoints.
- Model filenames are inconsistent (`usuarioModel.js` vs `componenteMonitorado.js`, `equipCompModel.js`): require the exact path.
- `src/routes/index.js` (`res.render`) and `src/routes/avisos.js` are not mounted in `app.js` and have no controller/model; they are not live endpoints.
- Models interpolate values directly into SQL strings; quoting/escaping is manual.

## Tests
- Tests live only in `tests/` (`jest.config.js` matches `**/tests/**/*.test.js`).
- Mock `../src/database/config` (app tests) or the model modules (controller tests) with `jest.fn()` before requiring the module under test; no live DB is needed.
- Controllers use promise chains, so tests wait a tick with `await new Promise(r => setTimeout(r, 0))` (`esperarPromises`). Follow this in new controller tests.
- Code, error messages, and UI strings are in Portuguese; keep new ones in Portuguese.

## Git
- `main` is the integration branch; work happens on topic branches. Commit messages are Portuguese with prefixes like `Refatoracao -` and `Adiciona -`.

---

> Snapshot da arquitetura atual: **28/11/2026**.

## Escopo Atual & Persona (Helena Costa — `public/dashboard/dashboard.html`)
- **Meu Escopo Exclusivo:** Desenvolvimento e manutenção da dashboard estratégica da Helena Costa (servida a partir de `public/dashboard/` utilizando `../css/dashboard.css` e `js/sessao.js`), além dos endpoints Node.js necessários para alimentá-la (leitura do S3 Gold e, residualmente, MySQL). Não alterar páginas de outras personas sem solicitação explícita.
- **Persona:** Helena Costa (32 anos) — Gestora de Operações (analítica, estratégica, pragmática, focada em disponibilidade e redução de custos).
- **User Story:** *"Eu, Helena Costa, como Gestora de Operações, quero acompanhar o panorama de ocorrências, o tempo de atendimento da equipe e os históricos da frota de terminais de Raio-X, para identificar padrões de falhas nos hospitais, criar automações preventivas e gerenciar minha equipe técnica de forma otimizada."*
- **Dores que esta tela resolve:**
  1. **Visibilidade Macro:** Estado consolidado de toda a frota de hospitais com terminais de Raio-X.
  2. **Otimização da Equipe:** Monitoramento de **MTTR** (tempo médio de resolução de chamados) e conformidade de **SLA** para atuação preventiva antes que máquinas parem durante exames.
  3. **Análise de Padrões Históricos:** Investigar por que determinado hospital concentra alto volume de ocorrências e visualizar projeções de tendência para criar automações e prevenir falhas.
- **Fora do Escopo desta Tela:**
  - Telemetria granular/peças de uma máquina isolada em tempo real (escopo da Persona 2: Luiza Macedo, Técnica de Manutenção).
  - Custos financeiros detalhados e dimensionamento de compra (escopo da Persona 3: Ricardo Fontes, Gerente Financeiro).
  - Dados clínicos/DICOM ou PACS/RIS.

## Estrutura Real da Interface & Contrato de IDs (`dashboard.css` + HTML/JS)
- **Identidade Visual & CSS (`../css/dashboard.css`):**
  - Fonte `Montserrat`, fundo escuro com overlay linear sobre `../assets/img/imagem_funfo_desfocada.png`, cards em `rgb(18, 18, 18)` com borda `#232328`, itens internos em `rgb(27, 27, 27)` com borda `#26262b`.
  - Paleta semântica fixa: Vermelho (`#ff1a1a` / `#d10404`), Laranja (`#F59E0B`), Azul Ciano (`#22d3ee`) e Verde (`#13aa63`).
  - Layout responsivo com sidebar fixa (`260px`) em telas grandes e header mobile abaixo de `1600px` (`@media (max-width: 1600px)` e `@media (max-width: 850px)`). Não adicionar frameworks CSS externos.
- **Topo & Exportação:**
  - Badge de período comparado (`#comparacao`) e botão `exportarPDF()` (`#btn-exportar`), que abre uma janela limpa de impressão (`window.open`) lendo os textos atuais do DOM e os datasets ativos do `graficoEvolucao`.
- **3 Cards de KPI (`.dash-kpis`):**
  1. **Resumo da operação:** `#kpi-resumo-valor` e `#kpi-resumo-desc`.
  2. **Status dos alertas:** `#kpi-status-valor` e `#kpi-status-desc` (com variação percentual e limite mensal de referência).
  3. **MTTR (Tempo de resolução dos chamados):** `#kpi-mttr-valor` e `#kpi-mttr-desc` (comparado à meta SLA configurada dinamicamente).
- **Gráfico Principal (`<canvas id="graficoEvolucao">`) — Dois Modos Alternáveis:**
  - **Modo 1 — Evolução da Operação (Padrão):** Filtro `#filtrar_periodo` (`Mensal` / `Semanal`). Exibe barras vermelhas (`Ocorrências`, eixo `y`), linha ciano (`MTTR (min)`, eixo `y1`) e linha tracejada verde (`Meta SLA`, eixo `y1`).
  - **Modo 2 — Regressão Linear por Hospital (`ativarRegressao()`):** Acionado ao clicar na tag `.dash-tag-situacao-investigar` (`INVESTIGAR`). Oculta `#filtrar_periodo`, exibe `#filtrar_hospital` (populado dinamicamente com os hospitais da empresa) e o botão `#btn-acao-grafico` (`voltarGraficoOriginal()`). Plota pontos reais (`scatter` vermelho), tendência histórica (`line` ciano), predição tracejada para o próximo mês (`line` laranja `#F59E0B`) e o plugin customizado `linhaAgoraPlugin` marcando `"Agora"` no mês atual.
- **Card Lateral (`Desempenho por Hospital`):**
  - Lista ordenada por criticidade (renderizada dinamicamente sem gráfico de rosca/donut), exibindo nome do hospital, MTTR médio, total de ocorrências e percentual sobre o total.
- **Card Inferior (`Insights`):**
  - Três itens acionáveis (`#insight-1-titulo`, `#insight-2-titulo`, `#insight-3-titulo`) com tags de status `.dash-tag-situacao-investigar`, `.dash-tag-situacao-acompanhar` e `.dash-tag-situacao-manter`.

## Arquitetura de Dados Dinâmicos — atual (S3 Gold + MySQL residual)
A tela `public/dashboard/dashboard.html` não contém dados fixos ao abrir: ela faz **um único `fetch`** em `GET /dashboard/dados/:idEmpresa`, seguindo o fluxo `src/routes/dashboard.js` -> `src/controllers/dashboardController.js` -> `src/services/dashboardService.js` -> bucket S3. O JSON do Gold traz **somente números**; textos, cores e insights são montados no front.

1. **Fonte principal — bucket S3 Gold (`src/services/dashboardService.js`):**
   - Chave do objeto: `bucket-gold/jira/dashboard-gestor/empresa_<idEmpresa>.json`; bucket vem de `process.env.NOME_BUCKET`, credenciais/region também de `process.env`.
   - O pipeline Python/ETL consolida telemetria + chamados do Jira nesse JSON: `hospitais`, `resumo` (KPIs), `periodos` (`Mensal` e `Semanal`), `regressao`, `labelsRegressao` e `comparacao`.
   - `buscarDadosDashboard()` usa um `S3Client` singleton, **cache em memória por empresa de 2 minutos** (`CACHE_MS`), valida a estrutura (`hospitais` como array, `resumo` e `periodos` presentes) e, em caso de erro, limpa a entrada do cache e relança a exceção.
   - Uma única chamada devolve tudo o que a tela precisa; não há consulta ao banco na abertura da dashboard.
2. **Fonte secundária — MySQL (`src/models/dashboardModel.js`):**
   - Endpoint `GET /dashboard/hospitais/:idEmpresa` -> `dashboardController.listarHospitais()` -> `listarHospitais()` (com `INNER JOIN equipamento`, filtrando por `fk_empresa`).
   - A página `dashboard.html` **não consome esse endpoint**: os hospitais já vêm dentro do JSON do S3, ordenados pelo front por criticidade.
   - `buscarMetaSla()` e `buscarLimiteAlertas()` existem no model (tabelas `sla_regra` / `sla_contrato`), mas hoje **não são chamadas** — as metas vêm do Gold.
   - Regra: inspecionar `src/database/script-bd.sql` antes de criar queries e seguir o padrão dos models (interpolação SQL manual e retorno para o controller).
3. **Jira (via ETL, não via Node):** os timestamps de criação/resolução dos chamados alimentam o **MTTR médio**, o **MTTR por hospital** e o **SLA** dentro do JSON do Gold. O Node.js não chama a API REST do Jira diretamente.
4. **Contrato de Integração Front-end (`dashboard.html`, `<script>` ao final do arquivo):**
   - `carregarDadosBanco()` lê `sessionStorage.ID_EMPRESA` (identidade vinda do login/`js/sessao.js`); sem empresa, redireciona para `../login.html`. Também preenche saudação e perfil com `NOME_USUARIO`.
   - `fetch(\`/dashboard/dados/${idEmpresa}\`)` -> valida `response.ok` -> `response.json()`.
   - No `.then`, o front monta as frases que o Gold não envia: `montarDescricoes()` (textos dos KPIs) e `montarInsights()` (títulos e ações INVESTIGAR / ACOMPANHAR / MANTER), aplica `ordenarHospitaisPorCriticidade()` e `converterPeriodoParaHoras()`. Depois atualiza `#kpi-*-valor`/`#kpi-*-desc`, `#comparacao`, `#legenda-grafico`, os datasets do `graficoEvolucao` (Chart.js), as `<option>` de `#filtrar_hospital`, a lista `.dash-lista` e `#insight-1-titulo` a `#insight-3-titulo` (com suas tags de status; a tag INVESTIGAR liga `ativarRegressao()`).
   - Os dados ficam em memória (`dadosGrafico`, `periodos`, `META_SLA_MIN`): ao alternar `#filtrar_periodo` ou `#filtrar_hospital`, **não há novo `fetch`** — o front só troca labels/datasets/legenda do gráfico. `voltarGraficoOriginal()` restaura o modo padrão.
   - `exportarPDF()` lê os textos já renderizados no DOM e os datasets ativos do `graficoEvolucao`; por isso é obrigatório preservar rigorosamente todos os IDs, classes CSS e o layout visual atual.
   - `.catch()` do front só registra no console: se o S3 falha, o controller devolve `dadosFallback()` (mesma estrutura, zerada) e a tela permanece de pé.
