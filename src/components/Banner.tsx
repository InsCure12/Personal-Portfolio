/** Tilted label that unrolls when `data-reveal` scrolls into view. */
const Banner = ({ children, className = "" }: { children: string; className?: string }) => (
  <p className={`banner ${className}`}>
    <span>{children}</span>
  </p>
);

export default Banner;
