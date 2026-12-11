export type SnippetLang = "typescript" | "javascript" | "python" | "go" | "java" | "csharp";

export interface CodeSnippet {
  id: SnippetLang;
  label: string;
  filename: string;
  badge?: string;
  code: string;
}

/** The one source for what every snippet says, so the languages cannot drift apart. */
const ME = {
  name: "Irfana Dwi Fangga",
  location: "Jakarta Barat, ID",
  role: "Functional Consultant",
  company: "PT Megatama Inti Solusi",
  focus: ["Payments", "Real-time", "Integrations"],
  education: "D3 Manajemen Informatika, Polinela"
};

const q = (value: string) => `"${value}"`;
const focus = ME.focus.map(q).join(", ");

/**
 * The hero editor introduces the person, not a system — the same profile
 * modelled once per language in the stack.
 *
 * Hard constraint: the panel never scrolls, so keep every snippet within ~56
 * columns and about 20 lines, or the hero grows with the tallest one.
 */
export const codeSnippets: CodeSnippet[] = [
  {
    id: "typescript",
    label: "TypeScript",
    filename: "profile.ts",
    code: `interface Profile {
  name: string;
  location: string;
  role: string;
  company: string;
  focus: string[];
  education: string;
}

const me: Profile = {
  name: ${q(ME.name)},
  location: ${q(ME.location)},
  role: ${q(ME.role)},
  company: ${q(ME.company)},
  focus: [${focus}],
  education: ${q(ME.education)},
};`
  },
  {
    id: "javascript",
    label: "JavaScript",
    filename: "profile.js",
    code: `const me = {
  name: ${q(ME.name)},
  location: ${q(ME.location)},
  role: ${q(ME.role)},
  company: ${q(ME.company)},
  focus: [${focus}],
  education: ${q(ME.education)},
  introduce() {
    return this.role + " at " + this.company;
  },
};

export default me;`
  },
  {
    id: "python",
    label: "Python",
    filename: "profile.py",
    code: `from dataclasses import dataclass

@dataclass
class Profile:
    name: str
    location: str
    role: str
    company: str
    focus: list[str]
    education: str

me = Profile(
    name=${q(ME.name)},
    location=${q(ME.location)},
    role=${q(ME.role)},
    company=${q(ME.company)},
    focus=[${focus}],
    education=${q(ME.education)},
)`
  },
  {
    id: "go",
    label: "Go",
    filename: "profile.go",
    code: `package main

type Profile struct {
    Name, Location  string
    Role, Company   string
    Focus           []string
    Education       string
}

var me = Profile{
    Name:      ${q(ME.name)},
    Location:  ${q(ME.location)},
    Role:      ${q(ME.role)},
    Company:   ${q(ME.company)},
    Focus: []string{
        ${focus},
    },
    Education: ${q(ME.education)},
}`
  },
  {
    id: "java",
    label: "Java",
    filename: "Profile.java",
    code: `import java.util.List;

public record Profile(
    String name, String location,
    String role, String company,
    List<String> focus,
    String education
) {}

var me = new Profile(
    ${q(ME.name)},
    ${q(ME.location)},
    ${q(ME.role)},
    ${q(ME.company)},
    List.of(${focus}),
    ${q(ME.education)}
);`
  },
  {
    id: "csharp",
    label: "C#",
    filename: "Profile.cs",
    code: `var me = new Profile(
    ${q(ME.name)},
    ${q(ME.location)},
    ${q(ME.role)},
    ${q(ME.company)},
    [${focus}],
    ${q(ME.education)}
);

record Profile(
    string Name, string Location,
    string Role, string Company,
    string[] Focus,
    string Education);`
  }
];
