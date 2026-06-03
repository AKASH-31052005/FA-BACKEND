import { env } from '../config/env.js';
import { fallbackDataset } from '../data/fallbackDataset.js';

const joinUrl = (baseUrl, endpoint) => {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${normalizedBase}${normalizedEndpoint}`;
};

const parseResponse = async (response) => {
  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    return response.json();
  }

  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
};

const looksLikeDataset = (payload) => {
  if (!payload || typeof payload !== 'object') {
    return false;
  }

  const source = payload.data && typeof payload.data === 'object' ? payload.data : payload;

  return (
    Array.isArray(source.students) ||
    Array.isArray(source.companies) ||
    Array.isArray(source.drives) ||
    Array.isArray(source.applications) ||
    Array.isArray(source.interviews)
  );
};

const extractDataset = (payload) => {
  const source = payload.data && typeof payload.data === 'object' ? payload.data : payload;

  return {
    students: Array.isArray(source.students) ? source.students : [],
    companies: Array.isArray(source.companies) ? source.companies : [],
    drives: Array.isArray(source.drives) ? source.drives : [],
    applications: Array.isArray(source.applications) ? source.applications : [],
    interviews: Array.isArray(source.interviews) ? source.interviews : [],
  };
};

const buildAuthPayloads = () => [
  {
    studentId: env.externalStudentId,
    password: env.externalPassword,
  },
  {
    studentID: env.externalStudentId,
    password: env.externalPassword,
  },
  {
    username: env.externalStudentId,
    password: env.externalPassword,
  },
];

const extractToken = (payload) =>
  payload?.token ||
  payload?.data?.token ||
  payload?.accessToken ||
  payload?.data?.accessToken ||
  payload?.jwt ||
  null;

const getAuthToken = async () => {
  if (!env.externalApiUrl || !env.externalStudentId || !env.externalPassword) {
    return null;
  }

  const endpoints = env.externalAuthEndpoints
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  for (const endpoint of endpoints) {
    for (const payload of buildAuthPayloads()) {
      try {
        const response = await fetch(joinUrl(env.externalApiUrl, endpoint), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const data = await parseResponse(response);
        const token = extractToken(data);
        if (token) {
          return token;
        }
      } catch {
        continue;
      }
    }
  }

  return null;
};

export const fetchDataset = async () => {
  const token = await getAuthToken();
  const endpoints = env.externalDatasetEndpoints
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(joinUrl(env.externalApiUrl, endpoint), {
        headers: token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {},
      });

      const data = await parseResponse(response);
      if (looksLikeDataset(data)) {
        return extractDataset(data);
      }
    } catch {
      continue;
    }
  }

  if (env.allowMockSync) {
    return fallbackDataset;
  }

  throw new Error(
    'Unable to fetch the external dataset. The remote assessment API did not expose a usable dataset contract.',
  );
};
