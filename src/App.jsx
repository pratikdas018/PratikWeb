import { Suspense, lazy, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, MotionConfig, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { Github, ExternalLink, Briefcase, Code2, Database, Layout, Server, X, ArrowUp, CheckCircle, AlertCircle, Star, Users, GitPullRequest, CalendarDays, BadgeCheck, BookOpen, Flame } from 'lucide-react';
import { Navbar, Hero, About, Projects, ContactForm, Footer } from './components/PortfolioPresentation';
import TechnologyEcosystem from './components/TechnologyEcosystemDeferred';
import AssistantLauncher from './components/AssistantLauncher';
import CustomCursor from './components/CustomCursor';
import { useTheme } from './hooks/useTheme';
import { CERTIFICATIONS, SKILLS, EDUCATION, PROJECTS, EXPERIENCE } from './data/portfolio';
import { contactMailto, contactTemplateParams, contactDeliveryError, validateContact } from './lib/contact';
import { SiC, SiCplusplus, SiJavascript, SiNextdotjs, SiTypescript, SiReact, SiHtml5, SiCss, SiNodedotjs, SiExpress, SiMongodb, SiPostgresql, SiGit, SiGithub, SiPostman, SiFirebase, SiVercel, SiRender, SiGooglecloud, SiExpo } from 'react-icons/si';

// --- Data Configuration ---

const GitHubCalendar = lazy(() => import('react-github-calendar').then((module) => ({ default: module.GitHubCalendar })));

const NAV_LINKS = [
  { name: 'Experience', href: '#experience' },
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Projects', href: '#projects' },
  { name: 'GitHub', href: '#github' },
  { name: 'Education', href: '#education' },
  { name: 'Certifications', href: '#certifications' },
  { name: 'Contact', href: '#contact' },
];

const GITHUB_USERNAME = "pratikdas018";
const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`;

const LANGUAGE_STATS = [
  { name: "JavaScript", color: "#f7df1e" },
  { name: "TypeScript", color: "#3178c6" },
  { name: "React", color: "#61dafb" },
  { name: "Node.js", color: "#3c873a" },
  { name: "HTML", color: "#e34f26" },
  { name: "CSS", color: "#1572b6" },
  { name: "Python", color: "#3776ab" }
];

const INTERNSHIP_DETAILS_URL = "https://drive.google.com/drive/folders/11Hi4y9fruHLDAkx2emkORcbSMH96R-3h";

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim();
const EMAILJS_CONTACT_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_CONTACT_TEMPLATE_ID?.trim();
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim();

// --- Animation Variants ---

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const SKILL_ICON_MAP = {
  C: { icon: SiC, color: "A8B9CC" },
  "C++": { icon: SiCplusplus, color: "00599C" },
  "JavaScript (ES6+)": { icon: SiJavascript, color: "F7DF1E" },
  "Next.js": { icon: SiNextdotjs, color: "FFFFFF" },
  TypeScript: { icon: SiTypescript, color: "3178C6" },
  "TypeScript (Basic)": { icon: SiTypescript, color: "3178C6" },
  "React.js": { icon: SiReact, color: "61DAFB" },
  HTML5: { icon: SiHtml5, color: "E34F26" },
  CSS3: { icon: SiCss, color: "663399" },
  "Node.js": { icon: SiNodedotjs, color: "339933" },
  "Express.js": { icon: SiExpress, color: "FFFFFF" },
  MongoDB: { icon: SiMongodb, color: "47A248" },
  PostgreSQL: { icon: SiPostgresql, color: "4169E1" },
  Git: { icon: SiGit, color: "F05032" },
  GitHub: { icon: SiGithub, color: "FFFFFF" },
  Postman: { icon: SiPostman, color: "FF6C37" },
  Firebase: { icon: SiFirebase, color: "FFCA28" },
  Vercel: { icon: SiVercel, color: "FFFFFF" },
  Render: { icon: SiRender, color: "46E3B7" },
  "Google Cloud": { icon: SiGooglecloud, color: "4285F4" },
  Expo: { icon: SiExpo, color: "FFFFFF" }
};

const FALLBACK_SKILL_ICONS = {
  "REST API": "api",
  "Auth Workflows": "auth",
  "API Debugging": "debug",
  "VS Code": "code",
  SQL: "database"
};

const FallbackSkillIcon = ({ type, className = "" }) => {
  if (type === "auth") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        <path d="M12 15v2" />
      </svg>
    );
  }

  if (type === "debug") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 8h8" />
        <path d="M8 16h8" />
        <path d="M9 3v3" />
        <path d="M15 3v3" />
        <path d="M9 18v3" />
        <path d="M15 18v3" />
        <rect x="6" y="6" width="12" height="12" rx="3" />
      </svg>
    );
  }

  if (type === "database") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="7" ry="3" />
        <path d="M5 5v6c0 1.7 3.1 3 7 3s7-1.3 7-3V5" />
        <path d="M5 11v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 8 3 12l4 4" />
      <path d="m17 8 4 4-4 4" />
      <path d="M14 4 10 20" />
    </svg>
  );
};

const SkillIcon = ({ skill }) => {
  const config = SKILL_ICON_MAP[skill];
  const Icon = config?.icon;
  const color = config?.color === 'FFFFFF' ? 'var(--ink)' : config ? '#' + config.color : 'var(--accent)';
  return <span className="skill-pill" style={{ '--skill-color': color }}>
    {Icon ? <Icon size={19} aria-hidden="true" /> : <FallbackSkillIcon type={FALLBACK_SKILL_ICONS[skill]} className="h-5 w-5 shrink-0" />}
    <span>{skill}</span>
  </span>;
};

const Skills = () => {
  const iconMap = {
    "Programming & Frontend": <Layout className="w-6 h-6 mb-2 text-primary" />,
    "Backend & APIs": <Server className="w-6 h-6 mb-2 text-primary" />,
    "Databases": <Database className="w-6 h-6 mb-2 text-primary" />,
    "Tools & Platforms": <Code2 className="w-6 h-6 mb-2 text-primary" />
  };

  return (
    <section id="skills" className="py-12 bg-slate-50 dark:bg-slate-900/50 transition-colors">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2 transition-colors">
            Skills
          </h2>
          <p className="text-slate-600 dark:text-slate-400 transition-colors">Programming, frontend, backend, database, and tooling skills I use across projects.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.entries(SKILLS).map(([category, items], index) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-primary/50 transition-colors shadow-sm dark:shadow-none"
            >
              {iconMap[category]}
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4 transition-colors">{category}</h3>
              <ul className="space-y-1.5">
                {items.map((skill) => (
                  <li key={skill}>
                    <SkillIcon skill={skill} />
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const AnimatedNumber = ({ value, suffix = "" }) => {
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { stiffness: 90, damping: 22 });
  const rounded = useTransform(springValue, (latest) => `${Math.round(latest).toLocaleString()}${suffix}`);

  useEffect(() => {
    motionValue.set(Number.isFinite(value) ? value : 0);
  }, [motionValue, value]);

  return <motion.span>{rounded}</motion.span>;
};

const GitHubSection = ({ theme }) => {
  const currentYear = new Date().getFullYear();
  const sectionRef = useRef(null);
  const [profile, setProfile] = useState(null);
  const [repos, setRepos] = useState([]);
  const [pullRequests, setPullRequests] = useState(0);
  const [contributionStats, setContributionStats] = useState({ total: 0, longestStreak: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;

    if (!element) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldLoad) {
      return;
    }

    let isMounted = true;

    const calculateLongestStreak = (items) => {
      const activeDays = items
        .filter((day) => day.count > 0)
        .map((day) => day.date)
        .sort();

      let longest = 0;
      let current = 0;
      let previousDate = null;

      activeDays.forEach((dateString) => {
        const currentDate = new Date(`${dateString}T00:00:00`);
        const diffInDays = previousDate
          ? Math.round((currentDate - previousDate) / (1000 * 60 * 60 * 24))
          : 1;

        current = diffInDays === 1 ? current + 1 : 1;
        longest = Math.max(longest, current);
        previousDate = currentDate;
      });

      return longest;
    };

    const loadGitHubData = async () => {
      try {
        const [profileResponse, reposResponse, prResponse, contributionResponse] = await Promise.all([
          fetch(`https://api.github.com/users/${GITHUB_USERNAME}`),
          fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`),
          fetch(`https://api.github.com/search/issues?q=author:${GITHUB_USERNAME}+type:pr`),
          fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=${currentYear}`)
        ]);

        if (!profileResponse.ok || !reposResponse.ok) {
          throw new Error("GitHub API rate limit or network error");
        }

        const profileData = await profileResponse.json();
        const reposData = await reposResponse.json();
        const prData = prResponse.ok ? await prResponse.json() : { total_count: 0 };
        const contributionData = contributionResponse.ok ? await contributionResponse.json() : null;
        const contributions = contributionData?.contributions || [];

        if (isMounted) {
          setProfile(profileData);
          setRepos(reposData);
          setPullRequests(prData.total_count || 0);
          setContributionStats({
            total: contributions.reduce((sum, day) => sum + day.count, 0),
            longestStreak: calculateLongestStreak(contributions)
          });
          setHasError(false);
        }
      } catch {
        if (isMounted) {
          setHasError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadGitHubData();

    return () => {
      isMounted = false;
    };
  }, [currentYear, shouldLoad]);

  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const statCards = [
    { title: "Public Repositories", value: profile?.public_repos || 0, icon: BookOpen },
    { title: "Stars on Recent Repositories", value: totalStars, icon: Star },
    { title: `Total Contributions (${currentYear})`, value: contributionStats.total, icon: CalendarDays },
    { title: "Longest Contribution Streak", value: contributionStats.longestStreak, icon: Flame },
    { title: "Total Pull Requests", value: pullRequests, icon: GitPullRequest },
    { title: "Followers", value: profile?.followers || 0, icon: Users }
  ];

  return (
    <section ref={sectionRef} id="github" className="py-12 bg-slate-50 dark:bg-slate-900/50 transition-colors">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="mb-12"
        >
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 transition-colors">GitHub</h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
            A snapshot of my open-source journey and coding consistency.
          </p>
        </motion.div>

        {hasError && (
          <div className="mb-8 rounded-2xl border border-amber-300/50 bg-amber-50 dark:bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-200">
            GitHub data is temporarily unavailable, likely because of API rate limits. The section will refresh automatically on reload.
          </div>
        )}

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                variants={fadeInUp}
                whileHover={{ y: -6, scale: 1.02 }}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 shadow-md transition-colors"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  {isLoading && <span className="h-2 w-16 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse" />}
                </div>
                <p className="mt-5 text-sm font-medium text-slate-500 dark:text-slate-400">{card.title}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                  {isLoading || hasError ? <span aria-label={isLoading ? "Loading statistic" : "Statistic unavailable"}>&mdash;</span> : <AnimatedNumber value={card.value} />}
                </p>
              </motion.div>
            );
          })}
        </motion.div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-8">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 shadow-md overflow-hidden"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Contribution Calendar</h3>
              <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{currentYear}</span>
            </div>
            <div className="github-calendar overflow-x-auto rounded-xl p-4">
              <Suspense fallback={<div className="h-40 rounded-xl bg-slate-800 animate-pulse" aria-label="Loading GitHub contribution calendar" />}>
                {shouldLoad && <GitHubCalendar
                  username={GITHUB_USERNAME}
                  year={currentYear}
                  colorScheme={theme}
                  blockSize={12}
                  blockMargin={4}
                  fontSize={12}
                  hideColorLegend={false}
                  labels={{ totalCount: "{{count}} contributions in {{year}}" }}
                />}
              </Suspense>
            </div>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 shadow-md"
          >
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Technologies I Work With</h3>
            <div className="mt-6 space-y-5">
              {LANGUAGE_STATS.map((language) => (
                <motion.div key={language.name} variants={fadeInUp}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: language.color }}></span>
                      {language.name}
                    </span>
                    <CheckCircle size={15} className="text-primary" aria-hidden="true" />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="mt-12 text-center">
          <motion.a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View Pratik Chandra Das GitHub profile"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-white hover:bg-blue-600 transition-colors shadow-lg shadow-primary/20"
          >
            <Github size={20} aria-hidden="true" />
            View GitHub Profile
          </motion.a>
        </div>
      </div>
    </section>
  );
};

const Experience = () => {
  return (
    <section id="experience" className="py-12 bg-slate-50 dark:bg-slate-900/50 transition-colors">
      <div className="max-w-6xl mx-auto px-6">
        <div className="experience-title-row mb-12 flex items-center gap-4">
          <motion.h2
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2 transition-colors"
          >
            Work Experience
          </motion.h2>
          <span className="experience-title-line" aria-hidden="true"></span>
        </div>

        <div className="experience-list grid grid-cols-1 gap-6 relative">
          <span className="experience-timeline-line" aria-hidden="true"></span>
          <motion.div
            className="experience-entry relative"
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="experience-timeline-dot" aria-hidden="true">
              <Briefcase size={22} />
            </div>

            <div className="experience-card p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-md">
              <span className="experience-card-accent" aria-hidden="true"></span>
              <div className="experience-card-header">
                <div>
                  <h3 className="experience-role text-lg font-semibold text-slate-900 dark:text-white">{EXPERIENCE.role}</h3>
                  <p className="experience-company text-sm text-slate-500 dark:text-slate-400">{EXPERIENCE.company}</p>
                </div>
                <p className="experience-date-pill mt-2 text-sm font-medium text-primary">{EXPERIENCE.period}</p>
              </div>
              <p className="experience-summary mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {EXPERIENCE.summary}
              </p>
              <ul className="experience-highlights mt-3 text-sm text-slate-600 dark:text-slate-300 list-disc list-inside space-y-1">
                <li className="experience-highlight">
                  <CheckCircle className="experience-check-icon" size={20} aria-hidden="true" />
                  <span>{EXPERIENCE.highlights[0]}</span>
                </li>
                <li className="experience-highlight">
                  <CheckCircle className="experience-check-icon" size={20} aria-hidden="true" />
                  <span>{EXPERIENCE.highlights[1]}</span>
                </li>
                <li className="experience-highlight">
                  <CheckCircle className="experience-check-icon" size={20} aria-hidden="true" />
                  <span>{EXPERIENCE.highlights[2]}</span>
                </li>
              </ul>
              <a
                href={INTERNSHIP_DETAILS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="experience-detail-link mt-4 inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-md border border-primary text-primary hover:bg-blue-50 dark:hover:bg-slate-800 transition"
              >
                View Details
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
const Education = () => {
  return (
    <section id="education" className="py-12 bg-white dark:bg-dark transition-colors">
      <div className="max-w-6xl mx-auto px-6">
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="text-3xl font-bold text-slate-900 dark:text-white mb-12 transition-colors"
        >
          Education
        </motion.h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {EDUCATION.map((item, index) => (
            <motion.div
              key={item.degree}
              className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-md"
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{item.degree}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.institute}</p>
              <p className="mt-3 text-sm text-primary font-medium">{item.score}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.duration}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Certifications = () => {
  return (
    <section id="certifications" className="py-12 bg-slate-50 dark:bg-slate-900/50 transition-colors">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="mb-12"
        >
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 transition-colors">Certifications</h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
            Professional certifications and continuous learning.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {CERTIFICATIONS.map((certificate, index) => (
            <motion.article
              key={certificate.title}
              variants={fadeInUp}
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ duration: 0.35, delay: index * 0.08 }}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-[1px] shadow-md backdrop-blur"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/45 via-transparent to-emerald-400/30 opacity-60 transition-opacity group-hover:opacity-100"></div>
              <div className="relative h-full rounded-2xl bg-white/95 dark:bg-slate-950/90 p-6">
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <span className="text-sm font-bold" aria-hidden="true">{certificate.logoText}</span>
                  </span>
                  <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    {certificate.date}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-semibold text-slate-900 dark:text-white">{certificate.title}</h3>
                <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">{certificate.issuer}</p>

                {certificate.credentialId && (
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Credential ID: {certificate.credentialId}</p>
                )}

                <div className="mt-5 flex flex-wrap gap-2" aria-label={`Skills learned in ${certificate.title}`}>
                  {certificate.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300"
                    >
                      <BadgeCheck size={13} className="text-primary" aria-hidden="true" />
                      {skill}
                    </span>
                  ))}
                </div>

                <a
                  href={certificate.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Verify ${certificate.title} certificate`}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 transition-colors"
                >
                  Verify Certificate
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

const Contact = ({ showToast }) => {
  const form = useRef();
  const submitting = useRef(false);
  const lastAttempt = useRef(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailFallback, setEmailFallback] = useState('');
  const [contactError, setContactError] = useState('');

  const sendEmail = async (event) => {
    event.preventDefault();
    if (submitting.current) return;
    if (!form.current?.reportValidity()) return;
    const formData = new FormData(form.current);
    const details = {
      name: String(formData.get('user_name') || ''),
      email: String(formData.get('user_email') || ''),
      message: String(formData.get('message') || ''),
    };
    if (String(formData.get('contact_website') || '').trim()) return;
    const validationError = validateContact(details);
    if (validationError) {
      setContactError(validationError);
      return;
    }
    if (Date.now() - lastAttempt.current < 2000) {
      setContactError('Please wait a moment before sending again.');
      return;
    }
    lastAttempt.current = Date.now();
    submitting.current = true;
    setIsSubmitting(true);
    setEmailFallback('');
    setContactError('');
    try {
      if (!EMAILJS_SERVICE_ID || !EMAILJS_CONTACT_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
        throw new Error('Email service is not configured');
      }
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_CONTACT_TEMPLATE_ID, contactTemplateParams(details), {
        publicKey: EMAILJS_PUBLIC_KEY,
        limitRate: { id: 'portfolio-contact', throttle: 2000 },
      });
      showToast('Message sent successfully!', 'success');
      form.current.reset();
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        import('canvas-confetti').then(({ default: confetti }) => {
          confetti({ particleCount: 65, spread: 65, origin: { y: 0.65 } });
        }).catch(() => {});
      }
    } catch (error) {
      setContactError(contactDeliveryError(error));
      setEmailFallback(contactMailto(details));
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return <ContactForm formRef={form} onSubmit={sendEmail} isSubmitting={isSubmitting} emailFallback={emailFallback} contactError={contactError} onInput={() => { setEmailFallback(''); setContactError(''); }} />;
};

const Toast = ({ message, type, onClose }) => (
  <motion.div
    role="status"
    aria-live="polite"
    initial={{ opacity: 0, y: 50, x: '-50%' }}
    animate={{ opacity: 1, y: 0, x: '-50%' }}
    exit={{ opacity: 0, y: 20, x: '-50%' }}
    className={`fixed bottom-10 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 ${type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
      }`}
  >
    {type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
    <span className="font-medium">{message}</span>
    <button aria-label="Dismiss notification" onClick={onClose} className="ml-2 opacity-80 hover:opacity-100"><X size={18} /></button>
  </motion.div>
);

function App() {
  const [theme, toggleTheme] = useTheme();

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3000);
  };

  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user"><CustomCursor /><div className="site-shell">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
      >
        <Navbar theme={theme} toggleTheme={toggleTheme} links={NAV_LINKS} />
        <main id="main-content">
          <Hero projectCount={PROJECTS.length} />
          <Experience />
          <TechnologyEcosystem projects={PROJECTS} />
          <Projects projects={PROJECTS} />
          <About projectCount={PROJECTS.length} />
          <Skills />
          <GitHubSection theme={theme} />
          <Education />
          <Certifications />
          <Contact showToast={showToast} />
        </main>
        <Footer />
        <AssistantLauncher />

        <AnimatePresence>
          {toast.show && (
            <Toast message={toast.message} type={toast.type} onClose={() => setToast((prev) => ({ ...prev, show: false }))} />
          )}
        </AnimatePresence>

        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={scrollToTop}
            className="scroll-top icon-button"
            aria-label="Back to top"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ArrowUp size={24} />
          </motion.button>
        )}
      </motion.div>
    </div></MotionConfig>
  );
}

export default App;


