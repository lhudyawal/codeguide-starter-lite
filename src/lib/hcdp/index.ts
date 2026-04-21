/**
 * e-HCDP Module Exports
 * Central export file for all e-HCDP utilities
 */

// Types - from types/hcdp.ts
export type {
  // Core entities
  Employee, Position, Unit, RPJMDTarget, IKU,
  CompetencyDictionary, PositionCompetencyStandard, EmployeeCompetency,
  GapAnalysis, TrainingProgram, DevelopmentPlan, HCDPDocument,
  // Analytics types
  EmployeeCompetencySummary, OrganizationalGapSummary, HCReadinessIndex,
  CompetencyGapChart, TrainingPriorityItem, DashboardStats,
  // Enums
  Gender, UnitType, PositionType, PositionCategory, IndicatorType,
  EvaluationPeriod, CompetencyType, AssessmentMethod, GapPriority,
  ProgramType, LearningMethod, DevelopmentType, DocumentStatus, PlanStatus,
  // Utility types
  CompetencyLevel, CompetencyLevelDefinition, GapCalculationResult, IDPRecommendation,
  ApiResponse, PaginatedResponse,
  // Form data (from validations.ts)
  UnitFormData, PositionFormData, EmployeeFormData, RPJMDTargetFormData,
  IKUFormData, TrainingProgramFormData, DevelopmentPlanFormData,
  GapAnalysisFormData,
} from '@/types/hcdp';

// Form data types from validations (Zod inferred)
export type {
  CompetencyDictionaryFormData,
  PositionCompetencyStandardFormData,
  EmployeeCompetencyFormData,
} from '@/lib/hcdp/validations';

// Validations (Zod schemas)
export * from '@/lib/hcdp/validations';

// Supabase Helpers
export * from '@/lib/hcdp/supabase';
export * from '@/types/hcdp';

// Server Actions
export * from '@/lib/hcdp/actions';
