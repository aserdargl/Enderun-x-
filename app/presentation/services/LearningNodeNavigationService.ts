import { LEARNING_NAVIGATION } from "../constants/learningNavigationConstants";

/** Creates the canonical home URL for a learning-tree node. */
export function createLearningNodeHref(nodeId: string): string {
  const query = new URLSearchParams({ [LEARNING_NAVIGATION.nodeQueryKey]: nodeId });
  return `${LEARNING_NAVIGATION.homePath}?${query.toString()}`;
}

