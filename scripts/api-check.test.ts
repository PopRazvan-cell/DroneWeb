import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  API_VERSION_RELATIVE_PATH,
  OPENAPI_RELATIVE_PATH,
  PROJECT_ROOT,
  SCHEMA_RELATIVE_PATH,
  checkApiContract,
  syncApi,
} from './api-contract';

const tempDirs: string[] = [];

async function makeTempDir(): Promise<string> {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'agridrone-web-api-'));
  tempDirs.push(dir);
  return dir;
}

async function seedContractFixture(rootDir: string): Promise<void> {
  await mkdir(path.join(rootDir, 'src', 'api'), { recursive: true });
  await cp(
    path.join(PROJECT_ROOT, OPENAPI_RELATIVE_PATH),
    path.join(rootDir, OPENAPI_RELATIVE_PATH),
  );
  await cp(path.join(PROJECT_ROOT, SCHEMA_RELATIVE_PATH), path.join(rootDir, SCHEMA_RELATIVE_PATH));
  await cp(
    path.join(PROJECT_ROOT, API_VERSION_RELATIVE_PATH),
    path.join(rootDir, API_VERSION_RELATIVE_PATH),
  );
}

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe('checkApiContract', () => {
  it('trece pe contractul curent', async () => {
    await expect(checkApiContract()).resolves.toBeUndefined();
  });

  it('pică dacă schema.d.ts nu corespunde cu openapi.json', async () => {
    const rootDir = await makeTempDir();
    await seedContractFixture(rootDir);
    await writeFile(
      path.join(rootDir, SCHEMA_RELATIVE_PATH),
      `${await readFile(path.join(rootDir, SCHEMA_RELATIVE_PATH), 'utf8')}\n// stale\n`,
      'utf8',
    );

    await expect(checkApiContract({ rootDir })).rejects.toThrow(/schema\.d\.ts/);
  });

  it('pică dacă api-version.txt lipsește', async () => {
    const rootDir = await makeTempDir();
    await seedContractFixture(rootDir);
    await rm(path.join(rootDir, API_VERSION_RELATIVE_PATH));

    await expect(checkApiContract({ rootDir })).rejects.toThrow(/api-version\.txt/);
  });
});

describe('syncApi', () => {
  it('copiază openapi.json local, scrie versiunea și regenerează schema', async () => {
    const baseDir = await makeTempDir();
    const projectRoot = path.join(baseDir, 'DroneWeb');
    const apiRoot = path.join(baseDir, 'agridrone-api');
    await mkdir(projectRoot, { recursive: true });
    await mkdir(path.join(apiRoot, 'openapi'), { recursive: true });
    await cp(
      path.join(PROJECT_ROOT, OPENAPI_RELATIVE_PATH),
      path.join(apiRoot, 'openapi', 'openapi.json'),
    );

    const result = await syncApi(projectRoot, {});

    expect(result.version).toBe('v0.0.1');
    expect(await readFile(path.join(projectRoot, API_VERSION_RELATIVE_PATH), 'utf8')).toBe(
      'v0.0.1\n',
    );
    expect(await readFile(path.join(projectRoot, OPENAPI_RELATIVE_PATH), 'utf8')).toBe(
      await readFile(path.join(apiRoot, 'openapi', 'openapi.json'), 'utf8'),
    );
    expect(await readFile(path.join(projectRoot, SCHEMA_RELATIVE_PATH), 'utf8')).toBe(
      await readFile(path.join(PROJECT_ROOT, SCHEMA_RELATIVE_PATH), 'utf8'),
    );
    await expect(checkApiContract({ rootDir: projectRoot })).resolves.toBeUndefined();
  });

  it('descarcă openapi.json de la API_REF și scrie tag-ul în api-version.txt', async () => {
    const rootDir = await makeTempDir();
    const openapiText = await readFile(path.join(PROJECT_ROOT, OPENAPI_RELATIVE_PATH), 'utf8');
    const fetchMock = vi.fn(async () => {
      return new Response(openapiText, {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const result = await syncApi(
      rootDir,
      { API_REF: 'v0.0.1', API_REPO_RAW_BASE: 'https://example.test/api/' },
      fetchMock,
    );

    expect(fetchMock).toHaveBeenCalledWith('https://example.test/api/v0.0.1/openapi/openapi.json');
    expect(result.version).toBe('v0.0.1');
    expect(await readFile(path.join(rootDir, API_VERSION_RELATIVE_PATH), 'utf8')).toBe('v0.0.1\n');
    await expect(checkApiContract({ rootDir })).resolves.toBeUndefined();
  });

  it('respinge un API_REF fără format vX.Y.Z', async () => {
    const rootDir = await makeTempDir();
    const fetchMock = vi.fn();

    await expect(syncApi(rootDir, { API_REF: '0.0.1' }, fetchMock)).rejects.toThrow(/vX\.Y\.Z/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
