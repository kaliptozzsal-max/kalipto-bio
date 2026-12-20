import { ArrowUpRight } from "lucide-react";

/*
 * Spec: ghost/outline pill — border-2 #D7E2EA, hover bg #D7E2EA at 10%
 * opacity, label "Live Project". The lucide arrow (a declared dependency of
 * the spec) marks it as an outbound action.
 */
export function LiveProjectButton() {
  return (
    <button
      type="button"
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#D7E2EA] px-5 py-2 text-sm font-medium text-[#D7E2EA] transition-colors duration-300 hover:bg-[#D7E2EA]/10 sm:px-6 sm:text-base"
    >
      Live Project
      <ArrowUpRight className="size-4" aria-hidden="true" />
    </button>
  );
}
