export function RollButtonLabel({ children }) {
  return (
    <span className="roll-button-label">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}
