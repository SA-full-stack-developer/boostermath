export const savedData = (key: string) => JSON.parse(localStorage.getItem(key) ?? 'null')?.data;
