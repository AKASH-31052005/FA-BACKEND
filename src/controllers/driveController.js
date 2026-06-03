import Company from '../models/Company.js';
import Drive from '../models/Drive.js';
import { ROLES } from '../constants/roles.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildDrivePayload, getStudentProfileForUser } from '../utils/domain.js';
import { AppError } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

export const createDrive = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.body.company);
  if (!company) {
    throw new AppError('Company not found', 404);
  }

  const drive = await Drive.create(
    buildDrivePayload({
      ...req.body,
      companyName: company.name,
    }),
  );

  const populated = await Drive.findById(drive._id).populate(
    'company',
    'companyId name package status',
  );

  sendSuccess(res, 'Drive created successfully', populated, 201);
});

export const getDrives = asyncHandler(async (req, res) => {
  const query = {};

  if (req.query.status) {
    query.status = req.query.status;
  }

  const drives = await Drive.find(query)
    .populate('company', 'companyId name package status')
    .sort({ registrationDeadline: 1 });

  let filtered = drives;

  if (req.query.company) {
    const searchValue = req.query.company.toLowerCase();
    filtered = filtered.filter((drive) =>
      drive.company?.name?.toLowerCase().includes(searchValue),
    );
  }

  if (req.user.role === ROLES.STUDENT) {
    const studentProfile = await getStudentProfileForUser(req.user);
    filtered = filtered.filter(
      (drive) =>
        drive.status === 'open' &&
        drive.eligibleDepartments.includes(studentProfile.department) &&
        studentProfile.cgpa >= drive.minimumCgpa,
    );
  }

  sendSuccess(res, 'Drives fetched successfully', filtered);
});

export const getDriveById = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.params.id).populate(
    'company',
    'companyId name package status',
  );
  if (!drive) {
    throw new AppError('Drive not found', 404);
  }

  if (req.user.role === ROLES.STUDENT) {
    const studentProfile = await getStudentProfileForUser(req.user);
    const isEligible =
      drive.eligibleDepartments.includes(studentProfile.department) &&
      studentProfile.cgpa >= drive.minimumCgpa;

    if (!isEligible) {
      throw new AppError('Not authorized to view this drive', 403);
    }
  }

  sendSuccess(res, 'Drive fetched successfully', drive);
});

export const updateDrive = asyncHandler(async (req, res) => {
  const company = req.body.company
    ? await Company.findById(req.body.company)
    : null;

  if (req.body.company && !company) {
    throw new AppError('Company not found', 404);
  }

  const drive = await Drive.findByIdAndUpdate(
    req.params.id,
    buildDrivePayload(
      {
        ...req.body,
        companyName: company?.name,
      },
      true,
    ),
    {
      returnDocument: 'after',
      runValidators: true,
    },
  ).populate('company', 'companyId name package status');

  if (!drive) {
    throw new AppError('Drive not found', 404);
  }

  sendSuccess(res, 'Drive updated successfully', drive);
});

export const deleteDrive = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.params.id);
  if (!drive) {
    throw new AppError('Drive not found', 404);
  }

  await drive.deleteOne();
  sendSuccess(res, 'Drive deleted successfully', []);
});
