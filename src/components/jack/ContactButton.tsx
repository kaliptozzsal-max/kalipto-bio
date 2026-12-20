type ContactButtonProps = {
  id?: string;
  className?: string;
};

/*
 * Spec: pill button — gradient linear-gradient(123deg, #18011F 7%,
 * #B600A8 37%, #7621B0 72%, #BE4C00 100%), shadows
 * `0 4px 4px rgba(181,1,167,.25)` + `inset 4px 4px 12px #7721B1`,
 * white 2px outline at offset −3px, responsive padding, label "Contact Me".
 */
export function ContactButton({ id, className }: ContactButtonProps) {
  return (
    <button
      id={id}
      type="button"
      className={[
        "inline-flex cursor-pointer items-center justify-center rounded-full",
        "px-8 py-3 sm:px-10 sm:py-3.5 lg:px-12 lg:py-4",
        "text-sm font-medium text-white transition-transform duration-300",
        "hover:scale-[1.03] active:scale-[0.98]",
        className ?? "",
      ].join(" ")}
      style={{
        background:
          "linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)",
        boxShadow:
          "0 4px 4px rgba(181,1,167,.25), inset 4px 4px 12px #7721B1",
        outline: "2px solid #FFFFFF",
        outlineOffset: "-3px",
      }}
    >
      Contact Me
    </button>
  );
}
