import { NOTE_SECTIONS, UNIT_OVERVIEWS } from '../data/deNotesData';
import { DE_QUIZ_QUESTIONS } from '../data/deQuizData';
import { PYQ_PAPERS } from '../data/dePyqData';

const WHAT_IS_DE_GUIDE = `### 1. What is Digital Electronics?
**Digital Electronics** is the branch of electronics and computer engineering dealing with circuits and systems that represent, process, and store information using **discrete binary signals**: Logic \`0\` (LOW, ~0V) and Logic \`1\` (HIGH, +3.3V / +5V).

- **Analog vs. Digital**: Analog signals vary continuously over time, while Digital signals switch between discrete binary levels with high noise immunity, reliability, and programmability.
- **Complete 5-Unit Curriculum Overview**:
${UNIT_OVERVIEWS.map((u) => `  - **${u.number} (${u.title})**: ${u.scope}`).join('\n')}`;

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'are', 'with', 'that', 'this', 'from', 'what', 'when',
  'how', 'why', 'which', 'about', 'can', 'you', 'explain', 'define', 'give',
  'tell', 'please', 'does', 'into', 'all', 'any', 'course', 'question',
]);

export function searchClientCourseNotes(query: string): string {
  const qLower = query.toLowerCase().trim();
  const tokens = qLower.split(/[^a-z0-9]+/).filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  if (
    qLower === 'hi' ||
    qLower === 'hello' ||
    qLower.includes('digital electronics') ||
    qLower.includes('syllabus') ||
    qLower.includes('all units')
  ) {
    return `### Digital Electronics Course Study Reference\n*(Loaded from Verified 5-Unit Curriculum Notes)*\n\n${WHAT_IS_DE_GUIDE}`;
  }

  const hits: Array<{ title: string; body: string; score: number }> = [];

  for (const sec of NOTE_SECTIONS) {
    let score = 0;
    const hay = `${sec.title} ${sec.summary} ${sec.content}`.toLowerCase();
    for (const tok of tokens) {
      if (sec.title.toLowerCase().includes(tok)) score += 7;
      if (sec.summary.toLowerCase().includes(tok)) score += 4;
      if (hay.includes(tok)) score += 2;
    }
    if (score > 0) {
      hits.push({
        title: `${sec.unitTitle}: ${sec.title}`,
        body: `Summary: ${sec.summary}\n\n${sec.content.slice(0, 900)}`,
        score,
      });
    }
  }

  for (const q of DE_QUIZ_QUESTIONS) {
    let score = 0;
    const hay = `${q.topic} ${q.questionText} ${q.explanation}`.toLowerCase();
    for (const tok of tokens) {
      if (q.topic.toLowerCase().includes(tok)) score += 6;
      if (hay.includes(tok)) score += 3;
    }
    if (score > 0) {
      hits.push({
        title: `Quiz Reference (${q.topic})`,
        body: `Question: ${q.questionText}\nExplanation: ${q.explanation}`,
        score,
      });
    }
  }

  for (const paper of PYQ_PAPERS) {
    for (const pq of paper.questions) {
      let score = 0;
      const hay = `${pq.topic} ${pq.text} ${pq.solutionHint}`.toLowerCase();
      for (const tok of tokens) {
        if (pq.topic.toLowerCase().includes(tok)) score += 6;
        if (hay.includes(tok)) score += 3;
      }
      if (score > 0) {
        hits.push({
          title: `JNTUH ${paper.year} PYQ (${pq.topic})`,
          body: `Question: ${pq.text}\nSolution Key Points: ${pq.solutionHint}`,
          score,
        });
      }
    }
  }

  hits.sort((a, b) => b.score - a.score);
  const top = hits.slice(0, 3);
  if (top.length === 0) {
    return `### Digital Electronics Course Study Reference\n*(Loaded from Verified 5-Unit Curriculum Notes)*\n\n${WHAT_IS_DE_GUIDE}`;
  }

  return `### Digital Electronics Course Study Reference\n*(Loaded from Verified 5-Unit Curriculum Notes)*\n\n${top
    .map((h, idx) => `### ${idx + 1}. ${h.title}\n${h.body}`)
    .join('\n\n')}`;
}
