import type { CSSProperties } from "react";

/**
 * Brand marks drawn with a CSS mask, so they take the current text colour:
 * brown on cream, white over photos, and they work with the header's
 * blend mode. Size them with a height (or width) class.
 */
function maskStyle(src: string, aspect: number): CSSProperties {
  const url = `url(${src})`;
  return {
    aspectRatio: aspect,
    maskImage: url,
    WebkitMaskImage: url,
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
  };
}

/** The MOVA HAUS wordmark. */
export function Logo({ className = "h-4" }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Mova Haus"
      className={`inline-block bg-current align-middle ${className}`}
      style={maskStyle("/images/logo-mova.png", 2002 / 280)}
    />
  );
}

/** The "mh" monogram. Decorative unless given a label. */
export function Monogram({ className = "h-7", label }: { className?: string; label?: string }) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-block bg-current ${className}`}
      style={maskStyle("/images/monogram.png", 818 / 590)}
    />
  );
}
