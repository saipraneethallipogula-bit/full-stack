import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpRight, Check, CheckCircle2, Circle, Clock3, Command, Filter, ListTodo, LoaderCircle, Plus, Search, Sparkles, Trash2, X } from "lucide-react";

const API = "/api";
const emptyForm = { title: "", description: "", status: "todo", priority: "medium", due_date: "" };
async function api(path, options = {}) {
  const response = await fetch(API + path, { ...options, headers: { "Content-Type": "application/json", ...options.headers } });
  if (!response.ok) { const payload = await response.json().catch(() => ({})); throw new Error(payload.error || "Request failed (" + response.status + ")"); }
  return response.status === 204 ? null : response.json();
}
function StatCard({ label, value, caption, icon: Icon, tone }) {
  return <article className="stat-card"><div className={"stat-icon " + tone}><Icon size={19}/></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{caption}</small></div><ArrowUpRight className="stat-arrow" size={17}/></article>;
}
function TaskForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || emptyForm);
  const [error, setError] = useState("");
  const change = (key, value) => setForm(current => ({ ...current, [key]: value }));
  async function submit(event) { event.preventDefault(); if (!form.title.trim()) return setError("A title is required."); setError(""); try { await onSave({ ...form, due_date: form.due_date || null }); } catch (err) { setError(err.message); } }
  return <form className="task-form" onSubmit={submit}>
    <div className="form-heading"><div><span className="eyebrow">TASK DETAILS</span><h3>{initial?.id ? "Edit task" : "Create a task"}</h3></div><button type="button" className="icon-button" onClick={onCancel}><X size={18}/></button></div>
    <label>Task title<input autoFocus maxLength="120" value={form.title} onChange={e => change("title", e.target.value)} placeholder="What needs to get done?"/></label>
    <label>Description <span className="optional">· optional</span><textarea rows="3" maxLength="1000" value={form.description} onChange={e => change("description", e.target.value)} placeholder="Add a few useful details..."/></label>
    <div className="form-grid"><label>Priority<select value={form.priority} onChange={e => change("priority", e.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label>Status<select value={form.status} onChange={e => change("status", e.target.value)}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Completed</option></select></label></div>
    <label>Due date <span className="optional">· optional</span><input type="date" value={form.due_date || ""} onChange={e => change("due_date", e.target.value)}/></label>
    {error && <p className="form-error">{error}</p>}<div className="form-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? "Saving..." : initial?.id ? "Save changes" : "Create task"}</button></div>
  </form>;
}
function TaskRow({ task, onEdit, onDelete, onStatus }) {
  const overdue = task.due_date && task.due_date < new Date().toISOString().slice(0,10) && task.status !== "done";
  return <article className={"task-row " + (task.status === "done" ? "is-done" : "")}>
    <button className={"complete-button " + (task.status === "done" ? "completed" : "")} onClick={() => onStatus(task)} aria-label="Toggle completion">{task.status === "done" ? <Check size={15}/> : <Circle size={19}/>}</button>
    <button className="task-main" onClick={() => onEdit(task)}><span className="task-title">{task.title}</span>{task.description && <span className="task-description">{task.description}</span>}<span className="task-meta"><span className={"priority-dot priority-" + task.priority}></span>{task.priority} priority{task.due_date && <span className={overdue ? "due overdue" : "due"}><Clock3 size={12}/>{overdue ? "Overdue · " : ""}{new Date(task.due_date + "T00:00:00").toLocaleDateString("en",{month:"short",day:"numeric"})}</span>}</span></button>
    <span className={"status-pill status-" + task.status}>{task.status === "in-progress" ? "In progress" : task.status === "done" ? "Done" : "To do"}</span><button className="icon-button delete-button" onClick={() => onDelete(task)} aria-label={"Delete " + task.title}><Trash2 size={16}/></button>
  </article>;
}
export default function App() {
  const [tasks,setTasks]=useState([]), [stats,setStats]=useState({total:0,todo:0,inProgress:0,done:0,highPriority:0});
  const [filter,setFilter]=useState("all"), [search,setSearch]=useState(""), [formOpen,setFormOpen]=useState(false), [editing,setEditing]=useState(null);
  const [loading,setLoading]=useState(true), [saving,setSaving]=useState(false), [error,setError]=useState(""), [apiOnline,setApiOnline]=useState(false);
  const load=useCallback(async()=>{setError("");try{const [t,s,h]=await Promise.all([api("/tasks"),api("/tasks/stats"),api("/health")]);setTasks(t.data);setStats(s.data);setApiOnline(h.status==="ok");}catch(err){setError(err.message);setApiOnline(false);}finally{setLoading(false);}},[]);
  useEffect(()=>{load();},[load]);
  const visibleTasks=useMemo(()=>tasks.filter(task=>{const match=filter==="all"||task.status===filter, term=search.trim().toLowerCase();return match&&(!term||task.title.toLowerCase().includes(term)||task.description.toLowerCase().includes(term));}),[tasks,filter,search]);
  async function saveTask(data){setSaving(true);try{if(editing)await api("/tasks/"+editing.id,{method:"PATCH",body:JSON.stringify(data)});else await api("/tasks",{method:"POST",body:JSON.stringify(data)});setFormOpen(false);setEditing(null);await load();}finally{setSaving(false);}}
  async function toggleTask(task){try{await api("/tasks/"+task.id,{method:"PATCH",body:JSON.stringify({status:task.status==="done"?"todo":"done"})});await load();}catch(err){setError(err.message);}}
  async function deleteTask(task){if(!window.confirm('Delete "'+task.title+'"?'))return;try{await api("/tasks/"+task.id,{method:"DELETE"});await load();}catch(err){setError(err.message);}}
  return <div className="app-shell">
    <aside className="sidebar"><a className="brand" href="#"><span className="brand-mark"><Command size={20}/></span><span>taskflow<span className="brand-period">.</span></span></a><div className="workspace-label">WORKSPACE</div><div className="workspace-card"><div className="workspace-avatar">S</div><div><strong>My workspace</strong><small>Personal space</small></div><span className="workspace-chevron">⌄</span></div><div className="nav-label">MENU</div><button className="nav-item active"><ListTodo size={18}/>My tasks<span className="nav-count">{stats.total}</span></button><div className="sidebar-bottom"><div className="upgrade-card"><Sparkles size={17}/><strong>Make space for focus.</strong><p>Small steps add up to meaningful progress.</p></div><div className="profile"><div className="profile-avatar">SP</div><div><strong>Personal account</strong><small>Free workspace</small></div><span className="online-dot"/></div></div></aside>
    <main className="main-content"><header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>My tasks</strong></div><div className="topbar-right"><span className={"connection "+(apiOnline?"connected":"disconnected")}><span/>{apiOnline?"API connected":"API offline"}</span><div className="top-avatar">SP</div></div></header>
      <section className="page-content"><div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR PERSONAL WORKSPACE</div><h1>Make today <span>count.</span></h1><p className="page-subtitle">A little progress each day adds up to big results.</p></div><button className="button button-primary create-button" onClick={()=>{setEditing(null);setFormOpen(true);}}><Plus size={17}/>New task</button></div>
      {error&&<div className="alert"><Activity size={17}/><span>{error}. Check that the backend is running on port 5000.</span><button onClick={load}>Retry</button></div>}
      <div className="stats-grid"><StatCard label="Total tasks" value={stats.total} caption="Across your workspace" icon={ListTodo} tone="violet"/><StatCard label="In progress" value={stats.inProgress} caption="Work in motion" icon={Activity} tone="blue"/><StatCard label="Completed" value={stats.done} caption={stats.total?Math.round(stats.done/stats.total*100)+"% completion rate":"Ready when you are"} icon={CheckCircle2} tone="green"/><StatCard label="High priority" value={stats.highPriority} caption="Needs your attention" icon={ArrowUpRight} tone="orange"/></div>
      <section className="tasks-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR WORK, ORGANIZED</span><h2>Task overview <span className="task-total">{visibleTasks.length}</span></h2></div><div className="panel-tools"><label className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks..."/></label><Filter size={16} className="filter-icon"/></div></div>
      <div className="filter-tabs">{[["all","All tasks"],["todo","To do"],["in-progress","In progress"],["done","Completed"]].map(([key,label])=><button key={key} className={"filter-tab "+(filter===key?"selected":"")} onClick={()=>setFilter(key)}>{label}{key==="all"&&<span>{stats.total}</span>}</button>)}</div>
      <div className="task-list">{loading?<div className="loading-state">Loading your workspace...</div>:visibleTasks.length?visibleTasks.map(task=><TaskRow key={task.id} task={task} onEdit={task=>{setEditing(task);setFormOpen(true);}} onDelete={deleteTask} onStatus={toggleTask}/>):<div className="empty-state"><div className="empty-icon"><CheckCircle2 size={23}/></div><strong>{search?"No matching tasks":"Nothing on your list"}</strong><p>{search?"Try another search term.":"Create a task and make your next move."}</p>{!search&&<button className="button button-secondary" onClick={()=>{setEditing(null);setFormOpen(true);}}><Plus size={15}/>Create your first task</button>}</div>}</div>
      <div className="panel-footer"><span>Showing {visibleTasks.length} of {stats.total} tasks</span><span><span className="footer-dot"/>Changes save automatically</span></div></section>
      <footer className="page-footer"><span>Built with React, Express & SQLite</span><span>Keep moving forward ↗</span></footer></section>
    </main>
    {formOpen&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setFormOpen(false);}}><div className="modal-card"><TaskForm key={editing?.id||"new"} initial={editing||emptyForm} onSave={saveTask} onCancel={()=>setFormOpen(false)} saving={saving}/></div></div>}
  </div>;
}
