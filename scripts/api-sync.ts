import { syncApi } from './api-contract';

try {
  const result = await syncApi();
  console.log(
    `Sincronizat src/api/openapi.json din ${result.source} (${result.version}) și generat src/api/schema.d.ts`,
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
