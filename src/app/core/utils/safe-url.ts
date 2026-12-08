const WEB = /^https?:\/\//i;
const IMAGE = /^(?:https?:\/\/|data:image\/|assets\/)/i;

export const safeLink = (url = '') => (WEB.test(url) ? url : '');
export const safeImage = (url = '') => (IMAGE.test(url) ? url : '');
