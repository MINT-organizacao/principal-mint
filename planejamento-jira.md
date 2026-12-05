# Integração Jira → Dashboard MINT (via S3 Gold)

## 1. Status atual

- **Jira → ETL → S3 → Node:** o coletor Python busca os chamados e a ETL grava o JSON em:
  ```
  bucket-gold/jira/dashboard-gestor/empresa_<id>.json
  ```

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

## 3. O service explicado (`src/services/dashboardService.js`)

| Função                            | O que faz                                                                             |
|-----------------------------------|------------------------------------------------------------------------------------------------------------------|
| `obterCliente()`                  | Cria o `S3Client` uma única vez (lazy) com `region` e credenciais do `.env.dev`. `AWS_SESSION_TOKEN` é opcional. |
| `chaveS3(idEmpresa)`              | Monta o caminho do arquivo: `bucket-gold/jira/dashboard-gestor/empresa_<n>.json`. Usa `Number(idEmpresa)` para garantir que é número. |
| `validar(dados)`                  | Só confere se veio objeto, se `hospitais` é array e se `resumo` e `periodos` existem. Não valida campos internos.|
| `buscarDadosDashboard(idEmpresa)` | 1) faz `GetObject`; 2) converte o body para string; 4) `JSON.parse`; 5) valida.|

## 4. O que é esperado do JSON Gold

```js
{
  hospitais: [ { id, nome, ocorrencias, mttrMin, variacao } ],
  resumo: {
    metaSlaMin, totalOcorrencias,
    variacaoOcorrencias,         
    mttrMin, variacaoMttr,       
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

## 5. Fallback do controller

`dadosFallback()` devolve:
- `hospitais: []`;
- `resumo` com `metaSlaMin: 90`, totais e variações em `0` e nomes vazios;
- `periodos` Mensal (3 rótulos `—`) e Semanal (`Sem. 1` a `Sem. 4`) zerados;
- `regressao: {}`, `labelsRegressao: ["—","— (Prev.)"]`, `comparacao: "—"`.

Assim o front ainda consegue montar textos ("sem hospital identificado", "estável", etc.) em vez de quebrar.

## 6. Credenciais

- **Node:** precisa de `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN, `AWS_DEFAULT_REGION` e `NOME_BUCKET` no `.env.dev`.
