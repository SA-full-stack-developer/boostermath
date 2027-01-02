export const veilPress = (isVeil: (event: MouseEvent) => boolean) => {
  let isPressed = false;
  return {
    press(event: MouseEvent) {
      isPressed = isVeil(event);
    },
    release(event: MouseEvent) {
      const isDismissal = isPressed && isVeil(event);
      isPressed = false;
      return isDismissal;
    },
  };
};
