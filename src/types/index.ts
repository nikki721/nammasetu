/** Shared domain types for NammaSetu. Keep this file the single source of truth. */

export type Role = 'citizen' | 'worker' | 'admin';

export type IssueCategory =
  | 'pothole'
  | 'road_crack'
  | 'footpath'
  | 'manhole'
  | 'waterlogging'
  | 'fallen_tree'
  | 'drainage'
  | 'streetlight'
  | 'garbage'
  | 'park'
  | 'lake'
  | 'other';

/**
 * Life cycle, in order. `awaiting_verification` = the worker says the work is done and it is waiting to be checked.
 * Citizen "Pending" = reported + under_review.
 */
export type IssueStatus = 'reported' | 'under_review' | 'assigned' | 'in_progress' | 'awaiting_verification' | 'resolved';

export type Severity = 'low' | 'medium' | 'high' | 'critical';

export type AssignmentStatus = 'assigned' | 'in_progress' | 'awaiting_verification' | 'completed';

export type WorkerAvailability = 'available' | 'busy' | 'offline';

export type NotificationType = 'issue_update' | 'assignment' | 'resolution' | 'community';

/** The citizen-facing events that create a notification about a report (see services/notificationService.ts). */
export type NotificationEvent =
  | 'report_submitted'
  | 'report_verified'
  | 'department_assigned'
  | 'worker_assigned'
  | 'work_started'
  | 'completion_photo_submitted'
  | 'issue_resolved'
  | 'issue_reopened';

export interface User {
  id: string;
  name: string;
  role: Role;
  phone?: string;
  area?: string; // Locality name, key into data/localities.ts
  ward?: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  categories: IssueCategory[];
}

export interface Worker {
  id: string;
  userId: string;
  name: string;
  phone: string;
  departmentId: string;
  availability: WorkerAvailability;
}

export interface IssueLocation {
  lat?: number;
  lng?: number;
  address: string;
  ward: string;
  /** Set for citizen-submitted reports. */
  locality?: string;
  landmark?: string;
  /** 'gps' = current location from the device, 'manual' = typed by the citizen. */
  accuracy?: number; // Device location accuracy in metres, when available
  source?: 'gps' | 'manual';
}

export interface PhotoClassification {
  category: IssueCategory | 'unclear' | 'no_issue';
  observation: string;
  model: string;
  analyzedAt: string;
}

/** Triage result. Older reports may have a seeded or simulated result. */
export interface AIAnalysis {
  severity: Severity;
  priorityToken: string;
  recommendedDepartmentId: string;
  summary: string;
  simulated?: true;
  analyzedAt?: string; // ISO date
  detectedCategory?: IssueCategory;
  /** Short description of the damage, e.g. "Deep pothole". */
  damageType?: string;
  /** 0 to 100 */
  confidence?: number;
  /** 0 to 100, consistent with `severity` (see severity bands in analysisService). */
  priorityScore?: number;
  scoreFactors?: { category: number; description: number; sensitivePlace: number; nearbyReports: number };
  /** Ids of similar, unresolved reports at the same address or within 200 m. Empty when none. */
  duplicateIssueIds?: string[];
}

/** One step in an issue's life, written whenever its status changes (admin, worker or system). */
export interface StatusEvent {
  status: IssueStatus;
  at: string; // ISO date
  /** Short note shown to the citizen on the timeline. */
  note?: string;
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  location: IssueLocation;
  reportedBy: string; // User.id
  /** Id of the photo in IndexedDB (see services/photoStore.ts). Same as the issue id for citizen reports. */
  photoId?: string;
  /** Direct image URL or data URL. Only used when IndexedDB was unavailable at submit time, or by older reports not yet migrated. */
  photoUrl?: string;
  ai?: AIAnalysis;
  photoClassification?: PhotoClassification;
  departmentId?: string; // Confirmed by admin
  /**
   * Optional log of status changes. Whoever changes `status` should also append an event here. The citizen
   * timeline (services/timeline.ts) falls back to assignment timestamps and `updatedAt` when it is missing.
   */
  statusHistory?: StatusEvent[];
  /** Worker's photograph of the finished work (id in services/photoStore.ts). Setting it creates a "completion photograph submitted" notification. */
  completionPhotoId?: string;
  recommendationApproval?: { by: string; at: string; departmentId: string };
  repairReview?: { by: string; at: string; reason?: string };
  completionVerification?: { observation: string; model: string; analyzedAt: string };
  completionPhotoUrl?: string;
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
}

export interface WorkAssignment {
  id: string;
  issueId: string;
  workerId: string;
  assignedBy: string; // User.id of admin
  status: AssignmentStatus;
  assignedAt: string;
  startedAt?: string;
  completedAt?: string;
  completionPhotoUrl?: string;
  notes?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  /** Related issue. Tapping the notification opens this report. Absent for community notifications. */
  issueId?: string;
  read: boolean;
  createdAt: string;
  /** Which event created it. Selects the icon. Absent on community notifications. */
  event?: NotificationEvent;
  /** `event:issueId:time`. Prevents the same event from creating two notifications. */
  eventKey?: string;
}

/** Supported interface languages. */
export type Language = 'en' | 'kn';

/** A neighbourhood clean-up, plantation drive, etc. that citizens can join. Fictional demo data. */
export interface Initiative {
  id: string;
  title: string;
  description: string;
  category: 'cleanup' | 'greening' | 'safety' | 'lake' | 'awareness';
  locality: string;
  venue: string;
  date: string; // ISO date
  organiser: string;
  participants: number; // Count excluding the demo citizen
  joinedUserIds: string[];
}
