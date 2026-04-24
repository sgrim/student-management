export type StudentStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED' | 'SUSPENDED';

export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  program: string;
  semester: number;
  gpa?: number;
  birthDate?: string;
  status: StudentStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface StudentRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  program: string;
  semester: number;
  gpa?: number;
  birthDate?: string;
  status?: StudentStatus;
}

export interface ApiResponse<T> {
  data: T;
  httpStatus: number;
  status: string;
  message: string;
  timestamp: string;
}

export const PROGRAMS = [
  'Computer Science',
  'Software Engineering',
  'Data Science',
  'Cybersecurity',
  'Information Systems',
  'Artificial Intelligence',
  'Networks & Telecommunications',
  'Electronic Engineering'
];

export const STATUS_LABELS: Record<StudentStatus, string> = {
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
  GRADUATED: 'Graduado',
  SUSPENDED: 'Suspendido'
};
