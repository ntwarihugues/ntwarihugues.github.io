export const TABS = [
  { id: "overview", label: "Overview" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
] as const;

export type TabId = (typeof TABS)[number]["id"];

export const CONTACT = {
  email: "ntwari.hugues@gmail.com",
  github: "https://github.com/ntwarihugues",
  linkedin: "https://www.linkedin.com/in/hugues-ntwari-98457a131/",
  resume: "/NTWARI_Hugues_Resume.pdf",
  location: "Kigali, Rwanda",
} as const;

export const PROFILE =
  "Tech lead with 7 years of experience building fintech and public-sector platforms at national scale. I lead engineering for Ejo Heza, Rwanda's national pension scheme, guiding the team's technical decisions and working closely with product and stakeholders to deliver the money flows behind savings, investments and withdrawals. Earlier, I built a national emergency dispatch data platform and a customer-acquisition SaaS for businesses across Australia and New Zealand. I build with agentic development workflows, using Claude Code and Cursor across design, implementation and review.";

export const CORE_STACK = [
  "NestJS",
  "TypeScript",
  "Next.js",
  "PHP/Laravel",
  "PostgreSQL",
  "MySQL",
  "RabbitMQ",
  "Prisma",
  "TypeORM",
] as const;

export const AI_TOOLING = [
  "Claude Code",
  "Cursor (Grok Build)",
  "Agentic development workflows",
] as const;

export const LANGUAGES = [
  { name: "English", level: "Fluent" },
  { name: "French", level: "Good" },
  { name: "Kinyarwanda", level: "Native" },
] as const;

export const RSSB_ACHIEVEMENTS = [
  {
    lead: "Designed and built Dual Account",
    rest: ", the scheme's 30% early-withdrawal product. Eligible members can open a short-term wallet while their long-term savings stay invested. It combines eligibility rules, a 30% split of savings and future contributions, and separate investment unit prices for each pocket. Withdrawals are PIN-protected on USSD and the member portal, with lockout after failed attempts. They're paid out in batches after a 48-hour window, with retry-safe processing that prevents double payouts. It's also tied into loan collateral and back-office reporting.",
  },
  {
    lead: "Redesigned retirement payouts",
    rest: " beyond a single lump sum. At age 55, members can now take a lump sum, or a partial withdrawal plus monthly installments, so their savings keep earning instead of leaving the scheme in one claim.",
  },
  {
    lead: "Launched savings groups",
    rest: ", with group setup and bulk declarations, so the scheme could understand how people save together and design tailored, targeted products for them. There are now 9,327 active groups contributing RWF 7.1 billion, nearly 9% of all contributions.",
  },
  {
    lead: "Integrated automated standing orders",
    rest: " with MTN and Airtel, so saving happens without members lifting a finger. There are 53,640 active standing orders, which have collected RWF 1.29 billion.",
  },
  {
    lead: "Moved the national reporting",
    rest: " behind country-wide mobilization campaigns onto a dedicated read replica, cutting primary database CPU usage by about 40% and keeping member savings and withdrawals responsive at peak reporting times.",
  },
] as const;
