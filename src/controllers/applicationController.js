import Application from '../models/Application.js';
import Drive from '../models/Drive.js';
import Student from '../models/Student.js';
import { ROLES } from '../constants/roles.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  buildApplicationPayload,
  getStudentProfileForUser,
  normalizeApplicationDocument,
} from '../utils/domain.js';
import { AppError } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

const applicationPopulate = [
  { path: 'student', select: 'studentId name email department cgpa status' },
  {
    path: 'drive',
    select:
      'driveId title status mode location registrationDeadline rounds company companyName',
    populate: { path: 'company', select: 'companyId name package status' },
  },
];

export const createApplication = asyncHandler(async (req, res) => {
  let studentId = req.body.student;

  if (req.user.role === ROLES.STUDENT) {
    const studentProfile = await getStudentProfileForUser(req.user);
    studentId = studentProfile._id;
  }

  const drive = await Drive.findById(req.body.drive).populate('company');
  if (!drive) {
    throw new AppError('Drive not found', 404);
  }

  if (drive.status !== 'open') {
    throw new AppError('Applications are closed for this drive', 400);
  }

  const student = await Student.findById(studentId);
  if (!student) {
    throw new AppError('Student not found', 404);
  }

  const isEligible =
    drive.eligibleDepartments.includes(student.department) &&
    student.cgpa >= drive.minimumCgpa &&
    student.status === 'active';

  if (req.user.role === ROLES.STUDENT && !isEligible) {
    throw new AppError('Student is not eligible for this drive', 403);
  }

  const existingApplication = await Application.findOne({
    student: student._id,
    drive: drive._id,
  });
  if (existingApplication) {
    throw new AppError('Application already exists for this drive', 409);
  }

  const application = await Application.create(
    buildApplicationPayload({
      ...req.body,
      student: student._id,
      currentRound: drive.rounds[0] || 'Application Review',
    }),
  );

  const populated = await Application.findById(application._id).populate(
    applicationPopulate,
  );

  sendSuccess(res, 'Application created successfully', populated, 201);
});

export const getApplications = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);

  const query = {};
  if (req.query.status) {
    query.status = req.query.status;
  }

  if (req.user.role === ROLES.STUDENT) {
    const studentProfile = await getStudentProfileForUser(req.user);
    query.student = studentProfile._id;
  } else if (req.query.student) {
    query.student = req.query.student;
  }

  const applications = await Application.find(query)
    .populate(applicationPopulate)
    .sort({ appliedAt: -1 });

  let filtered = applications;
  if (req.query.search) {
    const searchValue = req.query.search.toLowerCase();
    filtered = applications.filter((application) => {
      const companyName =
        application.drive?.company?.name || application.drive?.companyName || '';
      return companyName.toLowerCase().includes(searchValue);
    });
  }

  const total = filtered.length;
  const paginated = filtered.slice((page - 1) * limit, page * limit);

  sendSuccess(res, 'Applications fetched successfully', {
    items: paginated.map(normalizeApplicationDocument),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate(
    applicationPopulate,
  );

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  if (req.user.role === ROLES.STUDENT) {
    const studentProfile = await getStudentProfileForUser(req.user);
    if (String(application.student?._id) !== String(studentProfile._id)) {
      throw new AppError('Not authorized to view this application', 403);
    }
  }

  sendSuccess(
    res,
    'Application fetched successfully',
    normalizeApplicationDocument(application),
  );
});

export const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) {
    throw new AppError('Application not found', 404);
  }

  const updated = await Application.findByIdAndUpdate(
    req.params.id,
    buildApplicationPayload(req.body, true),
    {
      returnDocument: 'after',
      runValidators: true,
    },
  ).populate(applicationPopulate);

  sendSuccess(res, 'Application updated successfully', updated);
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) {
    throw new AppError('Application not found', 404);
  }

  if (req.user.role === ROLES.STUDENT) {
    const studentProfile = await getStudentProfileForUser(req.user);
    if (String(application.student) !== String(studentProfile._id)) {
      throw new AppError('Not authorized to delete this application', 403);
    }
  }

  await application.deleteOne();
  sendSuccess(res, 'Application deleted successfully', []);
});
