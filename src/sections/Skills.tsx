import { Section } from '../components/Section';
import { SkyMap } from '../components/constellations/SkyMap';

/** All skills stay visible as a star map. Choosing a piece of work draws its path through the constellations. */
export const Skills = () => (
  <Section id="skills" title="Technical skills" lead="Choose a piece of work to highlight the skills it used.">
    <SkyMap />
  </Section>
);
