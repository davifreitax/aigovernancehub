import React, { useState, useMemo } from "react";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import {
  LayoutDashboard, Bot, Activity, DollarSign, ScrollText, Bell,
  Users, Search, ChevronDown, ShieldAlert, TrendingUp, TrendingDown,
  Clock, Zap, CheckCircle2, AlertTriangle, XCircle, Filter, Download,
  ArrowUpRight, ArrowDownRight, Building2, Cpu, Radio,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Design tokens                                                       */
/* ------------------------------------------------------------------ */
const COLORS = {
  bg: "#F6F7F9",
  surface: "#FFFFFF",
  surfaceAlt: "#F0F2F5",
  border: "#E3E6EB",
  graphite900: "#14171C",
  graphite700: "#3D424B",
  graphite500: "#6B7280",
  graphite300: "#9CA3AF",
  blue600: "#2A55D6",
  blue500: "#3D6AF0",
  blue50: "#EAF0FE",
  green600: "#15804F",
  green50: "#E6F5EC",
  red600: "#C6323B",
  red50: "#FCEAEB",
  amber600: "#AD6B0B",
  amber50: "#FBF1DF",
};

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap');`;

/* ------------------------------------------------------------------ */
/* Mock data (deterministic, generated once)                           */
/* ------------------------------------------------------------------ */
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const DEPARTMENTS = ["Engenharia", "Suporte", "Vendas", "Jurídico", "Financeiro"];
const MODELS = ["Claude Sonnet 4.6", "Claude Opus 4.8", "GPT-4o", "Gemini 1.5 Pro", "Modelo Interno v2"];

function buildMockData() {
  const rnd = seededRandom(42);

  const agentNames = [
    "Assistente de Suporte N1", "Copiloto de Vendas", "Revisor de Contratos",
    "Analista Financeiro IA", "Bot de Onboarding", "Triagem de Tickets",
    "Gerador de Propostas", "Assistente de Código", "Monitor de Compliance",
    "Resumo de Reuniões",
  ];

  const statusPool = ["Operacional", "Operacional", "Operacional", "Degradado", "Inativo"];

  const agents = agentNames.map((name, i) => {
    const dept = DEPARTMENTS[i % DEPARTMENTS.length];
    const model = MODELS[Math.floor(rnd() * MODELS.length)];
    const status = statusPool[Math.floor(rnd() * statusPool.length)];
    const requests = Math.floor(2000 + rnd() * 48000);
    const tokens = Math.floor(requests * (80 + rnd() * 400));
    const cost = +(tokens * 0.000009 + rnd() * 40).toFixed(2);
    const quality = Math.floor(70 + rnd() * 29);
    const errorRate = +(rnd() * 4).toFixed(2);
    const latency = Math.floor(280 + rnd() * 900);
    const pulse = Array.from({ length: 16 }, () => 0.2 + rnd() * 0.8);
    return {
      id: `agt-${i + 1}`,
      name,
      dept,
      model,
      status,
      requests,
      tokens,
      cost,
      quality,
      errorRate,
      latency,
      owner: ["Marina Alves", "Rodrigo Nunes", "Camila Duarte", "Bruno Ferraz", "Ana Beatriz"][i % 5],
      created: `${2024 + (i % 2)}-0${(i % 9) + 1}-1${i % 9}`,
      pulse,
    };
  });

  // 14-day time series for requests / cost
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(2026, 6, 13 + i);
    const label = `${d.getDate()}/${d.getMonth() + 1}`;
    const requests = Math.floor(38000 + rnd() * 20000 + i * 900);
    const cost = +(requests * (0.014 + rnd() * 0.006)).toFixed(0);
    return { day: label, requests, cost };
  });

  const costByDept = DEPARTMENTS.map((dept) => ({
    dept,
    cost: agents.filter((a) => a.dept === dept).reduce((s, a) => s + a.cost, 0),
  }));

  const auditLog = Array.from({ length: 18 }, (_, i) => {
    const a = agents[i % agents.length];
    const users = ["j.silva", "m.alves", "r.nunes", "c.duarte", "b.ferraz", "a.beatriz"];
    const prompts = [
      "Resuma o contrato anexado e destaque cláusulas de rescisão.",
      "Qual o status do pedido #48213 para o cliente?",
      "Gere uma proposta comercial para o plano Enterprise.",
      "Traduza este ticket de suporte para inglês.",
      "Liste os riscos de compliance no processo X.",
      "Explique a variação de custos do último trimestre.",
    ];
    const hh = 8 + (i % 10);
    const mm = (i * 7) % 60;
    return {
      id: `log-${i + 1}`,
      time: `27/07 ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
      user: users[i % users.length],
      agent: a.name,
      model: a.model,
      tokens: Math.floor(300 + rnd() * 3200),
      latencyMs: Math.floor(250 + rnd() * 1400),
      prompt: prompts[i % prompts.length],
      flagged: rnd() > 0.85,
    };
  });

  const alerts = [
    { id: 1, sev: "critico", title: "Pico de custo acima do limite diário", detail: "Analista Financeiro IA excedeu o orçamento diário em 34%.", time: "há 12 min" },
    { id: 2, sev: "critico", title: "Possível exposição de dado sensível", detail: "Revisor de Contratos retornou trecho com CPF não mascarado.", time: "há 41 min" },
    { id: 3, sev: "alerta", title: "Taxa de erro acima do normal", detail: "Triagem de Tickets com 4.1% de erros nas últimas 2h.", time: "há 1h 10min" },
    { id: 4, sev: "alerta", title: "Latência elevada", detail: "Bot de Onboarding com p95 de 2.3s, acima do SLA.", time: "há 2h" },
    { id: 5, sev: "aviso", title: "Consumo de tokens anormal", detail: "Copiloto de Vendas com aumento de 58% no consumo diário.", time: "há 3h" },
    { id: 6, sev: "aviso", title: "Novo modelo detectado", detail: "Assistente de Código passou a utilizar Claude Opus 4.8.", time: "há 5h" },
  ];

  return { agents, days, costByDept, auditLog, alerts };
}

const DATA = buildMockData();

/* ------------------------------------------------------------------ */
/* Small primitives                                                     */
/* ------------------------------------------------------------------ */
function StatusDot({ status }) {
  const map = {
    Operacional: COLORS.green600,
    Degradado: COLORS.amber600,
    Inativo: COLORS.graphite300,
  };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <span style={{ width: 7, height: 7, borderRadius: 999, background: map[status] || COLORS.graphite300, display: "inline-block" }} />
      <span style={{ fontSize: 12.5, color: COLORS.graphite700, fontWeight: 500 }}>{status}</span>
    </span>
  );
}

function Sparkline({ values, color = COLORS.blue600, width = 84, height = 28 }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const step = width / (values.length - 1);
  const points = values.map((v, i) => `${i * step},${height - ((v - min) / range) * height}`).join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={(values.length - 1) * step} cy={height - ((values[values.length - 1] - min) / range) * height} r="2.2" fill={color} />
    </svg>
  );
}

function GaugeRing({ value, size = 56, stroke = 6 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value)) / 100;
  const color = value >= 85 ? COLORS.green600 : value >= 70 ? COLORS.amber600 : COLORS.red600;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={COLORS.surfaceAlt} strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${c * pct} ${c}`} strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle"
        style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: size * 0.27, fontWeight: 600, fill: COLORS.graphite900 }}>
        {value}
      </text>
    </svg>
  );
}

function KpiCard({ icon: Icon, label, value, delta, deltaGood, unit }) {
  const positive = deltaGood ? delta >= 0 : delta < 0;
  return (
    <div style={{
      background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10,
      padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10, minWidth: 0,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12, color: COLORS.graphite500, fontWeight: 600, letterSpacing: 0.2, textTransform: "uppercase" }}>{label}</span>
        <Icon size={15} color={COLORS.graphite300} />
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 23, fontWeight: 600, color: COLORS.graphite900 }}>{value}</span>
        {unit && <span style={{ fontSize: 12, color: COLORS.graphite500 }}>{unit}</span>}
      </div>
      {delta !== undefined && (
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, color: positive ? COLORS.green600 : COLORS.red600 }}>
          {delta >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {Math.abs(delta)}% vs. período anterior
        </div>
      )}
    </div>
  );
}

function SectionHeader({ title, subtitle, right }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: COLORS.graphite900, margin: 0, letterSpacing: -0.2 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 13, color: COLORS.graphite500, margin: "4px 0 0" }}>{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

function Pill({ children, tone = "neutral" }) {
  const tones = {
    neutral: { bg: COLORS.surfaceAlt, fg: COLORS.graphite700 },
    green: { bg: COLORS.green50, fg: COLORS.green600 },
    red: { bg: COLORS.red50, fg: COLORS.red600 },
    amber: { bg: COLORS.amber50, fg: COLORS.amber600 },
    blue: { bg: COLORS.blue50, fg: COLORS.blue600 },
  };
  const t = tones[tone];
  return (
    <span style={{
      background: t.bg, color: t.fg, fontSize: 11.5, fontWeight: 600, padding: "3px 9px",
      borderRadius: 999, letterSpacing: 0.1, whiteSpace: "nowrap",
    }}>
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Views                                                                */
/* ------------------------------------------------------------------ */
function DashboardView() {
  const totalRequests = DATA.agents.reduce((s, a) => s + a.requests, 0);
  const totalCost = DATA.agents.reduce((s, a) => s + a.cost, 0);
  const totalTokens = DATA.agents.reduce((s, a) => s + a.tokens, 0);
  const avgQuality = Math.round(DATA.agents.reduce((s, a) => s + a.quality, 0) / DATA.agents.length);

  return (
    <div>
      <SectionHeader
        title="Dashboard Executivo"
        subtitle="Visão consolidada de todos os agentes de IA da organização"
        right={<Pill tone="blue">Últimos 14 dias</Pill>}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 14 }}>
        <KpiCard icon={Bot} label="Agentes Ativos" value={DATA.agents.filter(a => a.status !== "Inativo").length} delta={8} deltaGood />
        <KpiCard icon={Zap} label="Requisições (14d)" value={(totalRequests / 1000).toFixed(1) + "k"} delta={12} deltaGood />
        <KpiCard icon={DollarSign} label="Custo do Mês" value={"R$ " + totalCost.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} delta={5} deltaGood={false} />
        <KpiCard icon={ShieldAlert} label="Alertas Ativos" value={DATA.alerts.length} delta={-2} deltaGood={false} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 22 }}>
        <KpiCard icon={Cpu} label="Tokens Consumidos" value={(totalTokens / 1_000_000).toFixed(2) + "M"} />
        <KpiCard icon={CheckCircle2} label="Índice de Qualidade" value={avgQuality} unit="/ 100" />
        <KpiCard icon={Clock} label="Latência Média" value={Math.round(DATA.agents.reduce((s, a) => s + a.latency, 0) / DATA.agents.length)} unit="ms" />
        <KpiCard icon={Activity} label="Taxa de Sucesso" value={(100 - (DATA.agents.reduce((s, a) => s + a.errorRate, 0) / DATA.agents.length)).toFixed(1)} unit="%" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 14, marginBottom: 14 }}>
        <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "18px 18px 6px" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.graphite900, marginBottom: 12 }}>Requisições e custo diário</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={DATA.days} margin={{ left: -18, right: 6 }}>
              <defs>
                <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.blue500} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={COLORS.blue500} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={COLORS.border} vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: COLORS.graphite500 }} axisLine={{ stroke: COLORS.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: COLORS.graphite500 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: `1px solid ${COLORS.border}` }} />
              <Area type="monotone" dataKey="requests" stroke={COLORS.blue600} fill="url(#reqGrad)" strokeWidth={2} name="Requisições" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "18px 18px 6px" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.graphite900, marginBottom: 12 }}>Custo por departamento</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={DATA.costByDept} margin={{ left: -18, right: 6 }}>
              <CartesianGrid stroke={COLORS.border} vertical={false} />
              <XAxis dataKey="dept" tick={{ fontSize: 10.5, fill: COLORS.graphite500 }} axisLine={{ stroke: COLORS.border }} tickLine={false} interval={0} angle={-12} textAnchor="end" height={40} />
              <YAxis tick={{ fontSize: 11, fill: COLORS.graphite500 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: `1px solid ${COLORS.border}` }} formatter={(v) => "R$ " + v.toFixed(0)} />
              <Bar dataKey="cost" fill={COLORS.blue600} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: "hidden" }}>
        <div style={{ padding: "14px 18px", borderBottom: `1px solid ${COLORS.border}`, fontSize: 13, fontWeight: 700, color: COLORS.graphite900 }}>
          Atividade recente por agente
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Agente", "Departamento", "Status", "Atividade (14d)", "Qualidade"].map((h) => (
                <th key={h} style={{ textAlign: "left", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.3, color: COLORS.graphite500, padding: "10px 18px", fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DATA.agents.slice(0, 6).map((a) => (
              <tr key={a.id} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "10px 18px", fontSize: 13, fontWeight: 600, color: COLORS.graphite900 }}>{a.name}</td>
                <td style={{ padding: "10px 18px", fontSize: 13, color: COLORS.graphite700 }}>{a.dept}</td>
                <td style={{ padding: "10px 18px" }}><StatusDot status={a.status} /></td>
                <td style={{ padding: "10px 18px" }}><Sparkline values={a.pulse} color={a.status === "Degradado" ? COLORS.amber600 : COLORS.blue600} /></td>
                <td style={{ padding: "10px 18px" }}><GaugeRing value={a.quality} size={40} stroke={4} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AgentsView() {
  const [deptFilter, setDeptFilter] = useState("Todos");
  const filtered = deptFilter === "Todos" ? DATA.agents : DATA.agents.filter((a) => a.dept === deptFilter);

  return (
    <div>
      <SectionHeader
        title="Agentes de IA"
        subtitle={`${DATA.agents.length} agentes cadastrados na organização`}
        right={
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}
              style={{ border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "7px 10px", fontSize: 12.5, color: COLORS.graphite700, background: COLORS.surface }}>
              <option>Todos</option>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
        }
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
        {filtered.map((a) => (
          <div key={a.id} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: COLORS.graphite900 }}>{a.name}</div>
                <div style={{ fontSize: 12, color: COLORS.graphite500, marginTop: 2 }}>{a.dept} · responsável: {a.owner}</div>
              </div>
              <GaugeRing value={a.quality} />
            </div>
            <div style={{ display: "flex", gap: 8, margin: "10px 0 12px", flexWrap: "wrap" }}>
              <Pill tone="blue">{a.model}</Pill>
              <Pill tone={a.status === "Operacional" ? "green" : a.status === "Degradado" ? "amber" : "neutral"}>{a.status}</Pill>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, fontFamily: "'IBM Plex Mono', monospace" }}>
              {[
                ["Requisições", (a.requests / 1000).toFixed(1) + "k"],
                ["Custo", "R$ " + a.cost.toFixed(0)],
                ["Erro", a.errorRate + "%"],
                ["Latência", a.latency + "ms"],
              ].map(([label, val]) => (
                <div key={label}>
                  <div style={{ fontSize: 10.5, color: COLORS.graphite500, fontFamily: "Inter, sans-serif", textTransform: "uppercase", letterSpacing: 0.3 }}>{label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.graphite900 }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ObservabilityView() {
  return (
    <div>
      <SectionHeader title="Observabilidade" subtitle="Métricas de desempenho em tempo real dos agentes" right={<Pill tone="green">● ao vivo (simulado)</Pill>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 18 }}>
        <KpiCard icon={Zap} label="Throughput" value="182" unit="req/min" delta={6} deltaGood />
        <KpiCard icon={Clock} label="Latência p95" value="1.4" unit="s" delta={-3} deltaGood />
        <KpiCard icon={AlertTriangle} label="Taxa de Erro" value="1.8" unit="%" delta={9} deltaGood={false} />
        <KpiCard icon={Activity} label="Disponibilidade" value="99.94" unit="%" delta={0.02} deltaGood />
      </div>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: "hidden" }}>
        <div style={{ padding: "14px 18px", borderBottom: `1px solid ${COLORS.border}`, fontSize: 13, fontWeight: 700, color: COLORS.graphite900 }}>
          Utilização por agente
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Agente", "Requisições", "Tokens", "Latência", "Erro", "Pulso de atividade"].map((h) => (
                <th key={h} style={{ textAlign: "left", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.3, color: COLORS.graphite500, padding: "10px 18px", fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DATA.agents.map((a) => (
              <tr key={a.id} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "10px 18px", fontSize: 13, fontWeight: 600, color: COLORS.graphite900 }}>{a.name}</td>
                <td style={{ padding: "10px 18px", fontSize: 13, fontFamily: "'IBM Plex Mono', monospace", color: COLORS.graphite700 }}>{a.requests.toLocaleString("pt-BR")}</td>
                <td style={{ padding: "10px 18px", fontSize: 13, fontFamily: "'IBM Plex Mono', monospace", color: COLORS.graphite700 }}>{(a.tokens / 1000).toFixed(0)}k</td>
                <td style={{ padding: "10px 18px", fontSize: 13, fontFamily: "'IBM Plex Mono', monospace", color: COLORS.graphite700 }}>{a.latency}ms</td>
                <td style={{ padding: "10px 18px", fontSize: 13, fontFamily: "'IBM Plex Mono', monospace", color: a.errorRate > 2.5 ? COLORS.red600 : COLORS.graphite700 }}>{a.errorRate}%</td>
                <td style={{ padding: "10px 18px" }}><Sparkline values={a.pulse} color={a.status === "Degradado" ? COLORS.amber600 : COLORS.blue600} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const PIE_COLORS = [COLORS.blue600, COLORS.green600, COLORS.amber600, COLORS.red600, COLORS.graphite500];

function FinanceView() {
  const byModel = useMemo(() => {
    const map = {};
    DATA.agents.forEach((a) => { map[a.model] = (map[a.model] || 0) + a.cost; });
    return Object.entries(map).map(([model, cost]) => ({ model, cost: +cost.toFixed(0) }));
  }, []);

  return (
    <div>
      <SectionHeader title="Gestão Financeira" subtitle="Custos consolidados por agente, modelo e departamento" right={
        <button style={{ display: "flex", alignItems: "center", gap: 6, border: `1px solid ${COLORS.border}`, background: COLORS.surface, borderRadius: 8, padding: "7px 12px", fontSize: 12.5, fontWeight: 600, color: COLORS.graphite700, cursor: "pointer" }}>
          <Download size={13} /> Exportar
        </button>
      } />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "18px 18px 6px" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.graphite900, marginBottom: 12 }}>Custo por departamento</div>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={DATA.costByDept} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid stroke={COLORS.border} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: COLORS.graphite500 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="dept" tick={{ fontSize: 11.5, fill: COLORS.graphite700 }} axisLine={false} tickLine={false} width={90} />
              <Tooltip formatter={(v) => "R$ " + v.toFixed(0)} contentStyle={{ fontSize: 12, borderRadius: 8, border: `1px solid ${COLORS.border}` }} />
              <Bar dataKey="cost" fill={COLORS.blue600} radius={[0, 4, 4, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "18px 18px 6px" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.graphite900, marginBottom: 12 }}>Custo por modelo</div>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie data={byModel} dataKey="cost" nameKey="model" innerRadius={48} outerRadius={78} paddingAngle={2}>
                {byModel.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => "R$ " + v.toFixed(0)} contentStyle={{ fontSize: 12, borderRadius: 8, border: `1px solid ${COLORS.border}` }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginTop: -8, paddingBottom: 12 }}>
            {byModel.map((m, i) => (
              <div key={m.model} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: COLORS.graphite700 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length] }} />
                {m.model}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: "hidden" }}>
        <div style={{ padding: "14px 18px", borderBottom: `1px solid ${COLORS.border}`, fontSize: 13, fontWeight: 700, color: COLORS.graphite900 }}>Custo por agente</div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Agente", "Modelo", "Departamento", "Tokens", "Custo (R$)"].map((h) => (
                <th key={h} style={{ textAlign: "left", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.3, color: COLORS.graphite500, padding: "10px 18px", fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...DATA.agents].sort((a, b) => b.cost - a.cost).map((a) => (
              <tr key={a.id} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "10px 18px", fontSize: 13, fontWeight: 600, color: COLORS.graphite900 }}>{a.name}</td>
                <td style={{ padding: "10px 18px", fontSize: 12.5, color: COLORS.graphite700 }}>{a.model}</td>
                <td style={{ padding: "10px 18px", fontSize: 12.5, color: COLORS.graphite700 }}>{a.dept}</td>
                <td style={{ padding: "10px 18px", fontSize: 13, fontFamily: "'IBM Plex Mono', monospace", color: COLORS.graphite700 }}>{(a.tokens / 1000).toFixed(0)}k</td>
                <td style={{ padding: "10px 18px", fontSize: 13, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, color: COLORS.graphite900 }}>R$ {a.cost.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AuditView() {
  const [q, setQ] = useState("");
  const filtered = DATA.auditLog.filter((l) =>
    (l.agent + l.user + l.prompt).toLowerCase().includes(q.toLowerCase())
  );
  return (
    <div>
      <SectionHeader title="Auditoria de Prompts" subtitle="Registro completo de interações com agentes de IA" />
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <div style={{ flex: 1, position: "relative" }}>
          <Search size={14} color={COLORS.graphite300} style={{ position: "absolute", left: 12, top: 10 }} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por agente, usuário ou conteúdo do prompt..."
            style={{ width: "100%", padding: "9px 12px 9px 34px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13, boxSizing: "border-box", background: COLORS.surface }} />
        </div>
        <button style={{ display: "flex", alignItems: "center", gap: 6, border: `1px solid ${COLORS.border}`, background: COLORS.surface, borderRadius: 8, padding: "0 12px", fontSize: 12.5, fontWeight: 600, color: COLORS.graphite700, cursor: "pointer" }}>
          <Filter size={13} /> Filtros
        </button>
        <button style={{ display: "flex", alignItems: "center", gap: 6, border: `1px solid ${COLORS.border}`, background: COLORS.surface, borderRadius: 8, padding: "0 12px", fontSize: 12.5, fontWeight: 600, color: COLORS.graphite700, cursor: "pointer" }}>
          <Download size={13} /> Exportar
        </button>
      </div>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Horário", "Usuário", "Agente", "Modelo", "Prompt", "Tokens", "Latência", ""].map((h) => (
                <th key={h} style={{ textAlign: "left", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.3, color: COLORS.graphite500, padding: "10px 16px", fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "9px 16px", fontSize: 12, fontFamily: "'IBM Plex Mono', monospace", color: COLORS.graphite500, whiteSpace: "nowrap" }}>{l.time}</td>
                <td style={{ padding: "9px 16px", fontSize: 12.5, color: COLORS.graphite700, whiteSpace: "nowrap" }}>{l.user}</td>
                <td style={{ padding: "9px 16px", fontSize: 12.5, fontWeight: 600, color: COLORS.graphite900, whiteSpace: "nowrap" }}>{l.agent}</td>
                <td style={{ padding: "9px 16px", fontSize: 12, color: COLORS.graphite500, whiteSpace: "nowrap" }}>{l.model}</td>
                <td style={{ padding: "9px 16px", fontSize: 12.5, color: COLORS.graphite700, maxWidth: 260 }}>{l.prompt}</td>
                <td style={{ padding: "9px 16px", fontSize: 12, fontFamily: "'IBM Plex Mono', monospace", color: COLORS.graphite700 }}>{l.tokens}</td>
                <td style={{ padding: "9px 16px", fontSize: 12, fontFamily: "'IBM Plex Mono', monospace", color: COLORS.graphite700 }}>{l.latencyMs}ms</td>
                <td style={{ padding: "9px 16px" }}>{l.flagged && <Pill tone="red">Sinalizado</Pill>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AlertsView() {
  const sevMeta = {
    critico: { tone: "red", icon: XCircle, label: "Crítico" },
    alerta: { tone: "amber", icon: AlertTriangle, label: "Alerta" },
    aviso: { tone: "blue", icon: Bell, label: "Aviso" },
  };
  return (
    <div>
      <SectionHeader title="Central de Alertas" subtitle="Eventos que exigem atenção operacional ou de segurança" />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {DATA.alerts.map((al) => {
          const meta = sevMeta[al.sev];
          const Icon = meta.icon;
          return (
            <div key={al.id} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 14, display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: meta.tone === "red" ? COLORS.red50 : meta.tone === "amber" ? COLORS.amber50 : COLORS.blue50, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={15} color={meta.tone === "red" ? COLORS.red600 : meta.tone === "amber" ? COLORS.amber600 : COLORS.blue600} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: COLORS.graphite900 }}>{al.title}</span>
                  <Pill tone={meta.tone}>{meta.label}</Pill>
                </div>
                <div style={{ fontSize: 12.5, color: COLORS.graphite500, marginTop: 3 }}>{al.detail}</div>
              </div>
              <div style={{ fontSize: 11.5, color: COLORS.graphite300, whiteSpace: "nowrap" }}>{al.time}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shell                                                                */
/* ------------------------------------------------------------------ */
const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "agents", label: "Agentes de IA", icon: Bot },
  { key: "observability", label: "Observabilidade", icon: Radio },
  { key: "finance", label: "Financeiro", icon: DollarSign },
  { key: "audit", label: "Auditoria", icon: ScrollText },
  { key: "alerts", label: "Alertas", icon: Bell },
  { key: "users", label: "Usuários", icon: Users },
];

export default function App() {
  const [view, setView] = useState("dashboard");

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: COLORS.bg, minHeight: "100vh", color: COLORS.graphite900, display: "flex" }}>
      <style>{FONT_IMPORT}</style>

      {/* Sidebar */}
      <div style={{ width: 224, background: COLORS.graphite900, flexShrink: 0, display: "flex", flexDirection: "column", padding: "18px 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 10px 22px" }}>
          <div style={{ width: 26, height: 26, borderRadius: 7, background: COLORS.blue600, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ShieldAlert size={14} color="#fff" />
          </div>
          <span style={{ fontSize: 13.5, fontWeight: 700, color: "#fff", letterSpacing: -0.1 }}>AI Governance Hub</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 8, background: "rgba(255,255,255,0.05)", marginBottom: 18, cursor: "pointer" }}>
          <Building2 size={14} color="#9CA3AF" />
          <span style={{ fontSize: 12.5, color: "#D1D5DB", fontWeight: 500, flex: 1 }}>Grupo Meridian S.A.</span>
          <ChevronDown size={13} color="#6B7280" />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {NAV.map((n) => {
            const active = view === n.key;
            const Icon = n.icon;
            return (
              <button key={n.key} onClick={() => setView(n.key)}
                style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 7,
                  border: "none", background: active ? "rgba(61,106,240,0.18)" : "transparent",
                  color: active ? "#EAF0FE" : "#9CA3AF", fontSize: 13, fontWeight: active ? 600 : 500,
                  cursor: "pointer", textAlign: "left", width: "100%",
                }}>
                <Icon size={15} />
                {n.label}
                {n.key === "alerts" && <span style={{ marginLeft: "auto", background: COLORS.red600, color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 999, padding: "1px 6px" }}>{DATA.alerts.length}</span>}
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 8, padding: "10px", borderRadius: 8 }}>
          <div style={{ width: 26, height: 26, borderRadius: 999, background: COLORS.blue500, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#fff" }}>MA</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#fff" }}>Marina Alves</div>
            <div style={{ fontSize: 10.5, color: "#6B7280" }}>Administradora</div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <div style={{ height: 54, borderBottom: `1px solid ${COLORS.border}`, background: COLORS.surface, display: "flex", alignItems: "center", padding: "0 22px", gap: 14 }}>
          <div style={{ flex: 1, maxWidth: 380, position: "relative" }}>
            <Search size={13} color={COLORS.graphite300} style={{ position: "absolute", left: 10, top: 9 }} />
            <input placeholder="Buscar agentes, usuários, logs..." style={{ width: "100%", padding: "7px 10px 7px 30px", borderRadius: 7, border: `1px solid ${COLORS.border}`, fontSize: 12.5, boxSizing: "border-box", background: COLORS.surfaceAlt }} />
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14 }}>
            <Pill tone="green">Todos os sistemas operacionais</Pill>
            <Bell size={16} color={COLORS.graphite500} style={{ cursor: "pointer" }} />
          </div>
        </div>
        <div style={{ padding: "22px 26px", overflowY: "auto" }}>
          {view === "dashboard" && <DashboardView />}
          {view === "agents" && <AgentsView />}
          {view === "observability" && <ObservabilityView />}
          {view === "finance" && <FinanceView />}
          {view === "audit" && <AuditView />}
          {view === "alerts" && <AlertsView />}
          {view === "users" && (
            <div>
              <SectionHeader title="Usuários" subtitle="Gestão de perfis e permissões de acesso" />
              <p style={{ fontSize: 13, color: COLORS.graphite500 }}>Módulo de gestão de usuários — protótipo não incluído nesta visualização.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
