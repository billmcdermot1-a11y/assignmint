export type AssignmentType = 'essay' | 'report' | 'paragraph' | 'short-answers';
export type Tone = 'casual' | 'balanced' | 'formal';
export type Length = 'short' | 'medium' | 'long';

export interface GenOptions {
  topic: string;
  subject: string;
  type: AssignmentType;
  tone: Tone;
  length: Length;
  gradeLevel: string;
  name: string;
  dueDate: string;
  personalTouch: string;
  researchContext?: string[];
}

export const SUBJECTS = [
  'General',
  'English',
  'History',
  'Science',
  'Biology',
  'Chemistry',
  'Physics',
  'Math',
  'Geography',
  'Economics',
  'Computer Science',
  'Health',
  'Art',
  'Music',
  'Other',
];

export const LENGTH_TARGETS: Record<Length, { paragraphs: number; label: string }> = {
  short: { paragraphs: 3, label: 'Short (2-3 paragraphs)' },
  medium: { paragraphs: 5, label: 'Medium (4-5 paragraphs)' },
  long: { paragraphs: 8, label: 'Long (7-8 paragraphs)' },
};

export const TYPE_LABELS: Record<AssignmentType, string> = {
  essay: 'Essay',
  report: 'Report',
  paragraph: 'Paragraph',
  'short-answers': 'Short Answers',
};

export const TONE_LABELS: Record<Tone, string> = {
  casual: 'Casual',
  balanced: 'Balanced',
  formal: 'Formal',
};

export function parseScaffold(prompt: string): { headings: string[]; facts: string[] } {
  const headings: string[] = [];
  const facts: string[] = [];
  if (!prompt) return { headings, facts };

  for (const rawLine of prompt.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('#')) {
      const h = line.replace(/^#+\s*/, '').trim();
      if (h) headings.push(h);
      continue;
    }
    if (line.startsWith('-') || line.startsWith('*')) {
      const f = line.replace(/^[-*]\s*/, '').trim();
      if (f) facts.push(f);
      continue;
    }
  }

  return { headings, facts };
}

function esc(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pickSeeded<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

function mulberry32(seed: number): () => number {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function deriveTitle(topic: string, type: AssignmentType): string {
  const clean = topic.trim();
  if (!clean) return `Untitled ${TYPE_LABELS[type]}`;
  const truncated = clean.length > 64 ? `${clean.slice(0, 57)}...` : clean;
  return truncated;
}

function casualConnectors(): string[] {
  return [
    'Honestly, one thing that stands out is',
    'What’s interesting here is that',
    'A good way to see this is',
    'From what I can tell,',
    'It’s worth noting that',
    'Part of the reason is',
    'One detail that matters is',
  ];
}

function balancedConnectors(): string[] {
  return [
    'One reason for this is',
    'A clear example of this is',
    'This matters because',
    'In practice, this shows up when',
    'Another angle on this is',
    'The result of this is',
    'Looking closer,',
  ];
}

function formalConnectors(): string[] {
  return [
    'A significant factor is',
    'This is evidenced by',
    'Consequently,',
    'Furthermore,',
    'An important consideration is',
    'This demonstrates that',
    'In this context,',
  ];
}

function closingLines(tone: Tone): string[] {
  switch (tone) {
    case 'casual':
      return [
        'Overall, it’s a topic with more going on than it first seems.',
        'Either way, there’s a lot to unpack once you start looking.',
        'At the end of the day, the topic leaves plenty to think about.',
      ];
    case 'formal':
      return [
        'In conclusion, the topic warrants careful consideration.',
        'Ultimately, the findings support the importance of the subject.',
        'In summary, these points illustrate the significance of the topic.',
      ];
    default:
      return [
        'Overall, these points show why the topic is worth understanding.',
        'Taken together, the pieces fit into a clearer picture.',
        'In the end, the topic proves more layered than expected.',
      ];
  }
}

function openingLines(tone: Tone): string[] {
  switch (tone) {
    case 'casual':
      return [
        'Before getting into it, it helps to get the basics straight.',
        'To set the scene, a quick look at the background says a lot.',
        'First off, it makes sense to start with what’s actually being asked.',
      ];
    case 'formal':
      return [
        'To begin, an overview of the topic establishes the necessary context.',
        'An examination of the background clarifies the scope of the discussion.',
        'The following analysis begins by outlining the relevant context.',
      ];
    default:
      return [
        'To start, it helps to outline the background of the topic.',
        'The best place to begin is with a quick overview.',
        'Before diving in, some context makes the rest easier to follow.',
      ];
  }
}

function paraOpeners(tone: Tone): string[] {
  switch (tone) {
    case 'casual':
      return [
        'One thing worth mentioning is that',
        'It also helps to look at',
        'There’s also the fact that',
        'Another point is',
        'On top of that,',
        'Then there’s the question of',
      ];
    case 'formal':
      return [
        'A further consideration is',
        'It is also important to examine',
        'Additionally, one must account for',
        'Another relevant point is',
        'Moreover, attention should be given to',
        'Equally significant is',
      ];
    default:
      return [
        'Another important point is',
        'It’s also worth examining',
        'A related idea is',
        'Equally important is',
        'Beyond that,',
        'There’s also the matter of',
      ];
  }
}

function humanizeSentence(s: string, tone: Tone): string {
  let out = s;
  if (tone !== 'formal') {
    out = out.replace(/Additionally,/g, 'Also,');
    out = out.replace(/Furthermore,/g, 'On top of that,');
    out = out.replace(/However, /g, 'That said, ');
    out = out.replace(/Therefore, /g, 'So ');
  }
  if (tone !== 'casual') {
    out = out.replace(/\bgonna\b/g, 'going to');
    out = out.replace(/\bkids\b/g, 'students');
  }
  return out;
}

export function generateWork(opts: GenOptions, seedExtra = ''): string {
  const topic = opts.topic.trim() || 'the assigned topic';
  const subject = opts.subject || 'General';
  const gradeLevel = opts.gradeLevel.trim() || 'high school';
  const personal = opts.personalTouch.trim();
  const seed = hashString(topic + subject + opts.type + opts.tone + opts.length + personal + seedExtra);
  const rand = mulberry32(seed);

  const { headings, facts } = parseScaffold(topic);
  const researched = (opts.researchContext ?? []).filter((f) => f && f.length > 30);
  const numParas = LENGTH_TARGETS[opts.length].paragraphs;

  const connectors =
    opts.tone === 'casual'
      ? casualConnectors()
      : opts.tone === 'formal'
        ? formalConnectors()
        : balancedConnectors();

  const openers = paraOpeners(opts.tone);
  const closes = closingLines(opts.tone);
  const openings = openingLines(opts.tone);

  const factPool = facts.length > 0 ? facts : researched;
  const pickFact = (i: number): string =>
    factPool.length > 0 ? factPool[i % factPool.length] : '';

  const headerName = opts.name.trim() || 'Your Name';
  const headerDate = opts.dueDate.trim() || new Date().toLocaleDateString();

  const lines: string[] = [];

  lines.push(`${headerName}`);
  lines.push(`${subject} — ${TYPE_LABELS[opts.type]}`);
  lines.push(`${headerDate}`);
  lines.push('');

  if (opts.type === 'short-answers') {
    const numQ = Math.max(2, Math.min(6, Math.round(numParas * 0.8)));
    lines.push(`Short Answers: ${topic}`);
    lines.push('');
    for (let i = 0; i < numQ; i++) {
      const q = headings.length > 0 ? headings[i % headings.length] : `Question ${i + 1}`;
      lines.push(`Q${i + 1}. ${q}`);
      const fact = pickFact(i);
      const connector = pickSeeded(connectors, rand);
      const base = fact
        ? `${connector} ${fact}`
        : `${connector} ${topic} connects to what we covered in ${subject} class.`;
      lines.push(humanizeSentence(base, opts.tone));
      lines.push('');
    }
    return lines.join('\n');
  }

  lines.push(`${deriveTitle(topic, opts.type)}`);
  lines.push('');

  // Introduction
  const introOpen = pickSeeded(openings, rand);
  const contextHook = researched.length > 0
    ? ` Recent background reading shows: ${researched[0].replace(/\s+$/, '').replace(/\.+$/, '')}.`
    : '';
  const intro = `${introOpen} ${topic} is a topic that comes up in ${subject} because it connects to the bigger ideas in the unit.${contextHook} This work takes a closer look at why it matters and what it shows about ${subject.toLowerCase()} at the ${gradeLevel} level.`;
  lines.push(humanizeSentence(intro, opts.tone));
  lines.push('');

  // Body paragraphs
  for (let i = 0; i < numParas - 2; i++) {
    if (headings.length > 0 && headings[i]) {
      lines.push(`${headings[i]}`);
      lines.push('');
    }
    const opener = i === 0 ? 'One thing worth starting with is' : pickSeeded(openers, rand);
    const connector = pickSeeded(connectors, rand);
    const fact = pickFact(i);
    let body: string;
    if (fact) {
      body = `${opener} ${fact}. ${connector} this detail ties directly back to ${topic}, and it shows how the pieces of the unit fit together. When thinking about ${topic}, this point makes the ideas feel concrete rather than abstract, which makes it easier to remember and explain later.`;
    } else {
      const angles = [
        'how it applies outside of class',
        'the way it connects to earlier lessons',
        'why people disagree or see it differently',
        'what would change if the conditions were different',
        'how it shows up in everyday situations',
        'the part most people overlook at first',
      ];
      body = `${opener} ${pickSeeded(angles, rand)}. ${connector} ${topic} can be looked at from more than one side, and this particular angle reveals something that a quick reading misses. It also explains why the topic stays relevant in ${subject.toLowerCase()} and why it keeps coming back in later units.`;
    }
    lines.push(humanizeSentence(body, opts.tone));
    lines.push('');
  }

  // Conclusion
  const closing = pickSeeded(closes, rand);
  const outro = `${closing} ${topic} turned out to be about more than just facts; it’s about how the ideas connect and what they suggest going forward.`;
  lines.push(humanizeSentence(outro, opts.tone));

  if (personal) {
    lines.push('');
    lines.push(
      `A personal note: ${personal.replace(/\.+$/, '')}.`
    );
  }

  return lines.join('\n');
}

export function getPrintInstructions(type: string, tone: string, length: string): string[] {
  const instructions: string[] = [
    'Open the downloaded file on your computer (it works in any word processor or Google Docs).',
    'Set the font to Times New Roman or Arial, size 12 — that is what most teachers expect.',
    'Set line spacing to 1.5 or double spacing, so the work fills the right number of pages.',
    'Read the work once and change a few words into your own voice, so it truly sounds like you.',
    'Add your real name and the date at the top if you left them blank when generating.',
    'Print a single test page first, then print the full document when it looks right.',
  ];
  return instructions;
}
