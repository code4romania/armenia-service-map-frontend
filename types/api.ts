export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export interface PaginationParams {
  page?: number;
  perPage?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface Topic {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  status: 'ACTIVE' | 'INACTIVE';
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  parent?: { id: string; name: string } | null;
  children?: Array<{ id: string; name: string; status: 'ACTIVE' | 'INACTIVE' }>;
  _count: { services: number };
}

export interface TopicChildDetail {
  id: string;
  name: string;
  slug: string;
  status: 'ACTIVE' | 'INACTIVE';
  sortOrder: number;
  createdAt?: string;
  updatedAt: string;
  _count: { services: number };
}

export interface TopicDetail extends Topic {
  children: TopicChildDetail[];
}

export interface TopicFormPayload {
  name: string;
  slug?: string;
  /** Key from `TOPIC_ICONS`; empty string clears the picked icon. */
  icon?: string;
  status: 'ACTIVE' | 'INACTIVE';
  subtopics: Array<{
    id?: string;
    name: string;
    status: 'ACTIVE' | 'INACTIVE';
    sortOrder: number;
  }>;
  removedSubtopicIds?: string[];
}

export interface PublicTopic {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
  children?: Array<{
    id: string;
    name: string;
    slug: string;
    status?: string;
    sortOrder?: number;
  }>;
}

export interface NeedTag {
  id: string;
  name: string;
  slug: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
  _count: { needReports: number };
}

export interface TargetGroupOption {
  id: string;
  name: string;
  status: string;
}

export interface TargetGroup {
  id: string;
  name: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
  _count: { services: number };
}

export interface TaxonomyEntityFormPayload {
  name: string;
  slug?: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Region {
  id: string;
  name: string;
  slug: string;
  svgPathId: string;
}

export interface Organisation {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  website: string | null;
  legalName?: string | null;
  country?: string | null;
  streetAddress?: string | null;
  location?: string | null;
  organisationType?: string | null;
  uniqueIdentifier?: string | null;
  category?: string | null;
  activityDomain?: string | null;
  legalRepName?: string | null;
  legalRepEmail?: string | null;
  legalRepPhone?: string | null;
  contactPersonName?: string | null;
  contactPersonEmail?: string | null;
  contactPersonPhone?: string | null;
  legalDocumentUrl?: string | null;
  observations?: string | null;
  tags?: string[];
  status: 'ACTIVE' | 'PENDING' | 'REJECTED' | 'SUSPENDED';
  submissionSource?: string | null;
  reviewedAt?: string | null;
  reviewedByUserId?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
  regions: Region[];
  _count: { users: number; services: number };
}

export interface OrganisationDetail extends Organisation {
  users: UserSummary[];
}

export interface UserSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  lastAccessAt: string | null;
  role: string;
  organisationId: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  /** Set when the user has been soft-deleted (only present in the deleted-users list). */
  deletedAt?: string | null;
  organisation: { id: string; name: string } | null;
}

export interface ServiceTopic {
  topic: { id: string; name: string; slug: string };
}

export interface NeedReportTag {
  needTag: { id: string; name: string; slug: string };
}

export type NeedStatus = 'NEW' | 'IN_PROGRESS' | 'SOLVED' | 'CLOSED';

export interface NeedReport {
  id: string;
  title: string;
  description: string;
  fullName: string;
  contactMethod: string;
  contactValue: string;
  regionId: string | null;
  status: NeedStatus;
  assignedOrganisationId: string | null;
  /** Answered outside the platform (phone, in person, ...). */
  followedUpOutside: boolean;
  followedUpOutsideAt: string | null;
  createdAt: string;
  updatedAt: string;
  region: { id: string; name: string } | null;
  assignedOrganisation: { id: string; name: string } | null;
  tags: NeedReportTag[];
}

export type NeedReportEventType =
  | 'COMMENT'
  | 'STATUS_CHANGE'
  | 'TAG_ADDED'
  | 'TAG_REMOVED'
  | 'ASSIGNED'
  | 'TITLE_EDITED'
  | 'FOLLOWED_UP_OUTSIDE';

export interface NeedReportEvent {
  id: string;
  needReportId: string;
  userId: string;
  eventType: NeedReportEventType;
  content: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface NeedsMapEntry {
  regionId: string;
  regionName: string;
  svgPathId: string;
  count: number;
}

export interface Service {
  id: string;
  title: string | null;
  titleHy: string | null;
  shortDescription: string | null;
  shortDescriptionHy: string | null;
  description: string | null;
  descriptionHy: string | null;
  howToAccess: string | null;
  howToAccessHy: string | null;
  organisationId: string | null;
  externalOrganisationName?: string | null;
  status: 'DRAFT' | 'PUBLISHED';
  isAvailable: boolean;
  availabilityState: 'AVAILABLE' | 'AVAILABLE_SOON' | 'UNAVAILABLE';
  availabilityStart: string | null;
  availabilityEnd: string | null;
  targetGroup: string[];
  targetGroups: { targetGroup: { id: string; name: string; status: string } }[];
  createdAt: string;
  updatedAt: string;
  organisation?: { id: string; name: string } | null;
  /** Sorted by name; empty = available in all regions. */
  regions: { id: string; name: string }[];
  topics: ServiceTopic[];
}

export interface OverviewStats {
  totalServices: number;
  totalOrganisations: number;
  totalNeedReports: number;
  totalSearches: number;
  totalZeroResultSearches?: number;
  totalUniqueSearches?: number;
  newNeeds: number;
  resolvedNeeds: number;
}

export interface SearchStats {
  topQueries: { query: string; count: number }[];
  zeroResultQueries: { query: string; count: number }[];
  dailyTrend: { date: string; count: number }[];
}

export interface FilterStats {
  regionUsage: { regionId: string; regionName: string; svgPathId: string; count: number }[];
  topicUsage: { topicId: string; topicName: string; count: number }[];
}

export interface QueryCount {
  query: string;
  count: number;
}

export interface SearchFrequencyPoint {
  period: 'day' | 'week' | 'month';
  bucketStart: string;
  count: number;
}

export interface DashboardTrendPoint {
  month: string;
  count: number;
}

export interface DashboardTrendsResponse {
  months: string[];
  needReports: DashboardTrendPoint[];
  services: DashboardTrendPoint[];
}

export interface SearchLogItem {
  id: string;
  query: string;
  regionId: string | null;
  topicIds: string[];
  resultsCount: number;
  createdAt: string;
}

export interface FilterUsageEntry {
  count: number;
}

export interface RegionFilterUsage extends FilterUsageEntry {
  regionId: string;
  regionName: string;
  svgPathId: string | null;
}

export interface TopicFilterUsage extends FilterUsageEntry {
  topicId: string;
  topicName: string;
}

export interface FilterUsageResponse {
  regionUsage: RegionFilterUsage[];
  topicUsage: TopicFilterUsage[];
}

export interface FilterHeatmapMatrixEntry {
  topicId: string;
  regionId: string;
  count: number;
}

export interface FilterHeatmapResponse {
  regions: { id: string; name: string }[];
  topics: { id: string; name: string }[];
  matrix: FilterHeatmapMatrixEntry[];
}

export interface AppNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  readAt: string | null;
  createdAt: string;
  metadata?: Record<string, unknown> | null;
}

export interface UnreadCountResponse {
  unreadCount: number;
}

export interface OrgOverviewStats {
  totalServices: number;
  activeServices: number;
  assignedNeeds: number;
  resolvedNeeds: number;
}

// Public feedback
export type FeedbackUsefulness = 'NOT_AT_ALL' | 'SLIGHTLY' | 'MODERATELY' | 'VERY' | 'EXTREMELY';
export type FeedbackFound = 'YES' | 'PARTLY' | 'NO';
export type FeedbackKarabakh = 'YES' | 'NO' | 'PREFER_NOT_TO_SAY';

export interface SubmitFeedbackPayload {
  usefulness: FeedbackUsefulness;
  found: FeedbackFound;
  lookingFor?: string;
  fromKarabakh: FeedbackKarabakh;
  locale: 'hy' | 'en';
  pagePath: string;
  serviceId?: string;
}

export interface FeedbackListItem {
  id: string;
  createdAt: string;
  usefulness: FeedbackUsefulness;
  found: FeedbackFound;
  lookingFor: string | null;
  fromKarabakh: FeedbackKarabakh;
  locale: string;
  pagePath: string;
  service: { id: string; title: string; deleted: boolean } | null;
}

export interface FeedbackSummary {
  total: number;
  withLookingFor: number;
  usefulness: Record<FeedbackUsefulness, number>;
  found: Record<FeedbackFound, number>;
  fromKarabakh: Record<FeedbackKarabakh, number>;
}

export interface FeedbackFilters {
  from?: string;
  to?: string;
  found?: FeedbackFound;
  fromKarabakh?: FeedbackKarabakh;
}

// Project indicator 2.2.1 (needs map functionality) reporting
export interface IndicatorsPeriodParams {
  /** YYYY-MM-DD, inclusive. Omit for the backend default (first report date). */
  from?: string;
  /** YYYY-MM-DD, inclusive. Omit for the backend default (today). */
  to?: string;
}

export interface IndicatorsMonthlyRow {
  /** YYYY-MM */
  month: string;
  total: number;
  assigned: number;
  followedUpOutside: number;
  opened: number;
}

export interface IndicatorsUptimeMonitor {
  name: string;
  url: string;
  /** 0..1, null when the monitor has no data for the period. */
  uptimeShare: number | null;
}

export interface IndicatorsMonitoring {
  uptime: IndicatorsUptimeMonitor[];
  errors: { server: number; frontend: number };
  sentryUrl: string;
}

export interface IndicatorsResponse {
  period: { from: string; to: string };
  requests: { total: number; monthly: IndicatorsMonthlyRow[] };
  /** share = assigned / total (0..1) */
  assigned: { count: number; share: number };
  /** share = followedUpOutside / total (0..1) */
  followedUpOutside: { count: number; share: number };
  /** share = opened / assigned (0..1) */
  opened: {
    count: number;
    share: number;
    viewed: number;
    withAction: number;
    medianHoursToFirstOpen: number | null;
  };
  monitoring: IndicatorsMonitoring | null;
}
