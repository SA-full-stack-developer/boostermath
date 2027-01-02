export interface OptionGroup {
  label: string;
  options: readonly string[];
}

export const toSections = (options: readonly string[], groups: readonly OptionGroup[]) => {
  const grouped = new Set(groups.flatMap((group) => group.options));
  return [
    ...groups.map((group) => ({
      label: group.label,
      options: group.options.filter((option) => options.includes(option)),
    })),
    { label: '', options: options.filter((option) => !grouped.has(option)) },
  ].filter((section) => section.options.length > 0);
};
