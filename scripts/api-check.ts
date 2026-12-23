import { checkApiContract } from './api-contract';

try {
  await checkApiContract();
  console.log(
    'Contract API OK: src/api/schema.d.ts corespunde cu src/api/openapi.json și api-version.txt există.',
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
