export function MarcaAndina({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="6" className="fill-primary" />
      <path d="M16 5l4 4-4 4-4-4zM16 19l4 4-4 4-4-4zM9 12l4 4-4 4-4-4zM23 12l4 4-4 4-4-4z" className="fill-primary-foreground" />
      <rect x="14" y="14" width="4" height="4" className="fill-accent" />
    </svg>
  );
}

export function Guarda({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`guarda h-2 w-full opacity-90 ${className}`} />;
}
