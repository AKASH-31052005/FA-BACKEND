import { sanitizeValue } from '../utils/sanitize.js';

export const sanitizeRequest = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    Object.assign(req.body, sanitizeValue(req.body));
  }
  next();
};
