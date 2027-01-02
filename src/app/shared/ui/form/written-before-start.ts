export const writtenBeforeStart = (
  control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
) => {
  const isWritten =
    'defaultValue' in control ? control.value !== control.defaultValue : control.selectedIndex > 0;
  return isWritten ? control.value : null;
};
