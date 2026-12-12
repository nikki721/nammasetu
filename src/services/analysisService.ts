import type { AIAnalysis, CivicIssue, Department, IssueCategory, Severity } from '../types';
import { distanceKm, priorityMeta } from '../utils';

/** Similar reports within this distance count as possible duplicates. */
export const DUPLICATE_RADIUS_KM = 0.2;

export function preciseLocation(point: CivicIssue['location']) {
  if (point.source === 'manual' || (point.accuracy ?? 0) > DUPLICATE_RADIUS_KM * 1000 ||
      point.lat === undefined || point.lng === undefined || !Number.isFinite(point.lat) || !Number.isFinite(point.lng)
      || Math.abs(point.lat) > 90 || Math.abs(point.lng) > 180) return null;
  return { lat: point.lat, lng: point.lng };
}

function samePlace(a: CivicIssue['location'], b: CivicIssue['location']) {
  const first = preciseLocation(a), second = preciseLocation(b);
  if (first && second) return distanceKm(first, second) <= DUPLICATE_RADIUS_KM;
  const normalize = (s?: string) => s?.trim().toLowerCase().replace(/\s+/g, ' ');
  return !!a.locality && !!a.landmark && normalize(a.locality) === normalize(b.locality)
    && normalize(a.landmark) === normalize(b.landmark);
}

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

function findDuplicates(issue: CivicIssue, category: IssueCategory, reports: CivicIssue[]) {
  return reports.filter(other =>
    other.id !== issue.id && other.status !== 'resolved' &&
    (other.ai?.detectedCategory ?? other.category) === category &&
    samePlace(other.location, issue.location),
  ).map(other => other.id);
}

function scoreReport(issue: CivicIssue, category: IssueCategory, duplicates: number) {
  const text = `${issue.description} ${issue.location.landmark ?? ''} ${issue.location.locality ?? ''}`;
  const urgent = Math.min(2, (issue.description.match(urgentWords) ?? []).length);
  const minor = Math.min(1, (issue.description.match(minorWords) ?? []).length);
  const scoreFactors = {
    category: baseRisk[category],
    description: urgent * 7 - minor * 10,
    sensitivePlace: sensitivePlaces.test(text) ? 6 : 0,
    nearbyReports: Math.min(2, duplicates) * 4,
  };
  const raw = Object.values(scoreFactors).reduce((sum, points) => sum + points, 0);
  return { scoreFactors, priorityScore: Math.max(5, Math.min(99, raw)) };
}

/** Pure function: builds the analysis for one report from the other stored reports. Nothing is saved here. */
export function analyzeIssue(issue: CivicIssue, allIssues: CivicIssue[], departments: Department[], now: Date = new Date(),
  visual?: { category: IssueCategory; observation: string },
): AIAnalysis {
  const seed = hash(issue.id);
  const inferred = issue.category === 'other' ? inferCategory(issue.description) : null;
  const detectedCategory = visual?.category ?? inferred ?? issue.category;
  const duplicateIssueIds = findDuplicates(issue, detectedCategory, allIssues);
  const { priorityScore, scoreFactors } = scoreReport(issue, detectedCategory, duplicateIssueIds.length);
  const severity = severityFromScore(priorityScore);

  // Damage classification from category and severity.
  const levels = damageTypes[detectedCategory] ?? genericDamage;
  const damageType = visual?.observation ?? levels[severity === 'low' ? 0 : severity === 'medium' ? 1 : 2];

  // Token: NS-P<level>-<4 digits>, unique among stored tokens.
  const used = new Set(allIssues.map((o) => o.ai?.priorityToken).filter(Boolean));
  const level = priorityMeta[severity].code.slice(1);
  let digits = 1000 + (seed % 9000);
  while (used.has(`NS-P${level}-${digits}`)) digits = digits >= 9999 ? 1000 : digits + 1;

  const place = issue.location.landmark ? ` near ${issue.location.landmark}` : '';
  const dupNote = duplicateIssueIds.length
    ? ` ${duplicateIssueIds.length} similar report${duplicateIssueIds.length > 1 ? 's' : ''} at a matching address or nearby.`
    : '';
  const summary = visual ? visual.observation + dupNote : `${damageType}${place}. ${riskNote[detectedCategory] ?? 'Needs a site visit.'}${dupNote}`;

  return {
    severity,
    priorityToken: `NS-P${level}-${digits}`,
    recommendedDepartmentId: pickDepartment(detectedCategory, departments),
    summary,
    ...(visual ? {} : { simulated: true as const }),
    analyzedAt: now.toISOString(),
    detectedCategory,
    damageType,
    priorityScore,
    scoreFactors,
    duplicateIssueIds,
  };
}
