import {
  jsonFile,
  markdownFile,
  typescriptFile,
  type CodeFile,
} from "../../lib/code";
import { bio, certifications, education, roles } from "./devProfile";

/**
 * The files open in the Developer About code editor, generated from
 * devProfile.ts. README opens first, so the summary is what people see
 * before choosing a file.
 */
export const aboutFiles: CodeFile[] = [
  markdownFile("README.md", [
    { type: "h1", text: bio.name },
    { type: "quote", text: bio.tagline },
    { type: "p", text: bio.summary },
    { type: "h2", text: "Currently" },
    { type: "list", items: bio.now },
    { type: "h2", text: "Daily stack" },
    { type: "p", text: bio.stack.join(" · ") },
  ]),
  typescriptFile(
    "experience.ts",
    [{ name: "experience", value: roles }],
    "Newest first · end: null means I'm still there",
  ),
  typescriptFile("education.ts", [{ name: "education", value: education }]),
  jsonFile("certifications.json", certifications),
];
