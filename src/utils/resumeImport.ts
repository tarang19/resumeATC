import { ResumeData, Skill } from '../types';
import nlp from 'compromise';
import winkNLP from 'wink-nlp';
// @ts-ignore: model has no types
import winkModel from 'wink-eng-lite-web-model';
import { unified } from 'unified';
// @ts-ignore types may be missing
import retextEnglish from 'retext-english';
// @ts-ignore types may be missing
import retextKeywords from 'retext-keywords';

// Lightweight text extraction for PDF and DOCX. Falls back to plain text.
// Parsing is heuristic: we try to identify common sections and split lines.

type Extracted = {
  text: string;
};

async function extractTextFromPdf(file: File): Promise<Extracted> {
  try {
    // Use Vite ?url to resolve worker asset and set it explicitly
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const pdfjsLib = await import('pdfjs-dist/build/pdf.mjs');
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const workerSrcUrl = (await import('pdfjs-dist/build/pdf.worker.mjs?url')).default as string;
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrcUrl;

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    let text = '';
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const pageText = content.items.map((it: any) => it.str).join(' ');
      text += (pageNum > 1 ? '\n' : '') + pageText;
    }
    return { text };
  } catch (err) {
    console.error('PDF parse error', err);
    return { text: '' };
  }
}

async function extractTextFromDocx(file: File): Promise<Extracted> {
  try {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const { value } = await mammoth.extractRawText({ arrayBuffer });
    return { text: value || '' };
  } catch (err) {
    console.error('DOCX parse error', err);
    return { text: '' };
  }
}

async function extractText(file: File): Promise<Extracted> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf')) return extractTextFromPdf(file);
  if (name.endsWith('.docx')) return extractTextFromDocx(file);
  // Fallback: read as text
  const text = await file.text();
  return { text };
}

function createEmptyResume(): ResumeData {
  return {
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      linkedIn: '',
      website: '',
      title: ''
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    certifications: [],
    projects: [],
    languages: []
  };
}

function cleanTitle(raw: string): string {
  if (!raw) return '';
  let t = raw;
  // remove emails/phones and urls
  t = t.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '');
  t = t.replace(/(\+?\d[\d\s().-]{7,}\d)/g, '');
  t = t.replace(/https?:\/\/\S+/g, '');
  // remove labels like Technology Stack
  t = t.replace(/technology\s*stack[:\-]?/i, '');
  // collapse extra spaces and separators
  t = t.replace(/[|•·]/g, ' ');
  t = t.replace(/\s{2,}/g, ' ').trim();
  // enforce reasonable length
  if (t.length > 80) t = t.slice(0, 80).trim();
  // title case if mostly lowercase
  return t;
}

// Curated dictionaries to improve mapping
const COMPANY_SUFFIXES = [
  'Inc', 'Inc.', 'LLC', 'Ltd', 'Ltd.', 'Co', 'Co.', 'Corporation', 'Corp', 'Corp.', 'GmbH', 'PLC', 'Pvt', 'S.A.', 'SAS', 'Oy'
];
const COMMON_JOB_TITLES = [
  'Engineer','Software Engineer','Senior Software Engineer','Full Stack Engineer','Frontend Engineer','Backend Engineer','Developer','Senior Developer','Manager','Product Manager','Project Manager','Designer','UX Designer','UI Designer','Data Scientist','Data Analyst','Consultant','Architect','DevOps Engineer','SRE','Analyst','QA Engineer','Test Engineer','Marketing Manager','Sales Manager'
].map((s) => s.toLowerCase());
const KNOWN_SKILLS = new Set([
  'javascript','typescript','react','node','express','next.js','vue','angular','svelte','html','css','sass','less','tailwind','redux','mobx','graphql','apollo','jest','testing library','cypress','playwright','webpack','vite','rollup','babel','python','django','flask','fastapi','pandas','numpy','scikit-learn','tensorflow','pytorch','java','spring','kotlin','swift','objective-c','android','ios','react native','flutter','dart','golang','go','rust','c','c++','c#','.net','php','laravel','symfony','mysql','postgresql','mongodb','redis','elasticsearch','kafka','rabbitmq','docker','kubernetes','aws','gcp','azure','git','github','gitlab','ci/cd','linux','bash','powershell','jira','confluence','figma','adobe xd'
]);

function parseEmail(line: string): string | undefined {
  const match = line.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : undefined;
}

function parsePhone(line: string): string | undefined {
  const match = line.match(/(\+?\d[\d\s().-]{7,}\d)/);
  return match ? match[0] : undefined;
}

function parseDateRange(line: string): { start?: string; end?: string; current: boolean } {
  const months = '(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|January|February|March|April|June|July|August|September|October|November|December)';
  const year = '(19|20)\\d{2}';
  const m1 = new RegExp(`${months}\\s+${year}`, 'i');
  const m2 = new RegExp(`${months}\\s+${year}\\s*[-–—to]+\\s*(${months}\\s+${year}|Present|Current)`, 'i');
  const onlyYears = new RegExp(`${year}\\s*[-–—to]+\\s*(${year}|Present|Current)`, 'i');
  const res: { start?: string; end?: string; current: boolean } = { current: false };
  const range = line.match(m2) || line.match(onlyYears);
  if (range) {
    const s = range[0];
    const parts = s.split(/[-–—to]+/i).map((p) => p.trim());
    res.start = parts[0];
    res.end = parts[1];
    res.current = /present|current/i.test(parts[1] || '');
    return res;
  }
  const single = line.match(m1);
  if (single) {
    res.start = single[0];
  }
  return res;
}

function normalizeLines(text: string): string[] {
  return text
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}

function parseSkills(lines: string[]): Skill[] {
  // Prefer explicit skills section line
  const skillsLine = lines.find((l) => /^skills[:\-]?/i.test(l));
  const skillsText = skillsLine ? skillsLine.split(/skills[:\-]?/i)[1] : '';
  const candidates = skillsText ? skillsText.split(/[|,;•·]/) : [];
  const prelim = candidates.map((s) => s.trim()).filter(Boolean);
  const filtered = prelim.filter((s) => s.length <= 40);
  const prioritized = [
    ...filtered.filter((s) => KNOWN_SKILLS.has(s.toLowerCase())),
    ...filtered.filter((s) => !KNOWN_SKILLS.has(s.toLowerCase()))
  ];
  const unique = Array.from(new Set(prioritized)).slice(0, 20);
  return unique.map((name, idx) => ({ id: `sk_${idx}`, name, level: 'Intermediate', category: 'Technical' }));
}

function parseSections(text: string) {
  // Normalize to line-separated blocks and find header lines using regex
  const lines = text.replace(/\r/g, '').split('\n');
  const headers = [
    'professional summary',
    'summary',
    'objective',
    'experience',
    'work experience',
    'professional experience',
    'employment history',
    'education',
    'academic qualifications',
    'skills',
    'technical skills',
    'projects',
    'certifications',
    'languages'
  ];
  const isHeader = (line: string) => headers.some((h) => new RegExp(`^\s*${h}\s*:?$`, 'i').test(line.trim()));
  const parts: Record<string, string> = {};
  let current: string | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (line.length === 0) continue;
    if (isHeader(line)) {
      const key = headers.find((h) => new RegExp(`^\s*${h}\s*:?$`, 'i').test(line))!;
      current = key;
      if (!parts[current]) parts[current] = '';
      continue;
    }
    if (current) {
      parts[current] += (parts[current] ? '\n' : '') + line;
    }
  }
  return parts;
}

function derivePersonalInfo(lines: string[]) {
  const personal = {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedIn: '',
    website: '',
    title: ''
  };
  // Scan first block of lines (header area)
  const headerLines = lines.slice(0, 20).filter((l) => !/technology\s*stack/i.test(l));
  // Heuristic name: 2-4 words, each starts with capital letter
  const potentialName = headerLines.find((l) => {
    if (/\d/.test(l)) return false;
    const words = l.split(/\s+/).filter(Boolean);
    if (words.length < 2 || words.length > 6) return false;
    const cap = words.filter((w) => /^(?:[A-Z][a-z'’-]+|[A-Z]{2,})$/.test(w)).length;
    return cap >= Math.max(2, Math.floor(words.length * 0.6));
  });
  if (potentialName) personal.fullName = potentialName;
  for (const line of headerLines) {
    personal.email = personal.email || parseEmail(line) || '';
    personal.phone = personal.phone || parsePhone(line) || '';
    if (!personal.linkedIn && /linkedin\.com\//i.test(line)) personal.linkedIn = line;
    if (!personal.website && /https?:\/\//i.test(line) && !/linkedin\.com\//i.test(line)) personal.website = line;
    if (!personal.location && /(\b[A-Za-z]+,\s*[A-Za-z]{2}\b)/.test(line)) personal.location = line.match(/\b[A-Za-z]+,\s*[A-Za-z]{2}\b/)?.[0] || '';
    if (!personal.title && /(engineer|developer|manager|designer|analyst|consultant|architect|scientist)/i.test(line)) personal.title = cleanTitle(line);
  }
  // Clean title content if it leaked email/phone
  if (personal.title) personal.title = cleanTitle(personal.title);
  // If email/phone still missing, scan globally
  if (!personal.email) {
    const all = lines.join(' \n ');
    personal.email = parseEmail(all) || '';
  }
  if (!personal.phone) {
    const all = lines.join(' \n ');
    personal.phone = parsePhone(all) || '';
  }
  return personal;
}

function parseSummary(text: string): string {
  return normalizeLines(text)
    .filter((l) => !/^summary/i.test(l))
    .slice(0, 5)
    .join(' ');
}

async function tryServerAIFill(text: string): Promise<ResumeData | null> {
  try {
    const resp = await fetch('/api/parseResume', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (!data || typeof data !== 'object' || !('personalInfo' in data)) return null;
    return data as ResumeData;
  } catch {
    return null;
  }
}

export async function importResumeFile(file: File): Promise<ResumeData> {
  try {
    const extracted = await extractText(file);
    const cleaned = (extracted.text || '').replace(/\u0000/g, '');
    if (!cleaned || cleaned.trim().length === 0) {
      return createEmptyResume();
    }

    // Try server-side AI parser first; fallback to heuristics if unavailable
    const aiParsed = await tryServerAIFill(cleaned);
    if (aiParsed) {
      return aiParsed;
    }

    const resume = createEmptyResume();
    const lines = normalizeLines(cleaned);
    const doc = nlp(cleaned);
    const wnlp = winkNLP(winkModel);
    const wdoc = wnlp.readDoc(cleaned);
    // Retext keywords extraction
    try {
      const fileTree = await unified().use(retextEnglish).use(retextKeywords).process(cleaned);
      const data: any = fileTree.data;
      const phrases: string[] = (data.keyphrases || []).map((k: any) => k.matches?.[0]?.node?.value || '').filter(Boolean);
      const keywords: string[] = (data.keywords || []).map((k: any) => k.matches?.[0]?.node?.value || '').filter(Boolean);
      // Use top phrase as potential title if not set
      if (!resume.personalInfo.title && phrases.length > 0) {
        resume.personalInfo.title = phrases[0];
      }
      // Boost skills from keywords
      const kws = [...phrases, ...keywords]
        .map((s) => s.toLowerCase())
        .filter((s) => KNOWN_SKILLS.has(s));
      const missing = kws
        .filter((k, i, arr) => arr.indexOf(k) === i)
        .filter((k) => !resume.skills.some((s) => s.name.toLowerCase() === k))
        .map((name, idx) => ({ id: `sk_kw_${idx}`, name, level: 'Intermediate', category: 'Technical' as const }));
      if (missing.length) {
        resume.skills = [...resume.skills, ...missing].slice(0, 30);
      }
    } catch (e) {
      // Non-fatal
    }
    resume.personalInfo = derivePersonalInfo(lines);
    // Use NLP to improve name and locations if possible
    const people = doc.people().out('array');
    if (!resume.personalInfo.fullName && people.length > 0) {
      resume.personalInfo.fullName = people[0];
    }
    const places = doc.places().out('array');
    if (!resume.personalInfo.location && places.length > 0) {
      resume.personalInfo.location = places[0];
    }
    // Try wink-nlp entities for person and location
    if (!resume.personalInfo.fullName) {
      const ents = wdoc.entities();
      const personArr = ents
        .filter((e: any) => e.out(wnlp.its.type) === 'PERSON')
        .out();
      if (Array.isArray(personArr) && personArr.length > 0) {
        resume.personalInfo.fullName = personArr[0];
      }
    }
    if (!resume.personalInfo.location) {
      const ents = wdoc.entities();
      const locArr = ents
        .filter((e: any) => {
          const t = e.out(wnlp.its.type);
          return t === 'GPE' || t === 'LOC' || t === 'ORG';
        })
        .out();
      if (Array.isArray(locArr) && locArr.length > 0) {
        resume.personalInfo.location = locArr[0];
      }
    }

  const sections = parseSections('\n' + cleaned + '\n');
  // Summary / Objective
  const removeStackNoise = (s: string) => s
    .split('\n')
    .filter((l) => !/^\s*technology\s*stack/i.test(l))
    .join('\n');
  if (sections['professional summary']) {
    resume.summary = parseSummary(removeStackNoise(sections['professional summary']));
  } else if (sections['summary']) {
    resume.summary = parseSummary(removeStackNoise(sections['summary']));
  } else if (sections['objective']) {
    resume.summary = parseSummary(removeStackNoise(sections['objective']));
  } else {
    const guess = removeStackNoise(lines.slice(1, 10).join(' '));
    resume.summary = guess.slice(0, 800);
  }

  // Skills: prefer section content over single-line list
  if (sections['skills']) {
    const skillLines = sections['skills']
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const tokens = skillLines
      .flatMap((l) => l.split(/[,;|•·]/))
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 30);
    resume.skills = tokens.map((name, idx) => ({ id: `sk_${idx}`, name, level: 'Intermediate', category: 'Technical' }));
  } else {
    const parsedSkills = parseSkills(lines);
    resume.skills = parsedSkills;
  }

  // If skills still scarce, try to extract common nouns from NLP as skills candidates
  if (resume.skills.length < 5) {
    const termsA = doc.nouns().toLowerCase().out('array') as string[];
    const termsB = wdoc.tokens().out();
    const terms = [...termsA, ...termsB.map((t: string) => t.toLowerCase())];
    const unique = Array.from(new Set(terms))
      .filter((t) => t.length >= 2)
      .filter((t) => KNOWN_SKILLS.has(t))
      .slice(0, 20);
    const missing = unique
      .filter((t) => !resume.skills.some((s) => s.name.toLowerCase() === t))
      .map((name, idx) => ({ id: `sk_auto_${idx}`, name, level: 'Intermediate', category: 'Technical' as const }));
    resume.skills = [...resume.skills, ...missing].slice(0, 30);
  }

  // Very naive experience parsing: look for lines with date patterns to split items
  const experienceText =
    sections['experience'] || sections['work experience'] || sections['professional experience'] || sections['employment history'] || '';
  const experienceLines = experienceText.split('\n').map((l) => l.trim()).filter(Boolean);
  let expIdx = 0;
  let current: any = null;
  for (const l of experienceLines) {
    const dr = parseDateRange(l);
    if (dr.start || dr.end || /(present|current)/i.test(l)) {
      if (current) resume.experience.push(current);
      current = {
        id: `exp_${expIdx++}`,
        company: '',
        position: '',
        location: '',
        startDate: dr.start || '',
        endDate: dr.current ? '' : (dr.end || ''),
        current: dr.current,
        description: '',
        achievements: [] as string[]
      };
      continue;
    }
    if (!current) continue;
    // Try to split "Position - Company" or "Position at Company" or detect org suffixes
    if (!current.position || !current.company) {
      const byDash = l.split(/\s[-–—]\s/);
      const byAt = l.split(/\sat\s/i);
      if (byDash.length === 2) {
        current.position = current.position || byDash[0];
        current.company = current.company || byDash[1];
      } else if (byAt.length === 2) {
        current.position = current.position || byAt[0];
        current.company = current.company || byAt[1];
      } else if (COMPANY_SUFFIXES.some((s) => new RegExp(`\\b${s}\\b\.?$`).test(l))) {
        current.company = current.company || l;
      } else if (!current.position && COMMON_JOB_TITLES.includes(l.toLowerCase())) {
        current.position = l;
      } else if (!current.position) {
        current.position = l;
      } else if (!current.company) {
        current.company = l;
      } else {
        current.achievements.push(l.replace(/^[-•]\s*/, ''));
      }
    } else {
      current.achievements.push(l.replace(/^[-•]\s*/, ''));
    }
  }
  if (current) resume.experience.push(current);

  // Education: gather lines after header
  const educationText = sections['education'] || sections['academic qualifications'] || '';
  const educationLines = educationText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  let eduIdx = 0;
  let pendingEdu: any = null;
  for (const l of educationLines) {
    const isDegree = /\b(BS|BA|MS|MBA|PhD|B\.Sc|M\.Sc|Bachelor|Master|Doctor|Associate)\b/i.test(l);
    const isInstitution = /(University|College|Institute|School)\b/i.test(l);
    const dr = parseDateRange(l);
    if (isDegree) {
      if (pendingEdu) resume.education.push(pendingEdu);
      pendingEdu = {
        id: `edu_${eduIdx++}`,
        institution: '',
        degree: l,
        field: '',
        location: '',
        startDate: dr.start || '',
        endDate: dr.current ? '' : (dr.end || ''),
        gpa: undefined,
        honors: [] as string[]
      };
      continue;
    }
    if (isInstitution) {
      if (!pendingEdu) {
        pendingEdu = {
          id: `edu_${eduIdx++}`,
          institution: l,
          degree: '',
          field: '',
          location: '',
          startDate: dr.start || '',
          endDate: dr.current ? '' : (dr.end || ''),
          gpa: undefined,
          honors: [] as string[]
        };
      } else if (!pendingEdu.institution) {
        pendingEdu.institution = l;
      }
      continue;
    }
    if (pendingEdu) {
      if (!pendingEdu.field && /in\s+/.test(l)) pendingEdu.field = l;
      else pendingEdu.honors.push(l);
    }
  }
  if (pendingEdu) resume.education.push(pendingEdu);

  // Projects
  const projectLines = (sections['projects'] || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  projectLines.slice(0, 5).forEach((l, i) => {
    const name = l.split(/[-:|]/)[0].trim();
    const techMatch = l.match(/\(([^)]+)\)/);
    const techs = techMatch ? techMatch[1].split(/[,|]/).map((t) => t.trim()) : [];
    const githubMatch = l.match(/https?:\/\/github\.com\S*/i);
    resume.projects.push({
      id: `pr_${i}`,
      name,
      description: l,
      technologies: techs,
      url: githubMatch ? githubMatch[0] : undefined,
      github: githubMatch ? githubMatch[0] : undefined,
      startDate: '',
      endDate: ''
    });
  });

  // Certifications
  const certLines = (sections['certifications'] || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  certLines.slice(0, 5).forEach((l, i) => {
    const issuerMatch = l.match(/by\s+([^,]+)$/i);
    resume.certifications.push({ id: `cert_${i}`, name: l, issuer: issuerMatch ? issuerMatch[1] : '', date: '' });
  });

  // Languages
  const langLines = (sections['languages'] || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  langLines.slice(0, 5).forEach((l, i) => {
    const parts = l.split(/[-:()]/).map((p) => p.trim()).filter(Boolean);
    const name = parts[0];
    const prof = /native/i.test(l)
      ? 'Native'
      : /fluent/i.test(l)
      ? 'Fluent'
      : /conversational/i.test(l)
      ? 'Conversational'
      : 'Basic';
    resume.languages.push({ id: `lang_${i}`, name, proficiency: prof as any });
  });

    return resume;
  } catch (error) {
    console.error('importResumeFile failed', error);
    // Never throw to avoid UI failure; return empty resume as fallback
    return createEmptyResume();
  }
}


