import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { OpenAI } from 'openai';

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const port = process.env.PORT || 3001;
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: 'http://localhost:5173/' || undefined
});

const systemPrompt = `You are a resume parser. Return STRICT JSON that matches this TypeScript shape:
interface ResumeData { 
  personalInfo: { fullName: string; email: string; phone: string; location: string; linkedIn: string; website: string; title: string; };
  summary: string;
  experience: { id: string; company: string; position: string; location: string; startDate: string; endDate: string; current: boolean; description: string; achievements: string[]; }[];
  education: { id: string; institution: string; degree: string; field: string; location: string; startDate: string; endDate: string; gpa?: string; honors?: string[]; }[];
  skills: { id: string; name: string; level: 'Beginner'|'Intermediate'|'Advanced'|'Expert'; category: 'Technical'|'Soft'|'Language'|'Tool'; }[];
  certifications: { id: string; name: string; issuer: string; date: string; expiryDate?: string; credentialId?: string; }[];
  projects: { id: string; name: string; description: string; technologies: string[]; url?: string; github?: string; startDate: string; endDate?: string; }[];
  languages: { id: string; name: string; proficiency: 'Basic'|'Conversational'|'Fluent'|'Native'; }[];
}
Rules:
- Dates can be natural language ranges (e.g., 'Jun 2022 – Oct 2023') or YYYY formats.
- Derive reasonable IDs like 'exp_1', 'edu_1'.
- Keep arrays to max 10 items each.
- If uncertain, leave fields empty rather than hallucinating.
Return ONLY JSON. Do not include markdown fences.`;

function minimalHeuristic(text) {
  const empty = {
    personalInfo: { fullName: '', email: '', phone: '', location: '', linkedIn: '', website: '', title: '' },
    summary: '', experience: [], education: [], skills: [], certifications: [], projects: [], languages: []
  };
  if (!text || typeof text !== 'string') return empty;
  const lines = text.replace(/\r/g, '').split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const email = (text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/) || [])[0] || '';
  const phone = (text.match(/(\+?\d[\d\s().-]{7,}\d)/) || [])[0] || '';
  const linkedIn = (text.match(/https?:\/\/[^\s]*linkedin\.com[^\s]*/i) || [])[0] || '';
  const website = (text.match(/https?:\/\/[^\s]+/i) || [])[0] || '';
  const header = lines.slice(0, 10).filter((l) => !/technology\s*stack/i.test(l));
  const name = header.find((l) => !/\d/.test(l) && l.split(/\s+/).length <= 6) || '';
  const summary = lines.slice(0, 50).join(' ').slice(0, 600);
  const out = { ...empty };
  out.personalInfo = { fullName: name, email, phone, location: '', linkedIn, website, title: '' };
  out.summary = summary;
  return out;
}

async function callModelOnce(model, prompt) {
  const completion = await client.chat.completions.create({
    model,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ],
    temperature: 0.2,
    max_tokens: 1500
  });
  return completion.choices[0]?.message?.content || '{}';
}

app.post('/api/parseResume', async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: 'missing_api_key' });
    }
    const { text } = req.body || {};
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Missing text' });
    }
    // Pre-process and truncate input to avoid context overflow
    const collapsed = String(text)
      .replace(/[\u0000-\u001F\u007F]+/g, ' ')
      .replace(/\s{2,}/g, ' ');
    const sectionRegex = /(professional summary|summary|objective|experience|work experience|employment history|education|skills|projects|certifications|languages)/gi;
    const lines = collapsed.split(/\n+/);
    const picked = [];
    for (const ln of lines) {
      if (picked.length > 200) break;
      if (sectionRegex.test(ln) || ln.length < 200) {
        picked.push(ln);
      }
    }
    const shortText = picked.join('\n').slice(0, 15000);

    const models = [process.env.OPENAI_MODEL, 'gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-3.5-turbo'].filter(Boolean);
    let content = null;
    let lastError = null;
    for (const m of models) {
      try {
        content = await callModelOnce(m, shortText);
        if (content) break;
      } catch (e) {
        lastError = e;
      }
    }
    if (!content) throw lastError || new Error('no_model_output');
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      const match = content.match(/\{[\s\S]*\}/);
      if (match) parsed = JSON.parse(match[0]);
      else throw e;
    }
    return res.json(parsed);
  } catch (err) {
    const msg = err?.message || String(err);
    console.error('parseResume error', msg);
    // Return heuristic result with 200 to keep UX flowing
    return res.json(minimalHeuristic(req.body?.text || ''));
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/env-status', (_req, res) => {
  res.json({
    hasKey: Boolean(process.env.OPENAI_API_KEY),
    model: process.env.OPENAI_MODEL || null,
    port: Number(process.env.PORT) || 3001
  });
});

app.listen(port, () => {
  console.log(`AI parser listening on http://localhost:${port}`);
  console.log(`Env: OPENAI_API_KEY present = ${Boolean(process.env.OPENAI_API_KEY)}, model = ${process.env.OPENAI_MODEL || 'gpt-4o-mini'}`);
});


