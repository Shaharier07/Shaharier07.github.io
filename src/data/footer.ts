import { site } from './site.ts';

export type FooterLink = { label: string; href: string; icon?: 'github' | 'linkedin' };

/**
 * The end of every page. `href` is a section of the home page (`/#id`, with an id from src/data/navigation.ts), a page of this
 * site, or a full address. Links with an `icon` open in a new tab. Every address appears only once.
 */
export const footer = {
  title: `${site.role} | Software Quality Assurance Engineer`,
  specialties: ['AI-Driven Testing', 'Test Automation', 'API Testing', 'Quality Engineering'],
  groups: [
    {
      name: 'Explore',
      links: [
        { label: 'About', href: '/#about' },
        { label: 'Experience', href: '/#experience' },
        { label: 'Education', href: '/#education' },
        { label: 'Contact', href: '/#contact' },
      ],
    },
    {
      name: 'Expertise',
      links: [
        { label: 'AI-Driven Testing', href: '/#ai' },
        { label: 'Automation Engineering', href: '/#automation' },
        { label: 'API Testing', href: '/projects/api-testing-projects' },
        { label: 'Technical Skills', href: '/#skills' },
        { label: 'SQA Leadership', href: '/#leadership' },
      ],
    },
    {
      name: 'Portfolio',
      links: [
        { label: 'Projects', href: '/#projects' },
        { label: 'Client Work', href: '/#clients' },
        { label: 'GitHub', href: site.github, icon: 'github' },
        { label: 'LinkedIn', href: site.linkedin, icon: 'linkedin' },
      ],
    },
  ] as { name: string; links: FooterLink[] }[],
};
