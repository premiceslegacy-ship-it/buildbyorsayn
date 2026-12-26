import { useEffect, useRef, type ReactNode } from "react";
import styles from "./methode.module.css";

export function MethodeShell({ label, variant, children }: {
  label: string;
  variant: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      root.dataset.visible = String(entry.isIntersecting);
      if (entry.isIntersecting) root.dataset.entered = "true";
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  return <div data-schema-container="true">
    <div ref={ref} className={styles.shell} data-scene={variant} role="group" aria-label={label}>
      {children}
    </div>
  </div>;
}
