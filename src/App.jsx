import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import About from "./components/About";
import Skills from "./components/Skills";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Footer from "./components/Footer";
import FloatingContact from "./components/FloatingContact";


function App() {
  const sectionOrder = useMemo(() => [
    "home",
    "about",
    "skills",
    "experience",
    "projects",
  ], []);

  const [active, setActive] = useState(sectionOrder[0]);
  const [scrollProgress, setScrollProgress] = useState(0);
  const sectionsRef = useRef([]);

  const handleNavigate = useCallback((key) => {
    const el = document.getElementById(key);
    if (el) {
      setActive(key);
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  useEffect(() => {
    const getNavHeight = () => {
      const rootStyles = getComputedStyle(document.documentElement);
      const value = parseFloat(rootStyles.getPropertyValue("--nav-h"));
      return Number.isFinite(value) ? value : 0;
    };

    const gatherSections = () => {
      sectionsRef.current = sectionOrder
        .map((id) => document.getElementById(id))
        .filter(Boolean);
    };

    let rafId = 0;

    const updateMetrics = () => {
      rafId = 0;
      if (!sectionsRef.current.length) {
        gatherSections();
      }

      const sections = sectionsRef.current;
      if (!sections.length) return;

      const navHeight = getNavHeight();
      const offsetBuffer = 16;
      let currentActive = sections[0].id;

      for (const section of sections) {
        const top = section.getBoundingClientRect().top - navHeight;
        if (top <= offsetBuffer) {
          currentActive = section.id;
        } else {
          break;
        }
      }

      setActive((prev) => (prev === currentActive ? prev : currentActive));

      const scrollTop = window.scrollY;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      setScrollProgress(progress);
    };

    const requestUpdate = () => {
      if (!sectionsRef.current.length) {
        gatherSections();
      }
      if (rafId) return;
      rafId = requestAnimationFrame(updateMetrics);
    };

    gatherSections();
    requestUpdate();

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [sectionOrder]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    let rafId = 0;

    const updateParallax = () => {
      const scrollTop = window.scrollY;
      const layers = document.querySelectorAll("[data-parallax-speed]");
      layers.forEach((el) => {
        const speed = Number(el.getAttribute("data-parallax-speed") || 0);
        const translateY = Math.round(scrollTop * speed);
        el.style.transform = `translateY(${translateY}px)`;
      });
    };

    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 font-sans flex flex-col">
      <Navbar
        active={active}
        onNavigate={handleNavigate}
        items={sectionOrder}
        scrollProgress={scrollProgress}
      />
      <main className="flex-1">
        <Home sectionId="home" className="min-h-[calc(100dvh-var(--nav-h))] scroll-mt-[var(--nav-h)]" />
        <About sectionId="about" className="scroll-mt-[var(--nav-h)]" />
        <Skills sectionId="skills" className="scroll-mt-[var(--nav-h)]" />
        <Experience sectionId="experience" className="scroll-mt-[var(--nav-h)]" />
        <Projects sectionId="projects" className="scroll-mt-[var(--nav-h)] pb-24" />
      </main>
      <Footer />
      <FloatingContact />
    </div>
  );
}

export default App;
