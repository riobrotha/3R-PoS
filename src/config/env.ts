import dotenv from 'dotenv';

dotenv.config();


export const DATABASE_URL: string = process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/your_db';
export const PORT: number = Number(process.env.PORT) || 3000;
export const API_VERSION: string = process.env.API_VERSION || 'v1';
export const JWT_SECRET: string = process.env.JWT_SECRET || 'your_jwt_secret_key';
export const JWT_REFRESH_SECRET: string = process.env.JWT_REFRESH_SECRET || 'your_jwt_refresh_secret_key';
export const SALT: number = Number(process.env.SALT) || 10;


export const R2_ACCOUNT_ID: string = process.env.R2_ACCOUNT_ID || '';
export const R2_ACCESS_KEY_ID: string = process.env.R2_ACCESS_KEY_ID || '';
export const R2_SECRET_ACCESS_KEY: string = process.env.R2_SECRET_ACCESS_KEY || '';
export const R2_BUCKET_NAME: string = process.env.R2_BUCKET_NAME || '';
export const R2_ENDPOINT: string = process.env.R2_ENDPOINT || '';
export const R2_PUBLIC_URL: string = process.env.R2_PUBLIC_URL || '';