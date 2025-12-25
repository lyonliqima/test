import { IQimaTreeNode } from '@qima/ngx-qima';

/**
 * Convert SNAKE_CASE to Title Case
 * @param {string} key - The enum key
 * @returns {string} Formatted display name
 */
function formatEnumKey(key: string): string {
  return key
    .split('_')
    .map((word): string => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Get enum value by key
 * @template T
 * @param {T} enumObject - The enum object
 * @param {string} key - The enum key
 * @returns {string | number | undefined} The enum value
 */
export function getEnumValue<T extends Record<string, string | number>>(enumObject: T, key: string): T[keyof T] | undefined {
  return enumObject[key as keyof T];
}

/**
 * Get enum key by value
 * @template T
 * @param {T} enumObject - The enum object
 * @param {string | number} value - The enum value
 * @returns {string | undefined} The enum key
 */
export function getEnumKey<T extends Record<string, string | number>>(enumObject: T, value: T[keyof T]): string | undefined {
  return Object.keys(enumObject).find((key): boolean => enumObject[key as keyof T] === value);
}

/**
 * Convert enum to dropdown options with custom labels
 * @template T
 * @param {T} enumObject - The enum object
 * @param {Record<string, string>} [labels] - Optional custom labels mapping
 * @returns {IQimaTreeNode[]} Array of tree nodes for dropdown
 */
export function enumToDropdownOptions<T extends Record<string, string | number>>(enumObject: T, labels?: Record<string, string>): IQimaTreeNode[] {
  return Object.entries(enumObject)
    .filter(([, _value]): boolean => typeof _value === 'number')
    .map(
      ([key, _value]): IQimaTreeNode => ({
        id: _value.toString(),
        name: labels?.[key] || formatEnumKey(key),
        level: 0,
      })
    );
}
