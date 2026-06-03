import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Drive from '../models/Drive.js';
import Interview from '../models/Interview.js';
import Student from '../models/Student.js';
import User from '../models/User.js';
import { fetchDataset } from './remoteDatasetService.js';
import {
  buildApplicationPayload,
  buildCompanyPayload,
  buildDrivePayload,
  buildInterviewPayload,
  buildStudentPayload,
} from '../utils/domain.js';

const upsertStudents = async (students) => {
  let count = 0;

  for (const item of students) {
    const payload = buildStudentPayload(item);
    if (!payload) {
      continue;
    }

    const existingUser = await User.findOne({ email: payload.email });
    if (existingUser) {
      payload.user = existingUser._id;
    }

    await Student.findOneAndUpdate(
      { studentId: payload.studentId },
      payload,
      {
        upsert: true,
        returnDocument: 'after',
        runValidators: true,
      },
    );
    count += 1;
  }

  return count;
};

const upsertCompanies = async (companies) => {
  let count = 0;

  for (const item of companies) {
    const payload = buildCompanyPayload(item);
    if (!payload) {
      continue;
    }

    await Company.findOneAndUpdate(
      { companyId: payload.companyId },
      payload,
      {
        upsert: true,
        returnDocument: 'after',
        runValidators: true,
      },
    );
    count += 1;
  }

  return count;
};

const upsertDrives = async (drives) => {
  let count = 0;

  for (const item of drives) {
    const company = await Company.findOne({ companyId: item.companyId });
    if (!company) {
      continue;
    }

    const payload = buildDrivePayload({
      ...item,
      company: company._id,
      companyName: company.name,
    });
    if (!payload) {
      continue;
    }

    await Drive.findOneAndUpdate({ driveId: payload.driveId }, payload, {
      upsert: true,
      returnDocument: 'after',
      runValidators: true,
    });
    count += 1;
  }

  return count;
};

const upsertApplications = async (applications) => {
  let count = 0;

  for (const item of applications) {
    const student = await Student.findOne({ studentId: item.studentId });
    const drive = await Drive.findOne({ driveId: item.driveId });

    if (!student || !drive) {
      continue;
    }

    const payload = buildApplicationPayload({
      ...item,
      student: student._id,
      drive: drive._id,
    });
    if (!payload) {
      continue;
    }

    await Application.findOneAndUpdate(
      { applicationId: payload.applicationId },
      payload,
      {
        upsert: true,
        returnDocument: 'after',
        runValidators: true,
      },
    );
    count += 1;
  }

  return count;
};

const upsertInterviews = async (interviews) => {
  for (const item of interviews) {
    const application = await Application.findOne({
      applicationId: item.applicationId,
    });

    if (!application) {
      continue;
    }

    const payload = buildInterviewPayload({
      ...item,
      application: application._id,
    });
    if (!payload) {
      continue;
    }

    await Interview.findOneAndUpdate({ interviewId: payload.interviewId }, payload, {
      upsert: true,
      returnDocument: 'after',
      runValidators: true,
    });
  }
};

export const syncDatabase = async () => {
  const dataset = await fetchDataset();

  const students = await upsertStudents(dataset.students);
  const companies = await upsertCompanies(dataset.companies);
  const drives = await upsertDrives(dataset.drives);
  const applications = await upsertApplications(dataset.applications);
  await upsertInterviews(dataset.interviews);

  return {
    students,
    companies,
    drives,
    applications,
  };
};
