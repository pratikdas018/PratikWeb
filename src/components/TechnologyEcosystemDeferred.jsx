import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { TECHNOLOGIES, TECHNOLOGY_CATEGORIES } from '../data/technologyEcosystem';

const InteractiveEcosystem = lazy(() => import('./TechnologyEcosystem'));

/** Keep the stack content in the document while deferring graph code until it is near view. */
export default function TechnologyEcosystemDeferred({ projects = [] }) {
  const sectionRef = useRef(null);
  const supportsIntersectionObserver = typeof window !== 'undefined' && 'IntersectionObserver' in window;
  const [nearViewport, setNearViewport] = useState(!supportsIntersectionObserver);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    if (!supportsIntersectionObserver) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearViewport(true);
      observer.disconnect();
    }, { rootMargin: '900px 0px' });
    observer.observe(section);
    return () => observer.disconnect();
  }, [supportsIntersectionObserver]);

  return <div ref={sectionRef}>
    {nearViewport
      ? <Suspense fallback={<EcosystemSummary />}><InteractiveEcosystem projects={projects} /></Suspense>
      : <EcosystemSummary />}
  </div>;
}

function EcosystemSummary() {
  return <section id="ecosystem" className="ecosystem-section ecosystem-summary" aria-labelledby="ecosystem-title">
    <div className="page-width">
      <header className="ecosystem-heading">
        <p className="eyebrow">THE ENGINEERING STACK</p>
        <div className="ecosystem-title-row"><div><h2 id="ecosystem-title">Different technologies. <em>One ecosystem.</em></h2><p>The tools, frameworks and systems behind everything I build.</p></div></div>
      </header>
      <div className="ecosystem-stage ecosystem-summary-stage">
        <div className="ecosystem-brand" aria-hidden="true"><span className="ecosystem-brand-symbol">p<span>.</span></span><span className="ecosystem-brand-caption">FULL STACK ENGINEER</span></div>
        <div className="ecosystem-clusters">
          {TECHNOLOGY_CATEGORIES.map((category, index) => <section key={category.id} className="ecosystem-cluster" style={{ '--category-accent': category.color, '--cluster-order': index }} aria-labelledby={`ecosystem-category-${category.id}`}>
            <h3 id={`ecosystem-category-${category.id}`}><span>{category.name}</span><small>{String(TECHNOLOGIES.filter((technology) => technology.category === category.id).length).padStart(2, '0')}</small></h3>
            <div className="ecosystem-nodes">{TECHNOLOGIES.filter((technology) => technology.category === category.id).map((technology) => <span className="ecosystem-node ecosystem-summary-node" key={technology.id}>{technology.name}</span>)}</div>
          </section>)}
        </div>
      </div>
    </div>
  </section>;
}
