import { IMAGE_SIDE, MAX_IMAGE_BYTES, shrinkImage } from './shrink-image';

const file = (type: string, size = 10) => new File([new Uint8Array(size)], 'picture', { type });

describe('shrinkImage', () => {
  it.each(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])(
    'AC5 shrinks a %s to the stored side',
    async (type) => {
      const render = vi.fn(async () => 'data:image/webp;base64,AAA');
      expect(await shrinkImage(file(type), render)).toEqual({
        image: 'data:image/webp;base64,AAA',
      });
      expect(render).toHaveBeenCalledWith(expect.any(File), IMAGE_SIDE);
    },
  );

  it.each(['image/svg+xml', 'text/plain', ''])('AC5 rejects a %s file', async (type) => {
    const render = vi.fn(async () => 'data:image/webp;base64,AAA');
    expect(await shrinkImage(file(type), render)).toEqual({ error: 'type' });
    expect(render).not.toHaveBeenCalled();
  });

  it('AC5 accepts exactly the maximum size and rejects one byte more', async () => {
    const render = vi.fn(async () => 'data:image/webp;base64,AAA');
    expect(await shrinkImage(file('image/png', MAX_IMAGE_BYTES), render)).toHaveProperty('image');
    expect(await shrinkImage(file('image/png', MAX_IMAGE_BYTES + 1), render)).toEqual({
      error: 'size',
    });
  });

  it('AC5 reports a picture that cannot be read', async () => {
    const render = vi.fn(async () => {
      throw new Error('broken');
    });
    expect(await shrinkImage(file('image/png'), render)).toEqual({ error: 'unreadable' });
  });

  it('AC5 reports a picture that does not render as an image', async () => {
    expect(await shrinkImage(file('image/png'), async () => 'data:,')).toEqual({
      error: 'unreadable',
    });
  });
});
