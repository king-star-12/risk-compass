// Run with: node --test tests/compass.test.mjs
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { compass, matrices } from "../dist/index.js";

describe("compass()", () => {
  it("classifies healthcare/generation/regulated as High-risk territory", () => {
    const v = compass({ industry: "healthcare", archetype: "generation", impact: "regulated" });
    assert.ok(["High", "Critical"].includes(v.class), `expected High or Critical, got ${v.class}`);
    assert.ok(v.frameworks.some((f) => f.id === "eu"));
    assert.ok(v.frameworks.some((f) => f.id === "health"));
    assert.ok(v.frameworks.some((f) => f.id === "cn"), "generation archetype must include China overlay");
  });

  it("classifies retail/recommendation/internal as Minimal", () => {
    const v = compass({ industry: "retail", archetype: "recommendation", impact: "internal" });
    assert.equal(v.class, "Minimal");
  });

  it("classifies HR/decisioning/regulated as Critical (fundamental-rights territory)", () => {
    const v = compass({ industry: "hr", archetype: "decisioning", impact: "regulated" });
    assert.equal(v.class, "Critical");
    assert.ok(v.frameworks.some((f) => f.id === "hr-laws"));
  });

  it("includes the privacy stack on every result", () => {
    const v = compass({ industry: "industrial", archetype: "forecasting", impact: "b2b" });
    assert.ok(v.frameworks.some((f) => f.id === "privacy"));
  });

  it("exports inspectable matrices", () => {
    assert.equal(typeof matrices.industry.healthcare.decisionalImpact, "number");
    assert.equal(matrices.impact.regulated.regulatoryLoad, 10);
  });
});
