/** The ten leadership responsibilities, placed where they happen in a release. */
export const releaseStages = [
  {
    name: 'Plan',
    question: 'What needs testing, and who takes it?',
    items: [
      { name: 'Test Planning', text: 'Set the scope, the order and the depth of testing.' },
      { name: 'Task Distribution', text: 'Give every module and test type one clear owner.' },
    ],
  },
  {
    name: 'Prepare',
    question: 'Are the tests good enough to trust?',
    items: [
      { name: 'Test Case Review', text: 'Find the missing cases before testing starts.' },
      { name: 'Team Mentoring', text: 'Help testers write sharper cases and clearer bug reports.' },
    ],
  },
  {
    name: 'Run',
    question: 'Is testing on track?',
    items: [
      { name: 'SQA Team Coordination', text: 'Keep parallel work moving without gaps or overlap.' },
      { name: 'SQA Progress Monitoring', text: 'Follow what is done, what failed and what is blocked.' },
    ],
  },
  {
    name: 'Decide',
    question: 'Can this build go out?',
    items: [
      { name: 'Defect Prioritization', text: 'Rank bugs by their effect on users and the release.' },
      { name: 'Release Readiness', text: 'Give a clear recommendation, with the open risks named.' },
    ],
  },
  {
    name: 'Improve',
    question: 'What should change next time?',
    items: [
      { name: 'Cross-functional Collaboration', text: 'Work through causes with developers and product teams.' },
      { name: 'Process Improvement', text: 'Turn repeated problems into better checks and automation.' },
    ],
  },
];
