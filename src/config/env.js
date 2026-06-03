import dotenv from 'dotenv';

dotenv.config();

const required = ['MONGO_URL', 'JWT_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  port: Number(process.env.PORT || 5000),
  mongoUrl: process.env.MONGO_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  defaultAdminName: process.env.DEFAULT_ADMIN_NAME || 'System Admin',
  defaultAdminEmail: process.env.DEFAULT_ADMIN_EMAIL || 'admin@placementhub.com',
  defaultAdminPassword: process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123',
  defaultOfficerName:
    process.env.DEFAULT_OFFICER_NAME || 'Placement Officer',
  defaultOfficerEmail:
    process.env.DEFAULT_OFFICER_EMAIL || 'officer@placementhub.com',
  defaultOfficerPassword:
    process.env.DEFAULT_OFFICER_PASSWORD || 'Officer@123',
  externalApiUrl: process.env.EXTERNAL_API_URL || '',
  externalAuthEndpoints:
    process.env.EXTERNAL_AUTH_ENDPOINTS || '/auth/login,/login,/auth',
  externalDatasetEndpoints:
    process.env.EXTERNAL_DATASET_ENDPOINTS ||
    '/dataset,/data,/private/dataset,/students,/records',
  externalStudentId: process.env.EXTERNAL_STUDENT_ID || '',
  externalPassword: process.env.EXTERNAL_PASSWORD || '',
  allowMockSync: process.env.ALLOW_MOCK_SYNC === 'true',
};
