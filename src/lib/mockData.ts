import type { LabResult } from '@/lib/types';

export const mockLabResults: LabResult[] = [
  {
    id: 'res001',
    patientId: 'PAT123',
    testType: 'Blood Count',
    result: 'Normal',
    technician: 'Alice Smith',
    date: new Date(2024, 5, 15, 9, 30),
    notes: 'Fasting sample.',
  },
  {
    id: 'res002',
    patientId: 'PAT456',
    testType: 'Urinalysis',
    result: 'Trace Glucose',
    technician: 'Bob Johnson',
    date: new Date(2024, 5, 15, 10, 15),
  },
  {
    id: 'res003',
    patientId: 'PAT789',
    testType: 'Lipid Panel',
    result: 'High Cholesterol',
    technician: 'Alice Smith',
    date: new Date(2024, 5, 16, 11, 0),
    notes: 'Follow-up recommended.',
  },
  {
    id: 'res004',
    patientId: 'PAT123',
    testType: 'Thyroid Function',
    result: 'Within Range',
    technician: 'Charlie Brown',
    date: new Date(2024, 5, 17, 8, 45),
  },
   {
    id: 'res005',
    patientId: 'PAT999',
    testType: 'Blood Count',
    result: 'Low Hemoglobin',
    technician: 'Diana Prince',
    date: new Date(2024, 5, 18, 14, 20),
  },
];

export const testTypes = [
  'Blood Count',
  'Urinalysis',
  'Lipid Panel',
  'Thyroid Function',
  'Glucose Test',
  'Culture',
];
