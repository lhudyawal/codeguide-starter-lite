/**
 * e-HCDP (Electronic Human Capital Development Plan) - TypeScript Types
 * Based on Permenpan-RB regulations for competency management
 */

// ============================================
// ENUM TYPES
// ============================================

export type Gender = 'male' | 'female';

export type UnitType = 
  | 'dinas' 
  | 'badan' 
  | 'sekretariat' 
  | 'bidang' 
  | 'bagian' 
  | 'seksi' 
  | 'subbagian';

export type PositionType = 
  | 'jpt' // Jabatan Pimpinan Tinggi
  | 'administrator' 
  | 'pengawas' 
  | 'ahli_pertama' 
  | 'ahli_muda' 
  | 'ahli_madya' 
  | 'ahli_utama' 
  | 'pelaksana' 
  | 'terampil';

export type PositionCategory = 'structural' | 'functional' | 'general';

export type IndicatorType = 'outcome' | 'output' | 'input' | 'process';

export type EvaluationPeriod = 'monthly' | 'quarterly' | 'semesterly' | 'annual';

export type CompetencyType = 'technical' | 'managerial' | 'sociocultural';

export type AssessmentMethod = 
  | 'assessment_center' 
  | 'performance_review' 
  | 'self_assessment' 
  | 'supervisor_assessment' 
  | '360_feedback';

export type GapPriority = 'critical' | 'high' | 'medium' | 'low';

export type ProgramType = 
  | 'diklat' 
  | 'training' 
  | 'workshop' 
  | 'seminar' 
  | 'coaching' 
  | 'mentoring' 
  | 'job_shadowing' 
  | 'rotation' 
  | 'self_study' 
  | 'certification';

export type LearningMethod = 'classical' | 'non_classical' | 'blended';

export type DevelopmentType = 'training' | 'non_training';

export type DocumentStatus = 'draft' | 'finalized' | 'archived';

export type PlanStatus = 
  | 'draft' 
  | 'submitted' 
  | 'approved' 
  | 'rejected' 
  | 'in_progress' 
  | 'completed' 
  | 'cancelled';

// ============================================
// CORE ENTITIES
// ============================================

export interface Unit {
  id: string;
  name: string;
  code: string;
  parent_id: string | null;
  unit_type: UnitType;
  level: number;
  created_at: string;
  updated_at: string;
}

export interface Position {
  id: string;
  name: string;
  code: string;
  position_type: PositionType;
  position_category: PositionCategory;
  unit_id: string | null;
  level: number | null;
  required_education: string | null;
  created_at: string;
  updated_at: string;
}

export interface Employee {
  id: string;
  clerk_user_id: string | null;
  nip: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  birth_date: string | null;
  gender: Gender | null;
  education_level: string | null;
  education_major: string | null;
  position_id: string | null;
  unit_id: string | null;
  employment_status: string | null;
  join_date: string | null;
  photo_url: string | null;
  created_at: string;
  updated_at: string;
}

// ============================================
// STRATEGIC PLANNING - RPJMD CASCADE STRUCTURE
// ============================================
// Based on hcdp.xlsx template:
// Vision → Mission → Goal → Target → Indicator → Strategy → OPD Assignment → Position Assignment
// ============================================

// Level 1: Visi Kepala Daerah (Vision)
export interface RPJMDVision {
  id: string;
  vision_text: string;
  rpjmd_period: string; // e.g., "2025-2029"
  region_name: string | null; // e.g., "Kabupaten X"
  description: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

// Level 2: Misi (Mission)
export interface RPJMDMission {
  id: string;
  vision_id: string | null;
  mission_number: number;
  mission_text: string;
  description: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

// Level 3: Strategi (Strategy) - linked to Mission
export interface RPJMDStrategy {
  id: string;
  mission_id: string | null;
  strategy_number: number | null;
  strategy_name: string;
  description: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

// Level 4: Tujuan (Strategic Goal) - linked to Strategy
export interface RPJMDGoal {
  id: string;
  strategy_id: string | null;
  goal_number: number | null;
  goal_text: string;
  description: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

// Level 5: Sasaran (Target/Objective) - linked to Goal
export interface RPJMDTarget {
  id: string;
  goal_id: string | null;
  target_number: number | null;
  target_text: string;
  description: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

// Level 6: Arah Kebijakan (Policy Direction) - linked to Target
export interface RPJMDPolicyDirection {
  id: string;
  target_id: string | null;
  policy_number: number | null;
  policy_name: string;
  description: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

// Level 7: OPD Assignment (Organisasi Perangkat Daerah) - linked to Policy Direction
export interface RPJMDOPDAssignment {
  id: string;
  policy_direction_id: string | null;
  opd_name: string;
  opd_code: string | null;
  assignment_type: 'pengampu' | 'pendukung';
  priority: number | null;
  description: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

// Level 8: Jabatan Eselon II - linked to OPD
export interface RPJMDPositionAssignment {
  id: string;
  opd_assignment_id: string | null;
  position_name: string;
  position_code: string | null;
  echelon_level: 'ii_a' | 'ii_b' | 'iii' | 'iv';
  person_in_charge: string | null;
  description: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

// Legacy interface for backward compatibility
export interface RPJMDTargetLegacy {
  id: string;
  code: string;
  name: string;
  description: string | null;
  vision: string | null;
  mission_number: number | null;
  mission_text: string | null;
  strategic_goal: string | null;
  indicator: string | null;
  baseline_value: number | null;
  target_value: number | null;
  target_year: number | null;
  unit_id: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface IKU {
  id: string;
  code: string;
  name: string;
  description: string | null;
  rpjmd_target_id: string | null;
  position_id: string | null;
  unit_id: string | null;
  rpjmd_strategy_id: string | null; // New field for cascade
  opd_assignment_id: string | null; // New field for cascade
  indicator_type: IndicatorType;
  measurement_unit: string | null;
  baseline_value: number | null;
  target_value: number | null;
  realization_value: number | null;
  weight: number | null;
  evaluation_period: EvaluationPeriod;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

// Extended interfaces with relationships
export interface RPJMDVisionWithDetails extends RPJMDVision {
  missions?: RPJMDMission[];
}

export interface RPJMDMissionWithDetails extends RPJMDMission {
  vision?: RPJMDVision;
  strategies?: RPJMDStrategy[];
}

export interface RPJMDStrategyWithDetails extends RPJMDStrategy {
  mission?: RPJMDMission;
  goals?: RPJMDGoal[];
}

export interface RPJMDGoalWithDetails extends RPJMDGoal {
  strategy?: RPJMDStrategy;
  targets?: RPJMDTarget[];
}

export interface RPJMDTargetWithDetails extends RPJMDTarget {
  goal?: RPJMDGoal;
  policy_directions?: (RPJMDPolicyDirection & {
    opd_assignments?: RPJMDOPDAssignment[];
  })[];
}

export interface RPJMDPolicyDirectionWithDetails extends RPJMDPolicyDirection {
  target?: RPJMDTarget;
  opd_assignments?: RPJMDOPDAssignment[];
}

export interface RPJMDOPDAssignmentWithDetails extends RPJMDOPDAssignment {
  policy_direction?: RPJMDPolicyDirection;
  position_assignments?: RPJMDPositionAssignment[];
}

export interface RPJMDPositionAssignmentWithDetails extends RPJMDPositionAssignment {
  opd_assignment?: RPJMDOPDAssignment;
}

// ============================================
// COMPETENCY MANAGEMENT
// ============================================

export interface CompetencyDictionary {
  id: string;
  code: string;
  name: string;
  competency_type: CompetencyType;
  category: string | null;
  description: string | null;
  behavioral_indicators: Record<string, string[]> | null;
  level_definitions: Record<string, string> | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PositionCompetencyStandard {
  id: string;
  position_id: string;
  competency_id: string;
  competency_type: CompetencyType;
  minimum_level: number;
  weight: number | null;
  is_mandatory: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
  competency?: {
    name: string;
    code: string;
  };
}

export interface EmployeeCompetency {
  id: string;
  employee_id: string;
  competency_id: string;
  competency_type: CompetencyType;
  current_level: number | null;
  assessment_date: string | null;
  assessment_method: AssessmentMethod | null;
  assessed_by: string | null;
  score: number | null;
  evidence: string | null;
  status: 'draft' | 'validated' | 'archived';
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// ============================================
// GAP ANALYSIS
// ============================================

export interface GapAnalysis {
  id: string;
  employee_id: string;
  competency_id: string;
  position_competency_standard_id: string | null;
  required_level: number;
  current_level: number;
  gap: number;
  gap_percentage: number | null;
  priority: GapPriority;
  analysis_date: string;
  analyzed_by: string | null;
  status: 'draft' | 'validated' | 'addressed';
  recommendations: string | null;
  created_at: string;
  updated_at: string;
}

export interface GapAnalysisWithDetails extends GapAnalysis {
  employee: Pick<Employee, 'id' | 'full_name' | 'nip' | 'position_id'>;
  competency: Pick<CompetencyDictionary, 'id' | 'name' | 'competency_type'>;
  position?: Pick<Position, 'id' | 'name'>;
}

// ============================================
// DEVELOPMENT PLANS
// ============================================

export interface TrainingProgram {
  id: string;
  code: string;
  name: string;
  description: string | null;
  program_type: ProgramType;
  learning_method: LearningMethod;
  competency_ids: string[] | null;
  target_positions: string[] | null;
  duration_hours: number | null;
  duration_days: number | null;
  provider: string | null;
  cost_estimate: number | null;
  is_certified: boolean;
  certification_body: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DevelopmentPlan {
  id: string;
  employee_id: string;
  gap_analysis_id: string | null;
  training_program_id: string | null;
  development_type: DevelopmentType;
  priority: GapPriority;
  target_completion_date: string | null;
  actual_completion_date: string | null;
  budget_estimate: number | null;
  status: PlanStatus;
  assessor_id: string | null;
  approver_id: string | null;
  approval_date: string | null;
  rejection_reason: string | null;
  completion_notes: string | null;
  evaluation_result: string | null;
  created_at: string;
  updated_at: string;
}

export interface DevelopmentPlanWithDetails extends DevelopmentPlan {
  employee: Pick<Employee, 'id' | 'full_name' | 'nip'>;
  gap_analysis?: Pick<GapAnalysis, 'id' | 'competency_id' | 'gap' | 'priority'>;
  training_program?: Pick<TrainingProgram, 'id' | 'name' | 'program_type'>;
}

// ============================================
// DOCUMENTS
// ============================================

export interface HCDPDocument {
  id: string;
  employee_id: string;
  document_type: 'individual' | 'organizational';
  document_year: number;
  document_number: string | null;
  file_url: string | null;
  file_format: 'pdf' | 'excel';
  generated_by: string | null;
  approved_by: string | null;
  approval_date: string | null;
  status: DocumentStatus;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

// ============================================
// ANALYTICS TYPES
// ============================================

export interface EmployeeCompetencySummary {
  employee_id: string;
  full_name: string;
  nip: string;
  position_name: string | null;
  unit_name: string | null;
  total_competencies: number;
  avg_competency_level: number | null;
  competencies_met: number;
  competencies_gap: number;
}

export interface OrganizationalGapSummary {
  unit_id: string;
  unit_name: string;
  position_id: string | null;
  position_name: string | null;
  total_employees: number;
  total_gaps: number;
  critical_gaps: number;
  high_gaps: number;
  avg_gap: number | null;
  development_plans_count: number;
}

export interface HCReadinessIndex {
  unit_id: string;
  unit_name: string;
  readiness_score: number; // 0-100
  readiness_category: 'very_low' | 'low' | 'medium' | 'high' | 'very_high';
  total_employees: number;
  employees_ready: number;
  gap_percentage: number;
}

export interface CompetencyGapChart {
  competency_id: string;
  competency_name: string;
  competency_type: CompetencyType;
  total_employees: number;
  employees_with_gap: number;
  avg_gap: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
}

export interface TrainingPriorityItem {
  training_program_id: string;
  training_name: string;
  program_type: ProgramType;
  affected_employees: number;
  total_budget: number;
  priority_score: number;
  critical_gaps: number;
  high_gaps: number;
}

// ============================================
// FORM TYPES
// ============================================

export interface UnitFormData {
  name: string;
  code: string;
  parent_id?: string;
  unit_type: UnitType;
  level?: number;
}

export interface RPJMDTargetFormData {
  code: string;
  name: string;
  description?: string;
  vision?: string;
  mission_number?: number;
  mission_text?: string;
  strategic_goal?: string;
  indicator?: string;
  baseline_value?: number;
  target_value?: number;
  target_year?: number;
  unit_id?: string;
  status?: 'draft' | 'active' | 'archived';
}

// New form types for cascade structure
export interface RPJMDVisionFormData {
  vision_text: string;
  rpjmd_period: string;
  region_name?: string;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface RPJMDMissionFormData {
  vision_id: string;
  mission_number: number;
  mission_text: string;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface RPJMDGoalFormData {
  mission_id: string;
  goal_number?: number;
  goal_text: string;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface RPJMDGoalIndicatorFormData {
  goal_id: string;
  indicator_name: string;
  baseline_value?: number;
  target_value?: number;
  target_year?: number;
  measurement_unit?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface RPJMDTargetFormData {
  goal_id: string;
  target_number?: number;
  target_text: string;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface RPJMDTargetIndicatorFormData {
  target_id: string;
  indicator_name: string;
  baseline_value?: number;
  target_value?: number;
  target_year?: number;
  measurement_unit?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface RPJMDStrategyFormData {
  mission_id: string;
  strategy_number?: number;
  strategy_name: string;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface RPJMDGoalFormData {
  strategy_id: string;
  goal_number?: number;
  goal_text: string;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface RPJMDTargetFormData {
  goal_id: string;
  target_number?: number;
  target_text: string;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface RPJMDPolicyDirectionFormData {
  target_id: string;
  policy_number?: number;
  policy_name: string;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface RPJMDOPDAssignmentFormData {
  policy_direction_id: string;
  opd_name: string;
  opd_code?: string;
  assignment_type?: 'pengampu' | 'pendukung';
  priority?: number;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface RPJMDPositionAssignmentFormData {
  opd_assignment_id: string;
  position_name: string;
  position_code?: string;
  echelon_level?: 'ii_a' | 'ii_b' | 'iii' | 'iv';
  person_in_charge?: string;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

// ============================================
// PROGRAM PRIORITAS CASCADE
// ============================================

export interface ProgramPrioritasOutcome {
  id: string;
  rpjmd_target_id: string | null;
  outcome_number: number | null;
  outcome_text: string;
  description: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface ProgramPrioritasIndicator {
  id: string;
  outcome_id: string | null;
  indicator_number: number | null;
  indicator_name: string;
  baseline_value: number | null;
  target_value: number | null;
  target_year: number | null;
  measurement_unit: string | null;
  description: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface ProgramPrioritasProgram {
  id: string;
  program_code: string | null;
  program_name: string;
  description: string | null;
  lead_opd_id: string | null; // Link to RPJMD OPD Assignment
  budget_estimate: number | null;
  timeline_start: string | null;
  timeline_end: string | null;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
  // Virtual fields for display
  lead_opd_name?: string | null;
  indicators?: ProgramPrioritasIndicator[];
}

export interface ProgramPrioritasProgramIndicator {
  id: string;
  program_id: string;
  indicator_id: string;
  created_at: string;
}

export interface ProgramPrioritasNote {
  id: string;
  program_id: string | null;
  note_number: number | null;
  note_text: string;
  note_type: 'catatan' | 'kendala' | 'rekomendasi' | 'lainnya';
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface ProgramPrioritasOutcomeFormData {
  rpjmd_target_id: string;
  outcome_number?: number;
  outcome_text: string;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface ProgramPrioritasIndicatorFormData {
  outcome_id: string;
  indicator_number?: number;
  indicator_name: string;
  baseline_value?: number;
  target_value?: number;
  target_year?: number;
  measurement_unit?: string;
  description?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface ProgramPrioritasProgramFormData {
  program_code?: string;
  program_name: string;
  description?: string;
  lead_opd_id?: string;
  indicator_ids?: string[]; // Multiple indicators
  budget_estimate?: number;
  timeline_start?: string;
  timeline_end?: string;
  status?: 'draft' | 'active' | 'archived';
}

export interface ProgramPrioritasNoteFormData {
  program_id: string;
  note_number?: number;
  note_text: string;
  note_type?: 'catatan' | 'kendala' | 'rekomendasi' | 'lainnya';
  status?: 'draft' | 'active' | 'archived';
}

export interface IKUFormData {
  code: string;
  name: string;
  description?: string;
  rpjmd_target_id?: string;
  position_id?: string;
  unit_id?: string;
  indicator_type: IndicatorType;
  measurement_unit?: string;
  baseline_value?: number;
  target_value?: number;
  realization_value?: number;
  weight?: number;
  evaluation_period: EvaluationPeriod;
  status?: 'draft' | 'active' | 'archived';
}

export interface CompetencyDictionaryFormData {
  code: string;
  name: string;
  competency_type: CompetencyType;
  category?: string;
  description?: string;
  is_active?: boolean;
}

export interface PositionCompetencyStandardFormData {
  position_id: string;
  competency_id: string;
  competency_type: CompetencyType;
  minimum_level: number;
  weight?: number;
  is_mandatory?: boolean;
  notes?: string;
}

export interface GapAnalysisFormData {
  employee_id: string;
  competency_id: string;
  position_competency_standard_id?: string;
  required_level: number;
  current_level: number;
  gap: number;
  gap_percentage?: number;
  priority: GapPriority;
  analysis_date?: string;
  analyzed_by?: string;
  status?: 'draft' | 'validated' | 'addressed';
  recommendations?: string;
}

export interface TrainingProgramFormData {
  code: string;
  name: string;
  description?: string;
  program_type: ProgramType;
  learning_method?: LearningMethod;
  competency_ids?: string[];
  target_positions?: string[];
  duration_hours?: number;
  duration_days?: number;
  provider?: string;
  cost_estimate?: number;
  is_certified?: boolean;
  certification_body?: string;
  is_active?: boolean;
}

export interface DevelopmentPlanFormData {
  employee_id: string;
  gap_analysis_id?: string;
  training_program_id?: string;
  development_type: DevelopmentType;
  priority: GapPriority;
  target_completion_date?: string;
  budget_estimate?: number;
  status?: PlanStatus;
}

export interface EmployeeFormData {
  position_id?: string;
  unit_id?: string;
  employment_status?: string;
  join_date?: string;
}

export interface PositionFormData {
  name: string;
  code: string;
  position_type: PositionType;
  position_category: PositionCategory;
  unit_id?: string;
  level?: number;
  required_education?: string;
}

export interface CompetencyStandardFormData {
  position_id: string;
  competency_id: string;
  competency_type: CompetencyType;
  minimum_level: number;
  weight?: number;
  is_mandatory: boolean;
  notes?: string;
}

export interface EmployeeCompetencyFormData {
  employee_id: string;
  competency_id: string;
  competency_type: CompetencyType;
  current_level: number;
  assessment_date?: string;
  assessment_method?: AssessmentMethod;
  score?: number;
  evidence?: string;
  notes?: string;
}

export interface DevelopmentPlanFormData {
  employee_id: string;
  gap_analysis_id?: string;
  training_program_id?: string;
  development_type: DevelopmentType;
  priority: GapPriority;
  target_completion_date?: string;
  budget_estimate?: number;
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface DashboardStats {
  totalEmployees: number;
  totalPositions: number;
  totalGaps: number;
  criticalGaps: number;
  activeDevelopmentPlans: number;
  completedDevelopmentPlans: number;
  avgReadinessScore: number;
  totalTrainingPrograms: number;
}

// ============================================
// UTILITY TYPES
// ============================================

export type CompetencyLevel = 1 | 2 | 3 | 4 | 5;

export interface CompetencyLevelDefinition {
  level: CompetencyLevel;
  label: string;
  description: string;
  behavioralIndicators: string[];
}

export interface GapCalculationResult {
  competency_id: string;
  required_level: number;
  current_level: number;
  gap: number;
  gap_percentage: number;
  priority: GapPriority;
}

export interface IDPRecommendation {
  competency_id: string;
  competency_name: string;
  gap: number;
  recommended_programs: TrainingProgram[];
  priority: GapPriority;
  estimated_duration: number; // hours
  estimated_cost: number;
}
