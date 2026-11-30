# Planejamento — Dashboard Histórico e Análises (MINT)

Registro da implementação da dashboard da Helena Costa. O contrato de requisitos continua em `especificacao-dashboard.md` (texto original preservado).

## 1. Arquivos envolvidos

### 1.1 Criados
- `src/models/dashboardModel.js` — consultas MySQL: `listarHospitais(idEmpresa)`, `buscarMetaSla(idEmpresa)` e `buscarLimiteAlertas(idEmpresa)`. Hoje só `listarHospitais` ainda é usado pela rota `/dashboard/hospitais/:idEmpresa`.
- `src/services/dashboardService.js` — leitura do JSON Gold no S3, validação e cache por empresa (2 min).
- `src/controllers/dashboardController.js` — chama o service, devolve o JSON e tem `dadosFallback()` numérico.
- `src/routes/dashboard.js` — `GET /dashboard/dados/:idEmpresa` e `GET /dashboard/hospitais/:idEmpresa`.
- `public/assets/img/clock_branco.png` — ícone do KPI de MTTR.
- `planejamento-jira.md` e `planejamento-dashboard.md` — registros da implementação.

### 1.2 Modificados
- `app.js` — `require` do router e `app.use("/dashboard", dashboardRouter)`. `ambiente_processo` continua fixo em `desenvolvimento` → `.env.dev` é sempre carregado.
- `package.json` — dependência `@aws-sdk/client-s3` adicionada.
- `.env.dev` — credenciais AWS (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `AWS_DEFAULT_REGION`) e `NOME_BUCKET`, preenchidas em 28/11/2026. As variáveis `JIRA_*` ainda aparecem, mas não são lidas pelo Node.
- `src/database/script-bd.sql` — corrigido em 27/11/2026 com os 3 terminais e FKs válidas.
- `public/dashboard/dashboard.html` — consome o endpoint e **monta textos/cores/insights no front**.
- `public/css/dashboard.css` — ajustes visuais.

### 1.3 Removido
- `src/models/jiraModel.js` — substituído por `src/services/dashboardService.js` na migração para S3 (27/11/2026). O cálculo de MTTR, séries e regressão passou para a ETL Python; textos e cores passaram para o front.

### 1.4 Renomeado
- `especificacao.md` → `especificacao-dashboard.md`.

## 2. Fontes de dados

| Informação da tela                                          | Origem hoje                                                             |
|-------------------------------------------------------------|-------------------------------------------------------------------------|
| Hospitais, ocorrências, MTTR, variações, séries e regressão | JSON Gold no S3 (`bucket-gold/jira/dashboard-gestor/empresa_<id>.json`) |
| Meta SLA (90 min) e limite de alertas (10/mês)              | Provenientes do `sla_regra` via ETL, embutidos no JSON Gold             |
| Nome da persona e empresa                                   | `sessionStorage.NOME_USUARIO` / `ID_EMPRESA` (gravados no login)        |
| Estado, cor, descrições e insights                          | **Calculados no front** por `montarDescricoes()` e `montarInsights()`   |
| Lista de hospitais via MySQL                                | Rota `/dashboard/hospitais/:idEmpresa` existe, mas a tela não a usa     |

O Node não conversa com o Jira. A cadeia é: **Jira → coletor Python → ETL Gold → S3 → Node → front**.

## 3. Contrato consumido pelo front

O service devolve (e o fallback replica com zeros):

```js
{
  hospitais: [ { id, nome, ocorrencias, mttrMin, variacao } ],
  resumo: {
    metaSlaMin, limiteAlertas, totalOcorrencias,
    variacaoOcorrencias,          // diferença absoluta
    mttrMin, variacaoMttr,        // minutos
    hospitalMaiorOcorrencia, hospitalMaiorOcorrenciaTotal,
    hospitalMaiorMttr, hospitalMaiorMttrMin
  },
  periodos: {
    Mensal:  { labels, ocorrencias, mttr, metaSla }, // minutos
    Semanal: { labels, ocorrencias, mttr, metaSla }
  },
  regressao: { "<id>": { dadosReais, linhaHistorico, linhaPredicao } },
  labelsRegressao: [ 4 rótulos ],
  comparacao: "Out/2026 e Nov/2026"
}
```

O front faz:

```js
Object.assign(resumo, montarDescricoes(resumo));  // estado/cor/descrições
dados.insights = montarInsights(resumo);          // 3 recomendações com "acao"
```

Depois disso, converte minutos para horas (`minutosParaHoras`, `rotuloHoras`, `formatarHoras`) e preenche KPIs, gráfico, card, insights e PDF.

## 4. Histórico de ajustes da tela

1. **Versão estática original** — preservada em `dashboard-antiga.html` / `.css`.
2. **Dinamismo parcial descartado** — contagem de terminais/componentes e valores zerados, fora do escopo.
3. **Integração Jira direta** — `jiraModel.js` buscava chamados e calculava tudo no Node (versão anterior, hoje removida).
4. **Identidade e limite** — saudação/perfil via `sessionStorage`; limite de alertas vindo do `sla_regra`.
5. **Comparação mensal** — corrigida para comparar com o mês imediatamente anterior.
6. **Regressão** — arrays de 4 posições, negativos zerados, previsão conectada no último mês real e plugin `linhaAgoraPlugin`.
7. **Horas** — backend/ETL em minutos; front converte para horas (`1h30min`, `15d 10h`).
8. **Cores unificadas** — `aplicarCoresKpis()` pinta ícone, barra e `<span>` dos KPIs; borda dos `.dash-kpi` removida.
9. **Insights dinâmicos** — tags `INVESTIGAR`, `ACOMPANHAR`, `MANTER`, `ATUAR` definidas pelo campo `acao`.
10. **Migração para S3 (27/11/2026)** — `jiraModel.js` removido; `dashboardService.js` criado; ETL passou a enviar só números e o front passou a gerar descrições/insights (`montarDescricoes`, `montarInsights`); fallback numérico no controller.
11. **Seed corrigido (27/11/2026)** — 3 terminais no `script-bd.sql`, reaplicado no `db_mint` com backup.
12. **Config AWS e sessão (28/11/2026)** — variáveis AWS preenchidas (endpoint passou de 500 para 200) e `src` do `sessao.js` corrigido de `public/js/sessao.js` para `../js/sessao.js`.
13. **Saudação removida (28/11/2026)** — decisão de não exibir o "Olá, Helena Costa!". O `#saudacao-usuario` foi retirado do HTML; as escritas em `carregarDadosBanco()` passaram a checar se o elemento existe (`if (saudacao)`, `if (perfil)`) para que a ausência do ID **não** impeça o `fetch`. O nome continua aparecendo no perfil da sidebar e no PDF.
14. **Card hierárquico (28/11/2026)** — `ordenarHospitaisPorCriticidade()` ordena por ocorrências (decrescente) e usa o MTTR como desempate. A mesma lista ordenada alimenta o card e o `#filtrar_hospital`; as cores por posição (vermelho/laranja/verde) passam a refletir a criticidade.
15. **Ordem dos insights (28/11/2026)** — `montarInsights()` passou a devolver `ACOMPANHAR` na 1ª posição e `INVESTIGAR` na 2ª; o gatilho de clique da regressão acompanha a tag e continua funcionando no 2º insight.
16. **Cor da linha do insight (28/11/2026)** — o front grava `data-acao` no `.dash-item-lista`; a barra lateral acompanha a cor da tag (`acompanhar` = vermelho, `investigar` = laranja, `manter` = verde, `atuar` = vermelho vivo) e o texto (título e descrição) fica branco por decisão de legibilidade.

## 5. Comportamento final por elemento

- **KPI 1 — Resumo:** `estado` e `corEstado` vêm de `montarDescricoes()`; descrição condicional (`Atenção:` / `Operação sob controle:` / neutra).
- **KPI 2 — Alertas:** total, variação absoluta e limite; cor laranja se acima do limite ou crescendo, verde se caindo, azul se estável.
- **KPI 3 — MTTR:** horas, variação absoluta e SLA; cor vermelha se acima da meta.
- **Gráfico:** séries mensal/semanal do JSON; barras vermelhas, linha ciana, meta tracejada verde; `#filtrar_periodo` alterna os modos.
- **Regressão:** tag `INVESTIGAR` chama `ativarRegressao()`; `#filtrar_hospital`, botão "Voltar", pontos reais/tendência/previsão e plugin "AGORA".
- **Card de hospitais:** um `.dash-item` por hospital do JSON, ordenado por criticidade (mais ocorrências no topo, MTTR como desempate); na consulta atual: São Donato (60/26460 min) → Regional Norte (22/9463 min) → Barão de Lucena (20/0 min). IDs legados `hosp-sd-*`, `hosp-bl-*`, `hosp-rn-*` preservados por `chaveHospital()`.
- **Insights:** gerados no front a partir de `resumo`, na ordem `ACOMPANHAR` (1º), `INVESTIGAR` (2º) e `ATUAR`/`MANTER` (3º); a tag `INVESTIGAR` do 2º insight abre a regressão. A barra da linha usa a cor da tag via `data-acao`; título e descrição permanecem brancos.
- **`exportarPDF()`:** lê DOM e gráfico ativos; responsável vem de `sessionStorage`.

## 6. Validação

- **Versão jiraModel (histórica):** `GET /dashboard/dados/1` → 200, 102 ocorrências em Nov/2026; 60 São Donato, 20 Barão de Lucena, 22 Regional Norte; MTTR 22211 min. Esses números **não** representam a consulta S3 atual.
- **Versão S3 (atual):** com AWS preenchido, `GET /dashboard/dados/1` → **200**, com 3 hospitais reais (20/22/60) e total 102 vindos do bucket. Antes do preenchimento dava **500 `Region is missing`** em `obterCliente()`; resolvido em 28/11/2026.
- Caminho do `sessao.js` validado: `/js/sessao.js` → 200; caminho antigo `/dashboard/public/js/sessao.js` → 404.
- Com `#saudacao-usuario` removido de propósito, o script inline passa em `node --check` e as escritas protegidas por `if` não interrompem o `fetch`.
- Ordenação do card testada com os dados atuais: São Donato → Regional Norte → Barão de Lucena.
- Ordem dos insights testada: 1º `acompanhar`, 2º `investigar`, 3º `atuar`.
- `script-bd.sql` validado em banco temporário e reaplicado no `db_mint`: 3 equipamentos, 9 `equip_comp`, 8 `sla_regra`.
- `npm test -- --runInBand` → 14/14 (sem testes de dashboard/S3).

## 7. Pendências / pontos sem solução

1. **Erro síncrono do `S3Client`** ainda impede o `dadosFallback()` se alguma variável AWS ficar vazia; envolver a criação do cliente em promise/try ou validar env antes.
2. **`validar()` superficial** — aceita `resumo` e `periodos` vazios.
3. **Regras de negócio no front** (`montarDescricoes`/`montarInsights`) — mudança de texto exige editar o HTML.
4. **Nomes/índices fixos** em `chaveHospital()`, `ativarRegressao()` e `linhaAgoraPlugin`.
5. **Sem indicador de "última atualização"**, embora o cache seja de 2 minutos.
6. **Sem testes automatizados** para service/controller.
7. **Segurança:** token do Jira exposto em conversa/arquivo versionado — rotacionar; `JIRA_*` podem sair do `.env.dev` do Node.
8. **Dependência externa:** o JSON Gold precisa ser gerado pela ETL Python; se o arquivo não existir no bucket, a tela fica no fallback/erro.

**Resolvido em 28/11/2026:** as variáveis AWS estavam vazias e o endpoint devolvia 500; com o preenchimento, voltou a 200 com dados reais. O `src` do `sessao.js` foi corrigido para `../js/sessao.js` e as escritas no DOM foram protegidas com `if` para permitir remover a saudação sem quebrar o carregamento dos dados.
