export interface LabResult {
  id: string;
  patientId: string;
  testType: string;
  result: string;
  technician: string;
  date: Date;
  notes?: string;
}
