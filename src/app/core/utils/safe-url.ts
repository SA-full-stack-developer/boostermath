const WEB = /^https?:\/\//i;
const IMAGE = /^(?:https?:\/\/|data:image\/|assets\/)/i;
const UPLOADED = /^data:image\/(?:png|jpeg|webp|gif);base64,/i;

export const safeLink = (url = '') => (WEB.test(url) ? url : '');
export const safeImage = (url = '') => (IMAGE.test(url) ? url : '');
export const isWebLink = (url: string) => WEB.test(url);
export const isUploadedImage = (url: string) => UPLOADED.test(url);

export const parseWebLink = (text: string) => {
  try {
    const { protocol, href } = new URL(text.trim());
    return protocol === 'http:' || protocol === 'https:' ? href : null;
  } catch {
    return null;
  }
};
