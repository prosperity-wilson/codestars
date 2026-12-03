export const COURSES = [
  { slug: "graphic-design", title: "Graphic Design", category: "Creative", description: "Turn ideas into clear visual communication for print and digital media.", learn: ["Layout, typography and colour", "Design tools and visual hierarchy"], outcome: "Create posters, social graphics and a consistent visual identity.", feeLrd: 500 },
  { slug: "web-development", title: "Web Development", category: "Development", description: "Build websites from the foundations of the web to a published project.", learn: ["HTML, CSS and JavaScript", "Accessible, mobile-friendly layouts"], outcome: "Build and publish an interactive website.", feeLrd: 500 },
  { slug: "python-introduction", title: "Introduction to Python Programming", category: "Development", description: "Start programming with Python through practical, approachable exercises.", learn: ["Variables, loops and functions", "Data structures and debugging"], outcome: "Write Python scripts that solve everyday problems.", feeLrd: 500 },
  { slug: "python-oop", title: "Object-Oriented Programming (OOP) in Python", category: "Development", description: "Organize Python programs into reusable objects and maintainable code.", learn: ["Classes, objects and inheritance", "Encapsulation and composition"], outcome: "Structure a Python project using object-oriented principles.", feeLrd: 500 },
  { slug: "git-github", title: "Git and GitHub Version Control", category: "Developer tools", description: "Track changes and collaborate confidently on shared projects.", learn: ["Commits, branches and merges", "GitHub repositories and pull requests"], outcome: "Maintain a version-controlled project and contribute changes.", feeLrd: 500 },
  { slug: "bash-terminal", title: "Bash and Terminal Commands", category: "Developer tools", description: "Work efficiently with files, commands and simple shell automation.", learn: ["Navigation, permissions and pipes", "Bash scripts and command-line workflows"], outcome: "Automate repeatable tasks and manage files from the terminal.", feeLrd: 500 },
  { slug: "wifi-auditing", title: "Wifi auditing", category: "Security", description: "Understand wireless security through responsible, authorized auditing.", learn: ["Wi-Fi security and common weaknesses", "Permission-based testing and reporting"], outcome: "Assess networks you own or have explicit permission to test and recommend improvements.", feeLrd: 500 },
  { slug: "ai-prompting", title: "AI Prompting and AI tool effectiveness", category: "Applied AI", description: "Use AI tools thoughtfully to support research, writing and practical work.", learn: ["Clear prompts and iterative refinement", "Fact-checking, privacy and limitations"], outcome: "Create useful AI-assisted workflows and evaluate their results.", feeLrd: 500 },
] as const;

export const ASSISTANCE_LEVELS = [20, 50, 80, 100] as const;

export function calculateAid(slugs: readonly string[], percentage: number) {
  if (!ASSISTANCE_LEVELS.some((level) => level === percentage)) throw new Error("Choose one assistance level.");
  if (new Set(slugs).size !== slugs.length) throw new Error("Select each course only once.");
  const total = slugs.reduce((sum, slug) => {
    const course = COURSES.find((item) => item.slug === slug);
    if (!course) throw new Error("Select an official course.");
    return sum + course.feeLrd;
  }, 0);
  const assistance = total * percentage / 100;
  return { total, assistance, payment: total - assistance };
}

export const formatLrd = (value: number) => `LRD ${value.toLocaleString("en-LR", { maximumFractionDigits: 2 })}`;
export const courseTitle = (slug: string) => COURSES.find((course) => course.slug === slug)?.title ?? slug;

export function trainingApplicationRow(v: Record<string, string>) {
  const picked = (v["program"] ?? "").split("; ").filter(Boolean);
  if (picked.length === 0) throw new Error("Select at least one course.");
  if (new Set(picked).size !== picked.length || !picked.every((t) => COURSES.some((course) => course.title === t))) throw new Error("Select official courses only.");
  return { full_name: v["name"] ?? "", email: v["email"] ?? "", phone: v["phone"] ?? "", county: v["county"] ?? "", program_name: picked.join("; "), requests_financial_aid: false, motivation: v["why"] ?? "" };
}