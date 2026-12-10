// Pure portfolio answering logic. The sync script copies this module to the API.
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const normalize = (value = '') => String(value).normalize('NFKC').toLowerCase()
  .replace(/[’']/g, '').replace(/[^a-z0-9+#.]+/g, ' ').trim();
const contains = (text, term) => new RegExp(`(^|[^a-z0-9+#])${escapeRegex(normalize(term))}(?=$|[^a-z0-9+#])`, 'i').test(normalize(text));
const unique = (items) => [...new Set(items.filter(Boolean))];

export const normalizeSpokenQuestion = (text) => text.trim()
  .replace(/\b(?:prateek|protik)\b/gi, 'Pratik')
  .replace(/\b(?:algo\s+loom|algo\s+loam|code\s+sight|code\s+site|codesight)\b/gi, 'algoloom')
  .replace(/\bsnap\s+scroll\b/gi, 'SnapScroll')
  .replace(/\bpostgre\s*(?:sql|sequel)|\bpostgres\s+sequel\b/gi, 'PostgreSQL')
  .replace(/\b(next|node|react|express)\s+(?:js|j\s+s)\b/gi, '$1.js');

export const projectName = (project) => project.title.split(/\s[—–-]\s/)[0];
const aliases = {
  algoloom: ['algoloom', 'algo loom', 'codesight', 'code sight'],
  snapscroll: ['snapscroll', 'snap scroll'],
  'api monitoring': ['api monitoring', 'api monitor', 'monitoring platform', 'incident response platform'],
  'drop day': ['drop day', 'dropday', 'flash sale', 'flash-sale'],
  cinecircle: ['cinecircle', 'cine circle'],
  foodiefly: ['foodiefly', 'foodie fly'],
  neurochat: ['neurochat', 'neuro chat'],
  foodbridge: ['foodbridge', 'food bridge'],
  lms: ['lms', 'learning management system'],
};
const getAliases = (project) => Object.entries(aliases).find(([key]) => normalize(project.title).startsWith(key))?.[1] || [projectName(project)];
export const findProjects = (text, portfolio) => portfolio.projects.filter((project) => getAliases(project).some((alias) => contains(text, alias)));
const technologyKey = (value) => normalize(value).replace(/\s*\(?(basic|es6)\)?\+?$/g, '')
  .replace(/\s+\d+(?:\.\d+)*$/g, '').replace(/\.js$/, '').replace(/\s+js$/, '')
  .replace(/^postgres$/, 'postgresql').replace(/^html5$/, 'html').replace(/^css3$/, 'css').trim();

export const skillGroups = (portfolio) => ({ ...portfolio.skills, ...portfolio.profile.additionalSkills });
const skillIndex = (portfolio) => unique([
  ...Object.values(skillGroups(portfolio)).flat(),
  ...portfolio.projects.flatMap((project) => project.tech),
  ...portfolio.certifications.flatMap((certificate) => certificate.skills),
]);

export function analyzeQuestion(rawQuestion, history = [], portfolio) {
  const question = normalizeSpokenQuestion(rawQuestion);
  const text = normalize(question);
  const previousUserQuestions = history.filter((item) => item.role === 'user').slice(-3).reverse();
  let projects = findProjects(question, portfolio);
  const priorProjects = previousUserQuestions.map((item) => findProjects(item.content, portfolio)).find((items) => items.length) || [];
  const personal = /\b(pratik|he|his|him|you|your|yourself|me|my|candidate|developer)\b/.test(text);
  const comparison = /\b(compare|comparison|difference|versus|vs)\b/.test(text);
  const explicitTopic = /\b(contact|email address|phone|mobile|college|cgpa|education|degree|certifications?|internships?|work experience|salary|hobbies|age|resume|cv)\b/.test(text);
  const followUp = !explicitTopic && /\b(it|its|that|this|these|those|both)\b|^(and |what about|tell me more|explain more|what (?:tech|stack|technologies|features)|which (?:tech|stack|technologies)|tech stack|features|architecture|challenges|impact|approach|github|live demo)/.test(text);
  if (!projects.length && followUp) projects = priorProjects;
  if (comparison && projects.length === 1) projects = unique([...projects, ...priorProjects]).slice(0, 2);

  let topic = 'unknown';
  if (/^(hi|hello|hey|good morning|good evening)[.! ]*$/.test(text)) topic = 'greeting';
  else if (/\b(all about|everything about|complete background|full background|complete overview|full overview)\b/.test(text)) topic = 'about';
  else if (/\b(salary|notice period|hobbies|hobby|age|birthday|date of birth|family|married|joining date|immediate joiner|home address)\b/.test(text)) topic = 'undocumented';
  else if (/\b(assistant|chatbot|voice chat|portfolio ai)\b/.test(text) && !projects.length) topic = 'assistant';
  else if (projects.length) topic = 'project';
  else if (/\b(email|e mail|phone|mobile|telephone|contact|reach|linkedin|location|where.*(?:live|from|based)|github profile|portfolio (?:website|url|link))\b/.test(text)) topic = 'contact';
  else if (/\b(resume|cv|curriculum vitae)\b/.test(text)) topic = 'resume';
  else if (/\b(cgpa|gpa|college|university|school|education|degree|qualification|graduate|graduated|graduating|graduation|academic|marks|percentage|board|study|studied|studying)\b/.test(text)) topic = 'education';
  else if (/\b(certification|certifications|certificate|certificates|certified|zscaler|eduskills|euphoria|aws academy)\b/.test(text)) topic = 'certifications';
  else if (/\b(?:experience (?:in|with)|know|knows|familiar with|proficient in|work with|worked with)\s+/.test(text) && /^(?:does|do|is|can|has|have)\b/.test(text)) topic = 'skills';
  else if (/\b(experience|internship|intern|employer|company|companies|worked|working|employment|aiking|professional background|chrome extension|job automation|achievements?|accomplishments?)\b/.test(text)) topic = 'experience';
  else if (/\b(available|availability|opportunities|remote|relocation|relocate|freelance|looking for|career goals)\b/.test(text)) topic = 'availability';
  else if (/\b(project|projects|built|builds|applications|work samples)\b/.test(text)) topic = 'projects';
  else if (/\b(skills?|technologies|technology|tech|stack|languages?|frameworks?|databases?|tools?|know|knows|familiar|proficient|expertise|use|uses)\b/.test(text)
    || skillIndex(portfolio).some((skill) => contains(text, skill))) topic = 'skills';
  else if (/\b(background|about|introduce|introduction|summary|profile|who|yourself|strengths|hire|fit|full name|name|role|job title|bring to.*team)\b/.test(text)) topic = 'about';

  const generalRequest = /\b(?:write|generate|solve|calculate)\b.*\b(?:code|script|program|essay|equation)\b|\b(weather|current news|president|elon musk|capital of|stock price)\b/.test(text)
    || (!projects.length && !personal && /^(?:what is (?:java|python|machine learning|react|redis|docker)\b|how does\b|explain how\b|define\b)/.test(text));
  const portfolioTerms = /\b(portfolio|projects?|skills?|resume|cv|cgpa|college|education|certifications?|internships?|experience|contact|background|pratik|algoloom|snapscroll|aiking)\b/.test(text);
  const shortTopic = text.split(/\s+/).length <= 4 && topic !== 'unknown';
  const inScope = !generalRequest && (topic === 'greeting' || personal || projects.length > 0 || portfolioTerms || shortTopic || (followUp && history.length > 0));
  const section = /\b(tech|stack|technologies|language|framework|database|built with)\b/.test(text) ? 'tech'
    : /\b(challenge|challenges|problem|problems|difficult|difficulty)\b/.test(text) ? 'challenge'
      : /\b(architecture|approach|implemented|implementation|how|design|works|work)\b/.test(text) ? 'approach'
        : /\b(impact|outcome|result|results|benefit|benefits)\b/.test(text) ? 'impact'
          : /\b(features?|highlights|capabilities)\b/.test(text) ? 'highlights'
            : /\b(github|link|links|demo|download|release|source code|website)\b/.test(text) ? 'links' : 'overview';
  const retrievalQuery = [question, ...projects.map(projectName)].join(' ');
  return { question, text, projects, topic, section, inScope: Boolean(inScope), comparison, retrievalQuery };
}

export const OUT_OF_SCOPE = "I'm Pratik's portfolio assistant. I can help with his background, projects, technologies, experience, education, certifications, resume, and contact details.";
const notDocumented = (subject) => `${subject} isn't documented in Pratik's portfolio. You can contact him at developedwithpratik@gmail.com for the latest details.`;
const projectLinks = (project) => `[Source code](${project.github}) · [${project.tech.includes('Electron') ? 'Download / release' : 'Visit project'}](${project.link})`;
const technologyList = (portfolio) => Object.entries(skillGroups(portfolio)).map(([group, items]) => `**${group}:** ${items.join(', ')}`).join('\n\n');
const experienceSummary = (portfolio) => portfolio.experience.map((item) => `**${item.role} — ${item.company}**\n\n${item.period} · ${item.location}\n\n${item.summary}\n\n${item.highlights.map((highlight) => `- ${highlight}`).join('\n')}`).join('\n\n');
const projectOverview = (project) => `**${projectName(project)}**\n\n${project.description}\n\n**Tech stack:** ${project.tech.join(', ')}\n\n${(project.caseStudy?.highlights || []).slice(0, 4).map((item) => `- ${item}`).join('\n')}\n\n${projectLinks(project)}`;

export function answerPortfolioQuestion(question, history, portfolio, { fallback = false } = {}) {
  const context = analyzeQuestion(question, history, portfolio);
  const { topic, text, projects, section } = context;
  let answer;
  let handled = true;
  if (!context.inScope) answer = OUT_OF_SCOPE;
  else if (topic === 'greeting') answer = `Hi! I'm ${portfolio.profile.name}'s portfolio assistant. What would you like to know about his work?`;
  else if (topic === 'undocumented') answer = notDocumented('That personal or employment detail');
  else if (topic === 'contact') {
    const profile = portfolio.profile;
    const fields = [];
    if (/\b(email|e mail|mail)\b/.test(text)) fields.push(profile.email);
    if (/\b(phone|mobile|telephone|number)\b/.test(text)) fields.push(profile.phone);
    if (/\blinkedin\b/.test(text)) fields.push(profile.linkedin);
    if (/\bgithub\b/.test(text)) fields.push(profile.github);
    if (/\b(website|url|portfolio link)\b/.test(text)) fields.push(profile.website);
    if (/\b(location|where|based|live|from)\b/.test(text)) fields.push(profile.location);
    answer = fields.length ? fields.join('\n\n') : `- Email: ${profile.email}\n- Phone: ${profile.phone}\n- LinkedIn: ${profile.linkedin}\n- GitHub: ${profile.github}\n- Location: ${profile.location}`;
  } else if (topic === 'resume') {
    answer = `[Download Pratik's resume](${portfolio.profile.website}${encodeURI(portfolio.profile.resumePath)})\n\nIt covers his full-stack skills, AIKING SOLUTIONS internship, projects, and education.`;
  } else if (topic === 'education') {
    const degree = portfolio.education[0];
    if (/\b(cgpa|gpa)\b/.test(text)) answer = `${portfolio.profile.name}'s B.Tech ${degree.score}.`;
    else if (/\b(which college|which university|where.*stud|college name)\b/.test(text)) answer = degree.institute;
    else if (/\b(graduation|graduate|graduated|graduating|when|year)\b/.test(text)) answer = `${degree.degree} at ${degree.institute}, ${degree.duration}. ${degree.score}.`;
    else answer = portfolio.education.map((item) => `- **${item.degree}** — ${item.institute}; ${item.duration}; ${item.score}`).join('\n');
  } else if (topic === 'certifications') {
    answer = portfolio.certifications.map((item) => `- **${item.title}** — ${item.issuer}, ${item.date}. Skills: ${item.skills.join(', ')}. [View certificate](${item.link})`).join('\n\n');
  } else if (topic === 'availability') answer = portfolio.profile.availability;
  else if (topic === 'experience') {
    if (/\b(when|dates|period|duration|start|end)\b/.test(text)) answer = portfolio.experience.map((item) => `${item.company}: ${item.role}, ${item.period}.`).join('\n');
    else if (/\b(achievements?|accomplishments?|metrics|accuracy|reduced|improve|improved)\b/.test(text)) answer = portfolio.experience.map((item) => `At ${item.company}, Pratik's documented outcomes include:\n\n${(item.resumeHighlights || item.highlights).map((highlight) => `- ${highlight}`).join('\n')}`).join('\n\n');
    else answer = experienceSummary(portfolio);
  } else if (topic === 'assistant') {
    answer = 'This portfolio assistant uses React for chat and voice controls, an Express API, Gemini for AI responses and embeddings, and Qdrant for semantic retrieval. Voice input uses browser speech recognition when supported, with Deepgram transcription as a fallback. Spoken replies use the browser’s text-to-speech. Both modes answer from the same verified portfolio information.';
  } else if (topic === 'project') {
    if (context.comparison && projects.length >= 2) {
      answer = projects.map((project) => `**${projectName(project)}**\n\n${project.description}\n\n**Built with:** ${project.tech.join(', ')}\n\n**Approach:** ${project.caseStudy?.approach || project.description}`).join('\n\n---\n\n');
      handled = fallback || !/\b(recommend|better|fit|choose|tradeoffs?)\b/.test(text);
    } else {
      const project = projects[0];
      const check = text.match(/\b(?:use|uses|using|support|supports|built with)\s+(.+?)(?:\?|$)/);
      if (check && /^(?:does|do|is|was|can)\b/.test(text)) {
        const candidate = technologyKey(check[1].replace(/\b(?:or not|as a database)\b/g, '').trim());
        const known = project.tech.find((tech) => technologyKey(tech) === candidate);
        answer = known ? `Yes. ${projectName(project)} uses ${known}.` : `${check[1].trim()} isn't explicitly documented in ${projectName(project)}'s technology stack.`;
      } else if (section === 'tech') answer = `${projectName(project)} is built with ${project.tech.join(', ')}.`;
      else if (section === 'links') answer = projectLinks(project);
      else if (section === 'highlights') answer = `**${projectName(project)} features:**\n\n${(project.caseStudy?.highlights || []).map((item) => `- ${item}`).join('\n')}`;
      else if (['challenge', 'approach', 'impact'].includes(section)) {
        answer = project.caseStudy?.[section] || project.description;
        handled = fallback || !/\b(how|why|explain|detail|tradeoff|specific|implement|architecture)\b/.test(text);
      } else answer = projectOverview(project);
    }
  } else if (topic === 'projects') {
    const technologies = skillIndex(portfolio).filter((tech) => contains(text, tech));
    const selected = portfolio.projects.filter((project) => !technologies.length || technologies.some((tech) => project.tech.some((item) => technologyKey(item) === technologyKey(tech))));
    answer = selected.length ? selected.map((project) => `- **${projectName(project)}:** ${project.description}\n  ${projectLinks(project)}`).join('\n\n') : notDocumented('A project using that technology');
  } else if (topic === 'skills') {
    const check = text.match(/\b(?:know|knows|use|uses|familiar with|proficient in|work with|worked with|experience (?:in|with))\s+(.+?)(?:\?|$)/);
    if (check && /^(?:does|do|is|can|has|have)\b/.test(text)) {
      answer = check[1].replace(/\b(?:any|the)\b/g, '').split(/\s+and\s+|,\s*/).filter(Boolean).map((candidate) => {
        const known = skillIndex(portfolio).find((skill) => technologyKey(skill) === technologyKey(candidate));
        if (!known) return `${candidate.trim()} isn't explicitly listed in Pratik's documented skills or project stacks.`;
        const example = portfolio.projects.find((project) => project.tech.some((tech) => technologyKey(tech) === technologyKey(known)));
        return `Yes. ${known} is documented in Pratik's portfolio.${example ? ` He uses it in ${projectName(example)}.` : ''}`;
      }).join('\n\n');
    } else {
      const groups = skillGroups(portfolio);
      const selected = Object.entries(groups).filter(([group]) => /\bfrontend\b/.test(text) ? /frontend/i.test(group) : /\bbackend\b/.test(text) ? /backend/i.test(group) : /\bdatabases?\b/.test(text) ? /database/i.test(group) : true);
      answer = selected.map(([group, items]) => `**${group}:** ${items.join(', ')}`).join('\n\n');
    }
  } else if (topic === 'about') {
    const degree = portfolio.education[0];
    answer = `**${portfolio.profile.name} — ${portfolio.profile.role}**\n\n${portfolio.profile.summary}\n\n- **Based in:** ${portfolio.profile.location}\n- **Experience:** ${portfolio.experience[0].role} at ${portfolio.experience[0].company} (${portfolio.experience[0].period})\n- **Education:** ${degree.degree}, ${degree.institute}, ${degree.duration}; ${degree.score}\n- **Projects:** ${portfolio.projects.map(projectName).join(', ')}\n\n${portfolio.profile.availability}`;
    handled = fallback || !/\b(hire|fit|strengths|recommend|why|suitable)\b/.test(text);
    if (/\b(?:what is|whats|tell me|your|his)\b.*\b(?:full name|name)\b/.test(text)) answer = portfolio.profile.name;
    else if (/\b(?:role|job title)\b/.test(text) && !/\b(background|overview|all about)\b/.test(text)) answer = `${portfolio.profile.name} is a ${portfolio.profile.role}. His documented internship was as a ${portfolio.experience[0].role} at ${portfolio.experience[0].company}.`;
  } else {
    answer = notDocumented('That detail');
    handled = fallback;
  }
  if (context.inScope && ['project', 'skills', 'experience', 'education', 'certifications', 'about'].includes(topic)
    && /\b(how|why|tradeoffs?|architecture|lessons|learned|strengths|suitable|recommend|fit)\b/.test(text)) handled = fallback;
  return { answer, handled, context };
}

// Voice keeps lists brief while preserving the same verified facts as chat.
export function voicePortfolioAnswer(result, portfolio) {
  if (!result.context.inScope) return result.answer;
  const { topic, text, projects, section, comparison } = result.context;
  const list = (items) => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
  if (topic === 'undocumented') return "I don't have that detail in Pratik's portfolio. You can ask him directly for the latest information.";
  if (topic === 'about' && !/\b(name|role|job title)\b/.test(text)) {
    const internship = portfolio.experience[0];
    return `Pratik's a ${portfolio.profile.role.toLowerCase()} based in ${portfolio.profile.location}. He builds web applications and desktop developer tools. He also worked as a ${internship.role} at ${internship.company}. Two of his projects are ${list(portfolio.projects.slice(0, 2).map(projectName))}. ${portfolio.profile.availability}`;
  }
  if (topic === 'experience') {
    const internship = portfolio.experience[0];
    const period = internship.period.replace(/\s+-\s+/, ' to ');
    if (/\b(when|dates|period|duration|start|end)\b/.test(text)) return `His internship at ${internship.company} ran from ${period}. He worked as a ${internship.role}.`;
    if (/\b(achievements?|accomplishments?|metrics|accuracy|reduced|improve|improved)\b/.test(text)) return `At ${internship.company}, his work ${internship.resumeHighlights[0].replace(/^Reduced/, 'reduced').replace(/\.$/, '')}. He also ${internship.resumeHighlights[1].replace(/^Achieved/, 'achieved')}`;
    return `He worked as a ${internship.role} at ${internship.company}, from ${period}. ${internship.summary} ${internship.resumeHighlights.slice(0, 2).join(' ')}`;
  }
  if (topic === 'education' && /\b(cgpa|gpa)\b/.test(text)) return `His CGPA is ${portfolio.education[0].score.replace(/^CGPA:\s*/i, '')}.`;
  if (topic === 'certifications') return `He's completed ${portfolio.certifications.length} certifications. ${portfolio.certifications.map((certificate) => `${certificate.title}, from ${certificate.issuer}.`).join(' ')} You can open the certificates on the portfolio.`;
  if (topic === 'project' && projects.length === 1 && !comparison && section === 'overview' && !/^(?:does|do|is|was|can)\b/.test(text)) {
    const project = projects[0];
    return `${projectName(project)} is ${project.description.replace(/^[Aa]n?\s+/, (article) => article.toLowerCase()).replace(/\.$/, '')}. Its stack includes ${list(project.tech.slice(0, 6))}.`;
  }
  if (topic === 'projects') {
    const technologies = skillIndex(portfolio).filter((tech) => contains(text, tech));
    const selected = portfolio.projects.filter((project) => !technologies.length || technologies.some((tech) => project.tech.some((item) => technologyKey(item) === technologyKey(tech))));
    return selected.length ? `He's built ${list(selected.map(projectName))}. Which one would you like to hear about?` : "I don't see a project with that technology in his portfolio.";
  }
  if (topic === 'skills' && !/^(?:does|do|is|can|has|have)\b/.test(text)) {
    const groups = skillGroups(portfolio);
    const selected = Object.entries(groups).filter(([group]) => /\bfrontend\b/.test(text) ? /frontend/i.test(group) : /\bbackend\b/.test(text) ? /backend/i.test(group) : /\bdatabases?\b/.test(text) ? /database/i.test(group) : true);
    return selected.slice(0, 4).map(([group, items]) => `For ${group.toLowerCase()}, he works with ${list(items.slice(0, 4))}.`).join(' ') + ' I can also tell you where he uses a particular technology.';
  }
  if (topic === 'skills' && result.answer.startsWith('Yes.')) {
    return result.answer.replace(/Yes\. (.+?) is documented in Pratik's portfolio\./g, 'Yes, he works with $1.');
  }
  return result.answer;
}

export function portfolioDocuments(portfolio) {
  const profile = portfolio.profile;
  const documents = [
    { source: 'about.md', title: 'About Pratik', content: `${profile.name}\nRole: ${profile.role}\nLocation: ${profile.location}\n${profile.summary}\n${profile.availability}` },
    { source: 'skills.md', title: 'Technical skills', content: technologyList(portfolio) },
    { source: 'experience.md', title: 'Work experience', content: experienceSummary(portfolio) + '\n' + portfolio.experience.flatMap((item) => item.resumeHighlights || []).join('\n') },
    { source: 'education.md', title: 'Education', content: portfolio.education.map((item) => `${item.degree}\n${item.institute}\n${item.duration}\n${item.score}`).join('\n\n') },
    { source: 'certifications.md', title: 'Certifications', content: portfolio.certifications.map((item) => `${item.title}\n${item.issuer}\n${item.date}\nSkills: ${item.skills.join(', ')}\nCertificate: ${item.link}`).join('\n\n') },
    { source: 'contact.md', title: 'Contact', content: `Email: ${profile.email}\nPhone: ${profile.phone}\nLinkedIn: ${profile.linkedin}\nGitHub: ${profile.github}\nWebsite: ${profile.website}\nLocation: ${profile.location}` },
    { source: 'resume.md', title: 'Resume', content: `Resume: ${profile.website}${encodeURI(profile.resumePath)}\n${profile.summary}` },
  ];
  for (const project of portfolio.projects) {
    const name = projectName(project);
    documents.push({ source: `projects/${normalize(name).replace(/\s+/g, '-')}.md`, title: name, content: `${project.title}\n\n${project.description}\n\nTech stack: ${project.tech.join(', ')}\n\nChallenge: ${project.caseStudy?.challenge || ''}\n\nApproach: ${project.caseStudy?.approach || ''}\n\nImpact: ${project.caseStudy?.impact || ''}\n\nFeatures:\n${(project.caseStudy?.highlights || []).map((item) => `- ${item}`).join('\n')}\n\nGitHub: ${project.github}\nWebsite: ${project.link}`, project: { name, description: project.description, techStack: project.tech, github: project.github, liveDemo: project.link } });
  }
  return documents;
}

export function sourcesForContext(context, portfolio) {
  const documents = portfolioDocuments(portfolio);
  const names = context.projects.map(projectName);
  const mapping = { about: ['about.md', 'experience.md', 'education.md'], greeting: [], skills: ['skills.md'], education: ['education.md'], experience: ['experience.md'], availability: ['about.md'], contact: ['contact.md'], resume: ['resume.md'], certifications: ['certifications.md'], projects: [] };
  return documents.filter((document) => context.topic === 'projects' ? document.project : names.length ? names.includes(document.project?.name) : mapping[context.topic]?.includes(document.source));
}

export function toSpeechText(markdown) {
  return markdown.replace(/```[\s\S]*?```/g, 'A code example is shown in the chat.')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/https?:\/\/\S+/g, '')
    .replace(/\bC#/g, 'C sharp').replace(/\bC\+\+/g, 'C plus plus')
    .replace(/\b(Node|Next|Express)\.js\b/gi, '$1 J S').replace(/\bReact\.js\b/gi, 'React')
    .replace(/\balgoloom\b/gi, 'Algo Loom')
    .replace(/\b(\d+(?:\.\d+)?)\s*\/\s*10\b/g, '$1 out of 10')
    .replace(/^\s*#{1,6}\s+/gm, '').replace(/[*_`|]/g, '').replace(/^\s*[-•]\s+/gm, '')
    .replace(/\n+/g, '. ').replace(/\s+/g, ' ').replace(/(?:\.\s*){2,}/g, '. ').trim();
}
