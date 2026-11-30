# Especificação — Dashboard Histórico e Análises (MINT)

## 1. Contexto e Persona
- **Sistema:** MINT (Monitoring & Infrastructure Technology) — consoles de aquisição de raios X VMI Médica Apolo D.
- **Persona:** Helena Costa (Gestora).
- **Foco da tela:** Visão macro de ocorrências, MTTR (tempo médio de resolução), cumprimento de SLA (meta de 90 min / 1h 30min), comparativo entre períodos e projeção de ocorrências por hospital.
- **Regra geral:** Não introduzir métricas fora desse escopo (como contagem de terminais/componentes offline ou alertas técnicos de hardware) se elas não pertencerem ao domínio desta tela.

## 2. Significado e Responsabilidade de Cada Card

### KPI 1 — Resumo da operação (`#kpi-resumo-valor`, `#kpi-resumo-desc`)
- **Significado:** Síntese executiva do estado da operação no período analisado, combinando tendência de ocorrências, situação frente ao SLA e o hospital que exige maior atenção.

### KPI 2 — Status dos alertas (`#kpi-status-valor`, `#kpi-status-desc`)
- **Significado:** Quantidade total de ocorrências no período atual, variação percentual em relação ao período anterior, limite mensal de referência e unidade com maior concentração.

### KPI 3 — MTTR (`#kpi-mttr-valor`, `#kpi-mttr-desc`)
- **Significado:** Tempo médio de resolução das ocorrências no período, variação percentual em relação ao período anterior, meta de SLA (1h 30min) e hospital com maior tempo de resolução.

### Gráfico Principal — Evolução da Operação / Regressão Linear (`#graficoEvolucao`)
- **Modo padrão (`Evolução da Operação`):** Exibe ocorrências (barras), MTTR em minutos (linha) e meta de SLA (90 min, linha tracejada), com alternância entre `Mensal` e `Semanal`.
- **Modo regressão (`Regressão Linear - <Hospital>`):** Acionado ao clicar em `INVESTIGAR` ou ao alterar `#filtrar_hospital` (`Hospital São Donato`, `Hospital Barão de Lucena`, `Hospital Regional Norte`), exibindo histórico, linha de tendência e projeção para `Dez/2026 (Prev.)`.

### Card Lateral — Desempenho por Hospital (`.dash-lista`)
- **Significado:** Comparativo por unidade hospitalar contendo MTTR médio e total de ocorrências (e percentual de participação quando aplicável).

### Card Inferior — Insights e Próximos Passos
- **Significado:** Destaques acionáveis derivados dos indicadores e do desempenho por hospital, associados às tags `INVESTIGAR`, `ACOMPANHAR` e `MANTER`.

## 3. Regras para Modificação pelo Agente (OpenCode)
1. **Preservar layout, IDs e classes:** Não renomear IDs usados pela tela ou por `exportarPDF()` (`#kpi-resumo-valor`, `#kpi-resumo-desc`, `#kpi-status-valor`, `#kpi-status-desc`, `#kpi-mttr-valor`, `#kpi-mttr-desc`, `#titulo-grafico`, `#subtitulo-grafico`, `#filtrar_periodo`, `#filtrar_hospital`, `#btn-acao-grafico`, `#legenda-grafico`, `#graficoEvolucao`, `#hosp-sd-mttr`, `#hosp-sd-num`, `#hosp-bl-mttr`, `#hosp-bl-num`, `#hosp-rn-mttr`, `#hosp-rn-num`, `#insight-1-titulo`, `#insight-2-titulo`, `#insight-3-titulo`, `#comparacao`).
2. **Respeitar o contrato de dados:** Usar exatamente os campos retornados pela rota/consulta do banco; se algum campo ainda não existir no banco ou na ETL, deixar explícito ou manter fallback controlado sem inventar fórmulas arbitrárias.
3. **Manter `exportarPDF()` funcional:** Garantir que a exportação continue lendo os valores atualizados da tela e do gráfico ativo.
4. **Não alterar arquivos ou regras fora do pedido:** Aplicar modificações apenas nos arquivos necessários para a integração solicitada.
