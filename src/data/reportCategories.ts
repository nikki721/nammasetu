import type { IssueCategory } from '../types';

/** Categories a citizen can choose when reporting, in display order. Labels come from `categoryLabel`. */
export const reportCategories: IssueCategory[] = [
  'pothole',
  'road_crack',
  'footpath',
  'manhole',
  'waterlogging',
  'garbage',
  'fallen_tree',
  'streetlight',
  'other',
];

/** One category-specific photo tip shown in the photo step. */
export const photoTips: Partial<Record<IssueCategory, string>> = {
  pothole: 'Place a shoe or pen next to the pothole so its size is clear.',
  road_crack: 'Show how long the crack is, with some of the road around it.',
  footpath: 'Show the broken part together with the footpath around it.',
  manhole: 'Take the photo from a safe distance. Please do not stand on the road.',
  waterlogging: 'Show how deep the water is, using a kerb, pole or wheel for scale.',
  garbage: 'Show the whole pile and where it is, for example by the road or a drain.',
  fallen_tree: 'Show the tree and what it is blocking, such as the road or footpath.',
  streetlight: 'Show the whole pole and the lamp, with a shop or road sign nearby if you can.',
  other: 'Show the problem clearly, with its surroundings.',
};
