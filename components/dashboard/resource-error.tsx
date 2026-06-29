import { SectionHeading } from "@/components/ui/panel";
import { Callout } from "@/components/ui/callout";

/** Standard inline error for a resource page whose load failed (non-404). */
export function ResourceError({
  eyebrow,
  title,
  message,
}: {
  eyebrow: string;
  title: string;
  message: string;
}) {
  return (
    <div className="space-y-8">
      <SectionHeading eyebrow={eyebrow} title={title} />
      <Callout tone="danger" title="Couldn’t reach benny">
        {message}
      </Callout>
    </div>
  );
}
