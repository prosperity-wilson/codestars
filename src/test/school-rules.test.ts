import { describe, expect, it } from "vitest";
import { COURSES, calculateAid, trainingApplicationRow } from "@/lib/school";

describe("official School rules", () => {
  it("offers exactly the eight approved courses", () => {
    expect(COURSES.map((course) => course.title)).toEqual(["Graphic Design", "Web Development", "Introduction to Python Programming", "Object-Oriented Programming (OOP) in Python", "Git and GitHub Version Control", "Bash and Terminal Commands", "Wifi auditing", "AI Prompting and AI tool effectiveness"]);
  });
  it("charges LRD 500 for every official course", () => {
    expect(COURSES.map((course) => course.feeLrd)).toEqual([500,500,500,500,500,500,500,500]);
  });
  it.each([[20,200,800],[50,500,500],[80,800,200],[100,1000,0]])("calculates %i percent aid for two LRD 500 courses", (percentage, assistance, payment) => {
    expect(calculateAid(["graphic-design", "web-development"], percentage)).toEqual({ total:1000, assistance, payment });
  });
  it("covers all eight courses at 80 percent", () => {
    expect(calculateAid(COURSES.map((course) => course.slug), 80)).toEqual({ total:4000, assistance:3200, payment:800 });
  });
  it("recalculates after changing courses and level", () => {
    expect(calculateAid(["graphic-design"],20).payment).toBe(400);
    expect(calculateAid(["graphic-design","web-development"],50).payment).toBe(500);
  });
  it("rejects unofficial courses", () => { expect(() => calculateAid(["fake-course"],20)).toThrow(); });
  it("rejects duplicate selections", () => { expect(() => calculateAid(["graphic-design","graphic-design"],20)).toThrow(); });
  it("rejects unsupported assistance percentages", () => { expect(() => calculateAid(["graphic-design"],99)).toThrow(); });
  it("keeps normal registration separate even if an aid value is injected", () => {
    expect(trainingApplicationRow({ program:"Graphic Design", aid:"Yes" }).requests_financial_aid).toBe(false);
  });
  it("registers several courses in one application", () => {
    expect(trainingApplicationRow({ program:"Graphic Design; Web Development" }).program_name).toBe("Graphic Design; Web Development");
  });
  it("requires at least one course", () => { expect(() => trainingApplicationRow({ program:"" })).toThrow(); });
});
