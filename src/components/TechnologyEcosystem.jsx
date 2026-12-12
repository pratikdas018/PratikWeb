import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Atom, Braces, Cloud, Code2, Database, LayoutGrid, Network, RotateCcw, Server, Sparkles, Workflow, Zap } from 'lucide-react';
import { SiReact, SiNextdotjs, SiTailwindcss, SiHtml5, SiCss, SiJavascript, SiTypescript, SiNodedotjs, SiNestjs, SiExpress, SiPostgresql, SiMongodb, SiRedis, SiFirebase, SiDocker, SiGooglecloud, SiGit, SiGithub, SiPostman, SiGooglegemini, SiClaude, SiLangchain } from 'react-icons/si';
import { TECHNOLOGIES, TECHNOLOGY_CATEGORIES, TECHNOLOGY_EDGES } from '../data/technologyEcosystem';

const technologyLogos = {
  react: SiReact, nextjs: SiNextdotjs, tailwind: SiTailwindcss, html: SiHtml5, css: SiCss,
  javascript: SiJavascript, typescript: SiTypescript, sql: Database, node: SiNodedotjs,
  nestjs: SiNestjs, express: SiExpress, rest: Workflow, postgres: SiPostgresql,
  mongo: SiMongodb, redis: SiRedis, firebase: SiFirebase, docker: SiDocker,
  gcp: SiGooglecloud, git: SiGit, github: SiGithub, postman: SiPostman,
  openai: Atom, gemini: SiGooglegemini, claude: SiClaude, groq: Zap, rag: Network, langchain: SiLangchain,
};

const categoryIcons = { frontend: LayoutGrid, languages: Braces, backend: Server, data: Database, cloud: Cloud, ai: Sparkles };
const techById = new Map(TECHNOLOGIES.map((technology) => [technology.id, technology]));
const categoryById = new Map(TECHNOLOGY_CATEGORIES.map((category) => [category.id, category]));
const adjacency = new Map(TECHNOLOGIES.map(({ id }) => [id, new Set()]));
TECHNOLOGY_EDGES.forEach(([from, to]) => { adjacency.get(from)?.add(to); adjacency.get(to)?.add(from); });
const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

const graphCurve = (from, to, index) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy) || 1;
  const curve = Math.min(52, distance * 0.14) * ((index % 3) - 1);
  const offsetX = (-dy / distance) * curve;
  const offsetY = (dx / distance) * curve;
  const c1x = from.x + dx * 0.34 + offsetX;
  const c1y = from.y + dy * 0.34 + offsetY;
  const c2x = from.x + dx * 0.66 + offsetX;
  const c2y = from.y + dy * 0.66 + offsetY;
  return `M ${from.x} ${from.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${to.x} ${to.y}`;
};

function EcosystemNode({ technology, selected, connected, dimmed, setNodeRef, onSelect, onHover, onKeyDown, index }) {
  const Logo = technologyLogos[technology.icon] || Code2;
  const category = categoryById.get(technology.category);
  return <button
    ref={(element) => setNodeRef(technology.id, element)}
    type="button"
    className={`ecosystem-node${selected ? ' is-selected' : ''}${connected ? ' is-connected' : ''}${dimmed ? ' is-dimmed' : ''}`}
    style={{ '--category-accent': category.color, '--node-order': index }}
    aria-label={`${technology.name}, ${category.name}`}
    aria-pressed={selected}
    data-tech-id={technology.id}
    onClick={() => onSelect(technology.id)}
    onPointerEnter={() => onHover(technology.id)}
    onPointerLeave={() => onHover(null)}
    onFocus={() => onHover(technology.id)}
    onBlur={(event) => { if (!event.currentTarget.parentElement?.contains(event.relatedTarget)) onHover(null); }}
    onKeyDown={(event) => onKeyDown(event, technology.id)}
  ><Logo className="ecosystem-node-logo" aria-hidden="true" /><span>{technology.name}</span></button>;
}

export default function TechnologyEcosystem({ projects = [] }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const nodeRefs = useRef(new Map());
  const clusterRefs = useRef(new Map());
  const brandRef = useRef(null);
  const maskId = useId().replace(/:/g, '');
  const [points, setPoints] = useState({});
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [formed, setFormed] = useState(false);
  const activeId = selectedId || hoveredId;
  const activeNeighbors = activeId ? adjacency.get(activeId) || new Set() : new Set();

  const setNodeRef = useCallback((id, element) => {
    if (element) nodeRefs.current.set(id, element);
    else nodeRefs.current.delete(id);
  }, []);

  const measureNodes = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const bounds = stage.getBoundingClientRect();
    const next = {};
    const relative = (rect) => ({ x: rect.left - bounds.left, y: rect.top - bounds.top, width: rect.width, height: rect.height });
    nodeRefs.current.forEach((element, id) => {
      const rect = element.getBoundingClientRect();
      next[id] = relative(rect);
    });
    clusterRefs.current.forEach((element, id) => { next[`category-${id}`] = relative(element.getBoundingClientRect()); });
    if (brandRef.current) next.brand = relative(brandRef.current.getBoundingClientRect());
    stage.querySelectorAll('.ecosystem-cluster h3').forEach((element, index) => { next[`heading-${index}`] = relative(element.getBoundingClientRect()); });
    setPoints((current) => {
      const keys = Object.keys(next);
      if (keys.length === Object.keys(current).length && keys.every((key) => ['x', 'y', 'width', 'height'].every((property) => Math.abs((current[key]?.[property] ?? Infinity) - next[key][property]) < 0.5))) return current;
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    let frame = 0;
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measureNodes); };
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    nodeRefs.current.forEach((element) => observer.observe(element));
    clusterRefs.current.forEach((element) => observer.observe(element));
    window.addEventListener('resize', schedule);
    let mounted = true;
    document.fonts?.ready?.then(() => { if (mounted) schedule(); });
    const onTransitionEnd = (event) => {
      if (event.propertyName === 'transform' && event.target.classList.contains('ecosystem-cluster')) schedule();
    };
    stage.addEventListener('transitionend', onTransitionEnd);
    schedule();
    return () => { mounted = false; cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('resize', schedule); stage.removeEventListener('transitionend', onTransitionEnd); };
  }, [measureNodes]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const observer = new IntersectionObserver(([entry]) => { setVisible(entry.isIntersecting); if (entry.isIntersecting) setFormed(true); }, { threshold: 0.01 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (event) => setReducedMotion(event.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const reset = useCallback(() => { setSelectedId(null); setHoveredId(null); }, []);
  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') reset(); };
    const onPointerDown = (event) => { if (!sectionRef.current?.contains(event.target)) reset(); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPointerDown); };
  }, [reset]);

  const projectLinks = useMemo(() => {
    const matched = new Map();
    TECHNOLOGIES.forEach((technology) => {
      const aliases = technology.aliases.map(normalize);
      const relevant = projects.filter((project) => project.tech?.some((item) => {
        const normalized = normalize(item);
        return aliases.some((alias) => normalized === alias);
      }));
      matched.set(technology.id, relevant);
    });
    return matched;
  }, [projects]);

  const relatedIds = activeId ? [...(adjacency.get(activeId) || [])] : [];
  const connectedCategories = new Set(activeId ? [techById.get(activeId)?.category, ...relatedIds.map((id) => techById.get(id)?.category)] : []);
  const activeTechnology = selectedId ? techById.get(selectedId) : null;
  const activeCategory = activeTechnology && categoryById.get(activeTechnology.category);
  const activeProjects = activeTechnology ? projectLinks.get(activeTechnology.id) || [] : [];

  const navigateNodes = (event, currentId) => {
    const vectors = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const vector = vectors[event.key];
    if (!vector) return;
    event.preventDefault();
    const current = nodeRefs.current.get(currentId)?.getBoundingClientRect();
    if (!current) return;
    const origin = { x: current.left + current.width / 2, y: current.top + current.height / 2 };
    const candidates = [...nodeRefs.current.entries()].filter(([id]) => id !== currentId).map(([id, element]) => {
      const rect = element.getBoundingClientRect();
      const dx = rect.left + rect.width / 2 - origin.x;
      const dy = rect.top + rect.height / 2 - origin.y;
      const forward = dx * vector[0] + dy * vector[1];
      const cross = Math.abs(dx * vector[1] - dy * vector[0]);
      return { id, element, forward, score: forward + cross * 1.8 };
    }).filter((item) => item.forward > 0).sort((a, b) => a.score - b.score);
    (candidates[0]?.element || [...nodeRefs.current.values()][0])?.focus();
  };

  const center = (rect) => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
  const activeEdges = activeId ? TECHNOLOGY_EDGES.filter(([from, to]) => from === activeId || to === activeId) : [];

  return <section id="ecosystem" ref={sectionRef} className={`ecosystem-section${formed ? ' is-formed' : ''}${visible ? ' is-visible' : ''}`} aria-labelledby="ecosystem-title">
    <div className="page-width">
      <header className="ecosystem-heading">
        <p className="eyebrow">THE ENGINEERING STACK</p>
        <div className="ecosystem-title-row"><div><h2 id="ecosystem-title">Different technologies. <em>One ecosystem.</em></h2><p>The tools, frameworks and systems behind everything I build.</p></div><span className="ecosystem-heading-mark" aria-hidden="true"><Network size={21} /></span></div>
      </header>

      <div className="ecosystem-stage" ref={stageRef} onPointerLeave={() => setHoveredId(null)}>
        <svg className="ecosystem-connections ecosystem-primary-connections" aria-hidden="true" focusable="false">
          {points.brand && TECHNOLOGY_CATEGORIES.map((category, index) => {
            const rect = points[`category-${category.id}`];
            if (!rect) return null;
            const from = center(points.brand); const target = center(rect);
            const dx = from.x - target.x; const dy = from.y - target.y;
            const scale = Math.min(Math.abs(rect.width / 2 / (dx || 0.001)), Math.abs(rect.height / 2 / (dy || 0.001)));
            const end = { x: target.x + dx * scale, y: target.y + dy * scale };
            return <path key={category.id} className="ecosystem-primary-path" d={graphCurve(from, end, index)} />;
          })}
        </svg>
        <svg className="ecosystem-connections ecosystem-active-connections" aria-hidden="true" focusable="false">
          <defs><mask id={maskId}><rect width="100%" height="100%" fill="white" />
            {Object.entries(points).filter(([key]) => !key.startsWith('category-')).map(([key, rect]) => <rect key={key} x={rect.x - 4} y={rect.y - 4} width={rect.width + 8} height={rect.height + 8} rx="8" fill="black" />)}
          </mask></defs>
          <g mask={`url(#${maskId})`}>{activeEdges.map(([fromId, toId], index) => {
            const from = points[fromId]; const to = points[toId];
            if (!from || !to) return null;
            const path = graphCurve(center(from), center(to), index);
            return <g key={`${fromId}-${toId}`} className="ecosystem-edge is-active">
              <path className="ecosystem-edge-path" d={path} />
              {visible && !reducedMotion && <circle className="ecosystem-particle" r="2.5"><animateMotion dur={`${2.8 + (index % 4) * 0.35}s`} repeatCount="indefinite" path={path} /></circle>}
            </g>;
          })}</g>
        </svg>

        <button type="button" ref={brandRef} className="ecosystem-brand" aria-label="Reset engineering ecosystem" onClick={reset}>
          <span className="ecosystem-orbit ecosystem-orbit-outer" /><span className="ecosystem-orbit ecosystem-orbit-inner" />
          <span className="ecosystem-brand-symbol" aria-hidden="true">p<span>.</span></span>
          <span className="ecosystem-brand-caption">FULL STACK ENGINEER</span>
        </button>

        <div className="ecosystem-clusters">
          {TECHNOLOGY_CATEGORIES.map((category, categoryIndex) => {
            const CategoryIcon = categoryIcons[category.icon];
            const members = TECHNOLOGIES.filter((technology) => technology.category === category.id);
            const connected = connectedCategories.has(category.id);
            return <section key={category.id} ref={(element) => { if (element) clusterRefs.current.set(category.id, element); else clusterRefs.current.delete(category.id); }} className={`ecosystem-cluster${activeId && connected ? ' is-connected' : ''}${activeId && !connected ? ' is-dimmed' : ''}`} style={{ '--category-accent': category.color, '--cluster-order': categoryIndex }} aria-labelledby={`ecosystem-category-${category.id}`}>
              <h3 id={`ecosystem-category-${category.id}`}><CategoryIcon size={15} aria-hidden="true" /><span>{category.name}</span><small>{String(members.length).padStart(2, '0')}</small></h3>
              <div className="ecosystem-nodes">{members.map((technology, nodeIndex) => <EcosystemNode
                key={technology.id}
                technology={technology}
                selected={selectedId === technology.id}
                connected={activeId === technology.id || activeNeighbors.has(technology.id)}
                dimmed={Boolean(activeId && activeId !== technology.id && !activeNeighbors.has(technology.id))}
                setNodeRef={setNodeRef}
                onSelect={setSelectedId}
                onHover={setHoveredId}
                onKeyDown={navigateNodes}
                index={nodeIndex}
              />)}</div>
            </section>;
          })}
        </div>
      </div>

      <div className="ecosystem-controls"><p>{activeId ? `${activeNeighbors.size} direct connections highlighted` : 'Hover, focus or select a technology to trace its connections.'}</p><button type="button" onClick={reset} disabled={!selectedId && !hoveredId} aria-label="Reset ecosystem"><RotateCcw size={14} /> Reset ecosystem</button></div>

      {activeTechnology && <div className="ecosystem-detail" aria-live="polite" key={activeTechnology.id}>
        <div className="ecosystem-detail-heading"><span className="ecosystem-detail-icon" style={{ '--category-accent': activeCategory.color }}>{(() => { const Logo = technologyLogos[activeTechnology.icon] || Code2; return <Logo aria-hidden="true" />; })()}</span><div><span className="ecosystem-detail-category" style={{ '--category-accent': activeCategory.color }}>{activeCategory.name}</span><h3>{activeTechnology.name}</h3></div><span className="ecosystem-active-tag"><i /> Active technology</span></div>
        <p className="ecosystem-detail-description">{activeTechnology.description}</p>
        <div className="ecosystem-detail-group"><h4>Connected technologies <span>{relatedIds.length}</span></h4><div className="ecosystem-related">{relatedIds.map((id) => { const related = techById.get(id); return <button type="button" key={id} style={{ '--category-accent': categoryById.get(related.category).color }} onClick={() => setSelectedId(id)}>{related.name}<span aria-hidden="true">↗</span></button>; })}</div></div>
        {activeProjects.length > 0 && <div className="ecosystem-detail-group"><h4>Projects using {activeTechnology.name} <span>{activeProjects.length}</span></h4><div className="ecosystem-projects">{activeProjects.map((project) => <a href={project.link || project.github} target="_blank" rel="noopener noreferrer" key={project.title}>{project.title}<span aria-hidden="true">↗</span></a>)}</div></div>}
      </div>}
    </div>
  </section>;
}
