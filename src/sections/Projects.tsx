import { ProjectCard } from '../components/ProjectCard';
import { GlassDefs } from '../components/projects/kit';
import { Section } from '../components/Section';
import { projects } from '../data/projects';

export const Projects = () => (
  <Section id="projects" title="Featured projects" lead="The AI and automation projects are my own, with public code. The products are ones I tested at 6amTech, described without confidential details.">
    <GlassDefs />
    <div className="grid gap-24 md:gap-32 lg:gap-40">{projects.map((p) => <ProjectCard key={p.slug} project={p} />)}</div>
  </Section>
);
