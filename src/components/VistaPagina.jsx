import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useLocation } from "react-router-dom";

export default function VistaPagina({ children }) {
  const { pathname } = useLocation();
  const vista = useRef(null);
  const anterior = useRef(pathname);

  useEffect(() => {
    if (anterior.current === pathname) return;
    anterior.current = pathname;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (!vista.current) return;
    const contexto = gsap.context(() => {
      gsap.fromTo(vista.current, { opacity: .78 }, {
        opacity: 1, duration: .25, ease: "power2.out", clearProps: "opacity",
      });
    }, vista.current);
    return () => contexto.revert();
  }, [pathname]);

  return <div ref={vista}>{children}</div>;
}
