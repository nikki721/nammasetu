import assert from 'node:assert/strict';
import { analyzeIssue } from '../../../src/services/analysisService';
import { emptyDraft, firstInvalidStep, generateReportId, LIMITS, validateStep } from '../../../src/services/reportService';
import { buildTimeline } from '../../../src/services/timeline';
import type { CivicIssue, Department } from '../../../src/types';
import { MAX_FILE_BYTES, validateImageFile } from '../../../src/utils/image';

const now = new Date('2026-12-05T10:00:00Z');
const issue: CivicIssue = {
  id: 'sample-pothole',
  title: 'Pothole near bus stop',
  description: 'Deep pothole near a school',
  category: 'pothole',
  status: 'reported',
  location: { lat: 12.97, lng: 77.64, address: 'Indiranagar', ward: '80' },
  reportedBy: 'citizen',
  createdAt: now.toISOString(),
  updatedAt: now.toISOString(),
};

const checks: Record<string, () => void> = {
  validation() {
    assert.equal(firstInvalidStep(emptyDraft), 1);
    const categorized = { ...emptyDraft, category: 'pothole' as const };
    assert.equal(firstInvalidStep(categorized), 2);
    const photo = { blob: new Blob(['sample']), width: 640, height: 480, name: 'photo.jpg' };
    assert.equal(firstInvalidStep({ ...categorized, photo }), 3);
    const valid = { ...categorized, photo, locality: 'Indiranagar', landmark: 'Bus stop' };
    assert.equal(firstInvalidStep(valid), null);
    assert.equal(firstInvalidStep({ ...valid, description: 'x'.repeat(LIMITS.descriptionMax + 1) }), 4);
    assert.deepEqual(Object.keys(validateStep(3, { ...valid, locality: 'x', landmark: 'xx' })).sort(), ['landmark', 'locality']);
    const ids = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const id = generateReportId(ids, now);
      assert.match(id, /^NS-20261205-[A-HJ-NP-Z2-9]{4}$/);
      assert(!ids.has(id));
      ids.add(id);
    }
  },
  images() {
    assert.equal(validateImageFile(new File(['valid metadata'], 'photo.jpg', { type: 'image/jpeg' })), null);
    assert.match(validateImageFile(new File([], 'empty.jpg', { type: 'image/jpeg' })) ?? '', /empty/i);
    assert.match(validateImageFile(new File(['file'], 'photo.heic', { type: 'image/heic' })) ?? '', /HEIC/i);
    assert.match(validateImageFile(new File(['file'], 'test.txt', { type: 'text/plain' })) ?? '', /JPG, PNG or WebP/);
    assert.match(validateImageFile(new File([new Uint8Array(MAX_FILE_BYTES + 1)], 'big.png', { type: 'image/png' })) ?? '', /10 MB/);
  },
  analysis() {
    const roads: Department = { id: 'roads', name: 'Road Maintenance', description: '', categories: ['pothole'] };
    const duplicate = { ...issue, id: 'nearby-open' };
    const resolved = { ...duplicate, id: 'nearby-closed', status: 'resolved' as const };
    const far = { ...duplicate, id: 'far-away', location: { ...issue.location, lat: 13.1 } };
    const results = [issue, duplicate, resolved, far];
    const analysis = analyzeIssue(issue, results, [roads], now);
    assert.deepEqual(analysis, analyzeIssue(issue, results, [roads], now));
    assert.equal(analysis.simulated, true);
    assert.equal(analysis.detectedCategory, 'pothole');
    assert.deepEqual(analysis.duplicateIssueIds, ['nearby-open']);
    assert.equal(analysis.recommendedDepartmentId, roads.id);
    assert.match(analysis.priorityToken, /^NS-P[1-4]-\d{4}$/);
  },
  timeline() {
    const initial = buildTimeline(issue);
    assert(initial.some((entry) => entry.key === 'reported' && entry.state === 'current'));
    assert(initial.some((entry) => entry.key === 'resolved' && entry.state === 'upcoming'));
    const closed = buildTimeline({ ...issue, status: 'resolved', statusHistory: [{ status: 'resolved', at: now.toISOString() }] });
    assert(closed.some((entry) => entry.key === 'resolved' && entry.state === 'done' && entry.at === now.toISOString()));
  },
};

const check = checks[process.argv[2]];
assert(check, 'A domain check name is required');
check();
console.log(`Domain check passed: ${process.argv[2]}`);
