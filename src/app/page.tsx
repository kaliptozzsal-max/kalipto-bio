import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { CurrentFocus } from "@/components/sections/CurrentFocus";
import { Hero } from "@/components/sections/Hero";
import { Memories } from "@/components/sections/Memories";
import { Methodology } from "@/components/sections/Methodology";
import { Skills } from "@/components/sections/Skills";
import { Sponsors } from "@/components/sections/Sponsors";
import { TechStack } from "@/components/sections/TechStack";

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Memories />
      <Sponsors />
      <Skills />
      <CurrentFocus />
      <Methodology />
      <TechStack />
      <Contact />
    </>
  );
}
