import { getEnumValue, getEnumKey, enumToDropdownOptions } from './enum-utils';
import { IQimaTreeNode } from '@qima/ngx-qima';

// Test enums for unit testing
enum ETestStringEnum {
  FIRST_VALUE = 'first',
  SECOND_VALUE = 'second',
  THIRD_VALUE = 'third',
}

enum ETestNumberEnum {
  FIRST_OPTION = 0,
  SECOND_OPTION = 1,
  THIRD_OPTION = 2,
}

enum ETestMixedEnum {
  STRING_VALUE = 'string',
  NUMBER_VALUE = 1,
  ANOTHER_STRING = 'another',
}

describe('enum-utils', () => {
  describe('getEnumValue', () => {
    it('should get string enum value by key', () => {
      const result = getEnumValue(ETestStringEnum, 'FIRST_VALUE');

      expect(result).toBe('first');
    });

    it('should get number enum value by key', () => {
      const result = getEnumValue(ETestNumberEnum, 'SECOND_OPTION');

      expect(result).toBe(1);
    });

    it('should return undefined for non-existent key', () => {
      const result = getEnumValue(ETestStringEnum, 'NON_EXISTENT_KEY');

      expect(result).toBeUndefined();
    });

    it('should handle mixed enum values', () => {
      const stringResult = getEnumValue(ETestMixedEnum, 'STRING_VALUE');
      const numberResult = getEnumValue(ETestMixedEnum, 'NUMBER_VALUE');

      expect(stringResult).toBe('string');
      expect(numberResult).toBe(1);
    });

    it('should return first enum value correctly', () => {
      const result = getEnumValue(ETestNumberEnum, 'FIRST_OPTION');

      expect(result).toBe(0);
    });

    it('should handle empty string key', () => {
      const result = getEnumValue(ETestStringEnum, '');

      expect(result).toBeUndefined();
    });
  });

  describe('getEnumKey', () => {
    it('should get string enum key by value', () => {
      const result = getEnumKey(ETestStringEnum, ETestStringEnum.SECOND_VALUE);

      expect(result).toBe('SECOND_VALUE');
    });

    it('should get number enum key by value', () => {
      const result = getEnumKey(ETestNumberEnum, 2);

      expect(result).toBe('THIRD_OPTION');
    });

    it('should return undefined for non-existent value', () => {
      const result = getEnumKey(ETestStringEnum, 'non-existent' as unknown as ETestStringEnum);

      expect(result).toBeUndefined();
    });

    it('should handle mixed enum by string value', () => {
      const result = getEnumKey(ETestMixedEnum, ETestMixedEnum.ANOTHER_STRING);

      expect(result).toBe('ANOTHER_STRING');
    });

    it('should handle mixed enum by number value', () => {
      const result = getEnumKey(ETestMixedEnum, 1);

      expect(result).toBe('NUMBER_VALUE');
    });

    it('should get first enum key correctly', () => {
      const result = getEnumKey(ETestNumberEnum, 0);

      expect(result).toBe('FIRST_OPTION');
    });

    it('should handle case-sensitive values', () => {
      const result = getEnumKey(ETestStringEnum, 'FIRST' as unknown as ETestStringEnum);

      expect(result).toBeUndefined();
    });
  });

  describe('enumToDropdownOptions', () => {
    it('should convert number enum to dropdown options', () => {
      const result = enumToDropdownOptions(ETestNumberEnum);

      expect(result).toHaveLength(3);
      expect(result[0]).toStrictEqual({
        id: '0',
        name: 'First Option',
        level: 0,
      });
      expect(result[1]).toStrictEqual({
        id: '1',
        name: 'Second Option',
        level: 0,
      });
      expect(result[2]).toStrictEqual({
        id: '2',
        name: 'Third Option',
        level: 0,
      });
    });

    it('should filter out string values and only include numeric values', () => {
      const result = enumToDropdownOptions(ETestMixedEnum);

      // Only NUMBER_VALUE (1) should be included, not STRING_VALUE or ANOTHER_STRING
      expect(result).toHaveLength(1);
      expect(result[0]).toStrictEqual({
        id: '1',
        name: 'Number Value',
        level: 0,
      });
    });

    it('should use custom labels when provided', () => {
      const customLabels: Record<string, string> = {
        ['FIRST_OPTION']: 'Custom First',
        ['SECOND_OPTION']: 'Custom Second',
        ['THIRD_OPTION']: 'Custom Third',
      };

      const result = enumToDropdownOptions(ETestNumberEnum, customLabels);

      expect(result).toHaveLength(3);
      expect(result[0].name).toBe('Custom First');
      expect(result[1].name).toBe('Custom Second');
      expect(result[2].name).toBe('Custom Third');
    });

    it('should fallback to formatted key when custom label not provided for specific key', () => {
      const partialLabels: Record<string, string> = {
        ['FIRST_OPTION']: 'Custom First',
      };

      const result = enumToDropdownOptions(ETestNumberEnum, partialLabels);

      expect(result[0].name).toBe('Custom First');
      expect(result[1].name).toBe('Second Option');
      expect(result[2].name).toBe('Third Option');
    });

    it('should format SNAKE_CASE to Title Case correctly', () => {
      enum EComplexEnum {
        VERY_LONG_NAME_HERE = 0,
        SIMPLE = 1,
        ANOTHER_TEST_CASE = 2,
      }

      const result = enumToDropdownOptions(EComplexEnum);

      expect(result[0].name).toBe('Very Long Name Here');
      expect(result[1].name).toBe('Simple');
      expect(result[2].name).toBe('Another Test Case');
    });

    it('should set correct id from enum value', () => {
      const result = enumToDropdownOptions(ETestNumberEnum);

      expect(result[0].id).toBe('0');
      expect(result[1].id).toBe('1');
      expect(result[2].id).toBe('2');
    });

    it('should set level to 0 for all options', () => {
      const result = enumToDropdownOptions(ETestNumberEnum);

      result.forEach((option: IQimaTreeNode) => {
        expect(option.level).toBe(0);
      });
    });

    it('should handle empty custom labels object', () => {
      const result = enumToDropdownOptions(ETestNumberEnum, {});

      expect(result).toHaveLength(3);
      expect(result[0].name).toBe('First Option');
    });

    it('should handle single value enum', () => {
      enum ESingleEnum {
        ONLY_ONE = 0,
      }

      const result = enumToDropdownOptions(ESingleEnum);

      expect(result).toHaveLength(1);
      expect(result[0]).toStrictEqual({
        id: '0',
        name: 'Only One',
        level: 0,
      });
    });

    it('should handle enum with non-sequential numeric values', () => {
      enum ENonSequentialEnum {
        FIRST = 10,
        SECOND = 20,
        THIRD = 30,
      }

      const result = enumToDropdownOptions(ENonSequentialEnum);

      expect(result).toHaveLength(3);
      expect(result[0].id).toBe('10');
      expect(result[1].id).toBe('20');
      expect(result[2].id).toBe('30');
    });

    it('should return empty array for pure string enum', () => {
      const result = enumToDropdownOptions(ETestStringEnum);

      expect(result).toHaveLength(0);
    });
  });

  describe('formatEnumKey (via enumToDropdownOptions)', () => {
    it('should handle single word', () => {
      enum ESingleWordEnum {
        WORD = 0,
      }

      const result = enumToDropdownOptions(ESingleWordEnum);

      expect(result[0].name).toBe('Word');
    });

    it('should handle lowercase conversion correctly', () => {
      enum EUpperCaseEnum {
        ALL_CAPS_WORDS = 0,
      }

      const result = enumToDropdownOptions(EUpperCaseEnum);

      expect(result[0].name).toBe('All Caps Words');
    });

    it('should handle underscore separation', () => {
      enum EUnderscoreEnum {
        FIRST_SECOND_THIRD_FOURTH = 0,
      }

      const result = enumToDropdownOptions(EUnderscoreEnum);

      expect(result[0].name).toBe('First Second Third Fourth');
    });

    it('should capitalize first letter of each word', () => {
      enum EMultiWordEnum {
        TEST_CASE_ONE = 0,
      }

      const result = enumToDropdownOptions(EMultiWordEnum);

      expect(result[0].name).toBe('Test Case One');
    });
  });

  describe('type safety', () => {
    it('should maintain type safety for getEnumValue', () => {
      const value: ETestStringEnum | undefined = getEnumValue(ETestStringEnum, 'FIRST_VALUE');

      expect(value).toBe(ETestStringEnum.FIRST_VALUE);
    });

    it('should maintain type safety for getEnumKey', () => {
      const key: string | undefined = getEnumKey(ETestStringEnum, ETestStringEnum.SECOND_VALUE);

      expect(key).toBe('SECOND_VALUE');
    });

    it('should return IQimaTreeNode array for enumToDropdownOptions', () => {
      const options: IQimaTreeNode[] = enumToDropdownOptions(ETestNumberEnum);

      expect(Array.isArray(options)).toBe(true);
      expect(options.every((opt): boolean => 'id' in opt && 'name' in opt && 'level' in opt)).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('should handle enum with zero value', () => {
      enum EZeroEnum {
        ZERO = 0,
        ONE = 1,
      }

      const valueResult = getEnumValue(EZeroEnum, 'ZERO');
      const keyResult = getEnumKey(EZeroEnum, 0);
      const dropdownResult = enumToDropdownOptions(EZeroEnum);

      expect(valueResult).toBe(0);
      expect(keyResult).toBe('ZERO');
      expect(dropdownResult[0].id).toBe('0');
    });

    it('should handle negative enum values', () => {
      enum ENegativeEnum {
        NEGATIVE = -1,
        ZERO = 0,
        POSITIVE = 1,
      }

      const result = enumToDropdownOptions(ENegativeEnum);

      expect(result).toHaveLength(3);
      expect(result[0].id).toBe('-1');
      expect(result[1].id).toBe('0');
      expect(result[2].id).toBe('1');
    });

    it('should handle special characters in custom labels', () => {
      const customLabels: Record<string, string> = {
        ['FIRST_OPTION']: 'First (Option)',
        ['SECOND_OPTION']: 'Second - Option',
        ['THIRD_OPTION']: 'Third / Option',
      };

      const result = enumToDropdownOptions(ETestNumberEnum, customLabels);

      expect(result[0].name).toBe('First (Option)');
      expect(result[1].name).toBe('Second - Option');
      expect(result[2].name).toBe('Third / Option');
    });

    it('should handle unicode characters in custom labels', () => {
      const customLabels: Record<string, string> = {
        ['FIRST_OPTION']: '第一选项',
        ['SECOND_OPTION']: 'Опция 2',
      };

      const result = enumToDropdownOptions(ETestNumberEnum, customLabels);

      expect(result[0].name).toBe('第一选项');
      expect(result[1].name).toBe('Опция 2');
    });
  });
});
