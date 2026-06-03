import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ROLE_VALUES, ROLES } from '../constants/roles.js';
import Student from '../models/Student.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

const mapUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    throw new AppError('Name, email, password and role are required', 400);
  }

  if (!ROLE_VALUES.includes(role)) {
    throw new AppError('Invalid role selected', 400);
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email is already registered', 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role,
  });

  if (role === ROLES.STUDENT) {
    await Student.findOneAndUpdate(
      { email },
      { $set: { user: user._id } },
      { returnDocument: 'after' },
    );
  }

  sendSuccess(res, 'User registered successfully', mapUser(user), 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401);
  }

  const token = signToken(user);

  sendSuccess(res, 'Login successful', {
    token,
    user: mapUser(user),
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  const response = {
    ...mapUser(user),
  };

  if (user.role === ROLES.STUDENT) {
    const studentProfile = await Student.findOne({
      $or: [{ user: user._id }, { email: user.email }],
    });

    if (studentProfile) {
      response.studentProfile = studentProfile;
    }
  }

  sendSuccess(res, 'Current user fetched successfully', response);
});
