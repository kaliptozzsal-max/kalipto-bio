import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { CurrentFocus } from "@/components/sections/CurrentFocus";
import { Hero } from "@/components/sections/Hero";
import { Memories } from "@/components/sections/Memories";
import { Methodology } from "@/components/sections/Methodology";
import { Skills } from "@/components/sections/Skills";
import { Sponsors } from "@/components/sections/Sponsors";
import { TechStack } from "@/components/sections/TechStack";
import { loadContentCached, loadSettingsCached } from "@/lib/admin-settings";
import type { HomeSectionId } from "@/lib/admin-settings-schema";

export default async function HomePage() {
  // Section visibility + hero role overrides are dashboard-controlled
  // (see /admin/settings and /admin/content); both load from the shared
  // 5s module cache so the cost is at most one Redis read per window.
  const [settings, content] = await Promise.all([
    loadSettingsCached(),
    loadContentCached(),
  ]);
  const show = (id: HomeSectionId) => settings.sections[id];

  return (
    <>
      <Hero roleOverrides={content.roles} />
      {show("about") && <About />}
      {show("memories") && <Memories />}
      {show("sponsors") && <Sponsors />}
      {show("skills") && <Skills />}
      {show("focus") && <CurrentFocus />}
      {show("methodology") && <Methodology />}
      {show("stack") && <TechStack />}
      {show("contact") && <Contact />}
    </>
  );
}
