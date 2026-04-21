/**
 * e-HCDP - Supabase Client Helpers
 * Type-safe database operations
 */

import { supabase } from '@/lib/supabase';
import type {
  Employee,
  Position,
  Unit,
  RPJMDTarget,
  RPJMDVision,
  RPJMDMission,
  RPJMDGoal,
  RPJMDGoalIndicator,
  RPJMDTargetIndicator,
  RPJMDStrategy,
  RPJMDOPDAssignment,
  RPJMDPositionAssignment,
  IKU,
  CompetencyDictionary,
  PositionCompetencyStandard,
  EmployeeCompetency,
  GapAnalysis,
  TrainingProgram,
  DevelopmentPlan,
  HCDPDocument,
  EmployeeCompetencySummary,
  OrganizationalGapSummary,
  DashboardStats,
  CompetencyGapChart,
  TrainingPriorityItem,
  HCReadinessIndex,
  ApiResponse,
  PaginatedResponse,
} from '@/types/hcdp';

// ============================================
// GENERIC HELPERS
// ============================================

// Force refresh PostgREST schema cache on first call
let schemaCacheRefreshed = false;

async function ensureSchemaCacheRefreshed() {
  if (!schemaCacheRefreshed) {
    try {
      // Try to notify PostgREST to reload schema
      await supabase.rpc('notify_pgrst_reload', { payload: 'reload schema' }).catch(() => {
        // Ignore if function doesn't exist
      });
      schemaCacheRefreshed = true;
    } catch {
      // Ignore errors
      schemaCacheRefreshed = true;
    }
  }
}

export async function handleSupabaseError<T>(
  promise: Promise<{ data: T | null; error: unknown }>,
): Promise<ApiResponse<T>> {
  try {
    const { data, error } = await promise;

    if (error) {
      console.error('Supabase error:', error);
      console.error('Supabase error JSON:', JSON.stringify(error, null, 2));
      console.error('Supabase error details:', {
        message: (error as any)?.message,
        details: (error as any)?.details,
        hint: (error as any)?.hint,
        code: (error as any)?.code,
        errorType: typeof error,
        errorString: String(error),
        isErrorInstance: error instanceof Error,
        keys: Object.keys(error || {}),
      });
      console.trace('Supabase error stack trace');
      return {
        data: null,
        error: (error as any)?.message || 'Terjadi kesalahan',
        success: false,
      };
    }

    return {
      data: data as T,
      error: null,
      success: true,
    };
  } catch (error) {
    console.error('Unexpected error details:', {
      message: (error as any)?.message,
      fullError: error,
    });
    return {
      data: null,
      error: (error as any)?.message || 'Terjadi kesalahan tak terduga',
      success: false,
    };
  }
}

export function getPaginationParams(page: number, pageSize: number) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  return { from, to };
}

// ============================================
// UNIT OPERATIONS
// ============================================

export async function getUnits(parentId?: string | null) {
  let query = supabase.from('units').select('*').order('level', { ascending: true }).order('name');

  if (parentId !== undefined) {
    query = query.eq('parent_id', parentId);
  }

  return handleSupabaseError<Unit[]>(query as any);
}

export async function getUnitById(id: string) {
  return handleSupabaseError<Unit>(
    supabase.from('units').select('*').eq('id', id).single() as any,
  );
}

export async function createUnit(data: Partial<Unit>) {
  return handleSupabaseError<Unit>(
    supabase.from('units').insert(data).select().single() as any,
  );
}

export async function updateUnit(id: string, data: Partial<Unit>) {
  return handleSupabaseError<Unit>(
    supabase.from('units').update(data).eq('id', id).select().single() as any,
  );
}

export async function deleteUnit(id: string) {
  return handleSupabaseError(
    supabase.from('units').delete().eq('id', id) as any,
  );
}

// ============================================
// POSITION OPERATIONS
// ============================================

export async function getPositions(unitId?: string) {
  let query = supabase
    .from('positions')
    .select('*, unit:units(name, code)')
    .order('level', { ascending: true })
    .order('name');

  if (unitId) {
    query = query.eq('unit_id', unitId);
  }

  return handleSupabaseError<(Position & { unit: { name: string; code: string } })[]>(query);
}

export async function getPositionById(id: string) {
  return handleSupabaseError<Position>(
    supabase.from('positions').select('*').eq('id', id).single(),
  );
}

export async function createPosition(data: Partial<Position>) {
  return handleSupabaseError<Position>(
    supabase.from('positions').insert(data).select().single(),
  );
}

export async function updatePosition(id: string, data: Partial<Position>) {
  return handleSupabaseError<Position>(
    supabase.from('positions').update(data).eq('id', id).select().single(),
  );
}

export async function deletePosition(id: string) {
  return handleSupabaseError(
    supabase.from('positions').delete().eq('id', id),
  );
}

// ============================================
// EMPLOYEE OPERATIONS
// ============================================

export async function getEmployees(unitId?: string, positionId?: string) {
  let query = supabase
    .from('employees')
    .select(`
      *,
      position:positions(name, code),
      unit:units(name, code)
    `)
    .order('full_name');

  if (unitId) {
    query = query.eq('unit_id', unitId);
  }

  if (positionId) {
    query = query.eq('position_id', positionId);
  }

  return handleSupabaseError<(Employee & { 
    position: { name: string; code: string } | null;
    unit: { name: string; code: string } | null;
  })[]>(query);
}

export async function getEmployeeById(id: string) {
  return handleSupabaseError<Employee>(
    supabase.from('employees').select('*').eq('id', id).single(),
  );
}

export async function getEmployeeByClerkId(clerkUserId: string) {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('clerk_user_id', clerkUserId)
    .single();

  if (error) {
    return { data: null, error, success: false };
  }

  return { data, error: null, success: true };
}

export async function createEmployee(data: Partial<Employee>) {
  return handleSupabaseError<Employee>(
    supabase.from('employees').insert(data).select().single(),
  );
}

export async function updateEmployee(id: string, data: Partial<Employee>) {
  return handleSupabaseError<Employee>(
    supabase.from('employees').update(data).eq('id', id).select().single(),
  );
}

export async function deleteEmployee(id: string) {
  return handleSupabaseError(
    supabase.from('employees').delete().eq('id', id),
  );
}

export async function searchEmployees(query: string) {
  return handleSupabaseError<Employee[]>(
    supabase
      .from('employees')
      .select('*')
      .or(`full_name.ilike.%${query}%,nip.ilike.%${query}%,email.ilike.%${query}%`)
      .limit(20),
  );
}

// ============================================
// RPJMD CASCADE STRUCTURE OPERATIONS
// ============================================
// Based on hcdp.xlsx template:
// Vision → Mission → Goal → Target → Indicator → Strategy → OPD Assignment → Position Assignment
// ============================================

// Level 1: Vision Operations
export async function getRPJMDVisions(status?: string) {
  try {
    // Get all visions first
    let query = supabase
      .from('rpjmd_visions')
      .select('*')
      .order('rpjmd_period', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data: visions, error } = await query;

    if (error) {
      return handleSupabaseError(Promise.resolve({ data: null, error }));
    }

    if (!visions || visions.length === 0) {
      return { data: [], error: null, success: true };
    }

    // Get all missions for these visions
    const visionIds = visions.map(v => v.id);
    const { data: missions } = await supabase
      .from('rpjmd_missions')
      .select('*')
      .in('vision_id', visionIds)
      .order('mission_number', { ascending: true });

    // Get all strategies for these missions
    const missionIds = missions?.map(m => m.id) || [];
    const { data: strategies } = await supabase
      .from('rpjmd_strategies')
      .select('*')
      .in('mission_id', missionIds)
      .order('strategy_number', { ascending: true });

    // Get all goals for these strategies
    const strategyIds = strategies?.map(s => s.id) || [];
    const { data: goals } = await supabase
      .from('rpjmd_goals')
      .select('*')
      .in('strategy_id', strategyIds)
      .order('goal_number', { ascending: true });

    // Get all targets for these goals
    const goalIds = goals?.map(g => g.id) || [];
    const { data: targets } = await supabase
      .from('rpjmd_targets')
      .select('*')
      .in('goal_id', goalIds)
      .order('target_number', { ascending: true });

    // Get all policy directions for these targets
    const targetIds = targets?.map(t => t.id) || [];
    const { data: policyDirections } = await supabase
      .from('rpjmd_policy_directions')
      .select('*')
      .in('target_id', targetIds)
      .order('policy_number', { ascending: true });

    // Get all OPD assignments for these policy directions
    const policyDirectionIds = policyDirections?.map(pd => pd.id) || [];
    const { data: opdAssignments } = await supabase
      .from('rpjmd_opd_assignments')
      .select('*')
      .in('policy_direction_id', policyDirectionIds)
      .order('priority', { ascending: true });

    // Get all position assignments for these OPD assignments
    const opdAssignmentIds = opdAssignments?.map(opd => opd.id) || [];
    const { data: positionAssignments } = await supabase
      .from('rpjmd_position_assignments')
      .select('*')
      .in('opd_assignment_id', opdAssignmentIds)
      .order('position_name');

    // Manually build the nested structure
    const visionsWithDetails = visions.map(vision => ({
      ...vision,
      missions: missions
        ?.filter(m => m.vision_id === vision.id)
        .map(mission => ({
          ...mission,
          strategies: strategies
            ?.filter(s => s.mission_id === mission.id)
            .map(strategy => ({
              ...strategy,
              goals: goals
                ?.filter(g => g.strategy_id === strategy.id)
                .map(goal => ({
                  ...goal,
                  targets: targets
                    ?.filter(t => t.goal_id === goal.id)
                    .map(target => ({
                      ...target,
                      policy_directions: policyDirections
                        ?.filter(pd => pd.target_id === target.id)
                        .map(pd => ({
                          ...pd,
                          opd_assignments: opdAssignments
                            ?.filter(opd => opd.policy_direction_id === pd.id)
                            .map(opd => ({
                              ...opd,
                              position_assignments: positionAssignments?.filter(pa => pa.opd_assignment_id === opd.id) || []
                            })) || []
                        })) || []
                    })) || []
                })) || []
            })) || []
        })) || []
    }));

    return {
      data: visionsWithDetails,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Terjadi kesalahan',
      success: false,
    };
  }
}

export async function getRPJMDVisionById(id: string) {
  return handleSupabaseError<RPJMDVision>(
    supabase.from('rpjmd_visions').select('*').eq('id', id).single(),
  );
}

export async function createRPJMDVision(data: Partial<RPJMDVision>) {
  return handleSupabaseError<RPJMDVision>(
    supabase.from('rpjmd_visions').insert(data).select().single(),
  );
}

export async function updateRPJMDVision(id: string, data: Partial<RPJMDVision>) {
  return handleSupabaseError<RPJMDVision>(
    supabase.from('rpjmd_visions').update(data).eq('id', id).select().single(),
  );
}

export async function deleteRPJMDVision(id: string) {
  return handleSupabaseError(
    supabase.from('rpjmd_visions').delete().eq('id', id),
  );
}

// Level 2: Mission Operations
export async function getRPJMDMissions(visionId?: string, status?: string) {
  try {
    let query = supabase
      .from('rpjmd_missions')
      .select('*')
      .order('mission_number', { ascending: true });

    if (visionId) {
      query = query.eq('vision_id', visionId);
    }

    if (status) {
      query = query.eq('status', status);
    }

    const { data: missions, error } = await query;

    if (error) {
      return handleSupabaseError(Promise.resolve({ data: null, error }));
    }

    if (!missions || missions.length === 0) {
      return { data: [], error: null, success: true };
    }

    // Get strategies for these missions
    const missionIds = missions.map(m => m.id);
    const { data: strategies } = await supabase
      .from('rpjmd_strategies')
      .select('*')
      .in('mission_id', missionIds)
      .order('strategy_number', { ascending: true });

    // Get goals for these strategies
    const strategyIds = strategies?.map(s => s.id) || [];
    const { data: goals } = await supabase
      .from('rpjmd_goals')
      .select('*')
      .in('strategy_id', strategyIds)
      .order('goal_number', { ascending: true });

    // Build nested structure
    const missionsWithDetails = missions.map(mission => ({
      ...mission,
      strategies: strategies
        ?.filter(s => s.mission_id === mission.id)
        .map(strategy => ({
          ...strategy,
          goals: goals?.filter(g => g.strategy_id === strategy.id) || []
        })) || []
    }));

    return {
      data: missionsWithDetails,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Terjadi kesalahan',
      success: false,
    };
  }
}

export async function getRPJMDMissionById(id: string) {
  return handleSupabaseError<RPJMDMission>(
    supabase.from('rpjmd_missions').select('*').eq('id', id).single(),
  );
}

export async function createRPJMDMission(data: Partial<RPJMDMission>) {
  return handleSupabaseError<RPJMDMission>(
    supabase.from('rpjmd_missions').insert(data).select().single(),
  );
}

export async function updateRPJMDMission(id: string, data: Partial<RPJMDMission>) {
  return handleSupabaseError<RPJMDMission>(
    supabase.from('rpjmd_missions').update(data).eq('id', id).select().single(),
  );
}

export async function deleteRPJMDMission(id: string) {
  return handleSupabaseError(
    supabase.from('rpjmd_missions').delete().eq('id', id),
  );
}

// Level 4: Goal Operations (Tujuan)
export async function getRPJMDGoals(strategyId?: string, status?: string) {
  try {
    let query = supabase
      .from('rpjmd_goals')
      .select('*')
      .order('goal_number', { ascending: true });

    if (strategyId) {
      query = query.eq('strategy_id', strategyId);
    }

    if (status) {
      query = query.eq('status', status);
    }

    const { data: goals, error } = await query;

    if (error) {
      return handleSupabaseError(Promise.resolve({ data: null, error }));
    }

    if (!goals || goals.length === 0) {
      return { data: [], error: null, success: true };
    }

    // Get targets for these goals
    const goalIds = goals.map(g => g.id);
    const { data: targets } = await supabase
      .from('rpjmd_targets')
      .select('*')
      .in('goal_id', goalIds)
      .order('target_number', { ascending: true });

    // Get policy directions for these targets
    const targetIds = targets?.map(t => t.id) || [];
    const { data: policyDirections } = await supabase
      .from('rpjmd_policy_directions')
      .select('*')
      .in('target_id', targetIds)
      .order('policy_number', { ascending: true });

    // Build nested structure
    const goalsWithDetails = goals.map(goal => ({
      ...goal,
      targets: targets
        ?.filter(t => t.goal_id === goal.id)
        .map(target => ({
          ...target,
          policy_directions: policyDirections?.filter(pd => pd.target_id === target.id) || []
        })) || []
    }));

    return {
      data: goalsWithDetails,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Terjadi kesalahan',
      success: false,
    };
  }
}

export async function getRPJMDGoalById(id: string) {
  return handleSupabaseError<RPJMDGoal>(
    supabase.from('rpjmd_goals').select('*').eq('id', id).single(),
  );
}

export async function createRPJMDGoal(data: Partial<RPJMDGoal>) {
  return handleSupabaseError<RPJMDGoal>(
    supabase.from('rpjmd_goals').insert(data).select().single(),
  );
}

export async function updateRPJMDGoal(id: string, data: Partial<RPJMDGoal>) {
  return handleSupabaseError<RPJMDGoal>(
    supabase.from('rpjmd_goals').update(data).eq('id', id).select().single(),
  );
}

export async function deleteRPJMDGoal(id: string) {
  return handleSupabaseError(
    supabase.from('rpjmd_goals').delete().eq('id', id),
  );
}

// Level 4: Goal Indicator Operations
export async function getRPJMDGoalIndicators(goalId?: string) {
  let query = supabase
    .from('rpjmd_goal_indicators')
    .select('*')
    .order('indicator_name');

  if (goalId) {
    query = query.eq('goal_id', goalId);
  }

  return handleSupabaseError<RPJMDGoalIndicator[]>(query);
}

export async function createRPJMDGoalIndicator(data: Partial<RPJMDGoalIndicator>) {
  return handleSupabaseError<RPJMDGoalIndicator>(
    supabase.from('rpjmd_goal_indicators').insert(data).select().single(),
  );
}

export async function updateRPJMDGoalIndicator(id: string, data: Partial<RPJMDGoalIndicator>) {
  return handleSupabaseError<RPJMDGoalIndicator>(
    supabase.from('rpjmd_goal_indicators').update(data).eq('id', id).select().single(),
  );
}

export async function deleteRPJMDGoalIndicator(id: string) {
  return handleSupabaseError(
    supabase.from('rpjmd_goal_indicators').delete().eq('id', id),
  );
}

// Level 5: Target Operations (Sasaran)
export async function getRPJMDTargetsNew(goalId?: string, status?: string) {
  try {
    let query = supabase
      .from('rpjmd_targets')
      .select('*')
      .order('target_number', { ascending: true });

    if (goalId) {
      query = query.eq('goal_id', goalId);
    }

    if (status) {
      query = query.eq('status', status);
    }

    const { data: targets, error } = await query;

    if (error) {
      return handleSupabaseError(Promise.resolve({ data: null, error }));
    }

    if (!targets || targets.length === 0) {
      return { data: [], error: null, success: true };
    }

    // Get policy directions for these targets
    const targetIds = targets.map(t => t.id);
    const { data: policyDirections } = await supabase
      .from('rpjmd_policy_directions')
      .select('*')
      .in('target_id', targetIds)
      .order('policy_number', { ascending: true });

    // Build nested structure
    const targetsWithDetails = targets.map(target => ({
      ...target,
      policy_directions: policyDirections?.filter(pd => pd.target_id === target.id) || []
    }));

    return {
      data: targetsWithDetails,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Terjadi kesalahan',
      success: false,
    };
  }
}

export async function getRPJMDTargetByIdNew(id: string) {
  return handleSupabaseError<RPJMDTarget>(
    supabase.from('rpjmd_targets').select('*').eq('id', id).single(),
  );
}

export async function createRPJMDTargetNew(data: Partial<RPJMDTarget>) {
  return handleSupabaseError<RPJMDTarget>(
    supabase.from('rpjmd_targets').insert(data).select().single(),
  );
}

export async function updateRPJMDTargetNew(id: string, data: Partial<RPJMDTarget>) {
  return handleSupabaseError<RPJMDTarget>(
    supabase.from('rpjmd_targets').update(data).eq('id', id).select().single(),
  );
}

export async function deleteRPJMDTargetNew(id: string) {
  return handleSupabaseError(
    supabase.from('rpjmd_targets').delete().eq('id', id),
  );
}

// Level 6: Policy Direction Operations (Arah Kebijakan)
export async function getRPJMDPolicyDirections(targetId?: string) {
  try {
    let query = supabase
      .from('rpjmd_policy_directions')
      .select('*')
      .order('policy_number', { ascending: true });

    if (targetId) {
      query = query.eq('target_id', targetId);
    }

    const { data: policyDirections, error } = await query;

    if (error) {
      return handleSupabaseError(Promise.resolve({ data: null, error }));
    }

    if (!policyDirections || policyDirections.length === 0) {
      return { data: [], error: null, success: true };
    }

    // Get OPD assignments for these policy directions
    const policyDirectionIds = policyDirections.map(pd => pd.id);
    const { data: opdAssignments } = await supabase
      .from('rpjmd_opd_assignments')
      .select('*')
      .in('policy_direction_id', policyDirectionIds)
      .order('priority', { ascending: true });

    // Get position assignments for these OPD assignments
    const opdAssignmentIds = opdAssignments?.map(opd => opd.id) || [];
    const { data: positionAssignments } = await supabase
      .from('rpjmd_position_assignments')
      .select('*')
      .in('opd_assignment_id', opdAssignmentIds)
      .order('position_name');

    // Build nested structure
    const policyDirectionsWithDetails = policyDirections.map(pd => ({
      ...pd,
      opd_assignments: opdAssignments
        ?.filter(opd => opd.policy_direction_id === pd.id)
        .map(opd => ({
          ...opd,
          position_assignments: positionAssignments?.filter(pa => pa.opd_assignment_id === opd.id) || []
        })) || []
    }));

    return {
      data: policyDirectionsWithDetails,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Terjadi kesalahan',
      success: false,
    };
  }
}

export async function createRPJMDPolicyDirection(data: Partial<RPJMDPolicyDirection>) {
  return handleSupabaseError<RPJMDPolicyDirection>(
    supabase.from('rpjmd_policy_directions').insert(data).select().single(),
  );
}

export async function updateRPJMDPolicyDirection(id: string, data: Partial<RPJMDPolicyDirection>) {
  return handleSupabaseError<RPJMDPolicyDirection>(
    supabase.from('rpjmd_policy_directions').update(data).eq('id', id).select().single(),
  );
}

export async function deleteRPJMDPolicyDirection(id: string) {
  return handleSupabaseError(
    supabase.from('rpjmd_policy_directions').delete().eq('id', id),
  );
}

// Level 7: OPD Assignment Operations
export async function getRPJMDOPDAssignments(policyDirectionId?: string) {
  try {
    let query = supabase
      .from('rpjmd_opd_assignments')
      .select('*')
      .order('priority', { ascending: true });

    if (policyDirectionId) {
      query = query.eq('policy_direction_id', policyDirectionId);
    }

    const { data: opdAssignments, error } = await query;

    if (error) {
      return handleSupabaseError(Promise.resolve({ data: null, error }));
    }

    if (!opdAssignments || opdAssignments.length === 0) {
      return { data: [], error: null, success: true };
    }

    // Get position assignments for these OPD assignments
    const opdAssignmentIds = opdAssignments.map(opd => opd.id);
    const { data: positionAssignments } = await supabase
      .from('rpjmd_position_assignments')
      .select('*')
      .in('opd_assignment_id', opdAssignmentIds)
      .order('position_name');

    // Build nested structure
    const opdAssignmentsWithDetails = opdAssignments.map(opd => ({
      ...opd,
      position_assignments: positionAssignments?.filter(pa => pa.opd_assignment_id === opd.id) || []
    }));

    return {
      data: opdAssignmentsWithDetails,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Terjadi kesalahan',
      success: false,
    };
  }
}

export async function createRPJMDOPDAssignment(data: Partial<RPJMDOPDAssignment>) {
  return handleSupabaseError<RPJMDOPDAssignment>(
    supabase.from('rpjmd_opd_assignments').insert(data).select().single(),
  );
}

export async function updateRPJMDOPDAssignment(id: string, data: Partial<RPJMDOPDAssignment>) {
  return handleSupabaseError<RPJMDOPDAssignment>(
    supabase.from('rpjmd_opd_assignments').update(data).eq('id', id).select().single(),
  );
}

export async function deleteRPJMDOPDAssignment(id: string) {
  return handleSupabaseError(
    supabase.from('rpjmd_opd_assignments').delete().eq('id', id),
  );
}

// Level 8: Position Assignment Operations
export async function getRPJMDPositionAssignments(opdAssignmentId?: string) {
  let query = supabase
    .from('rpjmd_position_assignments')
    .select('*')
    .order('position_name');

  if (opdAssignmentId) {
    query = query.eq('opd_assignment_id', opdAssignmentId);
  }

  return handleSupabaseError<RPJMDPositionAssignment[]>(query);
}

export async function createRPJMDPositionAssignment(data: Partial<RPJMDPositionAssignment>) {
  return handleSupabaseError<RPJMDPositionAssignment>(
    supabase.from('rpjmd_position_assignments').insert(data).select().single(),
  );
}

export async function updateRPJMDPositionAssignment(id: string, data: Partial<RPJMDPositionAssignment>) {
  return handleSupabaseError<RPJMDPositionAssignment>(
    supabase.from('rpjmd_position_assignments').update(data).eq('id', id).select().single(),
  );
}

export async function deleteRPJMDPositionAssignment(id: string) {
  return handleSupabaseError(
    supabase.from('rpjmd_position_assignments').delete().eq('id', id),
  );
}

// ============================================
// PROGRAM PRIORITAS CASCADE OPERATIONS
// ============================================

// Level 1: Outcome Operations
export async function getProgramPrioritasOutcomes(targetId?: string) {
  try {
    let query = supabase
      .from('program_prioritas_outcomes')
      .select('*')
      .order('outcome_number', { ascending: true });

    if (targetId) {
      query = query.eq('rpjmd_target_id', targetId);
    }

    const { data: outcomes, error } = await query;

    if (error) {
      return handleSupabaseError(Promise.resolve({ data: null, error }));
    }

    if (!outcomes || outcomes.length === 0) {
      return { data: [], error: null, success: true };
    }

    // Get indicators for these outcomes
    const outcomeIds = outcomes.map(o => o.id);
    const { data: indicators } = await supabase
      .from('program_prioritas_indicators')
      .select('*')
      .in('outcome_id', outcomeIds)
      .order('indicator_number', { ascending: true });

    // Get program-indicator relationships
    const indicatorIds = indicators?.map(i => i.id) || [];
    const { data: programIndicators } = await supabase
      .from('program_prioritas_program_indicators')
      .select('*')
      .in('indicator_id', indicatorIds);

    // Get programs
    const programIds = programIndicators?.map(pi => pi.program_id) || [];
    const { data: programs } = await supabase
      .from('program_prioritas_programs')
      .select(`
        *,
        lead_opd:rpjmd_opd_assignments!inner (
          opd_name
        )
      `)
      .in('id', programIds)
      .order('program_name');

    // Get notes for these programs
    const { data: notes } = await supabase
      .from('program_prioritas_notes')
      .select('*')
      .in('program_id', programIds)
      .order('note_number', { ascending: true });

    // Build nested structure
    const outcomesWithDetails = outcomes.map(outcome => ({
      ...outcome,
      indicators: indicators
        ?.filter(i => i.outcome_id === outcome.id)
        .map(indicator => {
          // Find programs linked to this indicator
          const linkedProgramIds = programIndicators
            ?.filter(pi => pi.indicator_id === indicator.id)
            .map(pi => pi.program_id) || [];
          
          return {
            ...indicator,
            programs: programs
              ?.filter(p => linkedProgramIds.includes(p.id))
              .map(program => ({
                ...program,
                lead_opd_name: (program.lead_opd as any)?.[0]?.opd_name || null,
                notes: notes?.filter(n => n.program_id === program.id) || []
              })) || []
          };
        }) || []
    }));

    return {
      data: outcomesWithDetails,
      error: null,
      success: true,
    };
  } catch (error) {
    console.error('getProgramPrioritasOutcomes error:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Terjadi kesalahan',
      success: false,
    };
  }
}

export async function createProgramPrioritasOutcome(data: Partial<ProgramPrioritasOutcome>) {
  return handleSupabaseError<ProgramPrioritasOutcome>(
    supabase.from('program_prioritas_outcomes').insert(data).select().single(),
  );
}

export async function updateProgramPrioritasOutcome(id: string, data: Partial<ProgramPrioritasOutcome>) {
  return handleSupabaseError<ProgramPrioritasOutcome>(
    supabase.from('program_prioritas_outcomes').update(data).eq('id', id).select().single(),
  );
}

export async function deleteProgramPrioritasOutcome(id: string) {
  return handleSupabaseError(
    supabase.from('program_prioritas_outcomes').delete().eq('id', id),
  );
}

// Level 2: Indicator Operations
export async function getProgramPrioritasIndicators(outcomeId?: string) {
  let query = supabase
    .from('program_prioritas_indicators')
    .select('*')
    .order('indicator_number', { ascending: true });

  if (outcomeId) {
    query = query.eq('outcome_id', outcomeId);
  }

  return handleSupabaseError<ProgramPrioritasIndicator[]>(query);
}

export async function createProgramPrioritasIndicator(data: Partial<ProgramPrioritasIndicator>) {
  return handleSupabaseError<ProgramPrioritasIndicator>(
    supabase.from('program_prioritas_indicators').insert(data).select().single(),
  );
}

export async function updateProgramPrioritasIndicator(id: string, data: Partial<ProgramPrioritasIndicator>) {
  return handleSupabaseError<ProgramPrioritasIndicator>(
    supabase.from('program_prioritas_indicators').update(data).eq('id', id).select().single(),
  );
}

export async function deleteProgramPrioritasIndicator(id: string) {
  return handleSupabaseError(
    supabase.from('program_prioritas_indicators').delete().eq('id', id),
  );
}

// Level 3: Program Operations
export async function getProgramPrioritasPrograms(indicatorId?: string) {
  let query = supabase
    .from('program_prioritas_programs')
    .select(`
      *,
      lead_opd:rpjmd_opd_assignments!left (
        id,
        opd_name,
        opd_code
      ),
      support_opd_ids,
      indicators:program_prioritas_program_indicators!left (
        indicator_id,
        indicator:program_prioritas_indicators (
          id,
          indicator_name
        )
      )
    `)
    .order('program_name', { ascending: true });

  if (indicatorId) {
    // If indicatorId is provided, get programs linked to this indicator
    const { data: programIndicators } = await supabase
      .from('program_prioritas_program_indicators')
      .select('program_id')
      .eq('indicator_id', indicatorId);

    const programIds = programIndicators?.map(pi => pi.program_id) || [];
    if (programIds.length > 0) {
      query = query.in('id', programIds);
    } else {
      // No programs linked to this indicator
      return { data: [], error: null, success: true };
    }
  }

  return handleSupabaseError<ProgramPrioritasProgram[]>(query);
}

export async function createProgramPrioritasProgram(data: Partial<ProgramPrioritasProgram> & { indicator_ids?: string[] }) {
  const { indicator_ids, ...programData } = data;

  // Convert empty strings to null for date fields
  const cleanedData: any = { ...programData };
  if (cleanedData.timeline_start === '') cleanedData.timeline_start = null;
  if (cleanedData.timeline_end === '') cleanedData.timeline_end = null;

  // Create the program
  const result = await supabase
    .from('program_prioritas_programs')
    .insert(cleanedData)
    .select()
    .single();

  if (result.error) {
    return handleSupabaseError<ProgramPrioritasProgram>(Promise.resolve(result));
  }

  // Create program-indicator relationships
  if (indicator_ids && indicator_ids.length > 0 && result.data) {
    const relationships = indicator_ids.map(indicator_id => ({
      program_id: result.data!.id,
      indicator_id,
    }));

    await supabase
      .from('program_prioritas_program_indicators')
      .insert(relationships);
  }

  return handleSupabaseError<ProgramPrioritasProgram>(
    Promise.resolve({ data: result.data, error: null })
  );
}

export async function updateProgramPrioritasProgram(
  id: string,
  data: Partial<ProgramPrioritasProgram> & { indicator_ids?: string[] }
) {
  const { indicator_ids, ...programData } = data;

  // Convert empty strings to null for date fields
  const cleanedData: any = { ...programData };
  if (cleanedData.timeline_start === '') cleanedData.timeline_start = null;
  if (cleanedData.timeline_end === '') cleanedData.timeline_end = null;

  // Update the program
  const result = await supabase
    .from('program_prioritas_programs')
    .update(cleanedData)
    .eq('id', id)
    .select()
    .single();

  if (result.error) {
    return handleSupabaseError<ProgramPrioritasProgram>(Promise.resolve(result));
  }

  // Update program-indicator relationships if provided
  if (indicator_ids !== undefined && result.data) {
    // Delete existing relationships
    await supabase
      .from('program_prioritas_program_indicators')
      .delete()
      .eq('program_id', id);

    // Create new relationships
    if (indicator_ids.length > 0) {
      const relationships = indicator_ids.map(indicator_id => ({
        program_id: id,
        indicator_id,
      }));

      await supabase
        .from('program_prioritas_program_indicators')
        .insert(relationships);
    }
  }

  return handleSupabaseError<ProgramPrioritasProgram>(
    Promise.resolve({ data: result.data, error: null })
  );
}

export async function deleteProgramPrioritasProgram(id: string) {
  return handleSupabaseError(
    supabase.from('program_prioritas_programs').delete().eq('id', id),
  );
}

// Level 4: Note Operations
export async function getProgramPrioritasNotes(programId?: string) {
  let query = supabase
    .from('program_prioritas_notes')
    .select('*')
    .order('note_number', { ascending: true });

  if (programId) {
    query = query.eq('program_id', programId);
  }

  return handleSupabaseError<ProgramPrioritasNote[]>(query);
}

export async function createProgramPrioritasNote(data: Partial<ProgramPrioritasNote>) {
  return handleSupabaseError<ProgramPrioritasNote>(
    supabase.from('program_prioritas_notes').insert(data).select().single(),
  );
}

export async function updateProgramPrioritasNote(id: string, data: Partial<ProgramPrioritasNote>) {
  return handleSupabaseError<ProgramPrioritasNote>(
    supabase.from('program_prioritas_notes').update(data).eq('id', id).select().single(),
  );
}

export async function deleteProgramPrioritasNote(id: string) {
  return handleSupabaseError(
    supabase.from('program_prioritas_notes').delete().eq('id', id),
  );
}

// Level 6: Target Indicator Operations
export async function getRPJMDTargetIndicators(targetId?: string) {
  let query = supabase
    .from('rpjmd_target_indicators')
    .select('*')
    .order('indicator_name');

  if (targetId) {
    query = query.eq('target_id', targetId);
  }

  return handleSupabaseError<RPJMDTargetIndicator[]>(query);
}

export async function createRPJMDTargetIndicator(data: Partial<RPJMDTargetIndicator>) {
  return handleSupabaseError<RPJMDTargetIndicator>(
    supabase.from('rpjmd_target_indicators').insert(data).select().single(),
  );
}

export async function updateRPJMDTargetIndicator(id: string, data: Partial<RPJMDTargetIndicator>) {
  return handleSupabaseError<RPJMDTargetIndicator>(
    supabase.from('rpjmd_target_indicators').update(data).eq('id', id).select().single(),
  );
}

export async function deleteRPJMDTargetIndicator(id: string) {
  return handleSupabaseError(
    supabase.from('rpjmd_target_indicators').delete().eq('id', id),
  );
}

// Level 3: Strategy Operations (Strategi)
export async function getRPJMDStrategies(missionId?: string) {
  try {
    let query = supabase
      .from('rpjmd_strategies')
      .select('*')
      .order('strategy_number', { ascending: true });

    if (missionId) {
      query = query.eq('mission_id', missionId);
    }

    const { data: strategies, error } = await query;

    if (error) {
      return handleSupabaseError(Promise.resolve({ data: null, error }));
    }

    if (!strategies || strategies.length === 0) {
      return { data: [], error: null, success: true };
    }

    // Get goals for these strategies
    const strategyIds = strategies.map(s => s.id);
    const { data: goals } = await supabase
      .from('rpjmd_goals')
      .select('*')
      .in('strategy_id', strategyIds)
      .order('goal_number', { ascending: true });

    // Build nested structure
    const strategiesWithDetails = strategies.map(strategy => ({
      ...strategy,
      goals: goals?.filter(g => g.strategy_id === strategy.id) || []
    }));

    return {
      data: strategiesWithDetails,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Terjadi kesalahan',
      success: false,
    };
  }
}

export async function getRPJMDStrategyById(id: string) {
  return handleSupabaseError<RPJMDStrategy>(
    supabase.from('rpjmd_strategies').select('*').eq('id', id).single(),
  );
}

export async function createRPJMDStrategy(data: Partial<RPJMDStrategy>) {
  return handleSupabaseError<RPJMDStrategy>(
    supabase.from('rpjmd_strategies').insert(data).select().single(),
  );
}

export async function updateRPJMDStrategy(id: string, data: Partial<RPJMDStrategy>) {
  return handleSupabaseError<RPJMDStrategy>(
    supabase.from('rpjmd_strategies').update(data).eq('id', id).select().single(),
  );
}

export async function deleteRPJMDStrategy(id: string) {
  return handleSupabaseError(
    supabase.from('rpjmd_strategies').delete().eq('id', id),
  );
}

// Legacy RPJMD Target Operations (for backward compatibility)
// ============================================

export async function getRPJMDTargets(status?: string) {
  let query = supabase
    .from('rpjmd_targets')
    .select(`
      *,
      unit:units(name, code)
    `)
    .order('target_year', { ascending: false })
    .order('code');

  if (status) {
    query = query.eq('status', status);
  }

  return handleSupabaseError<(RPJMDTarget & { unit: { name: string; code: string } | null })[]>(query);
}

export async function getRPJMDTargetById(id: string) {
  return handleSupabaseError<RPJMDTarget>(
    supabase.from('rpjmd_targets').select('*').eq('id', id).single(),
  );
}

export async function createRPJMDTarget(data: Partial<RPJMDTarget>) {
  return handleSupabaseError<RPJMDTarget>(
    supabase.from('rpjmd_targets').insert(data).select().single(),
  );
}

export async function updateRPJMDTarget(id: string, data: Partial<RPJMDTarget>) {
  return handleSupabaseError<RPJMDTarget>(
    supabase.from('rpjmd_targets').update(data).eq('id', id).select().single(),
  );
}

export async function deleteRPJMDTarget(id: string) {
  return handleSupabaseError(
    supabase.from('rpjmd_targets').delete().eq('id', id),
  );
}

// ============================================
// IKU OPERATIONS
// ============================================

export async function getIKUs(filters?: {
  positionId?: string;
  unitId?: string;
  rpjmdTargetId?: string;
  status?: string;
}) {
  let query = supabase
    .from('iku')
    .select(`
      *,
      rpjmd_target:rpjmd_targets(name, code),
      position:positions(name, code),
      unit:units(name, code)
    `)
    .order('code');

  if (filters?.positionId) {
    query = query.eq('position_id', filters.positionId);
  }

  if (filters?.unitId) {
    query = query.eq('unit_id', filters.unitId);
  }

  if (filters?.rpjmdTargetId) {
    query = query.eq('rpjmd_target_id', filters.rpjmdTargetId);
  }

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }

  return handleSupabaseError<(IKU & {
    rpjmd_target: { name: string; code: string } | null;
    position: { name: string; code: string } | null;
    unit: { name: string; code: string } | null;
  })[]>(query);
}

export async function getIKUById(id: string) {
  return handleSupabaseError<IKU>(
    supabase.from('iku').select('*').eq('id', id).single(),
  );
}

export async function createIKU(data: Partial<IKU>) {
  return handleSupabaseError<IKU>(
    supabase.from('iku').insert(data).select().single(),
  );
}

export async function updateIKU(id: string, data: Partial<IKU>) {
  return handleSupabaseError<IKU>(
    supabase.from('iku').update(data).eq('id', id).select().single(),
  );
}

export async function deleteIKU(id: string) {
  return handleSupabaseError(
    supabase.from('iku').delete().eq('id', id),
  );
}

// ============================================
// COMPETENCY OPERATIONS
// ============================================

export async function getCompetencyDictionary(filters?: {
  competencyType?: string;
  isActive?: boolean;
}) {
  let query = supabase
    .from('competency_dictionary')
    .select('*')
    .order('competency_type')
    .order('code');

  if (filters?.competencyType) {
    query = query.eq('competency_type', filters.competencyType);
  }

  if (filters?.isActive !== undefined) {
    query = query.eq('is_active', filters.isActive);
  }

  return handleSupabaseError<CompetencyDictionary[]>(query);
}

export async function getCompetencyById(id: string) {
  return handleSupabaseError<CompetencyDictionary>(
    supabase.from('competency_dictionary').select('*').eq('id', id).single(),
  );
}

export async function createCompetency(data: Partial<CompetencyDictionary>) {
  return handleSupabaseError<CompetencyDictionary>(
    supabase.from('competency_dictionary').insert(data).select().single(),
  );
}

export async function updateCompetency(id: string, data: Partial<CompetencyDictionary>) {
  return handleSupabaseError<CompetencyDictionary>(
    supabase.from('competency_dictionary').update(data).eq('id', id).select().single(),
  );
}

export async function deleteCompetency(id: string) {
  return handleSupabaseError(
    supabase.from('competency_dictionary').delete().eq('id', id),
  );
}

// ============================================
// POSITION COMPETENCY STANDARD OPERATIONS
// ============================================

export async function getPositionCompetencyStandards(positionId: string) {
  return handleSupabaseError<PositionCompetencyStandard[]>(
    supabase
      .from('position_competency_standards')
      .select(`
        *,
        competency:competency_dictionary(name, competency_type)
      `)
      .eq('position_id', positionId),
  );
}

export async function createPositionCompetencyStandard(data: Partial<PositionCompetencyStandard>) {
  return handleSupabaseError<PositionCompetencyStandard>(
    supabase.from('position_competency_standards').insert(data).select().single(),
  );
}

export async function updatePositionCompetencyStandard(id: string, data: Partial<PositionCompetencyStandard>) {
  return handleSupabaseError<PositionCompetencyStandard>(
    supabase.from('position_competency_standards').update(data).eq('id', id).select().single(),
  );
}

export async function deletePositionCompetencyStandard(id: string) {
  return handleSupabaseError(
    supabase.from('position_competency_standards').delete().eq('id', id),
  );
}

// ============================================
// EMPLOYEE COMPETENCY OPERATIONS
// ============================================

export async function getEmployeeCompetencies(employeeId: string) {
  return handleSupabaseError<EmployeeCompetency[]>(
    supabase
      .from('employee_competencies')
      .select(`
        *,
        competency:competency_dictionary(name, competency_type)
      `)
      .eq('employee_id', employeeId),
  );
}

export async function createEmployeeCompetency(data: Partial<EmployeeCompetency>) {
  return handleSupabaseError<EmployeeCompetency>(
    supabase.from('employee_competencies').insert(data).select().single(),
  );
}

export async function updateEmployeeCompetency(id: string, data: Partial<EmployeeCompetency>) {
  return handleSupabaseError<EmployeeCompetency>(
    supabase.from('employee_competencies').update(data).eq('id', id).select().single(),
  );
}

export async function deleteEmployeeCompetency(id: string) {
  return handleSupabaseError(
    supabase.from('employee_competencies').delete().eq('id', id),
  );
}

// ============================================
// GAP ANALYSIS OPERATIONS
// ============================================

export async function getGapAnalysis(filters?: {
  employeeId?: string;
  competencyType?: string;
  priority?: string;
  status?: string;
}) {
  let query = supabase
    .from('gap_analysis')
    .select(`
      *,
      employee:employees(full_name, nip, position_id),
      competency:competency_dictionary(name, competency_type),
      position:positions(name)
    `)
    .order('priority')
    .order('created_at', { ascending: false });

  if (filters?.employeeId) {
    query = query.eq('employee_id', filters.employeeId);
  }

  if (filters?.competencyType) {
    query = query.eq('competency_type', filters.competencyType);
  }

  if (filters?.priority) {
    query = query.eq('priority', filters.priority);
  }

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }

  return handleSupabaseError<(GapAnalysis & {
    employee: { full_name: string; nip: string; position_id: string | null };
    competency: { name: string; competency_type: string };
    position: { name: string } | null;
  })[]>(query);
}

export async function getGapAnalysisByEmployee(employeeId: string) {
  return handleSupabaseError<GapAnalysis[]>(
    supabase
      .from('gap_analysis')
      .select(`
        *,
        competency:competency_dictionary(name, competency_type)
      `)
      .eq('employee_id', employeeId)
      .order('priority')
      .order('competency_type'),
  );
}

export async function createGapAnalysis(data: Partial<GapAnalysis>) {
  return handleSupabaseError<GapAnalysis>(
    supabase.from('gap_analysis').insert(data).select().single(),
  );
}

export async function updateGapAnalysis(id: string, data: Partial<GapAnalysis>) {
  return handleSupabaseError<GapAnalysis>(
    supabase.from('gap_analysis').update(data).eq('id', id).select().single(),
  );
}

export async function deleteGapAnalysis(id: string) {
  return handleSupabaseError(
    supabase.from('gap_analysis').delete().eq('id', id),
  );
}

// ============================================
// TRAINING PROGRAM OPERATIONS
// ============================================

export async function getTrainingPrograms(filters?: {
  programType?: string;
  isActive?: boolean;
}) {
  let query = supabase
    .from('training_programs')
    .select('*')
    .order('program_type')
    .order('name');

  if (filters?.programType) {
    query = query.eq('program_type', filters.programType);
  }

  if (filters?.isActive !== undefined) {
    query = query.eq('is_active', filters.isActive);
  }

  return handleSupabaseError<TrainingProgram[]>(query);
}

export async function getTrainingProgramById(id: string) {
  return handleSupabaseError<TrainingProgram>(
    supabase.from('training_programs').select('*').eq('id', id).single(),
  );
}

export async function createTrainingProgram(data: Partial<TrainingProgram>) {
  return handleSupabaseError<TrainingProgram>(
    supabase.from('training_programs').insert(data).select().single(),
  );
}

export async function updateTrainingProgram(id: string, data: Partial<TrainingProgram>) {
  return handleSupabaseError<TrainingProgram>(
    supabase.from('training_programs').update(data).eq('id', id).select().single(),
  );
}

export async function deleteTrainingProgram(id: string) {
  return handleSupabaseError(
    supabase.from('training_programs').delete().eq('id', id),
  );
}

// ============================================
// DEVELOPMENT PLAN OPERATIONS
// ============================================

export async function getDevelopmentPlans(filters?: {
  employeeId?: string;
  status?: string;
  priority?: string;
}) {
  let query = supabase
    .from('development_plans')
    .select(`
      *,
      employee:employees(full_name, nip),
      gap_analysis:gap_analysis(gap, priority),
      training_program:training_programs(name, program_type)
    `)
    .order('priority')
    .order('created_at', { ascending: false });

  if (filters?.employeeId) {
    query = query.eq('employee_id', filters.employeeId);
  }

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }

  if (filters?.priority) {
    query = query.eq('priority', filters.priority);
  }

  return handleSupabaseError<(DevelopmentPlan & {
    employee: { full_name: string; nip: string };
    gap_analysis: { gap: number; priority: string } | null;
    training_program: { name: string; program_type: string } | null;
  })[]>(query);
}

export async function getDevelopmentPlanById(id: string) {
  return handleSupabaseError<DevelopmentPlan>(
    supabase.from('development_plans').select('*').eq('id', id).single(),
  );
}

export async function createDevelopmentPlan(data: Partial<DevelopmentPlan>) {
  return handleSupabaseError<DevelopmentPlan>(
    supabase.from('development_plans').insert(data).select().single(),
  );
}

export async function updateDevelopmentPlan(id: string, data: Partial<DevelopmentPlan>) {
  return handleSupabaseError<DevelopmentPlan>(
    supabase.from('development_plans').update(data).eq('id', id).select().single(),
  );
}

export async function deleteDevelopmentPlan(id: string) {
  return handleSupabaseError(
    supabase.from('development_plans').delete().eq('id', id),
  );
}

export async function approveDevelopmentPlan(id: string, approverId: string) {
  return handleSupabaseError<DevelopmentPlan>(
    supabase
      .from('development_plans')
      .update({
        status: 'approved',
        approver_id: approverId,
        approval_date: new Date().toISOString().split('T')[0],
      })
      .eq('id', id)
      .select()
      .single(),
  );
}

export async function rejectDevelopmentPlan(id: string, reason: string, approverId: string) {
  return handleSupabaseError<DevelopmentPlan>(
    supabase
      .from('development_plans')
      .update({
        status: 'rejected',
        rejection_reason: reason,
        approver_id: approverId,
        approval_date: new Date().toISOString().split('T')[0],
      })
      .eq('id', id)
      .select()
      .single(),
  );
}

// ============================================
// HCDP DOCUMENT OPERATIONS
// ============================================

export async function getHCDPDocuments(filters?: {
  employeeId?: string;
  documentType?: string;
  documentYear?: number;
  status?: string;
}) {
  let query = supabase
    .from('hcdp_documents')
    .select(`
      *,
      employee:employees(full_name, nip)
    `)
    .order('document_year', { ascending: false })
    .order('created_at', { ascending: false });

  if (filters?.employeeId) {
    query = query.eq('employee_id', filters.employeeId);
  }

  if (filters?.documentType) {
    query = query.eq('document_type', filters.documentType);
  }

  if (filters?.documentYear) {
    query = query.eq('document_year', filters.documentYear);
  }

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }

  return handleSupabaseError<(HCDPDocument & {
    employee: { full_name: string; nip: string };
  })[]>(query);
}

export async function createHCDPDocument(data: Partial<HCDPDocument>) {
  return handleSupabaseError<HCDPDocument>(
    supabase.from('hcdp_documents').insert(data).select().single(),
  );
}

export async function updateHCDPDocument(id: string, data: Partial<HCDPDocument>) {
  return handleSupabaseError<HCDPDocument>(
    supabase.from('hcdp_documents').update(data).eq('id', id).select().single(),
  );
}

export async function deleteHCDPDocument(id: string) {
  return handleSupabaseError(
    supabase.from('hcdp_documents').delete().eq('id', id),
  );
}

// ============================================
// ANALYTICS OPERATIONS
// ============================================

export async function getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
  try {
    // Get total employees
    const { count: totalEmployees } = await supabase
      .from('employees')
      .select('*', { count: 'exact', head: true });

    // Get total positions
    const { count: totalPositions } = await supabase
      .from('positions')
      .select('*', { count: 'exact', head: true });

    // Get gap statistics
    const { data: gaps } = await supabase
      .from('gap_analysis')
      .select('priority, status');

    const totalGaps = gaps?.length || 0;
    const criticalGaps = gaps?.filter(g => g.priority === 'critical').length || 0;

    // Get development plan statistics
    const { data: plans } = await supabase
      .from('development_plans')
      .select('status');

    const activeDevelopmentPlans = plans?.filter(p => 
      p.status === 'submitted' || p.status === 'approved' || p.status === 'in_progress'
    ).length || 0;

    const completedDevelopmentPlans = plans?.filter(p => p.status === 'completed').length || 0;

    // Calculate average readiness score (simplified)
    const { data: employeeSummaries } = await supabase
      .from('employee_competency_summary')
      .select('avg_competency_level');

    const avgReadinessScore = employeeSummaries?.length
      ? (employeeSummaries.reduce((acc, curr) => acc + (curr.avg_competency_level || 0), 0) / employeeSummaries.length) * 20
      : 0;

    // Get total training programs
    const { count: totalTrainingPrograms } = await supabase
      .from('training_programs')
      .select('*', { count: 'exact', head: true });

    return {
      data: {
        totalEmployees: totalEmployees || 0,
        totalPositions: totalPositions || 0,
        totalGaps,
        criticalGaps,
        activeDevelopmentPlans,
        completedDevelopmentPlans,
        avgReadinessScore: Math.round(avgReadinessScore * 100) / 100,
        totalTrainingPrograms: totalTrainingPrograms || 0,
      },
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Gagal mengambil statistik',
      success: false,
    };
  }
}

export async function getCompetencyGapCharts(unitId?: string): Promise<ApiResponse<CompetencyGapChart[]>> {
  try {
    // This is a simplified version - in production, you'd use a database view or stored procedure
    const { data, error } = await supabase.rpc('get_competency_gap_charts', {
      p_unit_id: unitId || null,
    });

    if (error) {
      // Fallback: return empty array
      return {
        data: [],
        error: null,
        success: true,
      };
    }

    return {
      data: data as CompetencyGapChart[],
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: [],
      error: null,
      success: true,
    };
  }
}

export async function getTrainingPriorities(): Promise<ApiResponse<TrainingPriorityItem[]>> {
  try {
    // Get training programs with gap counts
    const { data: programs } = await supabase
      .from('training_programs')
      .select('*')
      .eq('is_active', true);

    if (!programs) {
      return {
        data: [],
        error: null,
        success: true,
      };
    }

    // For each program, count affected employees (simplified logic)
    const priorities: TrainingPriorityItem[] = await Promise.all(
      programs.map(async (program) => {
        // Count employees with gaps in competencies covered by this program
        const competencyIds = program.competency_ids || [];
        
        let affectedEmployees = 0;
        let criticalGaps = 0;
        let highGaps = 0;

        if (competencyIds.length > 0) {
          const { data: gaps } = await supabase
            .from('gap_analysis')
            .select('priority, employee_id')
            .in('competency_id', competencyIds);

          affectedEmployees = new Set(gaps?.map(g => g.employee_id)).size || 0;
          criticalGaps = gaps?.filter(g => g.priority === 'critical').length || 0;
          highGaps = gaps?.filter(g => g.priority === 'high').length || 0;
        }

        const priorityScore = (criticalGaps * 10) + (highGaps * 5) + (affectedEmployees * 2);
        const totalBudget = (program.cost_estimate || 0) * affectedEmployees;

        return {
          training_program_id: program.id,
          training_name: program.name,
          program_type: program.program_type,
          affected_employees: affectedEmployees,
          total_budget: totalBudget,
          priority_score: priorityScore,
          critical_gaps: criticalGaps,
          high_gaps: highGaps,
        };
      }),
    );

    // Sort by priority score
    priorities.sort((a, b) => b.priority_score - a.priority_score);

    return {
      data: priorities,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : 'Gagal mengambil prioritas pelatihan',
      success: false,
    };
  }
}

export async function getHCReadinessIndex(unitId?: string): Promise<ApiResponse<HCReadinessIndex[]>> {
  try {
    // Get all units
    const { data: units } = await supabase
      .from('units')
      .select('id, name')
      .order('name');

    if (!units) {
      return {
        data: [],
        error: null,
        success: true,
      };
    }

    // Calculate readiness for each unit
    const readinessData: HCReadinessIndex[] = await Promise.all(
      units.map(async (unit) => {
        // Get employees in this unit
        const { data: employees } = await supabase
          .from('employees')
          .select('id')
          .eq('unit_id', unit.id);

        const totalEmployees = employees?.length || 0;

        // Get gaps for employees in this unit
        const { data: gaps } = await supabase
          .from('gap_analysis')
          .select('priority')
          .in('employee_id', employees?.map(e => e.id) || []);

        const totalGaps = gaps?.length || 0;
        const employeesWithGaps = new Set(gaps?.map(g => g.employee_id)).size || 0;
        const employeesReady = totalEmployees - employeesWithGaps;

        // Calculate readiness score (simplified formula)
        const readinessScore = totalEmployees > 0
          ? (employeesReady / totalEmployees) * 100
          : 0;

        // Determine category
        let readinessCategory: HCReadinessIndex['readiness_category'] = 'very_low';
        if (readinessScore >= 80) readinessCategory = 'very_high';
        else if (readinessScore >= 60) readinessCategory = 'high';
        else if (readinessScore >= 40) readinessCategory = 'medium';
        else if (readinessScore >= 20) readinessCategory = 'low';

        const gapPercentage = totalEmployees > 0
          ? (employeesWithGaps / totalEmployees) * 100
          : 0;

        return {
          unit_id: unit.id,
          unit_name: unit.name,
          readiness_score: Math.round(readinessScore * 100) / 100,
          readiness_category: readinessCategory,
          total_employees: totalEmployees,
          employees_ready: employeesReady,
          gap_percentage: Math.round(gapPercentage * 100) / 100,
        };
      }),
    );

    return {
      data: readinessData,
      error: null,
      success: true,
    };
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : 'Gagal menghitung indeks kesiapan SDM',
      success: false,
    };
  }
}
