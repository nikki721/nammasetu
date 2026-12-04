import type { InterfaceValues } from '../data/interfaceKannada';
import { dataService } from './dataService';
import type { AIAnalysis, CivicIssue, Department, IssueCategory, Severity } from '../types';
import { distanceKm, priorityMeta } from '../utils';

/**
 * SIMULATED issue analysis. No AI model, image processing or network call is involved.
 * Every result is a deterministic function of the report (category, text, location, id) and of the
 * other reports already stored, so the same report always gets the same analysis.
 */

/** Similar reports within this distance count as possible duplicates. */
export const DUPLICATE_RADIUS_KM = 0.2;

/** Fast, stable 32-bit string hash (FNV-1a). Used for small, repeatable variation between reports. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** How risky each kind of problem is by default (0 to 100). */
const baseRisk: Record<IssueCategory, number> = {
  manhole: 74,
  fallen_tree: 64,
  waterlogging: 62,
  pothole: 60,
  drainage: 60,
  streetlight: 42,
  footpath: 40,
  road_crack: 38,
  garbage: 30,
  other: 28,
  lake: 28,
  park: 18,
};

const urgentWords =
  /\b(deep|large|huge|big|wide|accident|injur\w*|danger\w*|fell|fallen|blocked|overflow\w*|children|child|school|elderly|night|dark|sparking|exposed|wires?|bleeding|crash\w*)\b/gi;
const minorWords = /\b(small|minor|tiny|little|slight|shallow)\b/gi;
const sensitivePlaces = /\b(school|hospital|junction|signal|main road|highway|metro|bus stop|market|temple|crossing|flyover|college)\b/i;

/** Severity bands: the priority score always sits inside the band of its severity. */
const bands: Array<{ min: number; severity: Severity }> = [
  { min: 80, severity: 'critical' },
  { min: 60, severity: 'high' },
  { min: 38, severity: 'medium' },
  { min: 0, severity: 'low' },
];

const damageTypes: Partial<Record<IssueCategory, [string, string, string]>> = {
  pothole: ['Shallow pothole', 'Moderate pothole', 'Deep pothole'],
  road_crack: ['Hairline surface crack', 'Open crack across the road', 'Crack with the road surface breaking up'],
  footpath: ['Uneven or loose slabs', 'Broken slabs, trip hazard', 'Collapsed section of footpath'],
  manhole: ['Damaged manhole cover', 'Open manhole', 'Open manhole on a busy road'],
  waterlogging: ['Shallow standing water', 'Road waterlogged, slow traffic', 'Deep water blocking the road'],
  garbage: ['Small waste accumulation', 'Large uncollected pile', 'Pile spilling onto the road'],
  fallen_tree: ['Fallen branches', 'Fallen tree partly blocking the way', 'Fallen tree blocking the road'],
  streetlight: ['Dim or flickering light', 'Light not working', 'Damaged pole or exposed wiring'],
  drainage: ['Blocked drain', 'Overflowing drain', 'Broken cover with overflow'],
};
const genericDamage: [string, string, string] = ['Minor issue', 'Moderate issue', 'Serious issue'];

const riskNote: Partial<Record<IssueCategory, string>> = {
  pothole: 'Risk to two-wheelers and other vehicles.',
  road_crack: 'Likely to get worse with rain and traffic.',
  footpath: 'Trip hazard for pedestrians, especially older people.',
  manhole: 'Serious fall and injury risk, especially after dark.',
  waterlogging: 'Blocks traffic and can hide road damage.',
  garbage: 'Hygiene concern and can block drains.',
  fallen_tree: 'Blocks movement and may damage property.',
  streetlight: 'Safety concern after dark.',
  drainage: 'Flooding and injury risk.',
};

/** Used only for reports filed under "Other": guesses a category from the citizen's own words. */
const textRules: Array<{ category: IssueCategory; pattern: RegExp }> = [
  { category: 'manhole', pattern: /manhole|man hole/i },
  { category: 'pothole', pattern: /pothole|pit in the road|hole in the road/i },
  { category: 'waterlogging', pattern: /waterlog|flood|standing water|puddle/i },
  { category: 'fallen_tree', pattern: /tree|branch/i },
  { category: 'streetlight', pattern: /street ?light|lamp|light pole|dark lane/i },
  { category: 'garbage', pattern: /garbage|trash|waste|litter|dump/i },
  { category: 'footpath', pattern: /footpath|pavement|sidewalk|slab/i },
  { category: 'drainage', pattern: /drain|sewage|sewer/i },
  { category: 'road_crack', pattern: /crack/i },
];

function inferCategory(text: string): IssueCategory | null {
  return textRules.find((r) => r.pattern.test(text))?.category ?? null;
}

export function confidenceLabel(confidence: number): string {
  if (confidence >= 85) return 'High confidence';
  if (confidence >= 70) return 'Medium confidence';
  return 'Low confidence, a person should check this';
}

export function severityFromScore(score: number): Severity {
  return bands.find((b) => score >= b.min)!.severity;
}

function pickDepartment(category: IssueCategory, departments: Department[]): string {
  return departments.find((d) => d.categories.includes(category))?.id ?? '';
}

/** Pure function: builds the analysis for one report from the other stored reports. Nothing is saved here. */
export function analyzeIssue(issue: CivicIssue, allIssues: CivicIssue[], departments: Department[], now: Date = new Date()): AIAnalysis {
  const seed = hash(issue.id);
  const text = `${issue.description} ${issue.location.landmark ?? ''} ${issue.location.locality ?? ''}`;

  // 1. Detection: trust the citizen's category, except for "Other", where the wording may point to one.
  const inferred = issue.category === 'other' ? inferCategory(issue.description) : null;
  const detectedCategory: IssueCategory = inferred ?? issue.category;

  // 2. Duplicate check: other unresolved reports of the same kind within 200 m.
  const duplicateIssueIds = allIssues
    .filter(
      (o) =>
        o.id !== issue.id &&
        o.status !== 'resolved' &&
        (o.ai?.detectedCategory ?? o.category) === detectedCategory &&
        distanceKm(o.location, issue.location) <= DUPLICATE_RADIUS_KM,
    )
    .map((o) => o.id);

  // 3. Risk score (also the priority score): base risk for the category, then adjustments.
  const urgent = Math.min(2, (issue.description.match(urgentWords) ?? []).length);
  const minor = Math.min(1, (issue.description.match(minorWords) ?? []).length);
  const sensitive = sensitivePlaces.test(text) ? 6 : 0;
  const duplicates = Math.min(2, duplicateIssueIds.length) * 4;
  const jitter = seed % 6; // 0 to 5, so two similar reports are not identical
  const raw = baseRisk[detectedCategory] + urgent * 7 - minor * 10 + sensitive + duplicates + jitter;
  const priorityScore = Math.max(5, Math.min(99, raw));
  const severity = severityFromScore(priorityScore);

  // 4. Damage classification from category and severity.
  const levels = damageTypes[detectedCategory] ?? genericDamage;
  const damageType = levels[severity === 'low' ? 0 : severity === 'medium' ? 1 : 2];

  // 5. Confidence: high when the category was chosen directly, lower when it had to be guessed.
  let confidence = 80 + (hash(issue.id + 'c') % 14); // 80 to 93
  if (issue.description.trim().length >= 15) confidence += 2;
  if (issue.category === 'other') confidence = inferred ? 70 + (hash(issue.id + 'c') % 12) : 55 + (hash(issue.id + 'c') % 10);
  confidence = Math.max(50, Math.min(97, confidence));

  // 6. Token: NS-P<level>-<4 digits>, unique among stored tokens.
  const used = new Set(allIssues.map((o) => o.ai?.priorityToken).filter(Boolean));
  const level = priorityMeta[severity].code.slice(1);
  let digits = 1000 + (seed % 9000);
  while (used.has(`NS-P${level}-${digits}`)) digits = digits >= 9999 ? 1000 : digits + 1;

  const place = issue.location.landmark ? ` near ${issue.location.landmark}` : '';
  const dupNote = duplicateIssueIds.length
    ? ` ${duplicateIssueIds.length} similar report${duplicateIssueIds.length > 1 ? 's' : ''} within 200 m.`
    : '';
  const summary = `${damageType}${place}. ${riskNote[detectedCategory] ?? 'Needs a site visit.'}${dupNote}`;

  return {
    severity,
    priorityToken: `NS-P${level}-${digits}`,
    recommendedDepartmentId: pickDepartment(detectedCategory, departments),
    summary,
    simulated: true,
    analyzedAt: now.toISOString(),
    detectedCategory,
    damageType,
    confidence,
    priorityScore,
    duplicateIssueIds,
  };
}

/**
 * Analyses a stored issue and saves the result on the issue record (`issue.ai`).
 * Never overwrites an existing analysis (so seed issues keep theirs). Returns the up-to-date issue.
 */
export function runAnalysis(issueId: string): CivicIssue | undefined {
  const issue = dataService.issues.getById(issueId);
  if (!issue || issue.ai) return issue;
  const ai = analyzeIssue(issue, dataService.issues.getAll(), dataService.departments.getAll());
  return dataService.issues.update(issueId, { ai, updatedAt: ai.analyzedAt }) ?? { ...issue, ai };
}

/** The seven stages shown to the citizen. Texts for "done" come from the finished analysis. */
export interface AnalysisStage {
  title: string;
  activeText: string;
  doneText: string;
  durationMs: number;
}

export function buildStages(
  issue: CivicIssue,
  ai: AIAnalysis,
  categoryName: (c: IssueCategory) => string,
  severityName: (s: Severity) => string,
  translate?: (text: string, values?: InterfaceValues) => string,
): AnalysisStage[] {
  const dups = ai.duplicateIssueIds?.length ?? 0;
  return [
    { title: 'Image received', activeText: 'Receiving your photo…', doneText: 'Your photo came with the report', durationMs: 800 },
    {
      title: 'Detecting the issue',
      activeText: 'Working out the type of problem…',
      doneText:
        translate?.('Detected: {category}', { category: categoryName(ai.detectedCategory ?? issue.category) }) ??
        `Detected: ${categoryName(ai.detectedCategory ?? issue.category)}`,
      durationMs: 1300,
    },
    { title: 'Classifying the damage', activeText: 'Describing the damage…', doneText: ai.damageType ?? 'Classified', durationMs: 1300 },
    {
      title: 'Estimating severity',
      activeText: 'Estimating how serious it is…',
      doneText: translate?.('{label} severity', { label: severityName(ai.severity) }) ?? `${severityName(ai.severity)} severity`,
      durationMs: 1300,
    },
    {
      title: 'Checking duplicate reports',
      activeText: 'Comparing with reports nearby…',
      doneText: dups ? `${dups} similar report${dups > 1 ? 's' : ''} within 200 m` : 'No similar reports nearby',
      durationMs: 1500,
    },
    {
      title: 'Calculating priority',
      activeText: 'Calculating the priority score…',
      doneText: translate?.('Priority score {score} / 100', { score: ai.priorityScore ?? '–' }) ?? `Priority score ${ai.priorityScore ?? '–'} / 100`,
      durationMs: 1200,
    },
    {
      title: 'Analysis complete',
      activeText: 'Preparing your result…',
      doneText: translate?.('Token {token}', { token: ai.priorityToken }) ?? `Token ${ai.priorityToken}`,
      durationMs: 600,
    },
  ].map((stage) =>
    translate ? { ...stage, title: translate(stage.title), activeText: translate(stage.activeText), doneText: translate(stage.doneText) } : stage,
  );
}
