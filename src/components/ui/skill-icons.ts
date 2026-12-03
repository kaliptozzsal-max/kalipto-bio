import {
  BrainIcon,
  CloudIcon,
  CodeIcon,
  LayoutIcon,
  PulseIcon,
  ShieldIcon,
} from "@/components/ui/Icon";
import type { SkillIcon } from "@/data/skills";

export const skillIcons: Record<SkillIcon, typeof ShieldIcon> = {
  shield: ShieldIcon,
  layout: LayoutIcon,
  brain: BrainIcon,
  code: CodeIcon,
  cloud: CloudIcon,
  pulse: PulseIcon,
};
