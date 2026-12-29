import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";

/** Ring around the mouse on links, arrow disc on project cards. The normal cursor stays visible. */
const Cursor = () => {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const control = (e.target as Element).closest?.<HTMLElement>("a, button");
      const kind = e.pointerType !== "mouse" || !control ? "none" : (control.dataset.cursor ?? "ring");
      el.current!.dataset.kind = kind;
      el.current!.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return (
    <div ref={el} className="cursor" data-kind="none" aria-hidden="true">
      <span>
        <ArrowRight />
      </span>
    </div>
  );
};

export default Cursor;
