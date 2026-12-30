import { agentCount } from './ai.ts';

/** Your total professional experience. All texts of the site and the resume take it from here. */
export const experience = '5+ years';

/** Everything about you that appears in more than one place. Edit here first. */
export const site = {
  name: 'Md. Munam Shaharier',
  shortName: 'Munam Shaharier',
  initials: 'MS',
  role: 'SQA Lead',
  positioning: 'SQA Lead | AI-Driven Testing | Test Automation | Quality Engineering',
  company: '6amTech' as string | null,
  location: 'Dhaka, Bangladesh',

  headline: 'Raising Software Quality Through AI-Driven Testing, Automation & Engineering Leadership.',
  /** The words of the headline that are shown in colour. They must appear in it exactly like this. */
  headlineWords: ['AI-Driven Testing,', 'Automation & Engineering Leadership.'],
  supporting:
    `SQA Lead with ${experience} of professional experience in software quality assurance. I build AI agents that plan, run and report tests, backed by hands-on test automation, API testing and team leadership across product-based and client-based projects.`,
  facts: [`${agentCount} AI QA agents built`, `${experience} of professional experience`, '10+ projects', 'SQA leadership', 'Automation expertise'],

  metaTitle: 'Munam Shaharier | SQA Lead, AI-Driven Testing and Automation',
  metaDescription:
    `Software Quality Assurance (SQA) Lead with ${experience} of professional experience, focused on AI in software testing: AI QA agents, Playwright automation, API testing and quality engineering.`,

  email: 'shaharier.sqa@gmail.com',
  /** Shown in the contact section and in the resume, written as people read it. Set to null to hide it. */
  phone: '+880 1769-911117' as string | null,
  /** Shows "Open to opportunities" in the footer. Set to false to hide it. */
  openToOpportunities: true,
  /** This website, as the resume shows it. */
  url: 'https://shaharier07.github.io',
  linkedin: 'https://www.linkedin.com/in/shaharier07',
  github: 'https://github.com/Shaharier07',
  githubUser: 'Shaharier07',

  /**
   * The large portrait at the top of the page. Put a photo in public/images, best 4:5 and at least 1000 px wide.
   * `photoFocus` is the point that stays visible when a photo of another shape is cropped: left to right, top to bottom.
   * With `photo: null` an empty frame with your initials is shown.
   */
  photo: 'images/profile.webp' as string | null,
  photoFocus: '50% 20%',

  /** Built by `npm run assets` from these data files. Replace the PDF to use your own. */
  resumeFile: 'resume/Munam-Shaharier-SQA-Lead-Resume.pdf',

  /** Set to false before publishing to hide every empty placeholder on the site. */
  showPlaceholders: false,
};
