import { useId } from "react";

/** Franja tejida de 16 px: rombos y greca, para el header y entre secciones. */
export function FranjaAndina({ className = "" }: { className?: string }) {
  const id = `chumpi-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden="true" className={`block h-4 w-full ${className}`} preserveAspectRatio="none">
      <defs>
        <pattern id={id} width="96" height="16" patternUnits="userSpaceOnUse">
          <rect width="96" height="16" fill="#7A1E2C" />
          <rect y="2.5" width="96" height="11" fill="#FBF6EC" />
          <path d="M8 8 12 4l4 4-4 4z" fill="#7A1E2C" />
          <path d="M12 8 13.6 6.4 15.2 8 13.6 9.6z" fill="#D9A441" />
          <path d="M24 8 27.2 4.8 30.4 8 27.2 11.2z" fill="#D9A441" />
          <path d="M27.2 8 28.5 6.7 29.8 8 28.5 9.3z" fill="#7A1E2C" />
          <path
            d="M38 5h8v2.6h-4.6V11H46v-3.4h4V5h8v6h-3.4V8.2H50v2.8h-7.4V8.2H38V11h-3.2V5H38z"
            fill="#7A1E2C"
          />
          <path d="M78 8 82 4l4 4-4 4z" fill="#7A1E2C" />
          <path d="M82 8 83.6 6.4 85.2 8 83.6 9.6z" fill="#D9A441" />
        </pattern>
      </defs>
      <rect width="100%" height="16" fill={`url(#${id})`} />
    </svg>
  );
}
