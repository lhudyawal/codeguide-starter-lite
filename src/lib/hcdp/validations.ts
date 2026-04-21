/**
 * e-HCDP - Zod Validation Schemas
 * For form validation and type safety
 */

import { z } from 'zod';

// ============================================
// ENUM SCHEMAS
// ============================================

export const genderSchema = z.enum(['male', 'female']);

export const unitTypeSchema = z.enum([
  'dinas',
  'badan',
  'sekretariat',
  'bidang',
  'bagian',
  'seksi',
  'subbagian',
]);

export const positionTypeSchema = z.enum([
  'jpt',
  'administrator',
  'pengawas',
  'ahli_pertama',
  'ahli_muda',
  'ahli_madya',
  'ahli_utama',
  'pelaksana',
  'terampil',
]);

export const positionCategorySchema = z.enum(['structural', 'functional', 'general']);

export const indicatorTypeSchema = z.enum(['outcome', 'output', 'input', 'process']);

export const evaluationPeriodSchema = z.enum([
  'monthly',
  'quarterly',
  'semesterly',
  'annual',
]);

export const competencyTypeSchema = z.enum(['technical', 'managerial', 'sociocultural']);

export const assessmentMethodSchema = z.enum([
  'assessment_center',
  'performance_review',
  'self_assessment',
  'supervisor_assessment',
  '360_feedback',
]);

export const gapPrioritySchema = z.enum(['critical', 'high', 'medium', 'low']);

export const programTypeSchema = z.enum([
  'diklat',
  'training',
  'workshop',
  'seminar',
  'coaching',
  'mentoring',
  'job_shadowing',
  'rotation',
  'self_study',
  'certification',
]);

export const learningMethodSchema = z.enum(['classical', 'non_classical', 'blended']);

export const developmentTypeSchema = z.enum(['training', 'non_training']);

export const documentStatusSchema = z.enum(['draft', 'finalized', 'archived']);

export const planStatusSchema = z.enum([
  'draft',
  'submitted',
  'approved',
  'rejected',
  'in_progress',
  'completed',
  'cancelled',
]);

// ============================================
// UNIT SCHEMAS
// ============================================

export const unitFormSchema = z.object({
  name: z.string().min(2, 'Nama unit minimal 2 karakter'),
  code: z.string().min(2, 'Kode unit minimal 2 karakter').regex(/^[A-Z0-9_-]+$/, 'Kode hanya boleh berisi huruf kapital, angka, underscore, dan hyphen'),
  parent_id: z.string().nullable().optional(),
  unit_type: unitTypeSchema,
  level: z.number().min(1).max(10).optional(),
});

export type UnitFormData = z.infer<typeof unitFormSchema>;

// ============================================
// POSITION SCHEMAS
// ============================================

export const positionFormSchema = z.object({
  name: z.string().min(2, 'Nama jabatan minimal 2 karakter'),
  code: z.string().min(2, 'Kode jabatan minimal 2 karakter').regex(/^[A-Z0-9_-]+$/, 'Kode hanya boleh berisi huruf kapital, angka, underscore, dan hyphen'),
  position_type: positionTypeSchema,
  position_category: positionCategorySchema,
  unit_id: z.string().nullable().optional(),
  level: z.number().min(1).max(10).optional(),
  required_education: z.string().min(2, 'Pendidikan minimal 2 karakter').optional(),
});

export type PositionFormData = z.infer<typeof positionFormSchema>;

// ============================================
// EMPLOYEE SCHEMAS
// ============================================

export const employeeFormSchema = z.object({
  nip: z.string()
    .min(8, 'NIP minimal 8 karakter')
    .max(18, 'NIP maksimal 18 karakter')
    .regex(/^[0-9]+$/, 'NIP hanya boleh berisi angka'),
  full_name: z.string().min(2, 'Nama lengkap minimal 2 karakter'),
  email: z.string().email('Email tidak valid').optional().or(z.literal('')),
  phone: z.string().optional(),
  birth_date: z.string().optional(),
  gender: genderSchema.optional(),
  education_level: z.string().optional(),
  education_major: z.string().optional(),
  position_id: z.string().nullable().optional(),
  unit_id: z.string().nullable().optional(),
  employment_status: z.string().optional(),
  join_date: z.string().optional(),
});

export type EmployeeFormData = z.infer<typeof employeeFormSchema>;

// ============================================
// RPJMD TARGET SCHEMAS
// ============================================

export const rpjmdTargetFormSchema = z.object({
  code: z.string().min(2, 'Kode minimal 2 karakter').regex(/^[A-Z0-9_-]+$/, 'Kode hanya boleh berisi huruf kapital, angka, underscore, dan hyphen'),
  name: z.string().min(2, 'Nama target minimal 2 karakter'),
  description: z.string().optional(),
  vision: z.string().optional(),
  mission_number: z.number().min(1).optional(),
  mission_text: z.string().optional(),
  strategic_goal: z.string().optional(),
  indicator: z.string().optional(),
  baseline_value: z.number().optional(),
  target_value: z.number().optional(),
  target_year: z.number().min(2020).max(2100).optional(),
  unit_id: z.string().nullable().optional(),
  status: z.enum(['draft', 'active', 'archived']).default('active'),
});

export type RPJMDTargetFormData = z.infer<typeof rpjmdTargetFormSchema>;

// ============================================
// IKU SCHEMAS
// ============================================

export const ikuFormSchema = z.object({
  code: z.string().min(2, 'Kode IKU minimal 2 karakter').regex(/^[A-Z0-9_-]+$/, 'Kode hanya boleh berisi huruf kapital, angka, underscore, dan hyphen'),
  name: z.string().min(2, 'Nama IKU minimal 2 karakter'),
  description: z.string().optional(),
  rpjmd_target_id: z.string().nullable().optional(),
  position_id: z.string().nullable().optional(),
  unit_id: z.string().nullable().optional(),
  indicator_type: indicatorTypeSchema,
  measurement_unit: z.string().optional(),
  baseline_value: z.number().optional(),
  target_value: z.number().optional(),
  realization_value: z.number().optional(),
  weight: z.number().min(0).max(100).optional(),
  evaluation_period: evaluationPeriodSchema,
  status: z.enum(['draft', 'active', 'archived']).default('active'),
});

export type IKUFormData = z.infer<typeof ikuFormSchema>;

// ============================================
// COMPETENCY SCHEMAS
// ============================================

export const competencyDictionaryFormSchema = z.object({
  code: z.string().min(2, 'Kode kompetensi minimal 2 karakter').regex(/^[A-Z0-9_-]+$/, 'Kode hanya boleh berisi huruf kapital, angka, underscore, dan hyphen'),
  name: z.string().min(2, 'Nama kompetensi minimal 2 karakter'),
  competency_type: competencyTypeSchema,
  category: z.string().optional(),
  description: z.string().optional(),
  behavioral_indicators: z.record(z.array(z.string())).optional(),
  level_definitions: z.record(z.string()).optional(),
  is_active: z.boolean().default(true),
});

export type CompetencyDictionaryFormData = z.infer<typeof competencyDictionaryFormSchema>;

export const positionCompetencyStandardFormSchema = z.object({
  position_id: z.string().uuid('ID posisi tidak valid'),
  competency_id: z.string().uuid('ID kompetensi tidak valid'),
  competency_type: competencyTypeSchema,
  minimum_level: z.number().min(1).max(5, 'Level minimal 1 dan maksimal 5'),
  weight: z.number().min(0).max(100).optional(),
  is_mandatory: z.boolean().default(false),
  notes: z.string().optional(),
});

export type PositionCompetencyStandardFormData = z.infer<typeof positionCompetencyStandardFormSchema>;

export const employeeCompetencyFormSchema = z.object({
  employee_id: z.string().uuid('ID pegawai tidak valid'),
  competency_id: z.string().uuid('ID kompetensi tidak valid'),
  competency_type: competencyTypeSchema,
  current_level: z.number().min(1).max(5, 'Level minimal 1 dan maksimal 5'),
  assessment_date: z.string().optional(),
  assessment_method: assessmentMethodSchema.optional(),
  score: z.number().min(0).max(100).optional(),
  evidence: z.string().optional(),
  notes: z.string().optional(),
});

export type EmployeeCompetencyFormData = z.infer<typeof employeeCompetencyFormSchema>;

// ============================================
// GAP ANALYSIS SCHEMAS
// ============================================

export const gapAnalysisSchema = z.object({
  employee_id: z.string().uuid('ID pegawai tidak valid'),
  competency_id: z.string().uuid('ID kompetensi tidak valid'),
  position_competency_standard_id: z.string().uuid().optional(),
  required_level: z.number().min(1).max(5),
  current_level: z.number().min(1).max(5),
  gap: z.number(),
  gap_percentage: z.number().optional(),
  priority: gapPrioritySchema,
  analysis_date: z.string(),
  analyzed_by: z.string().uuid().optional(),
  status: z.enum(['draft', 'validated', 'addressed']).default('draft'),
  recommendations: z.string().optional(),
});

export type GapAnalysisFormData = z.infer<typeof gapAnalysisSchema>;

// ============================================
// TRAINING PROGRAM SCHEMAS
// ============================================

export const trainingProgramFormSchema = z.object({
  code: z.string().min(2, 'Kode program minimal 2 karakter').regex(/^[A-Z0-9_-]+$/, 'Kode hanya boleh berisi huruf kapital, angka, underscore, dan hyphen'),
  name: z.string().min(2, 'Nama program minimal 2 karakter'),
  description: z.string().optional(),
  program_type: programTypeSchema,
  learning_method: learningMethodSchema.default('classical'),
  competency_ids: z.array(z.string().uuid()).optional(),
  target_positions: z.array(z.string().uuid()).optional(),
  duration_hours: z.number().min(1).optional(),
  duration_days: z.number().min(1).optional(),
  provider: z.string().optional(),
  cost_estimate: z.number().min(0).optional(),
  is_certified: z.boolean().default(false),
  certification_body: z.string().optional(),
  is_active: z.boolean().default(true),
});

export type TrainingProgramFormData = z.infer<typeof trainingProgramFormSchema>;

// ============================================
// DEVELOPMENT PLAN SCHEMAS
// ============================================

export const developmentPlanFormSchema = z.object({
  employee_id: z.string().uuid('ID pegawai tidak valid'),
  gap_analysis_id: z.string().uuid().optional(),
  training_program_id: z.string().uuid().optional(),
  development_type: developmentTypeSchema,
  priority: gapPrioritySchema,
  target_completion_date: z.string().optional(),
  budget_estimate: z.number().min(0).optional(),
  status: planStatusSchema.default('draft'),
});

export type DevelopmentPlanFormData = z.infer<typeof developmentPlanFormSchema>;

export const developmentPlanApprovalSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  approval_date: z.string(),
  rejection_reason: z.string().optional(),
});

export type DevelopmentPlanApprovalData = z.infer<typeof developmentPlanApprovalSchema>;

// ============================================
// HCDP DOCUMENT SCHEMAS
// ============================================

export const hcdpDocumentSchema = z.object({
  employee_id: z.string().uuid().optional(),
  document_type: z.enum(['individual', 'organizational']),
  document_year: z.number().min(2020).max(2100),
  document_number: z.string().optional(),
  file_url: z.string().url().optional(),
  file_format: z.enum(['pdf', 'excel']).default('pdf'),
  metadata: z.record(z.unknown()).optional(),
});

export type HCDPDocumentFormData = z.infer<typeof hcdpDocumentSchema>;

// ============================================
// ANALYTICS QUERY SCHEMAS
// ============================================

export const dashboardQuerySchema = z.object({
  unit_id: z.string().uuid().optional(),
  year: z.number().min(2020).max(2100).optional(),
  competency_type: competencyTypeSchema.optional(),
});

export type DashboardQueryData = z.infer<typeof dashboardQuerySchema>;

export const gapAnalysisQuerySchema = z.object({
  unit_id: z.string().uuid().optional(),
  position_id: z.string().uuid().optional(),
  employee_id: z.string().uuid().optional(),
  competency_type: competencyTypeSchema.optional(),
  priority: gapPrioritySchema.optional(),
  status: z.enum(['draft', 'validated', 'addressed']).optional(),
});

export type GapAnalysisQueryData = z.infer<typeof gapAnalysisQuerySchema>;

export const developmentPlanQuerySchema = z.object({
  employee_id: z.string().uuid().optional(),
  unit_id: z.string().uuid().optional(),
  status: planStatusSchema.optional(),
  priority: gapPrioritySchema.optional(),
  date_from: z.string().optional(),
  date_to: z.string().optional(),
});

export type DevelopmentPlanQueryData = z.infer<typeof developmentPlanQuerySchema>;

// ============================================
// UTILITY SCHEMAS
// ============================================

export const paginationSchema = z.object({
  page: z.number().min(1).default(1),
  pageSize: z.number().min(1).max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type PaginationData = z.infer<typeof paginationSchema>;

export const searchSchema = z.object({
  query: z.string().min(1, 'Kata kunci minimal 1 karakter'),
  fields: z.array(z.string()).optional(),
});

export type SearchData = z.infer<typeof searchSchema>;
