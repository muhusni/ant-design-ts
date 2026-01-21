// Enums
export enum DocumentAction {
    DRAFT = "DRAFT",
    SUBMIT = "SUBMIT",
    ACCEPT = "ACCEPT",
    REJECT = "REJECT",
    FORWARD = "FORWARD",
    RETURN = "RETURN",
    COMPLETE = "COMPLETE",
    REASSIGN = "REASSIGN",
    CANCEL = "CANCEL",
}

export enum DocumentStatusCode {
    DRAFT = "DRAFT",
    SUBMITTED = "SUBMITTED",
    ACCEPTED = "ACCEPTED",
    COMPLETED = "COMPLETED",
    REJECTED = "REJECTED",
    RETURNED = "RETURNED",
    FORWARDED = "FORWARDED",
    CANCELLED = "CANCELLED",
}

// Interfaces

export interface LoginResponse {
    token: string;
}

export interface UserResponse {
    id: number;
    username: string;
    active: boolean;
    createdAt: string; // ISO Date string
    updatedAt: string; // ISO Date string
}

export interface ServiceTypeResponse {
    id: number;
    name: string;
    slaMinutes: number;
}

export interface DocumentStatus {
    id: number;
    code: DocumentStatusCode;
    name: string;
    description: string;
    initial: boolean;
    finalState: boolean;
}

export interface DocumentResponse {
    id: number;
    systemDocumentNumber: string;
    documentNumber: string;
    documentDate: string;
    description: string;
    serviceTypeId: number;
    serviceTypeName: string;
    status: DocumentStatus;
    statusName: string;
}

export interface DocumentWorkflow {
    id: number;
    statusName: string;
    startedAt: string;
    action: string | null;
    endedAt: string | null;
    userName: string | null;
    note: string | null;
}

export interface DocumentRequest {
    documentNumber: string;
    documentDate: string; // YYYY-MM-DD
    serviceTypeId: number;
    description?: string;
    action: DocumentAction;
}

export interface DocumentActionRequest {
    action: DocumentAction;
    note?: string; // Assuming there might be a note/comment field for actions like Reject/Return
    targetUserId?: number; // For Forward/Reassign if needed
}

export interface CustomsUserDetailsResponse {
    id: number;
    username: string;
    authorities: string[]; // Assuming simple string array for roles/authorities
}
