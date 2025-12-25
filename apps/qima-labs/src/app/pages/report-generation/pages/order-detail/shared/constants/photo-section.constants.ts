/**
 * Photo section name constants
 * These constants define the standard photo section names used throughout the application.
 * Use these constants instead of hardcoding section names to ensure consistency and easier maintenance.
 */

/**
 * Main photo section name
 */
export const PHOTO_SECTION_MAIN = 'Main photo' as const;

/**
 * Sample photo section name
 */
export const PHOTO_SECTION_SAMPLE = 'Sample photo' as const;

/**
 * Specimen photo section name
 */
export const PHOTO_SECTION_SPECIMEN = 'Specimen photo' as const;

/**
 * Packaging photo section name
 */
export const PHOTO_SECTION_PACKAGING = 'Packaging photo' as const;

/**
 * Product reference photo section name
 */
export const PHOTO_SECTION_PRODUCT_REFERENCE = 'Product reference photo' as const;

/**
 * Failure photo section name
 */
export const PHOTO_SECTION_FAILURE = 'Failure photo' as const;

/**
 * Array of all photo section names in the standard order
 * Note: "Failure photo" should always be displayed last
 */
export const PHOTO_SECTION_NAMES: readonly string[] = [
  PHOTO_SECTION_MAIN,
  PHOTO_SECTION_SAMPLE,
  PHOTO_SECTION_SPECIMEN,
  PHOTO_SECTION_PACKAGING,
  PHOTO_SECTION_PRODUCT_REFERENCE,
  PHOTO_SECTION_FAILURE,
] as const;

/**
 * Array of default section names (excluding Main photo)
 * Used in photo management components
 */
export const DEFAULT_PHOTO_SECTION_NAMES: readonly string[] = [
  PHOTO_SECTION_SAMPLE,
  PHOTO_SECTION_SPECIMEN,
  PHOTO_SECTION_PACKAGING,
  PHOTO_SECTION_PRODUCT_REFERENCE,
  PHOTO_SECTION_FAILURE,
] as const;

/**
 * Array of forbidden section names that cannot be used for custom sections
 */
export const FORBIDDEN_PHOTO_SECTION_NAMES: readonly string[] = [
  PHOTO_SECTION_MAIN,
  PHOTO_SECTION_SAMPLE,
  PHOTO_SECTION_SPECIMEN,
  PHOTO_SECTION_PACKAGING,
  PHOTO_SECTION_PRODUCT_REFERENCE,
  PHOTO_SECTION_FAILURE,
  'Section', // Reserved keyword
] as const;
