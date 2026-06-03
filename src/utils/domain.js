import Student from '../models/Student.js';
import { AppError } from './errors.js';
import {
  ensureArray,
  normalizeDate,
  normalizeEmail,
  normalizeNumber,
  normalizePhone,
  normalizeString,
  uniqueArray,
} from './sanitize.js';

const createExternalId = (prefix) =>
  `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

const setIfPresent = (target, key, value, isPartial) => {
  if (isPartial) {
    if (value !== undefined) {
      target[key] = value;
    }
    return;
  }

  target[key] = value;
};

export const buildStudentPayload = (input, isPartial = false) => {
  const payload = {};

  setIfPresent(payload, 'studentId', normalizeString(input.studentId || input.studentID), isPartial);
  setIfPresent(payload, 'name', normalizeString(input.name), isPartial);
  setIfPresent(payload, 'email', normalizeEmail(input.email), isPartial);
  setIfPresent(
    payload,
    'department',
    normalizeString(input.department)?.toUpperCase(),
    isPartial,
  );
  setIfPresent(payload, 'cgpa', normalizeNumber(input.cgpa), isPartial);
  setIfPresent(
    payload,
    'skills',
    uniqueArray(ensureArray(input.skills).map(normalizeString).filter(Boolean)),
    isPartial,
  );
  setIfPresent(
    payload,
    'graduationYear',
    normalizeNumber(input.graduationYear || input.graduation_year || input.year),
    isPartial,
  );
  setIfPresent(payload, 'phone', normalizePhone(input.phone), isPartial);

  if (!isPartial) {
    payload.status = normalizeString(input.status)?.toLowerCase() || 'active';
  } else if (input.status !== undefined) {
    payload.status = normalizeString(input.status)?.toLowerCase();
  }

  return sanitizePayload(payload, isPartial);
};

export const buildCompanyPayload = (input, isPartial = false) => {
  const payload = {};

  setIfPresent(payload, 'companyId', normalizeString(input.companyId || input.companyID), isPartial);
  setIfPresent(payload, 'name', normalizeString(input.name), isPartial);
  setIfPresent(payload, 'role', normalizeString(input.role), isPartial);
  setIfPresent(payload, 'package', normalizeNumber(input.package), isPartial);
  setIfPresent(
    payload,
    'eligibleDepartments',
    uniqueArray(
      ensureArray(input.eligibleDepartments || input.eligibleDepartment)
        .map((value) => normalizeString(value)?.toUpperCase())
        .filter(Boolean),
    ),
    isPartial,
  );
  setIfPresent(payload, 'minimumCgpa', normalizeNumber(input.minimumCgpa), isPartial);
  setIfPresent(payload, 'driveDate', normalizeDate(input.driveDate), isPartial);

  if (!isPartial) {
    payload.status = normalizeString(input.status)?.toLowerCase() || 'active';
  } else if (input.status !== undefined) {
    payload.status = normalizeString(input.status)?.toLowerCase();
  }

  return sanitizePayload(payload, isPartial);
};

export const buildDrivePayload = (input, isPartial = false) => {
  const payload = {};

  setIfPresent(payload, 'driveId', normalizeString(input.driveId || input.driveID), isPartial);
  setIfPresent(payload, 'company', input.company, isPartial);
  setIfPresent(payload, 'companyName', normalizeString(input.companyName), isPartial);
  setIfPresent(payload, 'title', normalizeString(input.title), isPartial);
  setIfPresent(payload, 'mode', normalizeString(input.mode)?.toLowerCase(), isPartial);
  setIfPresent(payload, 'location', normalizeString(input.location), isPartial);
  setIfPresent(
    payload,
    'registrationDeadline',
    normalizeDate(input.registrationDeadline),
    isPartial,
  );
  setIfPresent(
    payload,
    'rounds',
    uniqueArray(ensureArray(input.rounds).map(normalizeString).filter(Boolean)),
    isPartial,
  );
  setIfPresent(
    payload,
    'eligibleDepartments',
    uniqueArray(
      ensureArray(input.eligibleDepartments)
        .map((value) => normalizeString(value)?.toUpperCase())
        .filter(Boolean),
    ),
    isPartial,
  );
  setIfPresent(payload, 'minimumCgpa', normalizeNumber(input.minimumCgpa), isPartial);

  if (!isPartial) {
    payload.status = normalizeString(input.status)?.toLowerCase() || 'open';
  } else if (input.status !== undefined) {
    payload.status = normalizeString(input.status)?.toLowerCase();
  }

  return sanitizePayload(payload, isPartial);
};

export const buildApplicationPayload = (input, isPartial = false) => {
  const payload = {};

  if (!isPartial) {
    payload.applicationId = normalizeString(input.applicationId) || createExternalId('APP');
    payload.status = normalizeString(input.status)?.toLowerCase() || 'applied';
  } else {
    setIfPresent(
      payload,
      'applicationId',
      normalizeString(input.applicationId),
      isPartial,
    );
    if (input.status !== undefined) {
      payload.status = normalizeString(input.status)?.toLowerCase();
    }
  }

  setIfPresent(payload, 'student', input.student, isPartial);
  setIfPresent(payload, 'drive', input.drive, isPartial);
  setIfPresent(payload, 'currentRound', normalizeString(input.currentRound), isPartial);
  setIfPresent(payload, 'appliedAt', normalizeDate(input.appliedAt), isPartial);

  return sanitizePayload(payload, isPartial);
};

export const buildInterviewPayload = (input, isPartial = false) => {
  const payload = {};

  if (!isPartial) {
    payload.interviewId = normalizeString(input.interviewId) || createExternalId('INT');
    payload.result = normalizeString(input.result)?.toLowerCase() || 'pending';
  } else {
    setIfPresent(
      payload,
      'interviewId',
      normalizeString(input.interviewId),
      isPartial,
    );
    if (input.result !== undefined) {
      payload.result = normalizeString(input.result)?.toLowerCase();
    }
  }

  setIfPresent(payload, 'application', input.application, isPartial);
  setIfPresent(payload, 'round', normalizeString(input.round), isPartial);
  setIfPresent(payload, 'scheduledAt', normalizeDate(input.scheduledAt), isPartial);
  setIfPresent(payload, 'interviewer', normalizeString(input.interviewer), isPartial);

  return sanitizePayload(payload, isPartial);
};

const sanitizePayload = (payload, isPartial = false) => {
  if (!isPartial) {
    return payload;
  }

  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined),
  );
};

export const getStudentProfileForUser = async (user) => {
  const student = await Student.findOne({
    $or: [{ user: user.id }, { email: user.email }],
  });

  if (!student) {
    throw new AppError(
      'Student profile is not linked to the logged in user. Sync data or register with a synced student email.',
      404,
    );
  }

  return student;
};

export const normalizeApplicationDocument = (application) => ({
  id: application._id,
  applicationId: application.applicationId,
  currentRound: application.currentRound,
  appliedAt: application.appliedAt,
  status: application.status,
  student: application.student,
  drive: application.drive,
});
