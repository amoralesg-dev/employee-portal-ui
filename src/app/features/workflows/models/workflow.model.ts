export interface WorkflowTaskDto {
  taskId: string;
  processInstanceId: string;
  processDefinitionKey: string;
  applicationCode?: string | null;
  businessKey?: string | null;
  businessEntityType?: string | null;
  businessEntityId?: string | null;
  taskDefinitionKey?: string | null;
  name: string;
  description?: string | null;
  assignee?: string | null;
  candidateGroups?: string[];
  costCenterCode?: string | null;
  allowedActions?: string[];
  processVariables?: Record<string, unknown>;
  createdAt?: string | null;
}

export interface CompleteWorkflowTaskPayload {
  action: 'APPROVE' | 'REJECT' | 'RETURN' | 'COMPLETE';
  comment?: string;
}

export interface WorkflowDecisionDto {
  id: number;
  taskId: string;
  processInstanceId?: string;
  action: string;
  comment?: string | null;
  performedBy: string;
  createdAt?: string | null;
}

export interface WorkflowSubstitutionDto {
  id: number;
  titularUsername: string;
  substituteUsername: string;
  applicationCode?: string | null;
  processDefinitionKey?: string | null;
  reason: string;
  includePendingTasks: boolean;
  status: string;
  startsAt: string;
  endsAt: string;
  cancelledBy?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  createdAt?: string | null;
}

export interface CreateSubstitutionPayload {
  substituteUsername: string;
  startsAt: string;
  endsAt: string;
  reason: string;
  applicationCode: string;
  processDefinitionKey?: string | null;
  includePendingTasks: boolean;
}

export interface WorkflowApplicationOption {
  id?: number;
  code: string;
  name: string;
  description?: string | null;
  active?: boolean;
}

export interface WorkflowUserOption {
  username: string;
  fullName: string;
  email?: string;
}
