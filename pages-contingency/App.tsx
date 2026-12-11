import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity, BarChart3, Bell, BriefcaseBusiness, Building2, ChevronDown,
  CircleHelp, ClipboardList, FileCheck2, FilePlus2, FileText, LayoutDashboard,
  Menu, Package, Plus, Search, Settings, ShieldCheck, Trash2, Users, Wallet,
  X, RotateCcw, Download, CloudOff
} from "lucide-react";

type ModuleKey = "dashboard" | "customers" | "products" | "quotations" | "invoices" | "expenses" | "reports" | "settings";
type RecordItem = { id: string; name: string; detail: string; value: number; status: string; updatedAt: string };
type Store = Record<Exclude<ModuleKey, "dashboard" | "reports" | "settings">, RecordItem[]>;

const STORE_KEY = "orcamaster-contingency-v1";
const seed: Store = {
  customers: [
    { id: "CLI-001", name: "Construtora Horizonte", detail: "contato@horizonte.test", value: 0, status: "Ativo", updatedAt: "Hoje" },
    { id: "CLI-002", name: "Residencial das Palmeiras", detail: "financeiro@palmeiras.test", value: 0, status: "Ativo", updatedAt: "Ontem" },
    { id: "CLI-003", name: "Studio Linha & Forma", detail: "studio@linhaforma.test", value: 0, status: "Prospecto", updatedAt: "Esta semana" },
  ],
  products: [
    { id: "PRD-001", name: "Projeto arquitetônico", detail: "Serviço · por projeto", value: 4800, status: "Ativo", updatedAt: "Hoje" },
    { id: "PRD-002", name: "Consultoria técnica", detail: "Serviço · por hora", value: 250, status: "Ativo", updatedAt: "Ontem" },
  ],
  quotations: [
    { id: "ORC-2026-001", name: "Reforma residencial", detail: "Construtora Horizonte", value: 18500, status: "Enviado", updatedAt: "Hoje" },
    { id: "ORC-2026-002", name: "Projeto comercial", detail: "Studio Linha & Forma", value: 9200, status: "Em edição", updatedAt: "Ontem" },
  ],
  invoices: [
    { id: "FAT-2026-001", name: "Etapa 1 — Projeto", detail: "Construtora Horizonte", value: 6200, status: "Pendente", updatedAt: "Hoje" },
    { id: "FAT-2026-002", name: "Consultoria técnica", detail: "Residencial das Palmeiras", value: 1800, status: "Pago", updatedAt: "Esta semana" },
  ],
  expenses: [
    { id: "DES-001", name: "Licenças de software", detail: "Operacional", value: 389, status: "Pago", updatedAt: "Hoje" },
    { id: "DES-002", name: "Material de escritório", detail: "Administrativo", value: 245, status: "Pendente", updatedAt: "Ontem" },
  ],
};

const modules: { key: ModuleKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "Visão geral", icon: LayoutDashboard },
  { key: "customers", label: "Clientes", icon: Users },
  { key: "products", label: "Produtos e serviços", icon: Package },
  { key: "quotations", label: "Orçamentos", icon: ClipboardList },
  { key: "invoices", label: "Faturas", icon: FileText },
  { key: "expenses", label: "Despesas", icon: Wallet },
  { key: "reports", label: "Relatórios", icon: BarChart3 },
  { key: "settings", label: "Configurações", icon: Settings },
];

const labels: Record<Exclude<ModuleKey, "dashboard" | "reports" | "settings">, string> = {
  customers: "Clientes", products: "Produtos e serviços", quotations: "Orçamentos", invoices: "Faturas", expenses: "Despesas",
};
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function readStore(): Store {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) return { ...seed, ...JSON.parse(saved) };
  } catch { /* restaura os dados iniciais se o armazenamento estiver inválido */ }
  return seed;
}

export default function App() {
  const [store, setStore] = useState<Store>(readStore);
  const [active, setActive] = useState<ModuleKey>(() => location.hash.replace("#", "") as ModuleKey || "dashboard");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [draft, setDraft] = useState({ name: "", detail: "", value: "", status: "Em edição" });
  const [notice, setNotice] = useState("");

  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  }, [store]);

  useEffect(() => {
    const sync = () => {
      const key = location.hash.replace("#", "") as ModuleKey;
      setActive(modules.some(m => m.key === key) ? key : "dashboard");
    };
    addEventListener("hashchange", sync);
    if (!location.hash) location.hash = "dashboard";
    return () => removeEventListener("hashchange", sync);
  }, []);

  const allRecords = Object.values(store).flat();
  const total = (key: keyof Store) => store[key].reduce((sum, item) => sum + item.value, 0);
  const filtered = useMemo(() => {
    if (!["customers", "products", "quotations", "invoices", "expenses"].includes(active)) return [];
    const rows = store[active as keyof Store] ?? [];
    const term = query.toLocaleLowerCase("pt-BR");
    return rows.filter(row => [row.id, row.name, row.detail, row.status].some(v => v.toLocaleLowerCase("pt-BR").includes(term)));
  }, [active, query, store]);

  function createRecord(event: FormEvent) {
    event.preventDefault();
    if (!["customers", "products", "quotations", "invoices", "expenses"].includes(active) || !draft.name.trim()) return;
    const key = active as keyof Store;
    const prefix: Record<keyof Store, string> = { customers: "CLI", products: "PRD", quotations: "ORC", invoices: "FAT", expenses: "DES" };
    const item: RecordItem = {
      id: prefix[key] + "-" + String(Date.now()).slice(-6),
      name: draft.name.trim(), detail: draft.detail.trim() || "Registro de teste",
      value: Number(draft.value) || 0, status: draft.status, updatedAt: "Agora",
    };
    setStore(current => ({ ...current, [key]: [item, ...current[key]] }));
    setDraft({ name: "", detail: "", value: "", status: "Em edição" });
    setModal(false);
    setNotice("Registro salvo somente neste navegador.");
    setTimeout(() => setNotice(""), 3200);
  }

  function resetDemo() {
    if (!confirm("Restaurar os dados iniciais? Seus registros locais atuais serão substituídos.")) return;
    setStore(seed);
    setNotice("Dados de demonstração restaurados.");
    setTimeout(() => setNotice(""), 3200);
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = "orcamaster-contingencia-dados-locais.json"; link.click();
    URL.revokeObjectURL(url);
  }

  const currentModule = modules.find(m => m.key === active) ?? modules[0];
  const canCreate = ["customers", "products", "quotations", "invoices", "expenses"].includes(active);

  return <div className="app-shell">
    <div className="contingency-strip"><ShieldCheck size={15} /> AMBIENTE CONTINGENTE <span>·</span> DADOS LOCAIS DE TESTE <span className="strip-right"><CloudOff size={14}/> Sem conexão com produção</span></div>
    <aside className={mobileMenu ? "sidebar open" : "sidebar"}>
      <div className="brand"><div className="brand-mark">O</div><div><strong>orça<span>master</span></strong><small>GESTÃO INTELIGENTE</small></div><button className="icon-button close-menu" onClick={() => setMobileMenu(false)}><X/></button></div>
      <div className="workspace"><div className="workspace-icon"><Building2 size={18}/></div><div><strong>Minha empresa</strong><small>Ambiente de testes</small></div><ChevronDown size={15}/></div>
      <div className="nav-caption">ESPAÇO DE TRABALHO</div>
      <nav>{modules.map(item => { const Icon = item.icon; return <a key={item.key} href={"#" + item.key} className={active === item.key ? "nav-link active" : "nav-link"} onClick={() => setMobileMenu(false)}><Icon size={18}/><span>{item.label}</span>{item.key === "invoices" && <i className="nav-dot"/>}</a>; })}</nav>
      <div className="sidebar-bottom"><div className="help-card"><CircleHelp size={18}/><div><strong>Ambiente de testes</strong><small>As alterações ficam neste dispositivo.</small></div></div><div className="profile"><div className="avatar">AT</div><div><strong>Administrador de teste</strong><small>Perfil local</small></div><button className="icon-button" title="Configurações" onClick={() => location.hash = "settings"}><Settings size={17}/></button></div></div>
    </aside>
    {mobileMenu && <button className="scrim" aria-label="Fechar menu" onClick={() => setMobileMenu(false)}/>}
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-toggle" onClick={() => setMobileMenu(true)}><Menu/></button><span className="breadcrumb">OrçaMaster</span><span className="crumb-sep">/</span><strong>{currentModule.label}</strong></div><div className="topbar-actions"><div className="searchbox"><Search size={16}/><input placeholder="Buscar neste módulo..." value={query} onChange={e => setQuery(e.target.value)}/><kbd>⌘ K</kbd></div><button className="icon-button notification" title="Notificações"><Bell size={18}/><i/></button><div className="top-avatar">AT</div></div></header>
      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow">ORÇAMENTO E GESTÃO</div><h1>{active === "dashboard" ? "Visão geral" : currentModule.label}</h1><p>{active === "dashboard" ? "Acompanhe os indicadores e a atividade da sua empresa." : active === "settings" ? "Preferências deste ambiente isolado." : active === "reports" ? "Resumo financeiro calculado a partir dos dados locais." : "Gerencie seus registros no ambiente de testes."}</p></div>{canCreate && <button className="primary-button" onClick={() => setModal(true)}><Plus size={17}/> Novo registro</button>}</div>

        {active === "dashboard" && <>
          <div className="welcome-card"><div><span className="welcome-tag"><Activity size={13}/> PAINEL DE CONTROLE</span><h2>Bom trabalho. Vamos organizar o seu dia.</h2><p>Este é um espaço seguro para experimentar os módulos do OrçaMaster.</p></div><div className="welcome-art"><div className="art-ring ring-one"/><div className="art-ring ring-two"/><BriefcaseBusiness size={48}/></div></div>
          <div className="stats-grid">
            <Stat icon={Users} label="Clientes cadastrados" value={String(store.customers.length)} note="Base local de clientes"/>
            <Stat icon={ClipboardList} label="Orçamentos" value={String(store.quotations.length)} note={money(total("quotations")) + " em propostas"}/>
            <Stat icon={FileCheck2} label="Faturas emitidas" value={String(store.invoices.length)} note={money(total("invoices")) + " em documentos"}/>
            <Stat icon={Wallet} label="Despesas registradas" value={money(total("expenses"))} note={store.expenses.length + " lançamentos locais"}/>
          </div>
          <div className="content-grid"><section className="panel"><div className="panel-heading"><div><h3>Atividade recente</h3><p>Últimos registros do ambiente</p></div><button className="text-button" onClick={() => location.hash = "quotations"}>Ver orçamentos</button></div><div className="activity-list">{[...store.quotations, ...store.invoices, ...store.customers].slice(0,5).map(item => <div className="activity-row" key={item.id}><div className="activity-icon"><FileText size={17}/></div><div className="activity-info"><strong>{item.name}</strong><small>{item.id} · {item.updatedAt}</small></div><span className="status">{item.status}</span></div>)}</div></section><section className="panel quick-panel"><div className="panel-heading"><div><h3>Acesso rápido</h3><p>Comece uma nova atividade</p></div></div>{[["customers","Novo cliente",Users],["quotations","Criar orçamento",ClipboardList],["invoices","Registrar fatura",FileText],["expenses","Lançar despesa",Wallet]].map(([key,label,Icon]: any) => <a className="quick-link" href={"#" + key} key={key}><span><Icon size={17}/>{label}</span><Plus size={16}/></a>)}</section></div>
        </>}

        {canCreate && <section className="panel table-panel"><div className="panel-heading"><div><h3>{labels[active as keyof Store]}</h3><p>{filtered.length} registro(s) encontrado(s) · armazenamento local</p></div><div className="table-tools"><button className="icon-button" onClick={exportData} title="Exportar dados"><Download size={17}/></button></div></div><div className="table-wrap"><table><thead><tr><th>IDENTIFICAÇÃO</th><th>NOME</th><th>DETALHES</th><th>VALOR</th><th>STATUS</th><th></th></tr></thead><tbody>{filtered.map(item => <tr key={item.id}><td className="id-cell">{item.id}</td><td className="name-cell">{item.name}</td><td>{item.detail}</td><td className="value-cell">{item.value ? money(item.value) : "—"}</td><td><span className={"status " + item.status.toLowerCase().replaceAll(" ", "-")}>{item.status}</span></td><td><button className="icon-button delete-button" title="Excluir registro local" onClick={() => setStore(current => ({ ...current, [active]: current[active as keyof Store].filter(row => row.id !== item.id) }))}><Trash2 size={16}/></button></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state"><FilePlus2 size={28}/><strong>Nenhum registro encontrado</strong><span>Adicione um registro para começar.</span></div>}</div></section>}

        {active === "reports" && <div className="stats-grid report-stats"><Stat icon={ClipboardList} label="Total em orçamentos" value={money(total("quotations"))} note={store.quotations.length + " propostas"}/><Stat icon={FileText} label="Total em faturas" value={money(total("invoices"))} note={store.invoices.length + " faturas"}/><Stat icon={Wallet} label="Total de despesas" value={money(total("expenses"))} note={store.expenses.length + " lançamentos"}/><Stat icon={Activity} label="Saldo demonstrativo" value={money(total("invoices") - total("expenses"))} note="Faturas menos despesas"/></div>}
        {active === "settings" && <section className="panel settings-panel"><div className="settings-row"><div><h3>Dados deste navegador</h3><p>Os cadastros são gravados no armazenamento local deste dispositivo. Não são enviados a servidores.</p></div><button className="secondary-button" onClick={exportData}><Download size={16}/> Exportar JSON</button></div><div className="settings-row"><div><h3>Restaurar demonstração</h3><p>Substitui os registros atuais pelos dados iniciais de exemplo.</p></div><button className="danger-button" onClick={resetDemo}><RotateCcw size={16}/> Restaurar dados</button></div><div className="settings-row"><div><h3>Conectividade</h3><p>API, login real, pagamentos, e-mail e sincronização estão desativados nesta cópia.</p></div><span className="offline-pill"><CloudOff size={15}/> Isolado</span></div></section>}
      </div>
      <footer className="footer"><span>OrçaMaster · Ambiente Contingente</span><span>Versão experimental · Dados locais</span></footer>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(false); }}><form className="modal" onSubmit={createRecord}><div className="modal-heading"><div><span className="eyebrow">NOVO CADASTRO</span><h2>{canCreate ? "Adicionar registro" : "Novo registro"}</h2></div><button type="button" className="icon-button" onClick={() => setModal(false)}><X/></button></div><label>Nome ou título<input autoFocus required value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} placeholder="Digite um nome"/></label><label>Detalhes<input value={draft.detail} onChange={e => setDraft({ ...draft, detail: e.target.value })} placeholder="E-mail, cliente ou descrição"/></label><div className="form-row"><label>Valor (R$)<input type="number" min="0" step="0.01" value={draft.value} onChange={e => setDraft({ ...draft, value: e.target.value })} placeholder="0,00"/></label><label>Status<select value={draft.status} onChange={e => setDraft({ ...draft, status: e.target.value })}><option>Em edição</option><option>Ativo</option><option>Enviado</option><option>Pendente</option><option>Pago</option></select></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancelar</button><button className="primary-button" type="submit"><Plus size={16}/> Salvar localmente</button></div><p className="modal-footnote"><ShieldCheck size={13}/> Este cadastro não será enviado à aplicação principal.</p></form></div>}
    {notice && <div className="toast"><ShieldCheck size={16}/>{notice}</div>}
  </div>;
}

function Stat({ icon: Icon, label, value, note }: { icon: typeof Users; label: string; value: string; note: string }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={18}/></div></div><strong>{value}</strong><small>{note}</small></div>;
}
