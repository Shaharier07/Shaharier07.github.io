import { site } from './site.ts';

export type Job = {
  role: string;
  company: string | null;
  /** For example 'Jan 2025 to present'. While null, the site shows a marked placeholder. */
  dates: string | null;
  experience?: string;
  current?: boolean;
  duties: string[];
};

/** Newest job first. Add earlier positions as more entries and the timeline grows. */
export const jobs: Job[] = [
  {
    role: 'SQA Lead',
    company: site.company,
    dates: 'Early 2026 to present',
    experience: 'Total SQA experience: 4 years',
    current: true,
    duties: [
      'Lead SQA activities and testing initiatives.',
      'Define testing strategies and quality standards.',
      'Review test scenarios and test cases.',
      'Coordinate testing activities with development teams.',
      'Manage defect lifecycle and bug prioritization.',
      'Monitor SQA execution progress.',
      'Ensure functional and regression test coverage.',
      'Improve testing workflows.',
      'Support automation adoption.',
      'Mentor and guide SQA team members.',
    ],
  },
  {
    role: 'SQA Engineer (Grade I)',
    company: '6amTech',
    dates: 'Nov 2023 to early 2026',
    duties: [
      'Ensure customized solutions for 6amMart, Demandium, 6Valley and other products meet client requirements and business goals.',
      'Work with the Customization Services team and meet clients regularly to align features with their needs.',
      'Validate customized features and integrations across platforms.',
      'Resolve issues with clients and make sure the final product meets quality standards.',
    ],
  },
  {
    role: 'Jr. SQA Engineer',
    company: '6amTech',
    dates: 'Sep 2022 to Nov 2023',
    duties: [
      'Worked on 6amMart: admin panel, store panel and mobile apps.',
      'Worked on StackFood: admin panel, store panel and mobile apps.',
    ],
  },
  {
    role: 'Trainee SQA Engineer',
    company: '6amTech',
    dates: 'Jun 2022 to Aug 2022',
    duties: ['Worked on 6POS: admin panel and mobile app.'],
  },
];
