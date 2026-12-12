import test from 'node:test';
import assert from 'node:assert/strict';
import { dataService as db } from '../../src/services/dataService.ts';
import { approveDepartment, assignWorker, startWork, completeWork, reviewRepair } from '../../src/services/assignmentService.ts';
import { notificationService } from '../../src/services/notificationService.ts';
import { photoStore } from '../../src/services/photoStore.ts';

test('approval, assignment, return, resubmission and final resolution', async () => {
  const memory = new Map();
  globalThis.window = {localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}};
  const admin = db.getDemoUser('admin'), worker = db.getDemoUser('worker');
  const id = 'repair-test', read = () => db.issues.getById(id);
  notificationService.start();
  db.issues.add({...db.issues.getById('i-101'), id, status:'reported', departmentId:undefined});
  await assert.rejects(assignWorker(id,'w-1','',admin));
  await assert.rejects(approveDepartment(id,'d-roads',worker));
  await approveDepartment(id,'d-roads',admin);
  await assert.rejects(assignWorker(id,'w-2','',admin));
  await assignWorker(id,'w-1','Repair',admin);
  const task = db.assignments.getAll().find(a=>a.issueId===id);
  await startWork(task.id,worker);
  photoStore.put = async () => {};
  globalThis.fetch = async () => Response.json({verdict:'completed',model:'fixture',observation:'Filled'});
  globalThis.FileReader = class {readAsDataURL(){this.result='data:image/jpeg;base64,YQ==';this.onload()}};
  const submit = () => completeWork(task.id,worker,{blob:new Blob(['a'])});
  const resolved = () => db.notifications.getAll().filter(n=>n.issueId===id && n.event==='issue_resolved').length;
  await submit();
  assert.equal(read().status,'awaiting_verification');
  assert.equal(resolved(),0);
  await assert.rejects(reviewRepair(id,worker));
  await reviewRepair(id,admin,'Check edges');
  assert.equal(read().repairReview.reason,'Check edges');
  await submit();
  await reviewRepair(id,admin);
  assert.equal(read().status,'resolved');
  assert.equal(resolved(),1);
  await assert.rejects(reviewRepair(id,admin));
});

test('location matching uses reliable coordinates or matching locality and landmark', async () => {
  const {analyzeIssue} = await import('../../src/services/analysisService.ts');
  const report = {id:'one',description:'',category:'pothole',status:'reported'};
  const matches = (a,b) => analyzeIssue({...report,location:a},[{...report,id:'two',location:b}],[]).duplicateIssueIds.length;
  const gps = {lat:12,lng:77,source:'gps'};
  const manual = {...gps,source:'manual',locality:'Indiranagar',landmark:'Metro'};
  assert.equal(matches(gps,{...gps,lat:12.001}),1);
  assert.equal(matches(gps,{...gps,lat:12.01}),0);
  assert.equal(matches(gps,{...gps,accuracy:400}),0);
  assert.equal(matches(manual,{...manual,landmark:'School'}),0);
  assert.equal(matches(manual,{...manual,landmark:' metro '}),1);
});

test('priority factors explain the score without an ID-based adjustment', async () => {
  const { analyzeIssue } = await import('../../src/services/analysisService.ts');
  const report = { id: 'first', description: 'Large pothole', category: 'pothole', status: 'reported',
    location: { lat: 12, lng: 77, landmark: 'Metro' } };
  const reports = [{ ...report, id: 'neighbor' }];
  const result = analyzeIssue(report, reports, []);
  assert.deepEqual(result.scoreFactors, { category: 60, description: 7, sensitivePlace: 6, nearbyReports: 4 });
  assert.equal(result.priorityScore, 77);
  assert.equal(analyzeIssue({ ...report, id: 'second' }, reports, []).priorityScore, result.priorityScore);
});
