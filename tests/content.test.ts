import { describe, expect, it } from "vitest";
import { featured, projects, sideQuests, SPARK_TOTAL, site } from "@/content/site";

describe("content integrity", () => {
  it("has 8 featured + 10 side projects with unique slugs", () => {
    expect(featured).toHaveLength(8);
    expect(sideQuests).toHaveLength(10);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  });

  it("every project links to a github repo", () => {
    for (const p of projects) expect(p.repoUrl).toMatch(/^https:\/\/github\.com\/vishweshpenkar06\//);
  });

  it("ships no forbidden freelance wording", () => {
    const blob = JSON.stringify(projects).toLowerCase();
    for (const w of ["hire me", "pricing", "testimonial", "packages"]) expect(blob).not.toContain(w);
  });

  it("contact is complete and sparks total is 24", () => {
    expect(site.email).toContain("@");
    expect(site.linkedinUrl).toContain("linkedin.com");
    expect(site.resumeUrl).toBe("/resume.pdf");
    expect(SPARK_TOTAL).toBe(24);
  });
});
