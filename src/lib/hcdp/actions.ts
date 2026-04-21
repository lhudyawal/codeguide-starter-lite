/**
 * e-HCDP - Server Actions
 * Server-side mutations and queries
 */

'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { getCurrentUser } from '@/lib/user';
import * as db from '@/lib/hcdp/supabase';
import type {
  EmployeeFormData,
  PositionFormData,
  UnitFormData,
  RPJMDTargetFormData,
  IKUFormData,
  CompetencyDictionaryFormData,
  PositionCompetencyStandardFormData,
  EmployeeCompetencyFormData,
  GapAnalysisFormData,
  TrainingProgramFormData,
  DevelopmentPlanFormData,
} from '@/types/hcdp';
import {
  employeeFormSchema,
  positionFormSchema,
  unitFormSchema,
  rpjmdTargetFormSchema,
  ikuFormSchema,
  competencyDictionaryFormSchema,
  positionCompetencyStandardFormSchema,
  employeeCompetencyFormSchema,
  gapAnalysisSchema,
  trainingProgramFormSchema,
  developmentPlanFormSchema,
} from '@/lib/hcdp/validations';

// ============================================
// HELPER FUNCTIONS
// ============================================

async function checkAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/sign-in');
  }
  return user;
}

async function checkRole(allowedRoles: string[]) {
  const user = await checkAuth();

  // Get employee record to check role
  const supabase = await createSupabaseServerClient();
  const { data: employee } = await supabase
    .from('employees')
    .select('*, position:positions(name, position_type)')
    .eq('user_id', user.id)
    .single();

  // For development: allow all authenticated users even without employee record
  // In production, uncomment the throw error below
  if (!employee) {
    // throw new Error('Employee record not found');
    // Development mode: allow without employee record
    return { user, employee: null };
  }

  // For now, allow all authenticated users
  // In production, implement proper role checking based on position
  return { user, employee };
}

function handleError(error: unknown, action: string) {
  console.error(`Error in ${action}:`, error);
  return {
    success: false,
    error: error instanceof Error ? error.message : 'Terjadi kesalahan',
  };
}

// ============================================
// UNIT ACTIONS
// ============================================

export async function createUnitAction(data: UnitFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = unitFormSchema.parse(data);
    const result = await db.createUnit(validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/strategic-mapping/units');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'createUnitAction');
  }
}

export async function updateUnitAction(id: string, data: UnitFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = unitFormSchema.parse(data);
    const result = await db.updateUnit(id, validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/strategic-mapping/units');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'updateUnitAction');
  }
}

export async function deleteUnitAction(id: string) {
  try {
    await checkRole(['admin']);

    const result = await db.deleteUnit(id);

    if (result.success) {
      revalidatePath('/hcdp/strategic-mapping/units');
      return { success: true };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'deleteUnitAction');
  }
}

// ============================================
// POSITION ACTIONS
// ============================================

export async function createPositionAction(data: PositionFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = positionFormSchema.parse(data);
    const result = await db.createPosition(validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/strategic-mapping/positions');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'createPositionAction');
  }
}

export async function updatePositionAction(id: string, data: PositionFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = positionFormSchema.parse(data);
    const result = await db.updatePosition(id, validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/strategic-mapping/positions');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'updatePositionAction');
  }
}

export async function deletePositionAction(id: string) {
  try {
    await checkRole(['admin']);

    const result = await db.deletePosition(id);

    if (result.success) {
      revalidatePath('/hcdp/strategic-mapping/positions');
      return { success: true };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'deletePositionAction');
  }
}

// ============================================
// EMPLOYEE ACTIONS
// ============================================

export async function createEmployeeAction(data: EmployeeFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = employeeFormSchema.parse(data);
    const result = await db.createEmployee(validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/employees');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'createEmployeeAction');
  }
}

export async function updateEmployeeAction(id: string, data: EmployeeFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = employeeFormSchema.parse(data);
    const result = await db.updateEmployee(id, validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/employees');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'updateEmployeeAction');
  }
}

export async function deleteEmployeeAction(id: string) {
  try {
    await checkRole(['admin']);

    const result = await db.deleteEmployee(id);

    if (result.success) {
      revalidatePath('/hcdp/employees');
      return { success: true };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'deleteEmployeeAction');
  }
}

// ============================================
// RPJMD TARGET ACTIONS
// ============================================

export async function createRPJMDTargetAction(data: RPJMDTargetFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = rpjmdTargetFormSchema.parse(data);
    const result = await db.createRPJMDTarget(validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/strategic-mapping/rpjmd');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'createRPJMDTargetAction');
  }
}

export async function updateRPJMDTargetAction(id: string, data: RPJMDTargetFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = rpjmdTargetFormSchema.parse(data);
    const result = await db.updateRPJMDTarget(id, validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/strategic-mapping/rpjmd');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'updateRPJMDTargetAction');
  }
}

export async function deleteRPJMDTargetAction(id: string) {
  try {
    await checkRole(['admin']);

    const result = await db.deleteRPJMDTarget(id);

    if (result.success) {
      revalidatePath('/hcdp/strategic-mapping/rpjmd');
      return { success: true };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'deleteRPJMDTargetAction');
  }
}

// ============================================
// IKU ACTIONS
// ============================================

export async function createIKUAction(data: IKUFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = ikuFormSchema.parse(data);
    const result = await db.createIKU(validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/strategic-mapping/iku');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'createIKUAction');
  }
}

export async function updateIKUAction(id: string, data: IKUFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = ikuFormSchema.parse(data);
    const result = await db.updateIKU(id, validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/strategic-mapping/iku');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'updateIKUAction');
  }
}

export async function deleteIKUAction(id: string) {
  try {
    await checkRole(['admin']);

    const result = await db.deleteIKU(id);

    if (result.success) {
      revalidatePath('/hcdp/strategic-mapping/iku');
      return { success: true };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'deleteIKUAction');
  }
}

// ============================================
// COMPETENCY ACTIONS
// ============================================

export async function createCompetencyAction(data: CompetencyDictionaryFormData) {
  try {
    await checkRole(['admin']);

    const validated = competencyDictionaryFormSchema.parse(data);
    const result = await db.createCompetency(validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/competency-repository');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'createCompetencyAction');
  }
}

export async function updateCompetencyAction(id: string, data: CompetencyDictionaryFormData) {
  try {
    await checkRole(['admin']);

    const validated = competencyDictionaryFormSchema.parse(data);
    const result = await db.updateCompetency(id, validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/competency-repository');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'updateCompetencyAction');
  }
}

export async function deleteCompetencyAction(id: string) {
  try {
    await checkRole(['admin']);

    const result = await db.deleteCompetency(id);

    if (result.success) {
      revalidatePath('/hcdp/competency-repository');
      return { success: true };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'deleteCompetencyAction');
  }
}

// ============================================
// POSITION COMPETENCY STANDARD ACTIONS
// ============================================

export async function createPositionCompetencyStandardAction(data: PositionCompetencyStandardFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = positionCompetencyStandardFormSchema.parse(data);
    const result = await db.createPositionCompetencyStandard(validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/competency-repository/standards');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'createPositionCompetencyStandardAction');
  }
}

export async function updatePositionCompetencyStandardAction(id: string, data: PositionCompetencyStandardFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = positionCompetencyStandardFormSchema.parse(data);
    const result = await db.updatePositionCompetencyStandard(id, validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/competency-repository/standards');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'updatePositionCompetencyStandardAction');
  }
}

export async function deletePositionCompetencyStandardAction(id: string) {
  try {
    await checkRole(['admin']);

    const result = await db.deletePositionCompetencyStandard(id);

    if (result.success) {
      revalidatePath('/hcdp/competency-repository/standards');
      return { success: true };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'deletePositionCompetencyStandardAction');
  }
}

// ============================================
// EMPLOYEE COMPETENCY ACTIONS
// ============================================

export async function createEmployeeCompetencyAction(data: EmployeeCompetencyFormData) {
  try {
    await checkRole(['assessor', 'admin']);

    const validated = employeeCompetencyFormSchema.parse(data);
    const result = await db.createEmployeeCompetency(validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/employees/competencies');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'createEmployeeCompetencyAction');
  }
}

export async function updateEmployeeCompetencyAction(id: string, data: EmployeeCompetencyFormData) {
  try {
    await checkRole(['assessor', 'admin']);

    const validated = employeeCompetencyFormSchema.parse(data);
    const result = await db.updateEmployeeCompetency(id, validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/employees/competencies');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'updateEmployeeCompetencyAction');
  }
}

export async function deleteEmployeeCompetencyAction(id: string) {
  try {
    await checkRole(['assessor', 'admin']);

    const result = await db.deleteEmployeeCompetency(id);

    if (result.success) {
      revalidatePath('/hcdp/employees/competencies');
      return { success: true };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'deleteEmployeeCompetencyAction');
  }
}

// ============================================
// GAP ANALYSIS ACTIONS
// ============================================

export async function createGapAnalysisAction(data: GapAnalysisFormData) {
  try {
    await checkRole(['assessor', 'admin']);

    const validated = gapAnalysisSchema.parse(data);
    const result = await db.createGapAnalysis(validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/gap-analysis');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'createGapAnalysisAction');
  }
}

export async function updateGapAnalysisAction(id: string, data: GapAnalysisFormData) {
  try {
    await checkRole(['assessor', 'admin']);

    const validated = gapAnalysisSchema.parse(data);
    const result = await db.updateGapAnalysis(id, validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/gap-analysis');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'updateGapAnalysisAction');
  }
}

export async function deleteGapAnalysisAction(id: string) {
  try {
    await checkRole(['assessor', 'admin']);

    const result = await db.deleteGapAnalysis(id);

    if (result.success) {
      revalidatePath('/hcdp/gap-analysis');
      return { success: true };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'deleteGapAnalysisAction');
  }
}

// ============================================
// TRAINING PROGRAM ACTIONS
// ============================================

export async function createTrainingProgramAction(data: TrainingProgramFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = trainingProgramFormSchema.parse(data);
    const result = await db.createTrainingProgram(validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/development-plans/programs');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'createTrainingProgramAction');
  }
}

export async function updateTrainingProgramAction(id: string, data: TrainingProgramFormData) {
  try {
    await checkRole(['admin', 'assessor']);

    const validated = trainingProgramFormSchema.parse(data);
    const result = await db.updateTrainingProgram(id, validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/development-plans/programs');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'updateTrainingProgramAction');
  }
}

export async function deleteTrainingProgramAction(id: string) {
  try {
    await checkRole(['admin']);

    const result = await db.deleteTrainingProgram(id);

    if (result.success) {
      revalidatePath('/hcdp/development-plans/programs');
      return { success: true };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'deleteTrainingProgramAction');
  }
}

// ============================================
// DEVELOPMENT PLAN ACTIONS
// ============================================

export async function createDevelopmentPlanAction(data: DevelopmentPlanFormData) {
  try {
    await checkRole(['assessor', 'admin']);

    const validated = developmentPlanFormSchema.parse(data);
    const result = await db.createDevelopmentPlan(validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/development-plans');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'createDevelopmentPlanAction');
  }
}

export async function updateDevelopmentPlanAction(id: string, data: DevelopmentPlanFormData) {
  try {
    await checkRole(['assessor', 'admin']);

    const validated = developmentPlanFormSchema.parse(data);
    const result = await db.updateDevelopmentPlan(id, validated);

    if (result.success && result.data) {
      revalidatePath('/hcdp/development-plans');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'updateDevelopmentPlanAction');
  }
}

export async function deleteDevelopmentPlanAction(id: string) {
  try {
    await checkRole(['assessor', 'admin']);

    const result = await db.deleteDevelopmentPlan(id);

    if (result.success) {
      revalidatePath('/hcdp/development-plans');
      return { success: true };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'deleteDevelopmentPlanAction');
  }
}

export async function approveDevelopmentPlanAction(id: string) {
  try {
    await checkRole(['admin']);

    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    const result = await db.approveDevelopmentPlan(id, user.id);

    if (result.success && result.data) {
      revalidatePath('/hcdp/development-plans');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'approveDevelopmentPlanAction');
  }
}

export async function rejectDevelopmentPlanAction(id: string, reason: string) {
  try {
    await checkRole(['admin']);

    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    const result = await db.rejectDevelopmentPlan(id, reason, user.id);

    if (result.success && result.data) {
      revalidatePath('/hcdp/development-plans');
      return { success: true, data: result.data };
    }

    return { success: false, error: result.error };
  } catch (error) {
    return handleError(error, 'rejectDevelopmentPlanAction');
  }
}

// ============================================
// ANALYTICS ACTIONS
// ============================================

export async function getDashboardStatsAction() {
  try {
    await checkAuth();
    return await db.getDashboardStats();
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Gagal mengambil statistik',
      success: false,
    };
  }
}

export async function getCompetencyGapChartsAction() {
  try {
    await checkAuth();
    return await db.getCompetencyGapCharts();
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : 'Gagal mengambil data chart',
      success: false,
    };
  }
}

export async function getTrainingPrioritiesAction() {
  try {
    await checkAuth();
    return await db.getTrainingPriorities();
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : 'Gagal mengambil prioritas',
      success: false,
    };
  }
}

export async function getHCReadinessIndexAction() {
  try {
    await checkAuth();
    return await db.getHCReadinessIndex();
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : 'Gagal menghitung indeks',
      success: false,
    };
  }
}
