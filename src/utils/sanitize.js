export const normalizeString = (value) => {
  if (typeof value !== 'string') {
    return undefined;
  }

  const sanitized = value.replace(/[<>]/g, '').trim();
  return sanitized || undefined;
};

export const normalizeEmail = (value) => normalizeString(value)?.toLowerCase();

export const normalizeNumber = (value) => {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

export const normalizeDate = (value) => {
  if (!value) {
    return undefined;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

export const ensureArray = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string') {
    return value.split(',').map((item) => item.trim());
  }

  return [];
};

export const uniqueArray = (items) => [...new Set(items)];

export const normalizePhone = (value) => {
  const phone = normalizeString(value);
  if (!phone) {
    return undefined;
  }

  return phone.replace(/[^\d+]/g, '');
};

export const sanitizeValue = (value) => {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, sanitizeValue(entry)]),
    );
  }

  if (typeof value === 'string') {
    return value.replace(/[<>]/g, '').trim();
  }

  return value;
};
