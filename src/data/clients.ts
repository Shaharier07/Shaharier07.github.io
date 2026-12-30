/** The "Client Engagement & Customization" section. Client names stay out of it on purpose. */
export const clientWork = {
  title: 'Client Engagement & Customization',
  headline: 'Bridging Client Expectations with Software Quality',
  lead: 'I work closely with clients and cross-functional teams to understand business requirements, validate customized solutions, and ensure every delivered feature meets functional and quality expectations.',
  from: 'Client expectations',
  to: 'Software quality',
  /** Four areas, in the order the work usually happens. `icon` is one of the names in src/sections/Clients.tsx. */
  areas: [
    {
      icon: 'meetings',
      title: 'Client Communication & Meetings',
      items: [
        'Participate in client meetings and requirement discussions',
        'Understand client expectations and business requirements',
        'Communicate technical issues, testing progress and SQA findings',
        'Provide clear updates and keep communication professional',
      ],
    },
    {
      icon: 'customization',
      title: 'Requirement Analysis & Customization Testing',
      items: [
        'Analyze client-specific requirements and custom features',
        'Validate customized functionality against business requirements',
        'Verify that customization does not break existing functionality',
        'Run regression, integration, functional and exploratory testing',
      ],
    },
    {
      icon: 'coordination',
      title: 'Client Handling & Coordination',
      items: [
        'Handle client queries, feedback and reported issues',
        'Coordinate with developers, project managers and other stakeholders',
        'Follow up on reported bugs until they are properly resolved',
        'Manage testing priorities based on client expectations',
      ],
    },
    {
      icon: 'quality',
      title: 'Client-Specific Quality Assurance',
      items: [
        'Validate client-specific workflows and configurations',
        'Verify different business scenarios and user requirements',
        'Ensure customized solutions meet expected quality standards',
        'Support UAT and client feedback validation',
      ],
    },
  ],
  evidence: {
    text: 'At 6amTech I have met clients regularly and checked customized versions of 6amMart, Demandium and 6Valley against what each client asked for.',
    link: { label: 'View the customization work', href: '/projects/client-customization' },
  },
} as const;
