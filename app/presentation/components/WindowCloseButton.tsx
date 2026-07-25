interface WindowCloseButtonProps {
  readonly ariaLabel: string;
  readonly onClick: () => void;
}

/** Renders the shared Windows-style close control for application windows. */
export function WindowCloseButton(props: WindowCloseButtonProps) {
  return (
    <button aria-label={props.ariaLabel} className="window-close-button" type="button" onClick={props.onClick}>
      <svg aria-hidden="true" viewBox="0 0 12 12">
        <path d="M1 1l10 10M11 1L1 11" />
      </svg>
    </button>
  );
}

