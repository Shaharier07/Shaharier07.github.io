/** The "Client Engagement & Customization" section. Client names stay out of it on purpose. */
export const clientWork = {
  title: 'Client Engagement & Customization',
  headline: 'Bridging Client Expectations with Software Quality',
  lead: 'I work closely with clients and cross-functional teams to understand business requirements, validate customized solutions, and ensure every delivered feature meets functional and quality expectations.',
  from: 'Client expectations',
  to: 'Software quality',
  /**
   * Four areas, in the order the work usually happens. `stages` are the stops of an area on the bridge,
   * each with the number of `items` that belong to it, in order.
   */
  areas: [
    {
      title: 'Client Communication & Meetings',
      stages: [{ name: 'Client communication', items: 4 }],
      items: [
        'Participate in client meetings and requirement discussions',
        'Understand client expectations and business requirements',
        'Communicate technical issues, testing progress and SQA findings',
        'Provide clear updates and keep communication professional',
      ],
    },
    {
      title: 'Requirement Analysis & Customization Testing',
      stages: [
        { name: 'Requirement analysis', items: 1 },
        { name: 'Customization validation', items: 2 },
        { name: 'Integration testing', items: 1 },
      ],
      items: [
        'Analyze client-specific requirements and custom features',
        'Validate customized functionality against business requirements',
        'Verify that customization does not break existing functionality',
        'Run regression, integration, functional and exploratory testing',
      ],
    },
    {
      title: 'Client Handling & Coordination',
      stages: [{ name: 'Feedback and defect resolution', items: 4 }],
      items: [
        'Handle client queries, feedback and reported issues',
        'Coordinate with developers, project managers and other stakeholders',
        'Follow up on reported bugs until they are properly resolved',
        'Manage testing priorities based on client expectations',
      ],
    },
    {
      title: 'Client-Specific Quality Assurance',
      stages: [{ name: 'Final quality verification', items: 4 }],
      items: [
        'Validate client-specific workflows and configurations',
        'Verify different business scenarios and user requirements',
        'Ensure customized solutions meet expected quality standards',
        'Support UAT and client feedback validation',
      ],
    },
  ],
  /** Feedback goes back over the bridge: from this stop to that one, counted from 0. */
  feedback: { from: 4, to: 2 },
  evidence: {
    text: 'At 6amTech I have met clients regularly and checked customized versions of 6amMart, Demandium and 6Valley against what each client asked for.',
    link: { label: 'View the customization work', href: '/projects/client-customization' },
  },
} as const;
