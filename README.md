# AI Governance Hub
# 

Plataforma SaaS de governança, observabilidade e auditoria para agentes de Inteligência Artificial em ambientes corporativos.

> **Status atual:** protótipo visual (front-end) com dados fictícios. Não há backend, banco de dados ou persistência real implementados nesta fase. Este documento descreve tanto o que já está implementado quanto a arquitetura-alvo planejada para as próximas fases.

---

## 1. Visão geral

O AI Governance Hub centraliza a visibilidade sobre o uso corporativo de agentes de IA, permitindo que organizações monitorem custos, qualidade, desempenho, segurança e conformidade de forma unificada, através de um único painel multi-tenant.

O produto se dirige a organizações que operam múltiplos agentes de IA (suporte, vendas, jurídico, financeiro etc.) e precisam de controle operacional e auditoria sobre essas interações.

## 2. Escopo desta entrega

Esta fase entrega um **protótipo de interface** navegável, construído como um componente React único, com dados simulados (seed determinístico) representando um cenário corporativo plausível: 10 agentes, 5 departamentos, 14 dias de série histórica, 18 registros de auditoria e 6 alertas ativos.

O objetivo é validar identidade visual, arquitetura de informação e fluxo de navegação antes da implementação do backend.

### 2.1 Módulos implementados no protótipo

| Módulo | Descrição |
|---|---|
| **Dashboard Executivo** | KPIs consolidados (agentes ativos, requisições, custo, tokens, qualidade, latência, taxa de sucesso, alertas), série temporal de requisições/custo, custo por departamento, tabela de atividade recente. |
| **Agentes de IA** | Listagem em cards com modelo, departamento, responsável, status operacional, custo, taxa de erro, latência e índice de qualidade. Filtro por departamento. |
| **Observabilidade** | Métricas de throughput, latência p95, taxa de erro e disponibilidade; tabela de utilização por agente com indicador visual de atividade (sparkline). |
| **Financeiro** | Custo por departamento, custo por modelo (distribuição), tabela detalhada de custo por agente. |
| **Auditoria de Prompts** | Log de interações com usuário, agente, modelo, tokens, latência e sinalização de conteúdo sensível. Busca textual. |
| **Central de Alertas** | Lista de eventos classificados por severidade (crítico / alerta / aviso). |
| **Usuários** | Placeholder de módulo de gestão de perfis e permissões (não implementado). |

### 2.2 Fora do escopo desta entrega

- Autenticação real (login, OAuth Google/Microsoft, recuperação de senha, sessões).
- Persistência de dados (PostgreSQL) e cache (Redis).
- API backend (NestJS) e integrações com provedores de IA (OpenAI, Anthropic, Gemini, modelos internos).
- Isolamento multi-tenant real.
- Avaliação automática de qualidade via IA.
- Observabilidade de infraestrutura (Prometheus, Grafana, OpenTelemetry).
- Geração de relatórios exportáveis (PDF/Excel/CSV) — a interface expõe os pontos de entrada, sem lógica de exportação funcional.

## 3. Stack técnica

### 3.1 Implementado no protótipo

- **React** (componente funcional único, hooks `useState`/`useMemo`)
- **Recharts** — gráficos de área, barra e pizza
- **lucide-react** — iconografia
- **SVG customizado** — sparklines de atividade e gauges radiais de qualidade (elementos sem biblioteca externa, para controle fino de estilo)
- **Inter** (texto de interface) e **IBM Plex Mono** (dados numéricos/métricas), carregadas via Google Fonts
- Estilização via `style` inline com um sistema de tokens de cor centralizado (objeto `COLORS`)

### 3.2 Planejado (arquitetura-alvo)

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS, ShadCN/UI, React Query |
| Backend | Node.js, NestJS, TypeScript (Clean Architecture: módulos, serviços, DTOs, repositories) |
| Banco de dados | PostgreSQL |
| Cache / filas | Redis |
| Observabilidade de infraestrutura | Prometheus, Grafana, OpenTelemetry |
| Infraestrutura | Docker, Docker Compose, CI/CD, cloud-ready |

## 4. Sistema de design

A identidade visual segue referências de produtos enterprise (Stripe, Datadog, Grafana Cloud, Vercel, Linear, GitHub Enterprise), evitando qualquer aparência de template genérico.

**Paleta**

| Token | Hex | Uso |
|---|---|---|
| `graphite900` | `#14171C` | Sidebar, texto primário |
| `graphite700` / `graphite500` | `#3D424B` / `#6B7280` | Texto secundário e labels |
| `blue600` / `blue500` | `#2A55D6` / `#3D6AF0` | Ações, destaque, marca |
| `green600` | `#15804F` | Indicadores saudáveis / status operacional |
| `amber600` | `#AD6B0B` | Alertas de atenção |
| `red600` | `#C6323B` | Alertas críticos |
| `bg` / `surface` | `#F6F7F9` / `#FFFFFF` | Fundo da aplicação / cartões |

**Tipografia**

- **Inter** — interface, rótulos, textos corridos.
- **IBM Plex Mono** — todo dado numérico (custos, tokens, latência, contadores), reforçando a leitura de telemetria/observabilidade e diferenciando dado de rótulo.

**Elementos de assinatura**

- **Gauge radial de qualidade** (SVG) — anel de progresso com cor semântica (verde ≥ 85, âmbar ≥ 70, vermelho abaixo disso).
- **Sparkline de atividade** (SVG) — pulso de atividade recente por agente, usado tanto no dashboard quanto na tela de observabilidade.

## 5. Estrutura do arquivo

```
ai-governance-hub.jsx
├── Tokens de design (COLORS, FONT_IMPORT)
├── Geração de dados mock (seededRandom, buildMockData)
├── Primitivos de UI (StatusDot, Sparkline, GaugeRing, KpiCard, SectionHeader, Pill)
├── Views (DashboardView, AgentsView, ObservabilityView, FinanceView, AuditView, AlertsView)
└── App (shell: sidebar de navegação + topbar + roteamento de view via estado local)
```

Todo o protótipo está contido em um único componente `App`, sem dependências de roteamento externo — a navegação entre módulos é controlada por estado local (`useState`).

## 6. Como visualizar

Este arquivo é um artifact React autocontido, pensado para ser executado dentro do ambiente Claude (renderização automática) ou incorporado a um projeto React/Next.js existente com as dependências abaixo instaladas:

```bash
npm install recharts lucide-react
```

Para uso fora do ambiente Claude, envolva o componente exportado (`export default function App()`) em uma árvore React padrão (`ReactDOM.createRoot` ou uma página Next.js).

## 7. Dados simulados

Todos os valores são gerados por um gerador pseudoaleatório com seed fixo (`seededRandom(42)`), garantindo que o protótipo renderize sempre os mesmos números entre execuções — não há chamada de rede, API ou banco de dados envolvida.

## 8. Próximos passos sugeridos

1. Definição do schema de dados (organizações, usuários, departamentos, agentes, execuções, custos, alertas).
2. Implementação da API NestJS com autenticação, RBAC (Administrador / Gestor / Auditor / Usuário) e isolamento multi-tenant.
3. Substituição dos dados mock por consumo real via React Query.
4. Integração com provedores de IA (OpenAI, Anthropic, Gemini, modelos internos) para captura de métricas de uso.
5. Camada de observabilidade de infraestrutura (Prometheus/Grafana/OpenTelemetry) e pipeline de CI/CD.

## 9. Licença

Projeto interno — protótipo de demonstração. Definir licença antes de qualquer distribuição externa.
