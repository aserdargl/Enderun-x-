import { UI_COPY } from "../../domain/constants/uiCopy";

interface TensorTopicPlaceholderProps {
  readonly exportTargetId: string;
}

/** Displays the reserved workspace for the tensor learning topic. */
export function TensorTopicPlaceholder(props: TensorTopicPlaceholderProps) {
  return <section className="topic-placeholder-workspace" id={props.exportTargetId}><p>{UI_COPY.tensorCalculus}</p><h2>{UI_COPY.tensorsMultidimensionalArrays}</h2><span>{UI_COPY.tensorTopicPlaceholderDescription}</span></section>;
}
