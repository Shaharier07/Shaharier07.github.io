import { experience } from './site.ts';

/** `craft`, `tools`, `lens` and the `words` of a topic are what the drawing shows. They repeat words of the texts, so change both together. */
export const about = {
  lead: `I am a dedicated SQA Lead and Software Quality Assurance professional with ${experience} of professional experience in software testing, quality assurance, and automation across product-based and client-based projects.`,
  summary: [
    'I am passionate about AI-driven Quality Engineering and exploring intelligent QA agents, reusable testing skills, and AI-assisted testing workflows.',
    'My technical expertise includes Manual Testing, Automation Testing, API Testing, Functional Testing, Regression Testing, Exploratory Testing, and End-to-End Testing.',
    'I work with modern testing technologies such as Playwright, TypeScript, Postman, Git, and GitHub.',
  ],
  craft: ['Manual Testing', 'Automation Testing', 'API Testing', 'Functional Testing', 'Regression Testing', 'Exploratory Testing', 'End-to-End Testing'],
  tools: ['Playwright', 'TypeScript', 'Postman', 'Git', 'GitHub'],
  lens: 'AI-driven Quality Engineering',
  topics: [
    {
      title: 'Career journey',
      text: 'Throughout my professional journey, I have contributed to 10+ software projects, focusing on delivering reliable, scalable, and high-quality software products.',
      words: ['10+ software projects', 'reliable', 'scalable', 'high-quality'],
    },
    {
      title: 'Leadership mindset',
      text: 'As an SQA Lead, I focus on test planning, SQA strategy, team coordination, defect management, testing efficiency, and continuous quality improvement.',
      words: ['test planning', 'SQA strategy', 'team coordination', 'defect management', 'testing efficiency', 'continuous quality improvement'],
    },
    {
      title: 'SQA philosophy',
      text: 'I believe software quality is not just about finding bugs; it is about ensuring reliability, usability, performance, and delivering the best possible user experience.',
      words: ['reliability', 'usability', 'performance', 'user experience'],
    },
    {
      title: 'Professional goals',
      text: 'My goal is to continuously improve software quality by combining technical expertise, automation, leadership, and intelligent testing methodologies.',
      words: ['technical expertise', 'automation', 'leadership', 'intelligent testing methodologies'],
      /** These are combined into one goal, so in the drawing their light comes in instead of going out. */
      combined: true,
    },
  ],
};
