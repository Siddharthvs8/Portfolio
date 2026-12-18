import { z } from "zod";
export const text = z.string().trim().max(6000);
export const safeLink = z
  .string()
  .refine(
    (v) => !v || /^https:\/\//.test(v) || /^\/(?!\/)/.test(v) || /^#[a-z-]+$/.test(v),
    "Use an HTTPS URL, local path, or section anchor",
  );
export const sectionSchema = z.object({ id: z.string(), label: text, visible: z.boolean() });
export const siteSchema = z.object({
  name: text,
  identity: text,
  location: text,
  company: text,
  headline: text,
  introduction: text,
  primaryLabel: text,
  secondaryLabel: text,
  primaryLink: safeLink,
  secondaryLink: safeLink,
  aboutTitle: text,
  about: text,
  vision: text,
  profilePath: text,
  people: z.number().int().nonnegative(),
  peopleLabel: text,
  companies: z.number().int().nonnegative(),
  companiesLabel: text,
  impactText: text,
  expertise: z.array(z.object({ title: text, description: text, tags: z.array(text) })),
  trainingTitle: text,
  trainingText: text,
  trainingTopics: z.array(text),
  projectTitle: text,
  projectIntro: text,
  projectEmpty: text,
  collaborationTitle: text,
  collaborationIntro: text,
  collaborationEmpty: text,
  feedbackTitle: text,
  feedbackIntro: text,
  feedbackEmpty: text,
  contactTitle: text,
  contactIntro: text,
  copyright: text,
  socials: z.array(z.object({ label: text, url: safeLink })),
  sections: z.array(sectionSchema),
  seoTitle: text,
  seoDescription: text,
  sceneEnabled: z.boolean(),
  sceneIntensity: z.number().min(0.2).max(1.5),
});
export type SiteContent = z.infer<typeof siteSchema>;
export const initialContent: SiteContent = {
  name: "Siddharth V.S.",
  identity: "Entrepreneur · Technology Builder · Tech Leader",
  location: "Kerala, India",
  company: "Procodic Private Limited",
  headline: "Turning ideas into intelligent technology.",
  introduction:
    "I build useful technology and help people use it. Bringing together AI, software, and education to create a more capable tomorrow.",
  primaryLabel: "Explore my work",
  secondaryLabel: "Let’s collaborate",
  primaryLink: "/projects",
  secondaryLink: "/contact",
  aboutTitle: "A builder at heart.\nAn educator by purpose.",
  about:
    "I’m Siddharth, founder of Procodic Private Limited. I bring together software engineering, artificial intelligence, and education to build useful products and make emerging technology accessible to people and businesses.",
  vision:
    "Meaningful progress happens where technology, education, and research meet. My vision is to build products that solve real problems, equip people with practical skills, and keep exploring what comes next.",
  profilePath: "",
  people: 50000,
  peopleLabel: "Individuals trained",
  companies: 100,
  companiesLabel: "Companies reached",
  impactText: "Making technology accessible. Creating impact through practical learning.",
  expertise: [
    {
      title: "AI & automation",
      description:
        "Exploring intelligent applications and practical automation that help people and businesses do more.",
      tags: ["Generative AI", "AI integrations", "Prompt engineering"],
    },
    {
      title: "Enterprise software",
      description:
        "Building thoughtful software around the way businesses work — from CRM to connected management platforms.",
      tags: ["CRM", "Business platforms", "Custom software"],
    },
    {
      title: "Products & SaaS",
      description:
        "Turning useful ideas into scalable digital experiences, with a focus on enterprise and education.",
      tags: ["SaaS", "EdTech", "Product development"],
    },
    {
      title: "Education & training",
      description:
        "Making emerging technology approachable through hands-on learning for students, professionals, and organizations.",
      tags: ["Corporate training", "Practical AI", "Workshops"],
    },
    {
      title: "Cloud & deployment",
      description:
        "Connecting application development with reliable infrastructure, deployment, and server management.",
      tags: ["AWS", "Docker", "Linux"],
    },
  ],
  trainingTitle: "Knowledge is better\nwhen it’s shared.",
  trainingText:
    "From a first conversation with ChatGPT to practical AI applications at work, I help individuals and organizations turn curiosity into confidence.",
  trainingTopics: [
    "Generative AI & ChatGPT",
    "Prompt engineering",
    "Practical AI tools & projects",
    "AI for business",
    "Corporate technology training",
  ],
  projectTitle: "Ideas, put into practice.",
  projectIntro: "A space for the products, experiments, and solutions I build.",
  projectEmpty: "New work is taking shape. Real projects and their stories will appear here soon.",
  collaborationTitle: "Better, together.",
  collaborationIntro:
    "Meaningful work starts with a shared vision. A space for collaborations, workshops, and joint initiatives.",
  collaborationEmpty: "The next chapter could be ours. Let’s explore what we can build together.",
  feedbackTitle: "Your perspective matters.",
  feedbackIntro: "Have we worked or learned together? I’d love to hear about your experience.",
  feedbackEmpty:
    "Real experiences. Shared with permission. Feedback will appear here once approved.",
  contactTitle: "Let’s build something\nthat matters.",
  contactIntro:
    "Have an idea, a challenge, or a room full of curious minds? Let’s start a conversation.",
  copyright: "© 2026 Siddharth V.S. All rights reserved.",
  socials: [{ label: "LinkedIn", url: "https://www.linkedin.com/in/siddharth-v-s-600887194/" }],
  sections: [
    { id: "about", label: "About", visible: true },
    { id: "expertise", label: "Expertise", visible: true },
    { id: "projects", label: "Work", visible: true },
    { id: "collaborations", label: "Collaborations", visible: true },
    { id: "training", label: "Training", visible: true },
    { id: "feedback", label: "Feedback", visible: true },
    { id: "contact", label: "Contact", visible: true },
  ],
  seoTitle: "Siddharth V.S. — Entrepreneur, Technology Builder & Tech Leader",
  seoDescription:
    "Explore the work and vision of Siddharth V.S., founder of Procodic Private Limited. Technology, AI, and practical education from Kerala, India.",
  sceneEnabled: true,
  sceneIntensity: 1,
};
export const entrySchema = z.object({
  id: z.string().uuid().optional(),
  kind: z.enum(["project", "collaboration"]),
  title: text.min(1),
  description: text.min(1),
  category: text,
  tags: z.array(text),
  image_path: text,
  link: safeLink,
  case_study: text,
  featured: z.boolean(),
  published: z.boolean(),
  sort_order: z.number().int(),
});
export type EntryInput = z.infer<typeof entrySchema>;
export type Entry = EntryInput & { id: string };
export const submissionSchema = z
  .object({
    kind: z.enum(["enquiry", "feedback"]),
    name: text.min(2).max(100),
    email: z.union([z.email(), z.literal("")]),
    organization: text.max(200),
    enquiry_type: z.enum(["collaboration", "project", "training", "other"]),
    message: text.min(10).max(4000),
    consent: z.boolean(),
    website: z.string().max(200).default(""),
  })
  .refine((v) => v.kind !== "enquiry" || v.email.length > 0, {
    message: "Email is required",
    path: ["email"],
  });
export function canPublishFeedback(consent: boolean, status: string) {
  return consent && status === "approved";
}
export function uploadAllowed(type: string, size: number) {
  return ["image/jpeg", "image/png", "image/webp"].includes(type) && size <= 5 * 1024 * 1024;
}
export const navPaths: Record<string, string> = {
  about: "/about",
  expertise: "/expertise",
  projects: "/projects",
  collaborations: "/collaborations",
  training: "/training",
  feedback: "/feedback",
  contact: "/contact",
};
