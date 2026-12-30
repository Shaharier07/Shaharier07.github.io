import { About } from '../sections/About';
import { AiQuality } from '../sections/AiQuality';
import { Automation } from '../sections/Automation';
import { Clients } from '../sections/Clients';
import { Contact } from '../sections/Contact';
import { Education } from '../sections/Education';
import { Experience } from '../sections/Experience';
import { GitHubPortfolio } from '../sections/GitHubPortfolio';
import { Hero } from '../sections/Hero';
import { Leadership } from '../sections/Leadership';
import { Projects } from '../sections/Projects';
import { Skills } from '../sections/Skills';

export const HomePage = () => (
  <>
    <Hero />
    <About />
    <AiQuality />
    <Projects />
    <Clients />
    <Skills />
    <Automation />
    <Experience />
    <Leadership />
    <GitHubPortfolio />
    <Education />
    <Contact />
  </>
);
