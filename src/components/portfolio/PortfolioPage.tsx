import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ProfilePortrait } from "./ProfilePortrait";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowLeft,
  Menu,
  X,
  MapPin,
  Cpu,
  Code2,
  Layers3,
  GraduationCap,
  Cloud,
  FolderOpen,
  Handshake,
  Linkedin,
  Network,
  FlaskConical,
  Quote,
} from "lucide-react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Button } from "@/components/ui/button";
import { portfolioQuery } from "@/lib/portfolio-query";
import { navPaths, type SiteContent } from "@/lib/portfolio-content";
import { Scene } from "./Scene";
import { MessageForm } from "./MessageForm";
const icons = [Cpu, Code2, Layers3, GraduationCap, Cloud];
export type PortfolioSection =
  "about" | "expertise" | "projects" | "collaborations" | "training" | "feedback" | "contact";
function Count({ number }: { number: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const [count, setCount] = useState(number);
  useEffect(() => {
    if (!inView || reduced) return;
    let frame = 0;
    const start = performance.now();
    function tick(now: number) {
      const p = Math.min(1, (now - start) / 1200);
      setCount(Math.round(number * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, number, reduced]);
  return <span ref={ref}>{count.toLocaleString("en-US")}</span>;
}
function Reveal({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 48, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}
function HeroParallax({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 140]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, reduced ? 1 : 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduced ? 1 : 0.94]);
  return (
    <motion.div ref={ref} style={{ y, opacity, scale }}>
      {children}
    </motion.div>
  );
}
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return scrolled;
}
export function Header({ content }: { content: SiteContent }) {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled();
  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <Link to="/" className="wordmark">
        <span className="brand-glyph">↗</span>
        {content.name}
      </Link>
      <nav aria-label="Main navigation" className={`nav-links ${open ? "open" : ""}`}>
        {content.sections
          .filter((s) => s.visible && ["about", "projects", "training"].includes(s.id))
          .map((s) => (
            <Link
              key={s.id}
              to={navPaths[s.id] as "/about" | "/projects" | "/training"}
              activeProps={{ "aria-current": "page" }}
              onClick={() => setOpen(false)}
            >
              {s.label}
            </Link>
          ))}
        {content.socials
          .filter((s) => s.label.toLowerCase() === "linkedin")
          .map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
            >
              <Linkedin className="size-4" />
            </a>
          ))}
        <Link to="/contact" className="nav-contact" onClick={() => setOpen(false)}>
          {content.secondaryLabel}
          <ArrowUpRight className="size-3.5" />
        </Link>
      </nav>
      <Button
        variant="ghost"
        size="icon"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        className="mobile-menu-button"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </Button>
    </header>
  );
}
export function PortfolioPage({
  section,
  preview,
}: {
  section?: PortfolioSection;
  preview?: SiteContent;
}) {
  const { data } = useSuspenseQuery(portfolioQuery);
  const c = preview ?? data.content;
  const [filter, setFilter] = useState("All");
  const [caseStudy, setCaseStudy] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const [sceneReady, setSceneReady] = useState(false);
  const [introGone, setIntroGone] = useState(false);
  const handleSceneReady = useCallback(() => setSceneReady(true), []);

  const revealSite = sceneReady || !c.sceneEnabled;

  useEffect(() => {
    if (!revealSite) return;
    const timer = window.setTimeout(() => setIntroGone(true), reducedMotion ? 50 : 350);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, revealSite]);
  const visible = c.sections.filter((s) => s.visible);
  const sections = section ? visible.filter((s) => s.id === section) : visible;
  function renderSection(id: string) {
    switch (id) {
      case "about":
        return (
          <div className="about-layout">
            <div>
              <ProfilePortrait
                src={c.profilePath ? data.images[c.profilePath] : undefined}
                alt={c.name}
              />
            </div>
            <div>
              <p className="section-kicker">01 / A little about me</p>
              <h2 className="section-title">{c.aboutTitle}</h2>
              <p className="section-description">{c.about}</p>
              <p className="section-description">{c.vision}</p>
              <div className="vision-trio">
                <span>
                  <Code2 />
                  Technology
                </span>
                <span>
                  <GraduationCap />
                  Education
                </span>
                <span>
                  <FlaskConical />
                  Research
                </span>
              </div>
            </div>
          </div>
        );
      case "expertise":
        return (
          <>
            <div className="section-heading-row">
              <div>
                <p className="section-kicker">02 / What I bring to the table</p>
                <h2 className="section-title">
                  Built on curiosity.
                  <br />
                  Driven by possibility.
                </h2>
              </div>
              <p className="section-description max-w-xs">
                Software, intelligence, and people.
                <br />
                Connected by a practical approach.
              </p>
            </div>
            <div className="expertise-grid">
              {c.expertise.map((item, i) => {
                const Icon = icons[i % icons.length] ?? Cpu;
                return (
                  <motion.article
                    className="expertise-item"
                    key={item.title}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.6, delay: (i % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Icon className="expertise-icon size-6" />
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <div className="tag-list">
                      {item.tags.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </>
        );
      case "projects":
      case "collaborations": {
        const isProject = id === "projects";
        const entries = data.entries.filter(
          (e) => e.kind === (isProject ? "project" : "collaboration"),
        );
        const categories = ["All", ...new Set(entries.map((e) => e.category).filter(Boolean))];
        return (
          <>
            <div className="section-heading-row">
              <div>
                <p className="section-kicker">
                  {isProject ? "03 / Selected work" : "04 / Shared possibilities"}
                </p>
                <h2 className="section-title">
                  {isProject ? c.projectTitle : c.collaborationTitle}
                </h2>
                <p className="section-description">
                  {isProject ? c.projectIntro : c.collaborationIntro}
                </p>
              </div>
              <Button variant="outline" asChild>
                <Link to="/contact">
                  {c.secondaryLabel}
                  <ArrowUpRight />
                </Link>
              </Button>
            </div>
            {entries.length > 0 ? (
              <>
                {isProject && categories.length > 2 && (
                  <div
                    className="flex gap-2 mb-7 flex-wrap"
                    role="group"
                    aria-label="Project category"
                  >
                    {categories.map((cat) => (
                      <Button
                        key={cat}
                        size="sm"
                        variant={filter === cat ? "default" : "ghost"}
                        onClick={() => setFilter(cat)}
                      >
                        {cat}
                      </Button>
                    ))}
                  </div>
                )}
                <div className="work-grid">
                  {entries
                    .filter((e) => !isProject || filter === "All" || e.category === filter)
                    .map((e) => (
                      <article className="work-item" key={e.id}>
                        {data.images[e.image_path] ? (
                          <img
                            className="work-image"
                            src={data.images[e.image_path]}
                            alt={e.title}
                            loading="lazy"
                          />
                        ) : (
                          <div className="work-visual">
                            <Network className="size-20" />
                          </div>
                        )}
                        <div className="work-body">
                          <p className="section-kicker">
                            {e.category}
                            {e.featured ? " / Featured" : ""}
                          </p>
                          <h3 className="mt-3">{e.title}</h3>
                          <p>{e.description}</p>
                          <div className="tag-list">
                            {e.tags.map((t) => (
                              <span key={t}>{t}</span>
                            ))}
                          </div>
                          <div className="flex gap-3 mt-5">
                            {e.link && (
                              <Button asChild variant="outline" size="sm">
                                <a href={e.link} target="_blank" rel="noopener noreferrer">
                                  Visit
                                  <ArrowUpRight />
                                </a>
                              </Button>
                            )}
                            {e.case_study && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setCaseStudy(caseStudy === e.id ? null : e.id)}
                                aria-expanded={caseStudy === e.id}
                              >
                                Case study
                                <ArrowDown />
                              </Button>
                            )}
                          </div>
                          {caseStudy === e.id && (
                            <p className="whitespace-pre-line">{e.case_study}</p>
                          )}
                        </div>
                      </article>
                    ))}
                </div>
              </>
            ) : (
              <div className="empty-state">
                {isProject ? <FolderOpen /> : <Handshake />}
                <div>
                  <h3>
                    {isProject ? "Good things are in the making." : "A shared vision goes further."}
                  </h3>
                  <p>{isProject ? c.projectEmpty : c.collaborationEmpty}</p>
                </div>
              </div>
            )}
          </>
        );
      }
      case "training":
        return (
          <div className="training-layout">
            <div>
              <p className="section-kicker">05 / Education & impact</p>
              <h2 className="section-title">{c.trainingTitle}</h2>
              <p className="section-description">{c.trainingText}</p>
              <Button className="mt-8 hero-action" asChild>
                <Link to="/contact">
                  Discuss a training session
                  <ArrowUpRight />
                </Link>
              </Button>
            </div>
            <div>
              {c.trainingTopics.map((t, i) => (
                <div className="topic-row" key={t}>
                  <span>0{i + 1}</span>
                  {t}
                  <ArrowUpRight />
                </div>
              ))}
            </div>
          </div>
        );
      case "feedback":
        return (
          <>
            <div className="section-heading-row">
              <div>
                <p className="section-kicker">06 / Reflections</p>
                <h2 className="section-title">{c.feedbackTitle}</h2>
                <p className="section-description">{c.feedbackIntro}</p>
              </div>
            </div>
            <div className="contact-layout">
              <div>
                {data.feedback.length ? (
                  data.feedback.map((f) => (
                    <article key={f.id} className="testimonial mb-4">
                      <Quote className="text-primary mb-4 size-6" />
                      <blockquote>{f.message}</blockquote>
                      <cite>
                        {f.name}
                        {f.organization ? ` · ${f.organization}` : ""}
                      </cite>
                    </article>
                  ))
                ) : (
                  <div className="empty-state">
                    <Quote />
                    <p className="text-sm text-muted-foreground leading-7">{c.feedbackEmpty}</p>
                  </div>
                )}
              </div>
              <MessageForm kind="feedback" />
            </div>
          </>
        );
      case "contact":
        return (
          <div className="contact-layout">
            <div>
              <p className="section-kicker">07 / Start a conversation</p>
              <h2 className="section-title">{c.contactTitle}</h2>
              <p className="section-description">{c.contactIntro}</p>
              <div className="mt-8 flex gap-5">
                {c.socials.map((s) => (
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    key={s.label}
                    className="flex gap-2 items-center text-sm"
                  >
                    {s.label}
                    <ArrowUpRight className="size-4 text-primary" />
                  </a>
                ))}
              </div>
              <p className="mt-12 flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin className="size-3.5" />
                {c.location}
              </p>
            </div>
            <MessageForm kind="enquiry" />
          </div>
        );
      default:
        return null;
    }
  }
  return (
    <div className="site-wrap">
      {!section && !introGone && (
        <div className={`intro-curtain ${revealSite ? "is-leaving" : ""}`} aria-hidden="true">
          <div className="intro-mark">
            <div className="intro-name">
              <span>{c.name}</span>
            </div>
            <div className="intro-bar">
              <i />
            </div>
            Entrepreneur · Technology Builder · Tech Leader
          </div>
        </div>
      )}
      <ScrollProgress />
      <Header content={c} />
      <main>
        {section ? (
          <div className="page-top">
            <Link to="/">
              <ArrowLeft className="size-3" />
              Back home
            </Link>
          </div>
        ) : (
          <>
            <HeroParallax>
              <section className="hero">
                <Scene
                  enabled={c.sceneEnabled}
                  intensity={c.sceneIntensity}
                  onReady={handleSceneReady}
                />
                <div className="hero-content page-reveal">
                  <div className="eyebrow">
                    <span className="status-dot" />
                    {c.location} <span className="ml-2">/ Building what’s next</span>
                  </div>
                  <h1>{c.name}</h1>
                  <p className="hero-identity">{c.identity}</p>
                  <h2 className="hero-headline">
                    {c.headline.split("intelligent")[0]}
                    {c.headline.includes("intelligent") && (
                      <>
                        <em>intelligent</em>
                        {c.headline.split("intelligent").slice(1).join("intelligent")}
                      </>
                    )}
                  </h2>
                  <p className="hero-intro">{c.introduction}</p>
                  <div className="hero-actions">
                    <Button asChild className="hero-action">
                      <a href={c.primaryLink}>
                        {c.primaryLabel}
                        <ArrowUpRight />
                      </a>
                    </Button>
                    <Button asChild variant="outline" className="hero-action">
                      <a href={c.secondaryLink}>
                        {c.secondaryLabel}
                        <ArrowUpRight />
                      </a>
                    </Button>
                  </div>
                  <a href="#about" className="hero-note">
                    <ArrowDown className="size-3" />
                    More than technology. Meaningful impact.
                  </a>
                </div>
              </section>
            </HeroParallax>
            <Reveal>
              <section className="impact-strip" aria-label="Training impact">
                <p className="impact-intro">{c.impactText}</p>
                <div className="impact-stat">
                  <div className="impact-number">
                    <Count number={c.people} />
                    <span>+</span>
                  </div>
                  <p className="impact-label">{c.peopleLabel}</p>
                </div>
                <div className="impact-stat">
                  <div className="impact-number">
                    <Count number={c.companies} />
                    <span>+</span>
                  </div>
                  <p className="impact-label">{c.companiesLabel}</p>
                </div>
                <div className="impact-stat impact-company">
                  <small>FOUNDER OF</small>
                  {c.company}
                  <ArrowUpRight className="text-primary size-4 inline ml-2" />
                </div>
              </section>
            </Reveal>
          </>
        )}
        {sections.map((s) => (
          <section className="section" key={s.id} id={s.id}>
            <Reveal>{renderSection(s.id)}</Reveal>
          </section>
        ))}
        {section && !sections.length && (
          <section className="section">
            <h1 className="section-title">This chapter is being updated.</h1>
            <Link to="/" className="text-primary block mt-5">
              Return home
            </Link>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <Link to="/" className="wordmark">
          <span className="brand-glyph">↗</span>
          {c.name}
        </Link>
        <span>{c.copyright}</span>
        <div className="flex gap-5">
          {c.socials.map((s) => (
            <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">
              {s.label} ↗
            </a>
          ))}
          <Link to="/admin">Admin</Link>
        </div>
      </footer>
    </div>
  );
}
