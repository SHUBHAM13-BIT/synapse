'use client';

import { useState } from 'react';

const navigation = [
  ['Command Center', '⌂'], ['Knowledge Library', '▤'], ['Neural Graph', '◉'],
  ['AI Assistant', '↗'], ['Discovery Studio', '✳'], ['Research Studio', '▧'],
  ['Agent Operations', '⌘'], ['Analytics', '◫'], ['Settings', '⚙'],
];

export default function Home() {
  const [active, setActive] = useState('Command Center');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [files, setFiles] = useState<string[]>([]);
  const pageCopy: Record<string, { kicker: string; title: string; detail: string; action: string }> = {
    'Knowledge Library': { kicker: 'SOURCE MATERIAL / 02', title: 'A library with room\nfor your next idea.', detail: 'Your sources stay private and become the foundation for evidence-backed discovery.', action: 'Add documents' },
    'Neural Graph': { kicker: 'RELATIONSHIP MAP / 03', title: 'See how ideas\nconnect over time.', detail: 'Connections appear when source evidence supports them. Similarity alone is never treated as proof.', action: 'Explore graph' },
    'AI Assistant': { kicker: 'KNOWLEDGE INTERFACE / 04', title: 'Ask a question.\nFollow the evidence.', detail: 'Answers are grounded in your indexed sources and link back to passages when available.', action: 'Ask your workspace' },
    'Discovery Studio': { kicker: 'EMERGING SIGNAL / 05', title: 'Find the signal\nbetween disciplines.', detail: 'Review candidate themes and relationships with their supporting evidence before drawing conclusions.', action: 'Generate discovery' },
    'Research Studio': { kicker: 'RESEARCH NOTEBOOK / 06', title: 'Make your thinking\nvisible and traceable.', detail: 'Build structured research notes with source annotations and a clear chain of evidence.', action: 'Start a research note' },
    'Agent Operations': { kicker: 'WORKFLOW CONTROL / 07', title: 'Every step,\nclear and inspectable.', detail: 'Bounded research workflows will report their progress, tools, evidence, and any errors.', action: 'View workflow status' },
    'Analytics': { kicker: 'WORKSPACE SIGNAL / 08', title: 'Measure what\nyour sources contain.', detail: 'Workspace metrics are calculated from indexed material. Nothing is estimated or filled with sample data.', action: 'Review analytics' },
    'Settings': { kicker: 'PREFERENCES / 09', title: 'Your workspace,\nyour controls.', detail: 'Manage local preferences and workspace behavior. Account and security controls require backend setup.', action: 'Save preferences' },
  };
  const handleAction = () => {
    if (active === 'Knowledge Library') document.getElementById('file-picker')?.click();
    else if (active === 'AI Assistant') document.getElementById('assistant-input')?.focus();
    else setNotice('This capability needs the SYNAPSE API to be configured before it can run.');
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
      <header className="topbar"><div className="breadcrumb">WORKSPACE <span>/</span> <b>{active.toUpperCase()}</b></div><div className="top-actions"><span className="status"><i/> ALL SYSTEMS READY</span><button className="icon-button" aria-label="Notifications">♧</button><div className="avatar small-avatar">S</div></div></header>
      <div className="content">
        {active !== 'Command Center' && <section className="screen-page"><div className="eyebrow"><span className="eyebrow-line"/> {pageCopy[active].kicker} <span className="eyebrow-right">SYNAPSE / PRIVATE WORKSPACE</span></div><div className="screen-intro"><div><h1>{pageCopy[active].title.split('\n').map((line) => <span key={line}>{line}<br/></span>)}</h1><p className="intro">{pageCopy[active].detail}</p><button className="primary-action" onClick={handleAction}>{pageCopy[active].action}<span> ↗</span></button></div><div className="core-wrap screen-core" aria-label="Liquid Intelligence Core"><div className="core-halo"/><div className="core"><div className="core-glint"/></div><span className="core-caption">INTELLIGENCE CORE <i>•</i> READY</span></div></div>
          {active === 'Knowledge Library' && <><div className="section-rule"><span>01 — YOUR SOURCES</span><span>{files.length} LOCAL SELECTION{files.length === 1 ? '' : 'S'}</span></div><input id="file-picker" className="visually-hidden" type="file" multiple accept=".pdf,.txt,.md" onChange={e => { setFiles(Array.from(e.target.files ?? []).map(file => file.name)); setNotice('Files selected locally. Configure the API to upload and index sources.'); }}/>{files.length ? <div className="source-list">{files.map(file => <div className="source-row" key={file}><span>▤</span>{file}<small>SELECTED · NOT UPLOADED</small></div>)}</div> : <div className="dropzone" onClick={() => document.getElementById('file-picker')?.click()} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && document.getElementById('file-picker')?.click()}><span className="empty-glyph">＋</span><h2>Bring your first source into focus.</h2><p>Choose PDF, TXT or Markdown documents. Files remain local until connected to an upload service.</p></div>}</>}
          {active === 'AI Assistant' && <div className="assistant-panel"><div className="assistant-response"><span className="response-label">SYNAPSE / READY</span><h2>Start with a question.</h2><p>When your sources are indexed, answers can include the passages and documents they came from.</p><span className="citation-empty">SOURCE CITATIONS WILL APPEAR WITH GROUNDED ANSWERS</span></div><form className="ask-form" onSubmit={e => { e.preventDefault(); setNotice(query.trim() ? 'Assistant is not connected yet. Your question was not sent or stored.' : 'Enter a question first.'); }}><input id="assistant-input" value={query} onChange={e => setQuery(e.target.value)} placeholder="Ask across your knowledge…" aria-label="Ask across your knowledge"/><button type="submit">Ask ↗</button></form></div>}
          {active === 'Neural Graph' && <div className="graph-empty"><div className="graph-orbit"/><div className="graph-core"/><h2>Your graph begins with evidence.</h2><p>Index documents to discover concepts and supported relationships. A 2D graph view will remain available alongside 3D exploration.</p></div>}
          {!['Knowledge Library','AI Assistant','Neural Graph'].includes(active) && <div className="dropzone"><span className="empty-glyph">✳</span><h2>{active === 'Settings' ? 'Preferences will live here.' : 'No workspace activity yet.'}</h2><p>{active === 'Settings' ? 'Appearance and accessibility preferences are available in this prototype.' : 'Add and index source material to unlock evidence-based workspace activity.'}</p>{active === 'Settings' && <button className="text-link" onClick={() => setNotice('Reduced motion is respected through your device accessibility preference.')}>About accessibility preferences ↗</button>}</div>}
          {notice && <p className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></p>}
        </section>}
        {active === 'Command Center' && <>
        <div className="eyebrow"><span className="eyebrow-line"/> THURSDAY, 22 DECEMBER 2026 <span className="eyebrow-right">PERSONAL INTELLIGENCE / 001</span></div>
        <div className="hero-heading"><div><h1>Good morning,<br/><em>Shubham.</em></h1><p className="intro">Your knowledge is taking shape. Here’s the signal<br className="desktop-break"/> across your workspace today.</p></div><div className="core-wrap" aria-label="Animated metallic intelligence core"><div className="core-halo"/><div className="core"><div className="core-glint"/></div><span className="core-caption">INTELLIGENCE CORE <i>•</i> READY</span></div></div>
        <div className="section-rule"><span>01 — YOUR KNOWLEDGE, IN FOCUS</span><span>LIVE WORKSPACE VIEW</span></div>
        <div className="metrics"><article className="metric-card"><div className="metric-top">DOCUMENTS <span>↗</span></div><div className="metric-value">—</div><div className="metric-note">Awaiting your first source</div><div className="metric-bottom"><span className="metric-dash"/> LIBRARY INDEX</div></article><article className="metric-card"><div className="metric-top">CONCEPTS <span>↗</span></div><div className="metric-value">—</div><div className="metric-note">Emerges from your documents</div><div className="metric-bottom"><span className="metric-dash blue"/> KNOWLEDGE GRAPH</div></article><article className="metric-card"><div className="metric-top">CONNECTIONS <span>↗</span></div><div className="metric-value">—</div><div className="metric-note">Evidence-linked relationships</div><div className="metric-bottom"><span className="metric-dash lime"/> VERIFIED SIGNAL</div></article><article className="metric-card accent-card"><div className="metric-top">ASK YOUR KNOWLEDGE <span>↗</span></div><p className="ask-copy">Find the thread<br/>between your ideas.</p><button className="ask-button" onClick={() => setActive('AI Assistant')}>Open assistant <span>↗</span></button></article></div>
        <div className="lower-grid"><article className="editorial-card"><div className="section-rule"><span>02 — RECENT DISCOVERIES</span><span>0 ITEMS</span></div><div className="empty-state"><span className="empty-glyph">✳</span><h2>Space for a new connection.</h2><p>Upload a source to begin revealing the ideas, themes and relationships within your knowledge.</p><button className="text-link" onClick={() => setActive('Knowledge Library')}>Explore the library <span>↗</span></button></div></article><article className="activity-card"><div className="section-rule"><span>03 — WORKSPACE ACTIVITY</span><span>RECENT</span></div><div className="activity-empty"><span className="activity-line"/><p>Your research trail<br/>will appear here.</p><small>PRIVATE BY DESIGN · EVIDENCE FIRST</small></div></article></div>
        </>}
        <footer><span>SYNAPSE © 2026</span><span>CONNECT IDEAS. DISCOVER INTELLIGENCE.</span><span>V 0.1.0</span></footer>
      </div>
    </section>
  </main>;
}
