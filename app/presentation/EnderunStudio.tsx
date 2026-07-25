"use client";

import { SimulationPageReference } from "./components/SimulationPageReference";
import { StudioShell } from "./components/StudioShell";
import { ViewportFit } from "./components/ViewportFit";
import { useSpringStudio } from "./hooks/useSpringStudio";
import { useStudioExternalTools } from "./hooks/useStudioExternalTools";
import { useStudioNavigation } from "./hooks/useStudioNavigation";
import { studioDependencies } from "./services/studioComposition";

/** Renders the Enderun interactive simulation studio. */
export function EnderunStudio({ initialLearningNodeId }: { readonly initialLearningNodeId?: string }) {
  const navigation = useStudioNavigation(initialLearningNodeId);
  const spring = useSpringStudio(navigation.language, navigation.activeSimulationId, studioDependencies);
  const external = useStudioExternalTools(navigation.activeSimulationId);
  return <><ViewportFit><StudioShell dependencies={studioDependencies} external={external} navigation={navigation} spring={spring} /></ViewportFit>{!navigation.isHome && <SimulationPageReference simulationId={navigation.activeSimulationId} />}</>;
}

