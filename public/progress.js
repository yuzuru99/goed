import { childPossessive } from './text.js';

export function diagnosisProgress(name) {
  return {
    title: `Checking ${childPossessive(name)} answers and testing possible rules`,
    detail: 'We ask two independent questions at the same time and test every possible rule against the page. Most pages take about half a minute; hard ones can take two minutes or more. You can stop checking at any time.'
  };
}
