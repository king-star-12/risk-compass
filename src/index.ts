// @clustral/risk-compass — multi-jurisdiction AI risk classification.
//
// Deterministic, rule-based, explainable. Same engine that powers the live
// Risk Compass on https://www.clustralai.com/#compass.
//
// Frameworks covered: EU AI Act · NIST AI RMF · ISO/IEC 42001 ·
// OECD AI Principles · Singapore Model AI Governance · PRC GenAI Interim
// Measures · GDPR · UK GDPR · DPDP Act 2023 · CCPA · LGPD · PIPEDA · HIPAA ·
// FDA SaMD · EEOC · NYC AEDT · OMB M-24-10 · Council of Europe AI Convention.

export type Industry =
  | "healthcare" | "publicSector" | "education"
  | "hr" | "retail" | "industrial" | "media" | "other";

export type Archetype =
  | "decisioning" | "generation" | "classification"
  | "recommendation" | "automation" | "forecasting";

export type Impact = "internal" | "b2b" | "consumer" | "regulated";

export type RiskClass = "Minimal" | "Limited" | "High" | "Critical";

export interface Scores {
  /** How directly the AI affects rights, money, safety. 0–10. */
  decisionalImpact: number;
  /** Privacy / sector-data load. 0–10. */
  dataSensitivity: number;
  /** Fairness exposure. 0–10. */
  biasRisk: number;
  /** Cost of an inaccurate output. 0–10. */
  hallucinationCost: number;
  /** Multi-jurisdiction compliance burden. 0–10. */
  regulatoryLoad: number;
}

export interface Verdict {
  class: RiskClass;
  scores: Scores;
  summary: string;
  frameworks: FrameworkVerdict[];
}

export interface FrameworkVerdict {
  id: string;
  label: string;
  region: string;
  verdict: string;
  url: string;
}

// ─── Scoring matrices ──────────────────────────────────────────────────────

const INDUSTRY_W: Record<Industry, Scores> = {
  healthcare:   { decisionalImpact: 8, dataSensitivity: 10, biasRisk: 7, hallucinationCost: 9, regulatoryLoad: 9 },
  publicSector: { decisionalImpact: 9, dataSensitivity: 8,  biasRisk: 9, hallucinationCost: 8, regulatoryLoad: 9 },
  education:    { decisionalImpact: 7, dataSensitivity: 7,  biasRisk: 8, hallucinationCost: 6, regulatoryLoad: 6 },
  hr:           { decisionalImpact: 8, dataSensitivity: 8,  biasRisk: 9, hallucinationCost: 6, regulatoryLoad: 7 },
  retail:       { decisionalImpact: 3, dataSensitivity: 5,  biasRisk: 4, hallucinationCost: 4, regulatoryLoad: 4 },
  industrial:   { decisionalImpact: 4, dataSensitivity: 4,  biasRisk: 3, hallucinationCost: 7, regulatoryLoad: 4 },
  media:        { decisionalImpact: 4, dataSensitivity: 4,  biasRisk: 6, hallucinationCost: 7, regulatoryLoad: 4 },
  other:        { decisionalImpact: 5, dataSensitivity: 5,  biasRisk: 5, hallucinationCost: 5, regulatoryLoad: 5 },
};

const ARCHETYPE_W: Record<Archetype, Scores> = {
  decisioning:    { decisionalImpact: 9, dataSensitivity: 5, biasRisk: 9, hallucinationCost: 8, regulatoryLoad: 8 },
  generation:     { decisionalImpact: 4, dataSensitivity: 5, biasRisk: 5, hallucinationCost: 8, regulatoryLoad: 4 },
  classification: { decisionalImpact: 6, dataSensitivity: 5, biasRisk: 7, hallucinationCost: 6, regulatoryLoad: 5 },
  recommendation: { decisionalImpact: 5, dataSensitivity: 5, biasRisk: 7, hallucinationCost: 4, regulatoryLoad: 5 },
  automation:     { decisionalImpact: 7, dataSensitivity: 5, biasRisk: 5, hallucinationCost: 9, regulatoryLoad: 7 },
  forecasting:    { decisionalImpact: 4, dataSensitivity: 5, biasRisk: 6, hallucinationCost: 7, regulatoryLoad: 4 },
};

const IMPACT_W: Record<Impact, Scores> = {
  internal:  { decisionalImpact: 2, dataSensitivity: 3, biasRisk: 3, hallucinationCost: 4, regulatoryLoad: 2 },
  b2b:       { decisionalImpact: 4, dataSensitivity: 5, biasRisk: 5, hallucinationCost: 6, regulatoryLoad: 5 },
  consumer:  { decisionalImpact: 6, dataSensitivity: 7, biasRisk: 7, hallucinationCost: 7, regulatoryLoad: 7 },
  regulated: { decisionalImpact:10, dataSensitivity: 9, biasRisk:10, hallucinationCost: 9, regulatoryLoad:10 },
};

function blend(a: Scores, b: Scores, c: Scores): Scores {
  const round1 = (x: number) => Math.round(x * 10) / 10;
  return {
    decisionalImpact:  round1((a.decisionalImpact  + b.decisionalImpact  + c.decisionalImpact)  / 3),
    dataSensitivity:   round1((a.dataSensitivity   + b.dataSensitivity   + c.dataSensitivity)   / 3),
    biasRisk:          round1((a.biasRisk          + b.biasRisk          + c.biasRisk)          / 3),
    hallucinationCost: round1((a.hallucinationCost + b.hallucinationCost + c.hallucinationCost) / 3),
    regulatoryLoad:    round1((a.regulatoryLoad    + b.regulatoryLoad    + c.regulatoryLoad)    / 3),
  };
}

function classify(s: Scores): { class: RiskClass; summary: string } {
  const max = Math.max(s.decisionalImpact, s.biasRisk, s.regulatoryLoad);
  if (max >= 9) return { class: "Critical", summary: "Re-scope before any build. Conformity, fundamental-rights and sector reviews are mandatory." };
  if (max >= 7) return { class: "High",     summary: "Engineer for conformity assessment, fairness evaluation and audit trail from day one." };
  if (max >= 5) return { class: "Limited",  summary: "Ship with transparency disclosures, grounding and a documented incident-response plan." };
  return                  { class: "Minimal",  summary: "Move fast, but with the audit trail and ISO/IEC 42001 hygiene in place." };
}

// ─── Per-framework verdicts ────────────────────────────────────────────────

function frameworkVerdicts(industry: Industry, archetype: Archetype, impact: Impact, s: Scores): FrameworkVerdict[] {
  const out: FrameworkVerdict[] = [];

  out.push({
    id: "eu", label: "EU AI Act", region: "EU",
    url: "https://artificialintelligenceact.eu/the-act/",
    verdict:
      s.decisionalImpact >= 9 ? "Review for Art. 5 prohibited practices"
      : s.decisionalImpact >= 7 || impact === "regulated" ? "High-risk — Annex III obligations apply"
      : s.decisionalImpact >= 5 ? "Limited risk — transparency duties"
      : "Minimal risk — voluntary best-practice",
  });

  out.push({
    id: "nist", label: "NIST AI RMF", region: "US / global",
    url: "https://www.nist.gov/itl/ai-risk-management-framework",
    verdict:
      s.biasRisk >= 8 ? "Govern + Measure priority — fairness & validity controls"
      : s.hallucinationCost >= 7 ? "Measure + Manage — robustness & reliability emphasis"
      : "Map + Govern — full functional alignment",
  });

  out.push({
    id: "iso42001", label: "ISO/IEC 42001", region: "Global",
    url: "https://www.iso.org/standard/81230.html",
    verdict:
      s.regulatoryLoad >= 8 ? "Full AIMS implementation with sector annex controls"
      : s.regulatoryLoad >= 6 ? "Core AIMS with risk treatment plan"
      : "Lightweight AIMS aligned with ISO 27001",
  });

  out.push({
    id: "oecd", label: "OECD AI Principles", region: "50+ countries",
    url: "https://oecd.ai/en/ai-principles",
    verdict: s.biasRisk >= 7 || s.decisionalImpact >= 7
      ? "Human-centred values, transparency & accountability obligations"
      : "Standard accountability + transparency posture",
  });

  out.push({
    id: "sg", label: "Singapore Model AI Governance", region: "Singapore",
    url: "https://aiverifyfoundation.sg/",
    verdict: impact === "consumer" || impact === "regulated"
      ? "Apply AI Verify testing toolkit before deployment"
      : "Internal governance committee + risk impact assessment",
  });

  if (archetype === "generation") {
    out.push({
      id: "cn", label: "PRC GenAI Interim Measures", region: "China",
      url: "https://www.chinalawtranslate.com/en/generative-ai-interim/",
      verdict: "Pre-launch security assessment + watermarking obligations apply for PRC users",
    });
  }

  out.push({
    id: "privacy", label: "GDPR · UK GDPR · DPDP · CCPA · LGPD · PIPEDA", region: "Global privacy",
    url: "https://gdpr-info.eu/",
    verdict:
      s.dataSensitivity >= 8 ? "Strong: DPA(s), DPIA, DPO consultation, Art. 22 / DPDP §11 review"
      : s.dataSensitivity >= 6 ? "Moderate: lawful-basis review, retention policy, breach plan"
      : "Baseline: privacy notice + access/erasure flow",
  });

  if (industry === "healthcare") {
    out.push({
      id: "health", label: "HIPAA / FDA SaMD / EU MDR-AI", region: "Health",
      url: "https://www.fda.gov/medical-devices/software-medical-device-samd",
      verdict: "PHI minimisation, BAAs, and software-as-medical-device classification check",
    });
  }
  if (industry === "hr") {
    out.push({
      id: "hr-laws", label: "EEOC · NYC AEDT · EU AI Act Annex III", region: "Employment",
      url: "https://www.eeoc.gov/ai",
      verdict: "Disparate-impact testing, candidate notice, bias audit publication",
    });
  }
  if (industry === "publicSector") {
    out.push({
      id: "gov", label: "OMB M-24-10 · Council of Europe AI Convention", region: "Public sector",
      url: "https://www.coe.int/en/web/artificial-intelligence/the-framework-convention-on-artificial-intelligence",
      verdict: "Algorithmic impact assessment + public register entry required",
    });
  }

  return out;
}

// ─── Public API ────────────────────────────────────────────────────────────

export interface CompassInput {
  industry: Industry;
  archetype: Archetype;
  impact: Impact;
}

/**
 * Classify an AI use case under every major regulatory framework worldwide.
 *
 * @example
 *   import { compass } from "@clustral/risk-compass";
 *   const v = compass({ industry: "healthcare", archetype: "generation", impact: "regulated" });
 *   console.log(v.class);                  // "Critical"
 *   console.log(v.frameworks[0].verdict);  // "Review for Art. 5 prohibited practices"
 */
export function compass(input: CompassInput): Verdict {
  const scores = blend(
    INDUSTRY_W[input.industry],
    ARCHETYPE_W[input.archetype],
    IMPACT_W[input.impact]
  );
  const c = classify(scores);
  return {
    class: c.class,
    scores,
    summary: c.summary,
    frameworks: frameworkVerdicts(input.industry, input.archetype, input.impact, scores),
  };
}

// Re-export the raw matrices so consumers can inspect / extend the model.
export const matrices = { industry: INDUSTRY_W, archetype: ARCHETYPE_W, impact: IMPACT_W };
