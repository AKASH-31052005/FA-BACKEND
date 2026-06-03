import Student from '../models/Student.js';
import { ROLES } from '../constants/roles.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getStudentProfileForUser } from '../utils/domain.js';
import { AppError } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

export const getStudents = asyncHandler(async (req, res) => {
  const query = {};

  if (req.query.department) {
    query.department = req.query.department;
  }

  if (req.query.status) {
    query.status = req.query.status;
  }

  if (req.query.cgpaMin) {
    query.cgpa = { $gte: Number(req.query.cgpaMin) };
  }

  if (req.user.role === ROLES.STUDENT) {
    const studentProfile = await getStudentProfileForUser(req.user);
    sendSuccess(res, 'Student fetched successfully', [studentProfile]);
    return;
  }

  const students = await Student.find(query).sort({ createdAt: -1 });
  sendSuccess(res, 'Students fetched successfully', students);
});

export const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    throw new AppError('Student not found', 404);
  }

  if (req.user.role === ROLES.STUDENT) {
    const ownProfile = await getStudentProfileForUser(req.user);
    if (String(student._id) !== String(ownProfile._id)) {
      throw new AppError('Not authorized to view this student', 403);
    }
  }

  sendSuccess(res, 'Student fetched successfully', student);
});
