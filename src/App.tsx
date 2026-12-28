import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AI_TOOLING,
  CONTACT,
  CORE_STACK,
  LANGUAGES,
  PROFILE,
  RSSB_ACHIEVEMENTS,
  TABS,
  type TabId,
} from "./data";
import { useCountUp, useInView, usePrefersReducedMotion } from "./hooks";
import { CursorGlow } from "./CursorGlow";
import { TerminalHero } from "./TerminalHero";
import { applyTheme, readTheme, type Theme } from "./theme";

const TAB_IDS = TABS.map((tab) => tab.id);

function isTabId(value: string): value is TabId {
  return TAB_IDS.includes(value as TabId);
}

export default function App() {
  const [active, setActive] = useState<TabId>("overview");
  const [scrolled, setScrolled] = useState(false);
  const tabRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const tabsRef = useRef<HTMLElement | null>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const reduced = usePrefersReducedMotion();
  const spyLockUntil = useRef(0);
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document === "undefined" ? "dark" : readTheme(),
  );

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    applyTheme(next);
    setTheme(next);
  };

  useLayoutEffect(() => {
    let cancelled = false;
    const update = () => {
      if (cancelled) return;
      const tab = tabRefs.current[active];
      const list = tabsRef.current;
      if (!tab || !list) return;
      const parent = list.getBoundingClientRect();
      const rect = tab.getBoundingClientRect();
      setIndicator({ left: rect.left - parent.left + list.scrollLeft, width: rect.width });
    };
    update();
    const frame = requestAnimationFrame(update);
    void document.fonts?.ready.then(update);
    window.addEventListener("resize", update);
    const list = tabsRef.current;
    list?.addEventListener("scroll", update);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      list?.removeEventListener("scroll", update);
    };
  }, [active]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (isTabId(hash)) {
      setActive(hash);
      document.getElementById(hash)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  }, [reduced]);

  useEffect(() => {
    const syncActive = () => {
      if (Date.now() < spyLockUntil.current) return;
      const nav = document.querySelector(".nav");
      const marker = (nav?.getBoundingClientRect().height ?? 68) + 28;
      let current: TabId = "overview";
      for (const id of TAB_IDS) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top - marker <= 0) {
          current = id;
        }
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
      if (atBottom) current = "contact";
      setActive(current);
    };
    syncActive();
    window.addEventListener("scroll", syncActive, { passive: true });
    window.addEventListener("resize", syncActive);
    return () => {
      window.removeEventListener("scroll", syncActive);
      window.removeEventListener("resize", syncActive);
    };
  }, []);

  const goTo = (id: TabId) => {
    spyLockUntil.current = Date.now() + 900;
    setActive(id);
    const node = document.getElementById(id);
    node?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `${window.location.search}#${id}`);
  };

  return (
    <>
      <a className="skip" href="#overview">
        Skip to content
      </a>
      <CursorGlow />
      <header className={`nav${scrolled ? " scrolled" : ""}`}>
        <div className="wrap nav-inner">
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            aria-pressed={theme === "dark"}
          >
            {theme === "light" ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            )}
          </button>
          <nav
            className="tabs"
            aria-label="Sections"
            ref={tabsRef}
            onKeyDown={(event) => {
              if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
              event.preventDefault();
              const index = TAB_IDS.indexOf(active);
              const next =
                event.key === "ArrowRight"
                  ? TAB_IDS[(index + 1) % TAB_IDS.length]
                  : TAB_IDS[(index - 1 + TAB_IDS.length) % TAB_IDS.length];
              goTo(next);
              tabRefs.current[next]?.focus();
            }}
          >
            {TABS.map((tab) => (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                className="tab"
                aria-current={active === tab.id ? "true" : undefined}
                ref={(node) => {
                  tabRefs.current[tab.id] = node;
                }}
                onClick={(event) => {
                  event.preventDefault();
                  goTo(tab.id);
                }}
              >
                {tab.label}
              </a>
            ))}
            <span
              className="tab-indicator"
              aria-hidden="true"
              style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }}
            />
          </nav>
          <a
            className="nav-cta"
            href={CONTACT.resume}
            download="NTWARI_Hugues_Resume.pdf"
            aria-label="Download resume"
          >
            <span className="cta-full" aria-hidden="true">
              Download resume
            </span>
            <span className="cta-short" aria-hidden="true">
              Resume
            </span>
          </a>
        </div>
      </header>

      <main>
        <Overview />
        <Experience />
        <Work />
        <Stack />
        <Contact />
      </main>

      <footer className="footer">
        <div className="wrap">
          <span className="label">NTWARI Hugues</span>
          <span className="label">2026</span>
        </div>
      </footer>
    </>
  );
}

function Overview() {
  const years = useCountUp(7, true);
  const countries = useCountUp(4, true);
  const sectors = useCountUp(3, true);
  const languages = useCountUp(3, true);

  return (
    <section className="hero" id="overview" aria-labelledby="name">
      <div className="hero-grid" aria-hidden="true" />
      <div className="wrap">
        <div className="hero-layout">
          <div>
            <p className="kicker fade">
              <span className="label">Tech Lead · Software Engineer</span>
            </p>
            <h1 id="name">
              <span className="line">
                <span>NTWARI</span>
              </span>
              <span className="line">
                <span>
                  Hugues<span className="dot">.</span>
                </span>
              </span>
            </h1>
            <p className="lede fade">
              Tech lead and software engineer building fintech and public-sector platforms.
            </p>
            <div className="cta-row fade">
              <a className="btn primary" href={CONTACT.resume} download="NTWARI_Hugues_Resume.pdf">
                Download resume <span className="arrow" aria-hidden="true">→</span>
              </a>
              <a className="btn ghost" href="#contact">
                Contact
              </a>
            </div>
          </div>
          <TerminalHero />
        </div>

        <div className="metrics fade">
          <div className="metric">
            <b>{years}</b>
            <span>years building software</span>
          </div>
          <div className="metric">
            <b>{countries}</b>
            <span>countries shipped for</span>
            <small>Rwanda · Mauritius · Australia · New Zealand</small>
          </div>
          <div className="metric">
            <b>{sectors}</b>
            <span>sectors</span>
            <small>Fintech · Public sector · Adtech</small>
          </div>
          <div className="metric">
            <b>{languages}</b>
            <span>languages</span>
            <small>English · French · Kinyarwanda</small>
          </div>
        </div>

        <p className="profile fade">{PROFILE}</p>
      </div>
    </section>
  );
}

function Experience() {
  const reveal = useInView<HTMLDivElement>(0.15);

  return (
    <section className="section" id="experience" aria-labelledby="h-exp">
      <div className="wrap">
        <div className={`section-head reveal${reveal.inView ? " in" : ""}`} ref={reveal.ref}>
          <p className="label">
            <span className="idx">02</span> · Experience
          </p>
          <div>
            <h2 id="h-exp">
              Where I&apos;ve worked<span className="dot">.</span>
            </h2>
            <p>From engineering roles in 2019 to tech lead work today.</p>
          </div>
        </div>

        <div className="roles">
          <article className="role current">
            <p className="role-dates">October 2024 – Present</p>
            <div>
              <h3>Tech Lead</h3>
              <p className="role-co">Rwanda Social Security Board (RSSB)</p>
              <p>
                Lead engineering for Ejo Heza, Rwanda&apos;s national pension scheme for informally
                employed workers, working closely with product, finance and operations to deliver the
                features that shape how members save, invest and withdraw. The platform serves 5.4
                million members and has processed RWF 81.9 billion in contributions across USSD, web,
                banks and mobile money.
              </p>
              <p className="role-note">
                Alongside the ongoing roadmap and releases, a few highlights of what I&apos;ve shipped.
              </p>
              <ul>
                {RSSB_ACHIEVEMENTS.map((item) => (
                  <li key={item.lead}>
                    <strong>{item.lead}</strong>
                    {item.rest}
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="role">
            <p className="role-dates">December 2022 – October 2024</p>
            <div>
              <h3>Software Engineer</h3>
              <p className="role-co">
                Bouletteproof, Mauritius <span>(Remote)</span>
              </p>
              <p>
                Led frontend and back-office engineering for Tonza Deals, a gamified
                customer-acquisition platform for businesses across Australia and New Zealand, and
                was the team&apos;s main link to the founders and stakeholders. Ran the product demos
                that shaped the roadmap from launch through market rollout. Built the customer-facing
                campaign experience and the admin dashboard that businesses used to launch campaigns,
                control prize odds and manage leads, integrated with Klaviyo, Zapier and CRM systems.
                The platform cut clients&apos; retargeting cost per click by 82%, doubled the value of
                their marketing campaigns, and generated $12,000 in client revenue within 14 days.
              </p>
            </div>
          </article>

          <article className="role">
            <p className="role-dates">January 2022 – December 2022</p>
            <div>
              <h3>Backend Engineer</h3>
              <p className="role-co">Rwanda Build Program, Kigali</p>
              <p>
                Led backend engineering for the foundational phase of 912Rwanda, Rwanda&apos;s
                national emergency ambulance dispatch platform, built with the Ministry of Health.
                Built the data platform that replaced paper ambulance records with real-time
                electronic tracking of every stage of an emergency response. It was accurate to
                within 30 seconds of the paper records and set Kigali&apos;s first baseline for
                emergency response times. That evidence helped secure $3 million in international
                research funding and shaped the design of the national dispatch system. The system
                has since handled more than 20,000 ambulance journeys and replaced phone-based
                coordination that caused delays of up to 30 minutes.
              </p>
            </div>
          </article>

          <article className="role">
            <p className="role-dates">May 2019 – January 2022</p>
            <div>
              <h3>Earlier roles</h3>
              <p className="role-co">Software Engineer, Kigali</p>
              <p>
                Software engineer at Co-creation Hub, Soma Technologies and Code of Africa /
                Awesomity Lab, building health, education and event-ticketing platforms.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function Work() {
  const reveal = useInView<HTMLDivElement>(0.12);
  const groups = useInView<HTMLDivElement>(0.3);
  const groupCount = useCountUp(9327, groups.inView);
  const orders = useCountUp(53640, groups.inView);
  const journeys = useCountUp(20000, groups.inView);

  return (
    <section className="section" id="work" aria-labelledby="h-work">
      <div className="wrap">
        <div className={`section-head reveal${reveal.inView ? " in" : ""}`} ref={reveal.ref}>
          <p className="label">
            <span className="idx">03</span> · Work
          </p>
          <div>
            <h2 id="h-work">
              Selected impactful work<span className="dot">.</span>
            </h2>
            <p>Pension money flows, emergency dispatch data, and customer-acquisition systems.</p>
          </div>
        </div>

        <div className="work-groups" ref={groups.ref}>
          <section className="work-group" aria-labelledby="work-rssb">
            <h3 className="employer-mark" id="work-rssb">
              RSSB / Ejo Heza
            </h3>
            <p className="work-note">
              Alongside the ongoing roadmap and releases, a few highlights of what I&apos;ve shipped.
            </p>
            <div className="work-grid">
              <article className="case">
                <p className="label">Ejo Heza · Dual Account</p>
                <h3>Dual Account / 30% early withdrawal with PIN-protected withdrawals</h3>
                <p>
                  Eligible members can open a short-term wallet while long-term savings stay invested.
                  Each pocket has its own investment unit price. Withdrawals lock after failed PIN
                  attempts, then pay out in batches after a 48-hour window with retry-safe processing.
                </p>
              </article>

              <article className="case">
                <p className="label">RSSB · savings groups</p>
                <h3>Saving together, at scheme scale.</h3>
                <p>
                  Group setup and bulk declarations helped the scheme see how people save together and
                  design targeted products.
                </p>
                <div className="case-metrics">
                  <div>
                    <b>{groupCount}</b>
                    <span>Active groups</span>
                  </div>
                  <div>
                    <b>RWF 7.1B</b>
                    <span>Group contributions</span>
                  </div>
                  <div>
                    <b>~9%</b>
                    <span>Of all contributions</span>
                  </div>
                </div>
              </article>

              <article className="case">
                <p className="label">RSSB · standing orders</p>
                <h3>MTN and Airtel collections.</h3>
                <p>Automated standing orders so saving happens without members lifting a finger.</p>
                <div className="case-metrics">
                  <div>
                    <b>{orders}</b>
                    <span>Active standing orders</span>
                  </div>
                  <div>
                    <b>RWF 1.29B</b>
                    <span>Collected</span>
                  </div>
                </div>
              </article>

              <article className="case">
                <p className="label">RSSB · retirement payouts</p>
                <h3>More than a single lump sum.</h3>
                <p>
                  At age 55, members can take a lump sum, or a partial withdrawal plus monthly
                  installments, so savings keep earning instead of leaving the scheme in one claim.
                </p>
                <div className="case-metrics">
                  <div>
                    <b>55</b>
                    <span>Retirement age</span>
                  </div>
                  <div>
                    <b>Lump sum</b>
                    <span>Or partial plus installments</span>
                  </div>
                </div>
              </article>

              <article className="case">
                <p className="label">RSSB · reporting</p>
                <h3>A dedicated read replica.</h3>
                <p>
                  National reporting for country-wide mobilization campaigns moved off the primary
                  database, keeping savings and withdrawals responsive at peak reporting times.
                </p>
                <div className="case-metrics">
                  <div>
                    <b>~40%</b>
                    <span>Primary DB CPU cut</span>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <section className="work-group" aria-labelledby="work-tonza">
            <h3 className="employer-mark" id="work-tonza">
              Bouletteproof / Tonza Deals
            </h3>
            <div className="work-grid">
              <article className="case">
                <p className="label">Bouletteproof · Tonza Deals</p>
                <h3>Campaigns for Australia and New Zealand.</h3>
                <p>
                  Customer-facing campaigns and an admin dashboard for prize odds, leads, Klaviyo, Zapier
                  and CRM systems.
                </p>
                <div className="case-metrics">
                  <div>
                    <b>82%</b>
                    <span>Lower retargeting CPC</span>
                  </div>
                  <div>
                    <b>2×</b>
                    <span>Campaign value</span>
                  </div>
                  <div>
                    <b>$12,000</b>
                    <span>Client revenue in 14 days</span>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <section className="work-group" aria-labelledby="work-912">
            <h3 className="employer-mark" id="work-912">
              Rwanda Build Program / 912Rwanda
            </h3>
            <div className="work-grid">
              <article className="case">
                <p className="label">Rwanda Build Program · 912Rwanda</p>
                <h3>National ambulance dispatch data.</h3>
                <p>
                  Replaced paper records with real-time tracking, within 30 seconds of the paper record,
                  and set Kigali&apos;s first emergency response baseline.
                </p>
                <div className="case-metrics">
                  <div>
                    <b>{journeys}+</b>
                    <span>Ambulance journeys</span>
                  </div>
                  <div>
                    <b>$3M</b>
                    <span>Research funding</span>
                  </div>
                  <div>
                    <b>30s</b>
                    <span>Vs paper records</span>
                  </div>
                </div>
              </article>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}

function Stack() {
  const reveal = useInView<HTMLDivElement>(0.2);

  return (
    <section className="section" id="stack" aria-labelledby="h-stack">
      <div className="wrap">
        <div className={`section-head reveal${reveal.inView ? " in" : ""}`} ref={reveal.ref}>
          <p className="label">
            <span className="idx">04</span> · Stack
          </p>
          <div>
            <h2 id="h-stack">
              Tools and background<span className="dot">.</span>
            </h2>
            <p>The stack, education and languages listed on the resume.</p>
          </div>
        </div>

        <div className="stack-grid">
          <div className="stack-block">
            <p className="label accent-label">Core stack</p>
            <div className="chips">
              {CORE_STACK.map((item) => (
                <span className="chip" key={item}>
                  {item}
                </span>
              ))}
            </div>
            <p className="label accent-label" style={{ marginTop: 28 }}>
              AI tooling
            </p>
            <div className="chips">
              {AI_TOOLING.map((item) => (
                <span className="chip" key={item}>
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="stack-block edu-block">
            <p className="label">Education</p>
            <h3>BSc Information Technology</h3>
            <p>University of Rwanda, College of Science and Technology</p>
            <p className="mono" style={{ marginTop: 8, fontSize: 12, letterSpacing: "0.08em" }}>
              2018
            </p>
            <div className="langs">
              {LANGUAGES.map((language) => (
                <div className="lang" key={language.name}>
                  <span>{language.name}</span>
                  <span>{language.level}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const reveal = useInView<HTMLDivElement>(0.2);

  return (
    <section className="section" id="contact" aria-labelledby="h-contact">
      <div className="wrap">
        <div className={`section-head reveal${reveal.inView ? " in" : ""}`} ref={reveal.ref}>
          <p className="label">
            <span className="idx">05</span> · Contact
          </p>
          <div>
            <h2 id="h-contact">
              Get in touch<span className="dot">.</span>
            </h2>
            <p>Email, GitHub and LinkedIn. The resume PDF is available to download.</p>
          </div>
        </div>

        <div className="contact-panel">
          <div className="contact-main">
            <p className="label">Email</p>
            <a className="email" href={`mailto:${CONTACT.email}`}>
              {CONTACT.email}
            </a>
            <div className="contact-links">
              <a href={CONTACT.github} target="_blank" rel="noopener noreferrer">
                <span>GitHub</span>
                <span className="mono">github.com/ntwarihugues</span>
              </a>
              <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">
                <span>LinkedIn</span>
                <span className="mono">hugues-ntwari</span>
              </a>
            </div>
          </div>
          <div className="contact-side">
            <p className="label">Resume</p>
            <h3 style={{ marginTop: 12, fontSize: 24, letterSpacing: "-0.03em" }}>
              NTWARI Hugues
            </h3>
            <p style={{ marginTop: 8, color: "var(--muted)" }}>
              Tech Lead · Software Engineer
              <br />
              {CONTACT.location}
            </p>
            <div className="cta-row">
              <a className="btn primary" href={CONTACT.resume} download="NTWARI_Hugues_Resume.pdf">
                Download resume <span className="arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
