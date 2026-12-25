export { default as ContactNote } from './ContactNote.astro'
export { default as ExperimentCard } from './ExperimentCard.astro'
export { default as Highlights } from './Highlights.astro'
export { default as LocationMap } from './LocationMap.astro'
export { default as Projects } from './Projects.astro'
export { default as Shelf } from './Shelf.astro'
export { default as StackFolders } from './StackFolders.astro'
export { default as WorkTimeline } from './WorkTimeline.astro'
export { default as BentoTile } from './tiles/BentoTile.astro'
export { default as BuildingTile } from './tiles/BuildingTile.astro'
export { default as BuildLogTile } from './tiles/BuildLogTile.astro'
export { default as ContactTile } from './tiles/ContactTile.astro'
export { default as EducationTile } from './tiles/EducationTile.astro'
export { default as ExperimentsTile } from './tiles/ExperimentsTile.astro'
export { default as FeaturedTile } from './tiles/FeaturedTile.astro'
export { default as IdentityTile } from './tiles/IdentityTile.astro'
export { default as LatestWritingTile } from './tiles/LatestWritingTile.astro'
export { default as LifeTile } from './tiles/LifeTile.astro'
export { default as NotesTile } from './tiles/NotesTile.astro'
export { default as NowTile } from './tiles/NowTile.astro'
export { default as StackTile } from './tiles/StackTile.astro'
export { default as ToolsTile } from './tiles/ToolsTile.astro'
export { default as WorkTile } from './tiles/WorkTile.astro'
export {
  buildLog,
  durationSince,
  flattenSkill,
  formatDurationParts,
  formatMonthYear,
  groupRolesByCompany,
  MONTHS,
  yearsOfExperience,
  yearsSince,
  type CompanyGroup,
  type DurationParts,
} from './lib.ts'
export {
  applyContactFormSubmission,
  clearContactState,
  CV_CONTACT_KEYS,
  CV_CONTACT_STORAGE_KEY,
  emptyContactEnabled,
  emptyContactState,
  emptyContactValues,
  formatCertificateSummary,
  formatCertificateTitle,
  formatDisplayUrl,
  getEarnedCertificates,
  loadContactState,
  saveContactState,
  toSafeUrl,
  type ContactEnabled,
  type ContactKey,
  type ContactValues,
  type CvContactState,
  type StorageLike,
} from './cv.ts'
export type * from './types.ts'
