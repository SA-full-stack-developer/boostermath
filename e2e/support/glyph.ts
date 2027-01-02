import { Locator, Page } from '@playwright/test';

const INSET = 0.2;
const MIN_DIFFERENCE = 24;

export const glyphMargins = async (page: Page, image: Buffer) => {
  const probe = await page.context().newPage();
  try {
    await probe.setContent(`<img src="data:image/png;base64,${image.toString('base64')}">`);
    return await probe.evaluate(
      async ([inset, minimum]) => {
        const picture = document.images[0];
        await picture.decode();
        const { naturalWidth: width, naturalHeight: height } = picture;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d') as CanvasRenderingContext2D;
        context.drawImage(picture, 0, 0);
        const data = context.getImageData(0, 0, width, height).data;
        const margin = Math.round(width * inset);
        const origin = (Math.floor(height / 2) * width + margin) * 4;
        const background = [data[origin], data[origin + 1], data[origin + 2]];
        const found = { left: width, right: -1, top: height, bottom: -1 };
        for (let y = margin; y < height - margin; y++) {
          for (let x = margin; x < width - margin; x++) {
            const at = (y * width + x) * 4;
            const difference =
              Math.abs(data[at] - background[0]) +
              Math.abs(data[at + 1] - background[1]) +
              Math.abs(data[at + 2] - background[2]);
            if (difference <= (minimum as number)) continue;
            found.left = Math.min(found.left, x);
            found.right = Math.max(found.right, x);
            found.top = Math.min(found.top, y);
            found.bottom = Math.max(found.bottom, y);
          }
        }
        return {
          left: found.left,
          right: width - 1 - found.right,
          top: found.top,
          bottom: height - 1 - found.bottom,
        };
      },
      [INSET, MIN_DIFFERENCE],
    );
  } finally {
    await probe.close();
  }
};

export const paintedMargins = async (page: Page, button: Locator) =>
  glyphMargins(page, await button.screenshot());

export const syntheticGlyph = async (page: Page, shift: number) => {
  const probe = await page.context().newPage();
  try {
    const url = await probe.evaluate((offset) => {
      const canvas = document.createElement('canvas');
      canvas.width = 44;
      canvas.height = 44;
      const context = canvas.getContext('2d') as CanvasRenderingContext2D;
      context.fillStyle = '#102016';
      context.fillRect(0, 0, 44, 44);
      context.fillStyle = '#f0f0f0';
      context.fillRect(16 + offset, 16 + offset, 12, 12);
      return canvas.toDataURL('image/png');
    }, shift);
    return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  } finally {
    await probe.close();
  }
};
