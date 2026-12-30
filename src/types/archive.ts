export interface MissingAsset {
  page: string;
  ref: string;
}

export interface ArchivedPage {
  path: string;
  title: string;
}

export interface ArchiveSnapshot {
  id: string;
  sha: string;
  dateJst: string;
  dateUtc: string;
  author: string;
  commitMessage: string;
  totalRepoFiles: number;
  archivedFiles: number;
  htmlCount: number;
  cssCount: number;
  jsCount: number;
  imgCount: number;
  totalSizeBytes: number;
  pageTitle: string;
  bgColor: string;
  fonts: string[];
  features: string[];
  missingAssets: MissingAsset[];
  externalHosts: string[];
  trackerHits: string[];
  pages: ArchivedPage[];
}

export interface MonthlyCommitStat {
  month: string;
  count: number;
}

export interface MilestoneTransition {
  fromId: string;
  toId: string;
  commitsBetween: number;
  added: number;
  modified: number;
  deleted: number;
  keyChanges: Array<{status: string; file: string}>;
}

export interface GitStats {
  repoUrl: string;
  totalCommits: number;
  firstCommitDate: string;
  lastCommitDate: string;
  monthlyCommits: MonthlyCommitStat[];
  transitions: MilestoneTransition[];
}

export interface DiffReport {
  fromId: string;
  toId: string;
  addedCount: number;
  removedCount: number;
  modifiedCount: number;
  unchangedCount: number;
  fromTotalBytes: number;
  toTotalBytes: number;
  addedCodeFiles: string[];
  removedCodeFiles: string[];
  modifiedCodeFiles: string[];
}

export interface ReflectionEntry {
  note: string;
  highlights: string;
  updatedAt: string;
}

export interface ReflectionsStore {
  preface: string;
  updatedAt: string;
  entries: Record<string, ReflectionEntry>;
}

export type ArchiveView = 'timeline' | 'compare' | 'evolution' | 'reflections';
export type DevicePreset = 'desktop' | 'tablet' | 'mobile';
