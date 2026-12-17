import { Code2, Terminal, Layers, ScanLine, Activity, Monitor } from 'lucide-react';

export default function ProjectArtwork({ project }) {
  const title = project.title.split(/\s[—–-]\s/)[0];
  const isCode = title === 'algoloom';
  const isCapture = title === 'SnapScroll';
  const isMonitor = title.startsWith('API Monitoring');
  const Icon = isCode ? Terminal : isCapture ? ScanLine : isMonitor ? Activity : title.includes('Food') ? Layers : Monitor;
  return <div className={`project-artwork ${isCode ? 'artwork-code' : isCapture ? 'artwork-capture' : isMonitor ? 'artwork-monitor' : 'artwork-product'}`} aria-hidden="true">
    <div className="artwork-orbit" />
    {isCode ? <div className="ide-preview"><div className="preview-topbar"><span className="window-dots"><i /><i /><i /></span><span>visualize.js</span><Code2 size={13} /></div><div className="ide-body"><div className="ide-gutter">1<br />2<br />3<br />4<br />5<br />6<br />7</div><pre><span className="syntax-purple">function</span> <span className="syntax-blue">build</span>(idea) {'{'}{'\n'}  <span className="syntax-purple">const</span> steps = [<span className="syntax-green">'think'</span>,{'\n'}    <span className="syntax-green">'create'</span>, <span className="syntax-green">'iterate'</span>];{'\n\n'}  <span className="syntax-purple">return</span> steps.<span className="syntax-blue">map</span>(step =&gt;{'\n'}    idea.<span className="syntax-blue">bringToLife</span>(step));{'\n'}{'}'}</pre></div><div className="ide-status"><span><span className="preview-dot" /> Execution visualized</span><span>JavaScript</span></div></div>
      : isCapture ? <div className="capture-preview"><div className="capture-document"><div className="capture-doc-bar" /><div className="capture-doc-title" /><div className="capture-doc-lines"><i /><i /><i /></div><div className="capture-doc-image" /><div className="capture-doc-lines"><i /><i /><i /></div></div><span className="capture-corner corner-one" /><span className="capture-corner corner-two" /><span className="capture-corner corner-three" /><span className="capture-corner corner-four" /><span className="capture-toolbar"><ScanLine size={15} /> Capture beyond the screen</span></div>
      : isMonitor ? <div className="monitor-preview"><div className="preview-topbar"><span className="window-dots"><i /><i /><i /></span><span>System overview</span><Activity size={14} /></div><div className="monitor-title"><span>API performance</span><span className="monitor-status">Monitoring</span></div><svg viewBox="0 0 360 100" fill="none"><path d="M0 80H360M0 45H360M0 10H360" stroke="currentColor" opacity=".12" /><path d="M0 72 20 69 40 75 60 49 80 55 100 43 120 53 140 30 160 39 180 33 200 49 220 22 240 30 260 16 280 28 300 12 320 23 340 13 360 18" stroke="#6ee7b7" strokeWidth="3" strokeLinejoin="round" /></svg><div className="monitor-endpoints"><span><i /> /api/health</span><span><i /> /api/status</span></div></div>
      : <div className="product-preview"><div className="product-icon"><Icon size={42} strokeWidth={1.3} /></div><strong>{title}</strong><div className="product-stack">{project.tech.slice(0, 3).map((tech) => <span key={tech}>{tech}</span>)}</div><div className="product-decoration"><i /><i /><i /></div></div>}
    <span className="artwork-caption">{isCode || isCapture || isMonitor ? 'Interface concept' : 'Project spotlight'}</span>
  </div>;
}

