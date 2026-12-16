import { cn } from "@/lib/utils";

export default function SectionHeading({
  eyebrow,
  title,
  description,
  as: HeadingTag = "h2",
  headingId,
  align = "left",
  className,
}) {
  return (
    <div
      className={cn(
        "space-y-2",
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-3xl text-left",
        className
      )}
    >
      {eyebrow ? (
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          {eyebrow}
        </p>
      ) : null}
      <HeadingTag
        id={headingId}
        className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
      >
        {title}
      </HeadingTag>
      {description ? (
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
