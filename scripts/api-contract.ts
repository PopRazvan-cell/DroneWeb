import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import openapiTS, { COMMENT_HEADER, astToString } from 'openapi-typescript';

export const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OPENAPI_RELATIVE_PATH = 'src/api/openapi.json';
export const SCHEMA_RELATIVE_PATH = 'src/api/schema.d.ts';
export const API_VERSION_RELATIVE_PATH = 'api-version.txt';
export const API_TAG_PATTERN = /^v\d+\.\d+\.\d+$/;
export const DEFAULT_API_REPO_RAW_BASE =
  'https://raw.githubusercontent.com/PopRazvan-cell/DroneAPI';

export type FetchLike = (url: string) => Promise<Response>;

function validateTag(ref: string): void {
  if (!API_TAG_PATTERN.test(ref)) {
    throw new Error(`Tag API invalid: "${ref}". Formatul așteptat este vX.Y.Z (ex. v0.0.1).`);
  }
}

function normalizeBase(raw: string | undefined): string {
  return (raw?.trim() || DEFAULT_API_REPO_RAW_BASE).replace(/\/+$/, '');
}

function assertOpenApiDocument(
  value: unknown,
  source: string,
): asserts value is Record<string, unknown> {
  if (
    typeof value !== 'object' ||
    value === null ||
    typeof (value as { paths?: unknown }).paths !== 'object'
  ) {
    throw new Error(`${source} nu pare a fi un document OpenAPI valid (lipsesc paths).`);
  }
}

export function localOpenApiCandidates(rootDir: string, apiDir?: string): string[] {
  if (apiDir?.trim()) {
    const configured = path.resolve(rootDir, apiDir.trim());
    return [path.join(configured, 'openapi', 'openapi.json')];
  }

  return [
    path.resolve(rootDir, '..', 'agridrone-api', 'openapi', 'openapi.json'),
    path.resolve(rootDir, '..', 'DroneAPI', 'openapi', 'openapi.json'),
  ];
}

export function resolveLocalOpenApiPath(
  rootDir = PROJECT_ROOT,
  apiDir = process.env.API_DIR,
): string {
  const candidates = localOpenApiCandidates(rootDir, apiDir);
  const found = candidates.find((candidate) => existsSync(candidate));

  if (!found) {
    throw new Error(
      [
        'Nu am găsit openapi.json local. Am căutat:',
        ...candidates.map((candidate) => `  - ${candidate}`),
        'Setează API_DIR sau folosește API_REF=vX.Y.Z.',
      ].join('\n'),
    );
  }

  return found;
}

export function parseOpenApiVersion(openapi: unknown): string | null {
  if (typeof openapi !== 'object' || openapi === null) {
    return null;
  }

  const info = (openapi as { info?: unknown }).info;
  if (typeof info !== 'object' || info === null) {
    return null;
  }

  const version = (info as { version?: unknown }).version;
  if (typeof version !== 'string') {
    return null;
  }

  const trimmed = version.trim();
  if (!trimmed) {
    return null;
  }

  return trimmed.startsWith('v') ? trimmed : `v${trimmed}`;
}

export async function generateSchemaText(openapiPath: string): Promise<string> {
  const ast = await openapiTS(pathToFileURL(openapiPath), { silent: true });
  return `${COMMENT_HEADER}${astToString(ast)}`;
}

export async function fetchOpenApiFromRef(
  ref: string,
  options: { rawBase?: string; fetchImpl?: FetchLike } = {},
): Promise<{ text: string; version: string }> {
  validateTag(ref);

  const base = normalizeBase(options.rawBase);
  const url = `${base}/${encodeURIComponent(ref)}/openapi/openapi.json`;
  const fetchImpl = options.fetchImpl ?? fetch;

  let response: Response;
  try {
    response = await fetchImpl(url);
  } catch (cause) {
    throw new Error(`Nu am putut descărca ${url}.`, { cause });
  }

  if (!response.ok) {
    throw new Error(
      `Descărcarea ${url} a eșuat: HTTP ${response.status} ${response.statusText}`.trim(),
    );
  }

  const text = await response.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (cause) {
    throw new Error(`Răspunsul de la ${url} nu este JSON valid.`, { cause });
  }

  assertOpenApiDocument(parsed, url);
  return { text, version: ref };
}

export type SyncApiResult = { source: string; version: string };

export async function syncApi(
  rootDir = PROJECT_ROOT,
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl?: FetchLike,
): Promise<SyncApiResult> {
  const apiRef = env.API_REF?.trim();
  let openapiText: string;
  let version: string;
  let source: string;

  if (apiRef) {
    const result = await fetchOpenApiFromRef(apiRef, {
      rawBase: env.API_REPO_RAW_BASE,
      fetchImpl,
    });
    openapiText = result.text;
    version = result.version;
    source = `${normalizeBase(env.API_REPO_RAW_BASE)}/${apiRef}`;
  } else {
    const localPath = resolveLocalOpenApiPath(rootDir, env.API_DIR);
    openapiText = await readFile(localPath, 'utf8');

    let parsed: unknown;
    try {
      parsed = JSON.parse(openapiText);
    } catch (cause) {
      throw new Error(`Fișierul ${localPath} nu este JSON valid.`, { cause });
    }
    assertOpenApiDocument(parsed, localPath);

    const parsedVersion = parseOpenApiVersion(parsed);
    if (!parsedVersion) {
      throw new Error(`${localPath} nu conține info.version.`);
    }

    version = parsedVersion;
    source = localPath;
  }

  const openapiPath = path.join(rootDir, OPENAPI_RELATIVE_PATH);
  const schemaPath = path.join(rootDir, SCHEMA_RELATIVE_PATH);
  const versionPath = path.join(rootDir, API_VERSION_RELATIVE_PATH);

  await mkdir(path.dirname(openapiPath), { recursive: true });
  await writeFile(openapiPath, openapiText, 'utf8');
  await writeFile(versionPath, `${version}\n`, 'utf8');

  const schemaText = await generateSchemaText(openapiPath);
  await writeFile(schemaPath, schemaText, 'utf8');

  return { source, version };
}

export type CheckApiContractOptions = {
  rootDir?: string;
  generateSchema?: (openapiPath: string) => Promise<string>;
};

export async function checkApiContract(options: CheckApiContractOptions = {}): Promise<void> {
  const rootDir = options.rootDir ?? PROJECT_ROOT;
  const versionPath = path.join(rootDir, API_VERSION_RELATIVE_PATH);
  const openapiPath = path.join(rootDir, OPENAPI_RELATIVE_PATH);
  const schemaPath = path.join(rootDir, SCHEMA_RELATIVE_PATH);

  if (!existsSync(versionPath)) {
    throw new Error(`Lipsește ${API_VERSION_RELATIVE_PATH}. Rulează npm run api:sync.`);
  }

  const version = (await readFile(versionPath, 'utf8')).trim();
  if (!version) {
    throw new Error(`${API_VERSION_RELATIVE_PATH} este gol. Rulează npm run api:sync.`);
  }
  if (!API_TAG_PATTERN.test(version)) {
    throw new Error(
      `${API_VERSION_RELATIVE_PATH} trebuie să fie un tag vX.Y.Z (ex. v0.0.1); acum este "${version}".`,
    );
  }

  if (!existsSync(openapiPath)) {
    throw new Error(`Lipsește ${OPENAPI_RELATIVE_PATH}. Rulează npm run api:sync.`);
  }
  if (!existsSync(schemaPath)) {
    throw new Error(`Lipsește ${SCHEMA_RELATIVE_PATH}. Rulează npm run api:types.`);
  }

  const generate = options.generateSchema ?? generateSchemaText;
  const expected = await generate(openapiPath);
  const actual = await readFile(schemaPath, 'utf8');

  if (actual !== expected) {
    throw new Error(
      `${SCHEMA_RELATIVE_PATH} nu corespunde cu ${OPENAPI_RELATIVE_PATH}. Rulează npm run api:types.`,
    );
  }
}
