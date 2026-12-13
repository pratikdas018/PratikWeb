import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Code2, Github, Linkedin, Mail, Download, Sun, Moon, Menu, X, MapPin, Terminal, Layers, ScanLine, Activity, ExternalLink, Search, Check, Loader2, Monitor, Database } from 'lucide-react';

const reveal = { initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.1 }, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } };
const desktopLinks = [{ name: 'Experience', href: '#experience' }, { name: 'Work', href: '#projects' }, { name: 'About', href: '#about' }, { name: 'Contact', href: '#contact' }];
const EMAIL_COMPOSE_URL = 'https://mail.google.com/mail/?view=cm&fs=1&to=developedwithpratik%40gmail.com';

export function Navbar({ theme, toggleTheme, links }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const menuButton = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActive(`#${entry.target.id}`); });
    }, { rootMargin: '-15% 0px -65% 0px' });
    document.querySelectorAll('main > section[id]').forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const close = (event) => { if (event.key === 'Escape') { setOpen(false); menuButton.current?.focus(); } };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, []);

  return (
    <header className="site-header">
      <nav className="navigation page-width" aria-label="Main navigation">
        <a className="brand" href="#home" aria-label="Pratik Chandra Das, home" onClick={() => setOpen(false)}>
          <span className="brand-symbol" aria-hidden="true">p<span>.</span></span>
          <span>pratik<span className="brand-surname"> das</span><span className="brand-period">.</span></span>
        </a>
        <div className="desktop-navigation">
          {desktopLinks.map((link) => <a key={link.href} href={link.href} aria-current={active === link.href ? 'location' : undefined} className={active === link.href ? 'is-active' : ''}>{link.name}</a>)}
        </div>
        <div className="navigation-actions">
          <button className="theme-toggle icon-button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            <AnimatePresence mode="wait" initial={false}><motion.span key={theme} initial={{ rotate: -35, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 35, opacity: 0 }} transition={{ duration: 0.15 }}>{theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</motion.span></AnimatePresence>
          </button>
          <a className="button button-small navigation-contact" href="#contact-form">Let’s talk <Mail size={15} /></a>
          <button ref={menuButton} className="icon-button mobile-menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
      </nav>
      <AnimatePresence>{open && <motion.div id="mobile-navigation" className="mobile-navigation page-width" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
        {links.map((link) => <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.name}</a>)}
        <a href="/pratik's Resume.pdf" download onClick={() => setOpen(false)}>Download résumé <Download size={16} /></a>
      </motion.div>}</AnimatePresence>
    </header>
  );
}

export function Hero({ projectCount }) {
  return (
    <section id="home" className="hero-section">
      <div className="hero-grid page-width">
        <motion.div className="hero-copy" {...reveal}>
          <div className="availability"><span /> Open to SDE roles & internships</div>
          <p className="hero-introduction">Hi, I’m <strong>Pratik Chandra Das</strong></p>
          <h1>Thoughtful code.<br />Meaningful<br /><em>products.</em></h1>
          <p className="hero-description">A full stack developer turning complex problems into thoughtful digital experiences. From the first interaction to the last API call.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#projects">Explore my work <Layers size={18} /></a>
            <a className="button button-secondary" href="/pratik's Resume.pdf" download>My résumé <Download size={18} /></a>
          </div>
          <div className="hero-links"><span><MapPin size={15} /> Kolkata, India</span><span className="hero-link-divider" /><a href="https://github.com/pratikdas018" target="_blank" rel="noopener noreferrer" aria-label="Pratik on GitHub"><Github size={19} /></a><a href="https://www.linkedin.com/in/pratik018" target="_blank" rel="noopener noreferrer" aria-label="Pratik on LinkedIn"><Linkedin size={19} /></a><a href={EMAIL_COMPOSE_URL} target="_blank" rel="noopener noreferrer" aria-label="Email Pratik"><Mail size={19} /></a></div>
        </motion.div>
        <motion.div className="hero-visual" {...reveal} transition={{ ...reveal.transition, delay: 0.12 }}>
          <div className="portrait-outline" aria-hidden="true" />
          <div className="portrait-frame"><img src="/profile.jpg" alt="Pratik Chandra Das" width="1024" height="1311" fetchPriority="high" decoding="async" /><div className="portrait-caption"><span>Pratik Chandra Das</span><span>Developer. Builder. Problem solver.</span></div></div>
          <div className="hero-code-note"><span className="code-note-icon"><Code2 size={22} /></span><span><strong>Built with intention.</strong><small>Frontend to backend.</small></span><span className="code-note-check"><Check size={15} /></span></div>
          <span className="portrait-label">FULL STACK ENGINEER.</span>
          <div className="hero-project-note"><strong>{String(projectCount).padStart(2, '0')}</strong><span>projects.<br />real-world problems.</span></div>
        </motion.div>
      </div>
    </section>
  );
}

export function About({ projectCount }) {
  return <section id="about" className="about-section"><div className="page-width about-grid">
    <motion.div {...reveal}><p className="eyebrow">THE PERSON BEHIND THE CODE</p><h2>Curious by nature.<br /><em>Builder by choice.</em></h2><p className="section-description">I’m Pratik, a developer from Kolkata with a simple goal: build useful things, and build them well.</p><a className="text-link" href="/pratik's Resume.pdf" download>Get to know my work <Download size={17} /></a></motion.div>
    <motion.div className="about-details" {...reveal}><p>I work across the entire stack—React, Next.js, Node.js, TypeScript, PostgreSQL, and MongoDB—with a focus on clean architecture, reliable APIs, and interfaces that feel natural.</p><p>My projects span developer tools, real-time applications, and monitoring platforms. I enjoy the details: understanding the problem, making thoughtful tradeoffs, and bringing everything together into a complete product.</p><div className="about-facts"><div><Code2 size={20} /><strong>{projectCount} projects</strong><span>Ideas brought to life</span></div><div><Database size={20} /><strong>Full stack</strong><span>Interface to infrastructure</span></div><div><MapPin size={20} /><strong>Kolkata, India</strong><span>Open to remote & relocation</span></div></div></motion.div>
  </div></section>;
}

function ProjectArtwork({ project }) {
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

function CaseStudy({ project, onClose }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        const items = dialog.current?.querySelectorAll('button, a[href]');
        const first = items?.[0]; const last = items?.[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', handleKey); previous?.focus(); };
  }, [onClose]);
  return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}><motion.div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="case-study-title" className="case-study" initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} onClick={(event) => event.stopPropagation()}><div className="case-study-heading"><div><p className="eyebrow">BEHIND THE BUILD</p><h2 id="case-study-title">{project.title}</h2></div><button ref={closeButton} className="icon-button" onClick={onClose} aria-label="Close case study"><X size={21} /></button></div>{['challenge', 'approach', 'impact'].map((key) => <div className="case-study-part" key={key}><h3>{key}</h3><p>{project.caseStudy?.[key] || project.description}</p></div>)}<div className="case-study-part"><h3>Highlights</h3><ul>{project.caseStudy?.highlights?.map((item) => <li key={item}><Check size={17} /><span>{item}</span></li>)}</ul></div><div className="tech-tags">{project.tech.map((tech) => <span key={tech}>{tech}</span>)}</div><div className="case-study-actions"><a className="button button-primary" href={project.github} target="_blank" rel="noopener noreferrer">View source <Github size={17} /></a><a className="button button-secondary" href={project.link} target="_blank" rel="noopener noreferrer">{project.title.startsWith('algoloom') ? 'View release' : 'Visit project'} <ExternalLink size={17} /></a></div></motion.div></motion.div>;
}

export function Projects({ projects }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All work');
  const [selected, setSelected] = useState(null);
  const filters = ['All work', 'Web apps', 'Desktop', 'AI projects'];
  const filtered = useMemo(() => projects.filter((project) => {
    const desktop = project.tech.some((tech) => ['Electron', 'WPF'].includes(tech));
    const ai = project.tech.includes('Gemini API');
    const matchesFilter = filter === 'All work' || (filter === 'Desktop' && desktop) || (filter === 'Web apps' && !desktop) || (filter === 'AI projects' && ai);
    return matchesFilter && `${project.title} ${project.description} ${project.tech.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase());
  }), [projects, query, filter]);
  return <section id="projects" className="work-section"><div className="page-width">
    <motion.div className="section-heading" {...reveal}><div><p className="eyebrow">SELECTED WORK</p><h2>Ideas into <em>interfaces.</em></h2></div><p>A selection of things I’ve built.<br /> Real problems, thoughtful solutions.</p></motion.div>
    <div className="project-controls"><div className="project-filters" role="group" aria-label="Filter projects">{filters.map((name) => <button key={name} aria-pressed={filter === name} className={filter === name ? 'is-active' : ''} onClick={() => setFilter(name)}>{name}</button>)}</div><label className="project-search"><Search size={17} /><span className="sr-only">Search projects</span><input type="search" value={query} placeholder="Find a project…" onChange={(event) => setQuery(event.target.value)} /></label></div>
    <div className="work-grid">{filtered.map((project) => <motion.article key={project.title} className="work-card" {...reveal}>
      <button className="project-artwork-button" onClick={() => setSelected(project)} aria-label={`Read the ${project.title} case study`}><ProjectArtwork project={project} /></button>
      <div className="work-card-body"><div className="work-card-category"><span>{project.tech.includes('Electron') || project.tech.includes('WPF') ? 'DESKTOP APPLICATION' : project.tech.includes('Gemini API') ? 'AI APPLICATION' : 'FULL STACK APPLICATION'}</span><button className="icon-button" onClick={() => setSelected(project)} aria-label={`Read more about ${project.title}`}><Layers size={19} /></button></div><h3>{project.title.split(/\s[—–-]\s/)[0]}</h3><p>{project.description}</p><div className="tech-tags">{project.tech.slice(0, 5).map((tech) => <span key={tech}>{tech}</span>)}{project.tech.length > 5 && <span title={project.tech.slice(5).join(', ')}>+{project.tech.length - 5}</span>}</div><div className="work-card-links"><button className="text-link" onClick={() => setSelected(project)}>Explore case study <Layers size={16} /></button><div><a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} source code`} title="Source code"><Github size={19} /></a><a href={project.link} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} ${project.title.startsWith('algoloom') ? 'release' : 'website'}`} title={project.title.startsWith('algoloom') ? 'View release' : 'Visit project'}><ExternalLink size={19} /></a></div></div></div>
    </motion.article>)}</div>
    {filtered.length === 0 && <div className="project-empty"><Search size={28} /><h3>No projects found</h3><p>Try another keyword or explore all my work.</p><button className="button button-secondary" onClick={() => { setQuery(''); setFilter('All work'); }}>Reset filters</button></div>}
    <p className="work-count" aria-live="polite">{filtered.length} of {projects.length} projects · Designed, developed, and brought to life.</p>
    <AnimatePresence>{selected && <CaseStudy project={selected} onClose={() => setSelected(null)} />}</AnimatePresence>
  </div></section>;
}

export function ContactForm({ formRef, onSubmit, isSubmitting, emailFallback, contactError, onInput }) {
  return <section id="contact" className="contact-section"><div className="page-width contact-grid"><motion.div {...reveal}><p className="eyebrow">LET’S BUILD SOMETHING GOOD</p><h2>Great work starts<br />with a <em>conversation.</em></h2><p className="section-description">Have an opportunity, a project, or an interesting problem? I’d love to hear about it.</p><a className="contact-email" href={EMAIL_COMPOSE_URL} target="_blank" rel="noopener noreferrer">developedwithpratik@gmail.com <Mail size={20} /></a><div className="contact-availability"><span className="availability"><span /> Open to opportunities</span><p>Full-time SDE roles · Internships · Freelance</p></div></motion.div><motion.form id="contact-form" ref={formRef} onSubmit={onSubmit} onInput={onInput} className="contact-form" {...reveal}><div className="form-heading"><a className="contact-form-icon" href={EMAIL_COMPOSE_URL} target="_blank" rel="noopener noreferrer" aria-label="Email Pratik directly"><Mail size={22} /></a><div><h3>Say hello.</h3><p>I’ll get back to you as soon as I can.</p></div></div><label htmlFor="contact-name">Your name</label><input id="contact-name" name="user_name" autoComplete="name" placeholder="How should I call you?" required minLength={2} maxLength={120} /><label htmlFor="contact-email">Email address</label><input id="contact-email" name="user_email" type="email" autoComplete="email" placeholder="you@company.com" required maxLength={254} /><label htmlFor="contact-message">What’s on your mind?</label><textarea id="contact-message" name="message" rows={4} placeholder="Tell me a little about the opportunity…" required minLength={10} maxLength={5000} /><div className="contact-honeypot" aria-hidden="true"><label htmlFor="contact-website">Leave this field empty</label><input id="contact-website" name="contact_website" tabIndex={-1} autoComplete="off" /></div><button type="submit" className="button button-primary" disabled={isSubmitting}>{isSubmitting ? <><Loader2 className="animate-spin" size={18} /> Sending…</> : <>Send message <Mail size={18} /></>}</button>{contactError && <p className="contact-error" role="alert">{contactError}</p>}{emailFallback && <p className="contact-fallback">Your message is still here. <a href={emailFallback}>Open a prefilled email</a> to send it from your email app.</p>}<p className="form-footnote">Prefer email? My inbox is always open.</p></motion.form></div></section>;
}

export function Footer() {
  return <footer className="site-footer"><div className="page-width footer-content"><a className="brand" href="#home"><span className="brand-symbol" aria-hidden="true">p<span>.</span></span><span>pratik das<span className="brand-period">.</span></span></a><p>Thoughtfully designed. Carefully built.</p><div><a href="https://github.com/pratikdas018" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github size={19} /></a><a href="https://www.linkedin.com/in/pratik018" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={19} /></a><a href={EMAIL_COMPOSE_URL} target="_blank" rel="noopener noreferrer" aria-label="Email"><Mail size={19} /></a></div><span className="footer-copyright">© {new Date().getFullYear()} Pratik Chandra Das</span></div></footer>;
}
