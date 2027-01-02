import { pathToFileURL } from 'node:url';

export const isSuccess = (results) =>
  results.length > 0 && results.every((result) => result === 'success');

export const run = (results = process.argv.slice(2)) => {
  if (isSuccess(results)) {
    console.log('All the required jobs finished with success.');
    return 0;
  }
  console.error(`The required jobs did not all succeed: [${results.join(', ')}]`);
  return 1;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(run());
