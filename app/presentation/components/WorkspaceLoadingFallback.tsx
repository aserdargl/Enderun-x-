/** Provides an accessible, layout-stable boundary while a workspace loads. */
export function WorkspaceLoadingFallback() {
  return <section aria-busy="true" className="workspace-loading-fallback" />;
}

