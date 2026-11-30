# Integração Jira → Dashboard MINT (via S3 Gold)

> Snapshot da arquitetura atual: **28/11/2026**.
> O Node **não consulta mais o Jira diretamente**. O `jiraModel.js` foi removido e substituído por `src/services/dashboardService.js`, que lê um JSON já processado pela ETL no bucket Gold.

## 1. Status atual

- **Jira → Node:** não existe mais. O `src/models/jiraModel.js` foi removido.
- **Jira → ETL → S3 → Node:** o coletor Python busca os chamados e a ETL grava o JSON em:
  ```
  bucket-gold/jira/dashboard-gestor/empresa_<id>.json
  ```
- `package.json` ganhou `@aws-sdk/client-s3` para ler esse objeto.
- `GET /dashboard/dados/:idEmpresa` hoje responde **200** com os dados reais do JSON Gold: 3 hospitais (Barão 20, Regional Norte 22, São Donato 60) e total **102**. Antes do preenchimento das variáveis AWS, respondia 500 `Region is missing`; isso foi resolvido em 28/11/2026.
- `npm test -- --runInBand` → 14/14, mas nenhum teste cobre o service S3.

## 2. Fluxo completo dos dados

```
API do Jira  →  coletor Python (bronze/silver/gold)  →  S3 (JSON Gold)
                                                          │
                                                          ▼
sessionStorage.ID_EMPRESA  →  /dashboard/dados/:idEmpresa  →  dashboardService
                                                          │
                                                          ▼
                                    controller → JSON → front (monta textos/cores)
```

O Gold envia **só números**. Quem monta frases, estado, cores e insights é o front (`montarDescricoes()` e `montarInsights()` em `dashboard.html`).

## 3. O que mudou em relação à versão anterior

| Antes (jiraModel.js)                                 | Agora (dashboardService.js)                                             |
|------------------------------------------------------|-------------------------------------------------------------------------|
| `fetch` direto na API do Jira                        | `GetObjectCommand` no S3 com AWS SDK                                    |
| JQL `project = SUP AND created >= startOfMonth(-6)`  | JQL fica no coletor Python, fora do Node                                |
| Cache de 10 min em `cacheChamados`                   | Cache de **2 min por empresa** em `cachePorEmpresa`                     |
| Node calculava MTTR, regressão, insights e textos    | ETL calcula os números; front calcula textos e insights                 |
| `JIRA_URL/EMAIL/TOKEN/PROJECT` no `.env.dev`         | `AWS_ACCESS_KEY_ID/SECRET/SESSION_TOKEN/DEFAULT_REGION` + `NOME_BUCKET` |
| Fallback do controller devolvia só parte do `resumo` | `dadosFallback()` devolve payload numérico completo (sem textos)        |

## 4. O service explicado (`src/services/dashboardService.js`)

| Função                            | O que faz, em palavras simples                                                                                   |
|-----------------------------------|------------------------------------------------------------------------------------------------------------------|
| `obterCliente()`                  | Cria o `S3Client` uma única vez (lazy) com `region` e credenciais do `.env.dev`. `AWS_SESSION_TOKEN` é opcional. |
| `chaveS3(idEmpresa)`              | Monta o caminho do arquivo: `bucket-gold/jira/dashboard-gestor/empresa_<n>.json`. Usa `Number(idEmpresa)` para garantir que é número. |
| `validar(dados)`                  | Só confere se veio objeto, se `hospitais` é array e se `resumo` e `periodos` existem. Não valida campos internos.|
| `buscarDadosDashboard(idEmpresa)` | 1) se o cache da empresa ainda vale, devolve; 2) senão, faz `GetObject`; 3) converte o body para string; 4) `JSON.parse`; 5) valida; 6) guarda no cache por 2 min; 7) em erro, apaga o cache e relança.                                                                          |

**Ponto fraco:** `obterCliente()` lança `Error: Region is missing` **de forma síncrona** quando `AWS_DEFAULT_REGION` está vazio. Como isso acontece antes da promise, o `.catch()` do controller não é acionado e o Express devolve 500. O `dadosFallback()` não chega a ser usado nesse caso.

## 5. Contrato esperado do JSON Gold

```js
{
  hospitais: [ { id, nome, ocorrencias, mttrMin, variacao } ],
  resumo: {
    metaSlaMin, limiteAlertas, totalOcorrencias,
    variacaoOcorrencias,          // absoluta, não percentual
    mttrMin, variacaoMttr,        // minutos
    hospitalMaiorOcorrencia, hospitalMaiorOcorrenciaTotal,
    hospitalMaiorMttr, hospitalMaiorMttrMin
  },
  periodos: {
    Mensal:  { labels, ocorrencias, mttr, metaSla },
    Semanal: { labels, ocorrencias, mttr, metaSla }
  },
  regressao: { "<id>": { dadosReais, linhaHistorico, linhaPredicao } },
  labelsRegressao: [ 4 rótulos ],
  comparacao: "Out/2026 e Nov/2026"
}
```

**Não vêm no JSON:** `estado`, `corEstado`, `detalheEstado`, `descricaoResumo`, `descricaoAlertas`, `descricaoMttr` e `insights`. O front cria todos com `montarDescricoes(resumo)` e `montarInsights(resumo)`.

## 6. Fallback do controller

`dadosFallback()` devolve:
- `hospitais: []`;
- `resumo` com `metaSlaMin: 90`, `limiteAlertas: 10`, totais e variações em `0` e nomes vazios;
- `periodos` Mensal (3 rótulos `—`) e Semanal (`Sem. 1` a `Sem. 4`) zerados;
- `regressao: {}`, `labelsRegressao: ["—","—","—","— (Prev.)"]`, `comparacao: "—"`.

Assim o front ainda consegue montar textos ("sem hospital identificado", "estável", etc.) em vez de quebrar. O problema é o erro síncrono descrito em §4.

## 7. Credenciais

- **Node:** precisa de `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN` (opcional), `AWS_DEFAULT_REGION` e `NOME_BUCKET` no `.env.dev`. Todas preenchidas em 28/11/2026 (região `us-east-1`, bucket `bucket-mint-teste`).
- **Jira:** `JIRA_URL`, `JIRA_EMAIL`, `JIRA_TOKEN` e `JIRA_PROJECT` ainda aparecem no `.env.dev`, mas **não são mais lidas pelo código Node**. Ficam no ambiente do coletor Python. Podem ser apagadas do `.env.dev`.
- ⚠️ O token do Jira foi exposto em conversa e em arquivo versionado: **rotacionar no Atlassian**.

## 8. Banco de dados

`src/database/script-bd.sql` foi corrigido em 27/11/2026: insere os 3 terminais (`E0:D5...` → São Donato, `5C:62...` → Barão de Lucena, `EC:91...` → Regional Norte), com FKs válidas em `equip_comp`. Foi validado em banco temporário e reaplicado no `db_mint` com backup prévio.

O `dashboardModel.js` continua existindo, mas hoje só atende `GET /dashboard/hospitais/:idEmpresa`; a tela pega os hospitais do próprio JSON Gold.

## 9. Validação

- Antes da migração (versão jiraModel), `GET /dashboard/dados/1` devolvia `200` com 102 ocorrências em Nov/2026 e 3 hospitais — esses números são **históricos**, não representam a consulta S3 atual.
- Com as variáveis AWS preenchidas: `200`, com `hospitais`, `resumo`, `periodos`, `regressao`, `labelsRegressao` e `comparacao` vindos do bucket. Antes do preenchimento, a mesma rota dava `500 Region is missing` em `obterCliente()` (`dashboardService.js:15`).
- Script do banco reaplicado: 3 equipamentos, 9 `equip_comp`, 8 `sla_regra`.
- `npm test` 14/14.

## 10. Limitações conhecidas

1. Erro síncrono do `S3Client` ainda impede o fallback **se** alguma variável AWS ficar vazia (foi o que gerou 500 antes de 28/11).
2. `validar()` é superficial: aceita `resumo`/`periodos` vazios.
3. Textos e regras agora vivem no front (`montarDescricoes`/`montarInsights`); qualquer mudança de regra exige alterar o HTML.
4. `chaveHospital()` e `ativarRegressao()` usam nomes fixos ("São Donato"); `linhaAgoraPlugin` usa índices 2 e 3.
5. Cache de 2 minutos sem indicador de "última atualização" na tela.
6. Sem testes automatizados para o service/fallback.
7. Token do Jira exposto — rotacionar.
8. S3/ETL Python é externo a este repositório Node; o JSON Gold precisa existir para a tela funcionar.
