type SectionLabelProps = {
  index: string;
  children: string;
  className?: string;
};

/** Rótulo editorial de seção: (02) —— SOBRE */
export function SectionLabel({ index, children, className = "" }: SectionLabelProps) {
  return (
    <p className={`label flex items-center gap-3 ${className}`}>
      <span className="text-signal">({index})</span>
      <span className="h-px w-10 bg-current opacity-60" />
      <span>{children}</span>
    </p>
  );
}
