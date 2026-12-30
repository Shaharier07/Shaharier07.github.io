import { ProjectCard } from '../components/ProjectCard';
import { Section } from '../components/Section';
import { projects } from '../data/projects';

export const Projects = () => (
  <Section id="projects" title="Featured projects" lead="The AI and automation projects are my own, with public code. The products are ones I tested at 6amTech, described without confidential details.">
    <div className="grid gap-8 lg:grid-cols-3">{projects.map((p) => <ProjectCard key={p.slug} project={p} />)}</div>
  </Section>
);
