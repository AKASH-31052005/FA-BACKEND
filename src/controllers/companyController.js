import Company from '../models/Company.js';
import Drive from '../models/Drive.js';
import { ROLES } from '../constants/roles.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildCompanyPayload, getStudentProfileForUser } from '../utils/domain.js';
import { AppError } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

export const createCompany = asyncHandler(async (req, res) => {
  const company = await Company.create(buildCompanyPayload(req.body));
  sendSuccess(res, 'Company created successfully', company, 201);
});

export const getCompanies = asyncHandler(async (req, res) => {
  const query = {};
  if (req.query.status) {
    query.status = req.query.status;
  }

  const companies = await Company.find(query).sort({ createdAt: -1 }).lean();
  const drives = await Drive.find({
    ...(req.query.driveStatus ? { status: req.query.driveStatus } : {}),
  })
    .populate('company', 'companyId name')
    .lean();

  if (req.user?.role === ROLES.STUDENT) {
    const studentProfile = await getStudentProfileForUser(req.user);
    const eligibleDrivesByCompany = new Map();

    drives.forEach((drive) => {
      if (
        drive.status === 'open' &&
        drive.eligibleDepartments.includes(studentProfile.department) &&
        studentProfile.cgpa >= drive.minimumCgpa
      ) {
        const companyId = String(drive.company?._id);
        const items = eligibleDrivesByCompany.get(companyId) || [];
        items.push(drive);
        eligibleDrivesByCompany.set(companyId, items);
      }
    });

    const eligibleCompanies = companies
      .map((company) => ({
        ...company,
        eligibleDrives: eligibleDrivesByCompany.get(String(company._id)) || [],
      }))
      .filter((company) => company.eligibleDrives.length > 0);

    sendSuccess(res, 'Eligible companies fetched successfully', eligibleCompanies);
    return;
  }

  sendSuccess(res, 'Companies fetched successfully', companies);
});

export const getCompanyById = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new AppError('Company not found', 404);
  }

  sendSuccess(res, 'Company fetched successfully', company);
});

export const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndUpdate(
    req.params.id,
    buildCompanyPayload(req.body, true),
    {
      returnDocument: 'after',
      runValidators: true,
    },
  );

  if (!company) {
    throw new AppError('Company not found', 404);
  }

  sendSuccess(res, 'Company updated successfully', company);
});

export const deleteCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new AppError('Company not found', 404);
  }

  await company.deleteOne();
  sendSuccess(res, 'Company deleted successfully', []);
});
