import { cn } from "@/lib/utils";

export function Container({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}

export function SectionHeading({
  title,
  eyebrow,
  action,
  id,
}: {
  title: string;
  eyebrow?: string;
  action?: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-bold tracking-wide text-brand-600">{eyebrow}</p>}
        <h2 id={id} className="text-xl font-extrabold text-ink-900 sm:text-2xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
