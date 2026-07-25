import { EnderunStudio } from "./presentation/EnderunStudio";
import { LEARNING_NAVIGATION } from "./presentation/constants/learningNavigationConstants";

/** Renders the Enderun home screen. */
export default async function Home(props: { readonly searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const searchParams = await props.searchParams;
  const requestedNodeId = searchParams[LEARNING_NAVIGATION.nodeQueryKey];
  return <EnderunStudio initialLearningNodeId={typeof requestedNodeId === "string" ? requestedNodeId : undefined} />;
}
