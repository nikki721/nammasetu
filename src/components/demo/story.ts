import type { Language } from '../../types';

type Copy = readonly [english: string, kannada: string];
export function line(copy: Copy, language: Language) {
  return copy[language === 'kn' ? 1 : 0];
}

export const labels = {
  demo: ['Interactive demo', 'ಸಂವಾದಾತ್ಮಕ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ'],
  play: ['Play', 'ಪ್ಲೇ ಮಾಡಿ'],
  pause: ['Pause', 'ವಿರಾಮ'],
  restart: ['Restart', 'ಮತ್ತೆ ಆರಂಭಿಸಿ'],
  previous: ['Previous scene', 'ಹಿಂದಿನ ದೃಶ್ಯ'],
  next: ['Next scene', 'ಮುಂದಿನ ದೃಶ್ಯ'],
  captions: ['Captions', 'ಉಪಶೀರ್ಷಿಕೆಗಳು'],
  narration: ['Narration', 'ನಿರೂಪಣೆ'],
  voiceUnavailable: ['No matching voice on this device. Captions are available.', 'ಈ ಸಾಧನದಲ್ಲಿ ಈ ಭಾಷೆಯ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಉಪಶೀರ್ಷಿಕೆಗಳನ್ನು ಬಳಸಬಹುದು.'],
  speechFailed: ['Narration could not play. Captions are available.', 'ನಿರೂಪಣೆಯನ್ನು ಪ್ಲೇ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಉಪಶೀರ್ಷಿಕೆಗಳನ್ನು ಬಳಸಬಹುದು.'],
  timeline: ['Scene timeline', 'ದೃಶ್ಯಗಳ ಕಾಲಕ್ರಮ'],
  playback: ['Playback controls', 'ಪ್ಲೇಬ್ಯಾಕ್ ನಿಯಂತ್ರಣಗಳು'],
  progress: ['Scene progress', 'ದೃಶ್ಯದ ಪ್ರಗತಿ'],
  explore: ['Explore NammaSetu', 'ನಮ್ಮಸೇತು ಅನ್ವೇಷಿಸಿ'],
  filmed: ['AI-generated illustrative stills · Simulated workflow', 'ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆಯಿಂದ ರಚಿಸಿದ ಸಾಂದರ್ಭಿಕ ಚಿತ್ರಗಳು · ಅನುಕರಿಸಿದ ಕಾರ್ಯವಿಧಾನ'],
  showResult: ['Show analysis result', 'ವಿಶ್ಲೇಷಣೆಯ ಫಲಿತಾಂಶ ತೋರಿಸಿ'],
  open: ['Open NammaSetu', 'ನಮ್ಮಸೇತು ತೆರೆಯಿರಿ'],
  report: ['Report an Issue', 'ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ'],
  category: ['Issue category', 'ಸಮಸ್ಯೆಯ ವರ್ಗ'],
  pothole: ['Pothole', 'ರಸ್ತೆ ಗುಂಡಿ'],
  location: ['Location', 'ಸ್ಥಳ'],
  bengaluru: ['Indiranagar, Bengaluru', 'ಇಂದಿರಾನಗರ, ಬೆಂಗಳೂರು'],
  description: ['Description', 'ವಿವರಣೆ'],
  detail: ['Large pothole causing difficulty for vehicles.', 'ದೊಡ್ಡ ರಸ್ತೆ ಗುಂಡಿಯಿಂದ ವಾಹನಗಳ ಸಂಚಾರಕ್ಕೆ ತೊಂದರೆಯಾಗುತ್ತಿದೆ.'],
  submit: ['Submit report', 'ವರದಿ ಸಲ್ಲಿಸಿ'],
  submitting: ['Submitting report…', 'ವರದಿ ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ…'],
  submitted: ['Report submitted', 'ವರದಿ ಸಲ್ಲಿಸಲಾಗಿದೆ'],
  preview: ['Photo preview', 'ಫೋಟೋ ಮುನ್ನೋಟ'],
  capture: ['Capture photo', 'ಫೋಟೋ ತೆಗೆಯಿರಿ'],
  analysis: ['Simulated AI workflow', 'ಅನುಕರಿಸಿದ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಕಾರ್ಯವಿಧಾನ'],
  simulation: ['Prototype simulation. No AI model is connected.', 'ಇದು ಪ್ರಾತ್ಯಕ್ಷಿಕೆಯ ಅನುಕರಣೆ. ಯಾವುದೇ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಮಾದರಿ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ.'],
  detected: ['Detected issue', 'ಗುರುತಿಸಿದ ಸಮಸ್ಯೆ'],
  severity: ['Severity', 'ಗಂಭೀರತೆ'],
  high: ['High', 'ಹೆಚ್ಚು'],
  priority: ['Priority', 'ಆದ್ಯತೆ'],
  token: ['Priority token', 'ಆದ್ಯತೆಯ ಟೋಕನ್'],
  department: ['Recommended department', 'ಸೂಚಿಸಿದ ಇಲಾಖೆ'],
  roads: ['Road Maintenance', 'ರಸ್ತೆ ನಿರ್ವಹಣೆ'],
  operations: ['Municipal operations', 'ನಗರಪಾಲಿಕೆ ಕಾರ್ಯಾಚರಣೆ'],
  register: ['Issue register', 'ಸಮಸ್ಯೆಗಳ ಪಟ್ಟಿ'],
  review: ['Approve recommendation', 'ಸಲಹೆಯನ್ನು ಅನುಮೋದಿಸಿ'],
  reviewed: ['Recommendation approved', 'ಸಲಹೆ ಅನುಮೋದಿಸಲಾಗಿದೆ'],
  assign: ['Assign worker', 'ಕೆಲಸಗಾರರನ್ನು ನಿಯೋಜಿಸಿ'],
  assigned: ['Assigned to Manjunath K', 'ಮಂಜುನಾಥ್ ಕೆ ಅವರಿಗೆ ನಿಯೋಜಿಸಲಾಗಿದೆ'],
  myTasks: ['My tasks', 'ನನ್ನ ಕೆಲಸಗಳು'],
  task: ['Repair pothole', 'ರಸ್ತೆ ಗುಂಡಿ ದುರಸ್ತಿ'],
  instructions: [
    'Make the site safe, fill and compact the pothole, then photograph the finished surface.',
    'ಸ್ಥಳವನ್ನು ಸುರಕ್ಷಿತಗೊಳಿಸಿ, ಗುಂಡಿಯನ್ನು ತುಂಬಿ ಗಟ್ಟಿಗೊಳಿಸಿ. ನಂತರ ದುರಸ್ತಿಯಾದ ರಸ್ತೆಯ ಫೋಟೋ ತೆಗೆಯಿರಿ.',
  ],
  accept: ['Accept assignment', 'ಕೆಲಸವನ್ನು ಸ್ವೀಕರಿಸಿ'],
  inProgress: ['In progress', 'ಕೆಲಸ ನಡೆಯುತ್ತಿದೆ'],
  upload: ['Upload completion photo', 'ದುರಸ್ತಿ ಪೂರ್ಣಗೊಂಡ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ'],
  verification: ['Awaiting Verification', 'ದೃಢೀಕರಣ ಬಾಕಿ'],
  approve: ['Approve completion', 'ಪೂರ್ಣಗೊಂಡ ಕೆಲಸವನ್ನು ಅನುಮೋದಿಸಿ'],
  resolved: ['Resolved', 'ಪರಿಹಾರಗೊಂಡಿದೆ'],
  notification: ['Your reported issue has been resolved!', 'ನೀವು ವರದಿ ಮಾಡಿದ ಸಮಸ್ಯೆ ಪರಿಹಾರಗೊಂಡಿದೆ!'],
  notifications: ['Notifications', 'ಅಧಿಸೂಚನೆಗಳು'],
  before: ['Before', 'ದುರಸ್ತಿಗೆ ಮುನ್ನ'],
  after: ['After', 'ದುರಸ್ತಿಯ ನಂತರ'],
  impact: ['One report. One action. One better road.', 'ಒಂದು ವರದಿ. ಒಂದು ಕ್ರಮ. ಒಂದು ಉತ್ತಮ ರಸ್ತೆ.'],
  tagline: ['Connecting Citizens. Creating Change.', 'ನಾಗರಿಕರನ್ನು ಬೆಸೆಯುವ, ಬದಲಾವಣೆ ತರುವ ಸೇತುವೆ.'],
  vision: ['A better city begins with one person taking one action.', 'ಒಬ್ಬ ವ್ಯಕ್ತಿಯ ಒಂದು ಹೆಜ್ಜೆಯಿಂದ ಉತ್ತಮ ನಗರದ ನಿರ್ಮಾಣ ಆರಂಭವಾಗುತ್ತದೆ.'],
} satisfies Record<string, Copy>;

export const agents = [
  ['Vision Agent', 'ಚಿತ್ರ ಗುರುತಿಸುವಿಕೆ ಘಟಕ'],
  ['Severity Agent', 'ಗಂಭೀರತೆ ಅಂದಾಜು ಘಟಕ'],
  ['Verification Agent', 'ವರದಿ ಪರಿಶೀಲನೆ ಘಟಕ'],
  ['Geospatial Agent', 'ಸ್ಥಳ ವಿಶ್ಲೇಷಣೆ ಘಟಕ'],
  ['Prioritisation Agent', 'ಆದ್ಯತೆ ನಿರ್ಧಾರ ಘಟಕ'],
  ['Department Routing Agent', 'ಇಲಾಖೆ ಆಯ್ಕೆ ಘಟಕ'],
] satisfies Copy[];

interface Scene {
  id: string;
  title: Copy;
  short: Copy;
  narration: Copy;
  duration: number;
}

export const scenes = [
  {
    id: 'problem',
    short: ['Notice', 'ಗಮನಿಸಿ'],
    title: ['Every day, thousands of civic problems go unnoticed.', 'ಪ್ರತಿದಿನ ಸಾವಿರಾರು ನಾಗರಿಕ ಸಮಸ್ಯೆಗಳು ಯಾರ ಗಮನಕ್ಕೂ ಬರುವುದಿಲ್ಲ.'],
    narration: [
      'On an ordinary street in Bengaluru, a resident spots a pothole that drivers are swerving to avoid. What if reporting it could actually change something?',
      'ಬೆಂಗಳೂರಿನ ಒಂದು ಬೀದಿಯಲ್ಲಿ, ವಾಹನ ಚಾಲಕರು ಗುಂಡಿಯನ್ನು ತಪ್ಪಿಸಿಕೊಂಡು ಹೋಗುತ್ತಿರುವುದನ್ನು ಒಬ್ಬ ನಿವಾಸಿ ಗಮನಿಸುತ್ತಾರೆ. ಅದನ್ನು ವರದಿ ಮಾಡಿದರೆ ನಿಜವಾಗಿಯೂ ಏನಾದರೂ ಬದಲಾಗಬಹುದೇ?',
    ],
    duration: 12,
  },
  {
    id: 'capture',
    short: ['Capture', 'ಚಿತ್ರ ತೆಗೆಯಿರಿ'],
    title: ['It starts with one photograph.', 'ಒಂದು ಫೋಟೋದಿಂದ ಆರಂಭ.'],
    narration: [
      'The resident stops safely on the footpath, opens NammaSetu and photographs the pothole. The photo is ready to attach to the report.',
      'ನಿವಾಸಿ ಪಾದಚಾರಿ ಮಾರ್ಗದಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ನಿಂತು ನಮ್ಮಸೇತು ತೆರೆಯುತ್ತಾರೆ ಮತ್ತು ಗುಂಡಿಯ ಫೋಟೋ ತೆಗೆಯುತ್ತಾರೆ. ಅದನ್ನು ವರದಿಗೆ ಸೇರಿಸಬಹುದು.',
    ],
    duration: 11,
  },
  {
    id: 'submit',
    short: ['Submit', 'ಸಲ್ಲಿಸಿ'],
    title: ['Give the repair team the details.', 'ದುರಸ್ತಿ ತಂಡಕ್ಕೆ ಅಗತ್ಯ ವಿವರಗಳನ್ನು ನೀಡಿ.'],
    narration: [
      'The citizen selects Pothole, adds the Bengaluru location and explains how the damage affects drivers. NammaSetu gives the report an ID so the citizen can track it.',
      'ನಾಗರಿಕರು ರಸ್ತೆ ಗುಂಡಿ ಎಂಬ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ, ಬೆಂಗಳೂರಿನ ಸ್ಥಳವನ್ನು ಸೇರಿಸಿ, ವಾಹನ ಚಾಲಕರಿಗೆ ಆಗುತ್ತಿರುವ ತೊಂದರೆಯನ್ನು ವಿವರಿಸುತ್ತಾರೆ. ವರದಿಯ ಪ್ರಗತಿಯನ್ನು ನೋಡಲು ನಮ್ಮಸೇತು ಒಂದು ಗುರುತು ಸಂಖ್ಯೆಯನ್ನು ನೀಡುತ್ತದೆ.',
    ],
    duration: 12,
  },
  {
    id: 'analyse',
    short: ['Analyse', 'ವಿಶ್ಲೇಷಿಸಿ'],
    title: ['From photograph to a recommended response.', 'ಫೋಟೋದಿಂದ ಸೂಕ್ತ ಕ್ರಮದ ಸಲಹೆಯವರೆಗೆ.'],
    narration: [
      'In this simulation, six agents review the image, severity, duplicate reports and location. The pothole is rated high severity and scored eighty-eight out of a hundred. Road Maintenance is recommended.',
      'ಈ ಅನುಕರಣೆಯಲ್ಲಿ ಆರು ಘಟಕಗಳು ಚಿತ್ರ, ಗಂಭೀರತೆ, ಹೋಲುವ ವರದಿಗಳು ಮತ್ತು ಸ್ಥಳವನ್ನು ಪರಿಶೀಲಿಸುತ್ತವೆ. ಗುಂಡಿಯ ಗಂಭೀರತೆ ಹೆಚ್ಚು. ಆದ್ಯತೆಯ ಅಂಕ ನೂರರಲ್ಲಿ ಎಂಭತ್ತೆಂಟು. ರಸ್ತೆ ನಿರ್ವಹಣಾ ಇಲಾಖೆಯನ್ನು ಸೂಚಿಸಲಾಗಿದೆ.',
    ],
    duration: 16,
  },
  {
    id: 'coordinate',
    short: ['Coordinate', 'ಸಮನ್ವಯ'],
    title: ['An administrator makes the call.', 'ಅಧಿಕಾರಿ ಮುಂದಿನ ಕ್ರಮ ನಿರ್ಧರಿಸುತ್ತಾರೆ.'],
    narration: [
      'An administrator reviews the photo and location in the issue register, approves the Road Maintenance recommendation, and assigns the repair to Manjunath.',
      'ಅಧಿಕಾರಿ ಸಮಸ್ಯೆಗಳ ಪಟ್ಟಿಯಲ್ಲಿ ಫೋಟೋ ಮತ್ತು ಸ್ಥಳವನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ. ರಸ್ತೆ ನಿರ್ವಹಣಾ ಇಲಾಖೆಯ ಸಲಹೆಯನ್ನು ಅನುಮೋದಿಸಿ ಮಂಜುನಾಥ್ ಅವರಿಗೆ ದುರಸ್ತಿ ಕೆಲಸ ನಿಯೋಜಿಸುತ್ತಾರೆ.',
    ],
    duration: 12,
  },
  {
    id: 'accept',
    short: ['Accept', 'ಸ್ವೀಕರಿಸಿ'],
    title: ['The assignment reaches the field.', 'ನಿಯೋಜನೆ ಕ್ಷೇತ್ರ ಕೆಲಸಗಾರರಿಗೆ ತಲುಪುತ್ತದೆ.'],
    narration: [
      'Manjunath sees the address, priority and repair instructions on his phone. He accepts the assignment and the report moves into progress.',
      'ಮಂಜುನಾಥ್ ತಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ವಿಳಾಸ, ಆದ್ಯತೆ ಮತ್ತು ದುರಸ್ತಿ ಸೂಚನೆಗಳನ್ನು ನೋಡುತ್ತಾರೆ. ಅವರು ಕೆಲಸವನ್ನು ಸ್ವೀಕರಿಸಿದಾಗ ವರದಿಯ ಸ್ಥಿತಿ ಕೆಲಸ ನಡೆಯುತ್ತಿದೆ ಎಂದು ಬದಲಾಗುತ್ತದೆ.',
    ],
    duration: 11,
  },
  {
    id: 'repair',
    short: ['Repair', 'ದುರಸ್ತಿ'],
    title: ['Repair the road. Verify the work.', 'ರಸ್ತೆ ದುರಸ್ತಿ ಮಾಡಿ. ಕೆಲಸವನ್ನು ಪರಿಶೀಲಿಸಿ.'],
    narration: [
      'After making the site safe, the worker fills and compacts the pothole. He uploads a completion photo. The report awaits verification until an administrator checks the evidence and approves the repair.',
      'ಸ್ಥಳವನ್ನು ಸುರಕ್ಷಿತಗೊಳಿಸಿದ ನಂತರ ಕೆಲಸಗಾರರು ಗುಂಡಿಯನ್ನು ತುಂಬಿ ಗಟ್ಟಿಗೊಳಿಸುತ್ತಾರೆ. ದುರಸ್ತಿಯಾದ ರಸ್ತೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡುತ್ತಾರೆ. ಅಧಿಕಾರಿಯು ಫೋಟೋವನ್ನು ಪರಿಶೀಲಿಸಿ ಅನುಮೋದಿಸುವವರೆಗೆ ದೃಢೀಕರಣ ಬಾಕಿಯಿರುತ್ತದೆ.',
    ],
    duration: 15,
  },
  {
    id: 'result',
    short: ['Resolve', 'ಪರಿಹಾರ'],
    title: ['Your reported issue has been resolved!', 'ನೀವು ವರದಿ ಮಾಡಿದ ಸಮಸ್ಯೆ ಪರಿಹಾರಗೊಂಡಿದೆ!'],
    narration: [
      'The citizen receives a notification and can see the difference for themselves. One report. One action. One better road.',
      'ನಾಗರಿಕರಿಗೆ ಅಧಿಸೂಚನೆ ಬರುತ್ತದೆ. ದುರಸ್ತಿಗೆ ಮುನ್ನ ಮತ್ತು ನಂತರದ ಚಿತ್ರಗಳನ್ನು ಹೋಲಿಸಿ ಬದಲಾವಣೆಯನ್ನು ನೋಡಬಹುದು. ಒಂದು ವರದಿ. ಒಂದು ಕ್ರಮ. ಒಂದು ಉತ್ತಮ ರಸ್ತೆ.',
    ],
    duration: 11,
  },
  {
    id: 'vision',
    short: ['Imagine', 'ಮುನ್ನೋಟ'],
    title: ['A better city begins with one person taking one action.', 'ಒಬ್ಬ ವ್ಯಕ್ತಿಯ ಒಂದು ಹೆಜ್ಜೆಯಿಂದ ಉತ್ತಮ ನಗರದ ನಿರ್ಮಾಣ ಆರಂಭವಾಗುತ್ತದೆ.'],
    narration: [
      'Safer footpaths, cleaner roads, greener streets and public spaces cared for by the people who use them. A better city begins with one person taking one action.',
      'ಸುರಕ್ಷಿತ ಪಾದಚಾರಿ ಮಾರ್ಗಗಳು, ಸ್ವಚ್ಛ ರಸ್ತೆಗಳು, ಹಸಿರು ಬೀದಿಗಳು ಮತ್ತು ಜನರು ಒಟ್ಟಾಗಿ ಕಾಪಾಡುವ ಸಾರ್ವಜನಿಕ ಸ್ಥಳಗಳು. ಒಬ್ಬ ವ್ಯಕ್ತಿಯ ಒಂದು ಹೆಜ್ಜೆಯಿಂದ ಉತ್ತಮ ನಗರದ ನಿರ್ಮಾಣ ಆರಂಭವಾಗುತ್ತದೆ.',
    ],
    duration: 13,
  },
] as const satisfies readonly Scene[];

export type SceneId = (typeof scenes)[number]['id'];
export const issueId = 'NMS-2026-0001';
export const priority = '88/100';
