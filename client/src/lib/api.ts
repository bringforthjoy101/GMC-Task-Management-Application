import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

export type ApiError = { message: string; issues?: { path: string; message: string }[] };

export function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as ApiError | undefined;
    if (data?.issues?.length) return data.issues.map((i) => `${i.path}: ${i.message}`).join('; ');
    if (data?.message) return data.message;
    return err.message;
  }
  return 'Unexpected error';
}
