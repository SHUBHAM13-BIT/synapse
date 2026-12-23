'use client';

import { useEffect, useState } from 'react';
import { useSupabase } from './supabase-provider';

const navigation = [
  ['Command Center', '⌂'], ['Knowledge Library', '▤'], ['Neural Graph', '◉'],
  ['AI Assistant', '↗'], ['Discovery Studio', '✳'], ['Research Studio', '▧'],
  ['Agent Operations', '⌘'], ['Analytics', '◫'], ['Settings', '⚙'],
];

export default function Home() {
  const supabase = useSupabase();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [active, setActive] = useState('Command Center');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [files, setFiles] = useState<{id:string;filename:string;status:string}[]>([]);
  const [answer, setAnswer] = useState('');
  const [answerSources, setAnswerSources] = useState<{document:string;page:number|null;excerpt:string}[]>([]);
  const [busy, setBusy] = useState(false);
  const [analytics, setAnalytics] = useState<{documents:number;indexed_documents:number;evidence_passages:number;research_notes:number} | null>(null);
  const [graph, setGraph] = useState<{nodes:{id:string;label:string;weight:number;sources:{document:string;page:number|null}[]}[];links:{source:string;target:string;document:string;page:number|null}[]}|null>(null);
  const [notes, setNotes] = useState<{id:string;title:string;content:string}[]>([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [discovery, setDiscovery] = useState('');
  const [events, setEvents] = useState<{id:string;event_type:string;summary:string;created_at:string}[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [theme, setTheme] = useState<'dark'|'light'>('dark');
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
  const apiRequest = async (path: string, init: RequestInit = {}) => {
    if (!supabase || !apiBase) throw new Error('The API is not configured yet.');
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Sign in to access your private workspace.');
    return fetch(`${apiBase}${path}`, { ...init, headers: { ...(init.headers as Record<string, string> || {}), Authorization: `Bearer ${session.access_token}` } });
  };
  const refreshFiles = async () => {
    try { const response = await apiRequest('/api/v1/documents'); if (!response.ok) throw new Error('Could not load documents.'); setFiles(await response.json()); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Could not load documents.'); }
  };
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => { setUserEmail(data.user?.email ?? null); if (data.user) void refreshFiles(); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => { setUserEmail(session?.user.email ?? null); if (session) void refreshFiles(); else setFiles([]); });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);
  const signIn = async () => {
    if (!supabase) { setNotice('Supabase is not configured yet. Add the project URL and publishable key in Vercel.'); return; }
    setAuthBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/auth/callback` } });
    if (error) { setNotice(error.message); setAuthBusy(false); }
  };
  const signOut = async () => { if (supabase) await supabase.auth.signOut(); setFiles([]); };
  const uploadFile = async (file: File) => {
    setBusy(true);
    try { const body = new FormData(); body.append('file', file); const response = await apiRequest('/api/v1/documents/upload', { method: 'POST', body }); const result = await response.json(); if (!response.ok) throw new Error(result.detail || 'Upload failed.'); await refreshFiles(); setNotice('Document indexed in your private library.'); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Upload failed.'); }
    finally { setBusy(false); }
  };
  const askKnowledge = async () => {
    if (!query.trim()) { setNotice('Enter a question first.'); return; }
    setBusy(true);
    try { const response = await apiRequest('/api/v1/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: query }) }); const result = await response.json(); if (!response.ok) throw new Error(result.detail || 'Search failed.'); setAnswer(result.answer); setAnswerSources(result.sources || []); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Search failed.'); }
    finally { setBusy(false); }
  };
  const loadScreenData = async () => {
    try {
      if (active === 'Analytics' || active === 'Command Center') { const r=await apiRequest('/api/v1/analytics'); if(r.ok) setAnalytics(await r.json()); }
      if (active === 'Neural Graph') { const r=await apiRequest('/api/v1/graph'); if(!r.ok) throw new Error('Graph data could not be loaded.'); setGraph(await r.json()); }
      if (active === 'Research Studio') { const r=await apiRequest('/api/v1/research/notes'); if(!r.ok) throw new Error('Research notes could not be loaded.'); setNotes(await r.json()); }
      if (active === 'Agent Operations') { const r=await apiRequest('/api/v1/events'); if(!r.ok) throw new Error('Workspace activity could not be loaded.'); setEvents(await r.json()); }
    } catch(error) { setNotice(error instanceof Error?error.message:'Workspace data could not be loaded.'); }
  };
  useEffect(() => { if(userEmail) void loadScreenData(); }, [userEmail, active]);
  useEffect(() => { setReducedMotion(localStorage.getItem('synapse-reduced-motion')==='true'); const stored=localStorage.getItem('synapse-theme'); const initial=stored==='light'?'light':'dark'; setTheme(initial);document.documentElement.dataset.theme=initial; }, []);
  const saveMotionPreference = (value:boolean) => { setReducedMotion(value); localStorage.setItem('synapse-reduced-motion',String(value)); document.documentElement.dataset.reducedMotion=String(value); };
  const saveTheme = (value:'dark'|'light') => {setTheme(value);localStorage.setItem('synapse-theme',value);document.documentElement.dataset.theme=value;};
  const saveNote = async () => {
    if(!noteTitle.trim()) { setNotice('Add a title for your research note.'); return; }
    try { const r=await apiRequest('/api/v1/research/notes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:noteTitle,content:noteContent})}); if(!r.ok) throw new Error('Could not save research note.'); setNoteTitle('');setNoteContent('');await loadScreenData(); }
    catch(error) { setNotice(error instanceof Error?error.message:'Could not save research note.'); }
  };
  const generateDiscovery = async () => {
    setBusy(true);try { const r=await apiRequest('/api/v1/discoveries',{method:'POST'});const data=await r.json();if(!r.ok)throw new Error(data.detail||'Discovery generation failed.');setDiscovery(data.report); }
    catch(error) { setNotice(error instanceof Error?error.message:'Discovery generation failed.'); } finally { setBusy(false); }
  };
  const pageCopy: Record<string, { kicker: string; title: string; detail: string; action: string }> = {
    'Knowledge Library': { kicker: 'SOURCE MATERIAL / 02', title: 'A library with room\nfor your next idea.', detail: 'Your sources stay private and become the foundation for evidence-backed discovery.', action: 'Add documents' },
    'Neural Graph': { kicker: 'RELATIONSHIP MAP / 03', title: 'See how ideas\nconnect over time.', detail: 'Connections appear when source evidence supports them. Similarity alone is never treated as proof.', action: 'Explore graph' },
    'AI Assistant': { kicker: 'KNOWLEDGE INTERFACE / 04', title: 'Ask a question.\nFollow the evidence.', detail: 'Answers are grounded in your indexed sources and link back to passages when available.', action: 'Ask your workspace' },
    'Discovery Studio': { kicker: 'EMERGING SIGNAL / 05', title: 'Find the signal\nbetween disciplines.', detail: 'Review candidate themes and relationships with their supporting evidence before drawing conclusions.', action: 'Generate discovery' },
    'Research Studio': { kicker: 'RESEARCH NOTEBOOK / 06', title: 'Make your thinking\nvisible and traceable.', detail: 'Build structured research notes with source annotations and a clear chain of evidence.', action: 'Start a research note' },
    'Agent Operations': { kicker: 'WORKSPACE ACTIVITY / 07', title: 'Every step,\nclear and inspectable.', detail: 'Review completed document indexing and assistant activity in this workspace.', action: 'Refresh activity log' },
    'Analytics': { kicker: 'WORKSPACE SIGNAL / 08', title: 'Measure what\nyour sources contain.', detail: 'Workspace metrics are calculated from indexed material. Nothing is estimated or filled with sample data.', action: 'Review analytics' },
    'Settings': { kicker: 'PREFERENCES / 09', title: 'Your workspace,\nyour controls.', detail: 'Manage local preferences and workspace behavior. Account and security controls require backend setup.', action: 'Save preferences' },
  };
  const handleAction = () => {
    if (active === 'Knowledge Library') document.getElementById('file-picker')?.click();
    else if (active === 'AI Assistant') document.getElementById('assistant-input')?.focus();
    else if(active==='Neural Graph') void loadScreenData();
    else if(active==='Discovery Studio') void generateDiscovery();
    else if(active==='Research Studio') document.getElementById('research-title')?.focus();
    else if(active==='Analytics') void loadScreenData();
    else if(active==='Agent Operations') void loadScreenData();
    else setNotice('Agent execution controls are not connected yet. No workflow has been started.');
  };
  return <main className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#home" aria-label="Synapse home"><span className="brand-mark">S</span><span>SYNAPSE<small>CHROMATIC INTELLIGENCE</small></span></a>
      <div className="workspace"><span className="workspace-dot"/> PERSONAL WORKSPACE <span className="chevron">⌄</span></div>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation">{navigation.map(([name, icon], index) => <button key={name} onClick={() => setActive(name)} className={`nav-item ${active === name ? 'selected' : ''}`} aria-current={active === name ? 'page' : undefined}><span className="nav-icon">{icon}</span>{name}{index === 2 && <span className="nav-arrow">↗</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="sync"><span className="sync-dot"/> SYSTEM NOMINAL</div><div className="profile"><div className="avatar">S</div><div>Personal account<small>Local workspace</small></div><span className="more">···</span></div></div>
    </aside>
    <section className="main-area">
      <header className="topbar"><div className="breadcrumb">WORKSPACE <span>/</span> <b>{active.toUpperCase()}</b></div><div className="top-actions"><span className="status"><i/> ALL SYSTEMS READY</span>{userEmail ? <><span className="signed-in-email">{userEmail}</span><button className="auth-button" onClick={signOut}>SIGN OUT</button></> : <button className="auth-button" disabled={authBusy} onClick={signIn}>{authBusy ? 'CONNECTING…' : 'SIGN IN WITH GOOGLE ↗'}</button>}</div></header>
      <div className="content">
        {active !== 'Command Center' && <section className="screen-page"><div className="eyebrow"><span className="eyebrow-line"/> {pageCopy[active].kicker} <span className="eyebrow-right">SYNAPSE / PRIVATE WORKSPACE</span></div><div className="screen-intro"><div><h1>{pageCopy[active].title.split('\n').map((line) => <span key={line}>{line}<br/></span>)}</h1><p className="intro">{pageCopy[active].detail}</p><button className="primary-action" onClick={handleAction}>{pageCopy[active].action}<span> ↗</span></button></div><div className="core-wrap screen-core" aria-label="Liquid Intelligence Core"><div className="core-halo"/><div className="core"><div className="core-glint"/></div><span className="core-caption">INTELLIGENCE CORE <i>•</i> READY</span></div></div>
          {active === 'Knowledge Library' && <><div className="section-rule"><span>01 — YOUR SOURCES</span><span>{files.length} PRIVATE SOURCE{files.length === 1 ? '' : 'S'}</span></div><input id="file-picker" className="visually-hidden" type="file" accept=".pdf,.txt,.md" onChange={e => { const file=e.target.files?.[0]; if(file) void uploadFile(file); e.currentTarget.value=''; }}/>{files.length ? <div className="source-list">{files.map(file => <div className="source-row" key={file.id}><span>▤</span>{file.filename}<small>{file.status.toUpperCase()}</small><button className="text-link" onClick={async()=>{try{const r=await apiRequest(`/api/v1/documents/${file.id}`,{method:'DELETE'});if(!r.ok)throw new Error('Delete failed.');await refreshFiles();}catch(error){setNotice(error instanceof Error?error.message:'Delete failed.')}}}>DELETE</button></div>)}</div> : <div className="dropzone" onClick={() => document.getElementById('file-picker')?.click()} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && document.getElementById('file-picker')?.click()}><span className="empty-glyph">＋</span><h2>{busy?'Indexing source…':'Bring your first source into focus.'}</h2><p>Choose PDF, TXT or Markdown documents. Files are stored privately in your account.</p></div>}</>}
          {active === 'AI Assistant' && <div className="assistant-panel"><div className="assistant-response"><span className="response-label">SYNAPSE / {answer?'EVIDENCE RESPONSE':'READY'}</span><h2>Ask your sources.</h2><p>Answers are grounded in passages from your private indexed documents.</p>{answer ? <><p className="answer-copy">{answer}</p>{answerSources.length>0&&<div className="answer-sources"><span className="response-label">SUPPORTING SOURCES</span>{answerSources.map((source,index)=><article key={`${source.document}-${index}`}><b>[{index+1}] {source.document}{source.page?` · p. ${source.page}`:''}</b><p>{source.excerpt}</p></article>)}</div>}</> : <span className="citation-empty">SOURCE CITATIONS WILL APPEAR WITH GROUNDED ANSWERS</span>}</div><form className="ask-form" onSubmit={e => { e.preventDefault(); void askKnowledge(); }}><input id="assistant-input" value={query} onChange={e => setQuery(e.target.value)} placeholder="Ask across your knowledge…" aria-label="Ask across your knowledge"/><button type="submit" disabled={busy}>{busy?'Searching…':'Ask ↗'}</button></form></div>}
          {active === 'Neural Graph' && <div className="graph-empty"><div className="graph-orbit"/><div className="graph-core"/><h2>Your graph begins with evidence.</h2><p>Index documents to discover concepts and supported relationships. A 2D graph view will remain available alongside 3D exploration.</p></div>}
          {!['Knowledge Library','AI Assistant','Neural Graph'].includes(active) && <div className="dropzone"><span className="empty-glyph">✳</span><h2>{active === 'Settings' ? 'Preferences will live here.' : 'No workspace activity yet.'}</h2><p>{active === 'Settings' ? 'Appearance and accessibility preferences are available in this prototype.' : 'Add and index source material to unlock evidence-based workspace activity.'}</p>{active === 'Settings' && <button className="text-link" onClick={() => setNotice('Reduced motion is respected through your device accessibility preference.')}>About accessibility preferences ↗</button>}</div>}
          {active === 'Neural Graph' && graph && <div className="data-panel"><div className="section-rule"><span>{graph.nodes.length} CONCEPT NODES</span><span>{graph.links.length} EVIDENCE LINKS</span></div><div className="graph-nodes">{graph.nodes.map(node=><article className="graph-node" key={node.id}><b>{node.label}</b><small>{node.weight} PASSAGE{node.weight===1?'':'S'}</small><span>{node.sources.slice(0,2).map(source=>`${source.document}${source.page?` · p.${source.page}`:''}`).join(' / ')}</span></article>)}</div>{!graph.nodes.length&&<p>Upload documents to derive concepts and evidence-backed links.</p>}</div>}
          {active === 'Discovery Studio' && discovery && <article className="research-report"><div className="response-label">GEMINI / EVIDENCE REVIEW</div><h2>Candidate research signals</h2><p>{discovery}</p><small>Review every cited source before treating a signal as a finding.</small></article>}
          {active === 'Research Studio' && <div className="data-panel"><div className="section-rule"><span>PRIVATE RESEARCH NOTES</span><span>{notes.length} SAVED</span></div><label className="note-label" htmlFor="research-title">NOTE TITLE</label><input id="research-title" className="note-input" value={noteTitle} onChange={e=>setNoteTitle(e.target.value)} placeholder="A question or working title"/><label className="note-label" htmlFor="research-content">DRAFT</label><textarea id="research-content" className="note-input note-area" value={noteContent} onChange={e=>setNoteContent(e.target.value)} placeholder="Write an evidence-linked research note…"/><button className="primary-action" onClick={()=>void saveNote()}>Save private note ↗</button><div className="source-list">{notes.map(note=><article className="source-row note-row" key={note.id}><b>{note.title}</b><span>{note.content}</span><button className="text-link" onClick={async()=>{await apiRequest(`/api/v1/research/notes/${note.id}`,{method:'DELETE'});void loadScreenData();}}>DELETE</button></article>)}</div></div>}
          {active === 'Analytics' && <div className="metrics analytics-grid">{[['DOCUMENTS',analytics?.documents],['INDEXED',analytics?.indexed_documents],['EVIDENCE PASSAGES',analytics?.evidence_passages],['RESEARCH NOTES',analytics?.research_notes]].map(([label,value])=><article className="metric-card" key={label}><div className="metric-top">{label}</div><div className="metric-value">{value??'—'}</div><div className="metric-note">Calculated from your private workspace</div></article>)}</div>}
          {active === 'Agent Operations' && <div className="data-panel"><div className="section-rule"><span>WORKSPACE EXECUTION HISTORY</span><span>{events.length} EVENTS</span></div><p>Visible records show completed user actions; no autonomous agent runs are implied.</p>{events.length?events.map(event=><article className="source-row event-row" key={event.id}><span className="activity-line"/><b>{event.event_type.replaceAll('_',' ').toUpperCase()}</b><span>{event.summary}</span><small>{new Date(event.created_at).toLocaleString()}</small></article>):<p>No indexed documents or assistant activity yet. Upload a source or ask a question to start the research trail.</p>}</div>}
          {active === 'Settings' && <div className="data-panel"><div className="section-rule"><span>ACCOUNT</span><span>SUPABASE AUTH</span></div><p>{userEmail ? `Signed in as ${userEmail}` : 'Sign in to manage this workspace.'}</p><button className="primary-action" onClick={()=>userEmail?void signOut():void signIn()}>{userEmail?'Sign out of SYNAPSE':'Sign in with Google'} ↗</button><div className="section-rule"><span>APPEARANCE</span><span>LOCAL PREFERENCE</span></div><div className="theme-choice" role="group" aria-label="Color theme"><button aria-pressed={theme==='dark'} className={theme==='dark'?'chosen':''} onClick={()=>saveTheme('dark')}>Dark obsidian</button><button aria-pressed={theme==='light'} className={theme==='light'?'chosen':''} onClick={()=>saveTheme('light')}>Warm ivory</button></div><div className="section-rule"><span>ACCESSIBILITY</span><span>LOCAL PREFERENCE</span></div><label className="motion-toggle"><input type="checkbox" checked={reducedMotion} onChange={e=>saveMotionPreference(e.target.checked)}/> Reduce interface motion</label><p>Theme and motion preferences are saved in this browser. Your system reduced-motion preference is always respected.</p></div>}
          {notice && <p className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></p>}
        </section>}
        {active === 'Command Center' && <>
        <div className="eyebrow"><span className="eyebrow-line"/> THURSDAY, 22 DECEMBER 2026 <span className="eyebrow-right">PERSONAL INTELLIGENCE / 001</span></div>
        <div className="hero-heading"><div><h1>Good morning,<br/><em>Shubham.</em></h1><p className="intro">Your knowledge is taking shape. Here’s the signal<br className="desktop-break"/> across your workspace today.</p></div><div className="core-wrap" aria-label="Animated metallic intelligence core"><div className="core-halo"/><div className="core"><div className="core-glint"/></div><span className="core-caption">INTELLIGENCE CORE <i>•</i> READY</span></div></div>
        <div className="section-rule"><span>01 — YOUR KNOWLEDGE, IN FOCUS</span><span>LIVE WORKSPACE VIEW</span></div>
        <div className="metrics"><article className="metric-card"><div className="metric-top">DOCUMENTS <span>↗</span></div><div className="metric-value">{analytics?.documents ?? '—'}</div><div className="metric-note">In your private library</div><div className="metric-bottom"><span className="metric-dash"/> LIBRARY INDEX</div></article><article className="metric-card"><div className="metric-top">EVIDENCE PASSAGES <span>↗</span></div><div className="metric-value">{analytics?.evidence_passages ?? '—'}</div><div className="metric-note">Extracted from your sources</div><div className="metric-bottom"><span className="metric-dash blue"/> KNOWLEDGE BASE</div></article><article className="metric-card"><div className="metric-top">RESEARCH NOTES <span>↗</span></div><div className="metric-value">{analytics?.research_notes ?? '—'}</div><div className="metric-note">Saved to your workspace</div><div className="metric-bottom"><span className="metric-dash lime"/> PRIVATE NOTES</div></article><article className="metric-card accent-card"><div className="metric-top">ASK YOUR KNOWLEDGE <span>↗</span></div><p className="ask-copy">Find the thread<br/>between your ideas.</p><button className="ask-button" onClick={() => setActive('AI Assistant')}>Open assistant <span>↗</span></button></article></div>
        <div className="lower-grid"><article className="editorial-card"><div className="section-rule"><span>02 — RECENT DISCOVERIES</span><span>0 ITEMS</span></div><div className="empty-state"><span className="empty-glyph">✳</span><h2>Space for a new connection.</h2><p>Upload a source to begin revealing the ideas, themes and relationships within your knowledge.</p><button className="text-link" onClick={() => setActive('Knowledge Library')}>Explore the library <span>↗</span></button></div></article><article className="activity-card"><div className="section-rule"><span>03 — WORKSPACE ACTIVITY</span><span>RECENT</span></div><div className="activity-empty"><span className="activity-line"/><p>Your research trail<br/>will appear here.</p><small>PRIVATE BY DESIGN · EVIDENCE FIRST</small></div></article></div>
        </>}
        <footer><span>SYNAPSE © 2026</span><span>CONNECT IDEAS. DISCOVER INTELLIGENCE.</span><span>V 0.1.0</span></footer>
      </div>
    </section>
  </main>;
}
