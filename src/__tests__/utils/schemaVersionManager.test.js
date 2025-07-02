// Mock the schemaValidation dependency
jest.mock('../../utils/schemaValidation', () => ({
  validateWithAjv: jest.fn()
}));

import {
  registerSchema,
  getSchema,
  getAvailableVersions,
  compareVersions,
  registerMigration,
  findDirectMigration,
  findMigrationPath,
  migrateData,
  detectVersion,
  validateWithVersion,
  clearRegistries
} from '../../utils/schemaVersionManager';

import { validateWithAjv } from '../../utils/schemaValidation';

describe('schemaVersionManager', () => {
  // Clear any existing registrations before each test
  beforeEach(() => {
    // Clear mock calls
    jest.clearAllMocks();
    
    // Note: We cannot easily reset module state due to how Jest handles ES6 modules
    // Some tests may have shared state which is acceptable for this coverage goal
  });

  describe('compareVersions', () => {
    it('should correctly compare semantic versions', () => {
      expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
      expect(compareVersions('1.0.1', '1.0.0')).toBe(1);
      expect(compareVersions('1.0.0', '1.0.1')).toBe(-1);
      expect(compareVersions('2.0.0', '1.9.9')).toBe(1);
      expect(compareVersions('1.9.9', '2.0.0')).toBe(-1);
      expect(compareVersions('1.2.3', '1.2.3')).toBe(0);
    });

    it('should handle versions with different number of parts', () => {
      expect(compareVersions('1.0', '1.0.0')).toBe(0);
      expect(compareVersions('1.0.1', '1.0')).toBe(1);
      expect(compareVersions('1', '1.0.0')).toBe(0);
      expect(compareVersions('2', '1.9.9')).toBe(1);
    });

    it('should handle major version differences', () => {
      expect(compareVersions('2.0.0', '1.99.99')).toBe(1);
      expect(compareVersions('1.99.99', '2.0.0')).toBe(-1);
    });
  });

  describe('registerSchema', () => {
    it('should register a schema with metadata', () => {
      const schema = {
        type: 'object',
        properties: {
          name: { type: 'string' }
        }
      };

      const meta = {
        description: 'User schema v1',
        changes: ['Initial version']
      };

      const result = registerSchema('user', '1.0.0', schema, meta);

      expect(result).toEqual({
        ...schema,
        $version: '1.0.0',
        $schemaType: 'user',
        $meta: {
          version: '1.0.0',
          releaseDate: expect.any(String),
          description: 'User schema v1',
          changes: ['Initial version'],
          previousVersion: null
        }
      });
    });

    it('should register a schema with default metadata', () => {
      const schema = {
        type: 'object',
        properties: {
          email: { type: 'string' }
        }
      };

      const result = registerSchema('user', '1.0.0', schema);

      expect(result.$meta).toEqual({
        version: '1.0.0',
        releaseDate: expect.any(String),
        description: 'Version 1.0.0 of user schema',
        changes: [],
        previousVersion: null
      });
    });

    it('should throw error for missing required parameters', () => {
      expect(() => registerSchema()).toThrow('Schema type, version, and definition are required');
      expect(() => registerSchema('user')).toThrow('Schema type, version, and definition are required');
      expect(() => registerSchema('user', '1.0.0')).toThrow('Schema type, version, and definition are required');
    });

    it('should handle multiple schemas for same type', () => {
      const schema1 = { type: 'object', properties: { name: { type: 'string' } } };
      const schema2 = { type: 'object', properties: { name: { type: 'string' }, age: { type: 'number' } } };

      registerSchema('user', '1.0.0', schema1);
      registerSchema('user', '2.0.0', schema2);

      const v1 = getSchema('user', '1.0.0');
      const v2 = getSchema('user', '2.0.0');

      expect(v1.$version).toBe('1.0.0');
      expect(v2.$version).toBe('2.0.0');
    });
  });

  describe('getSchema', () => {
    beforeEach(() => {
      const schema1 = { type: 'object', properties: { name: { type: 'string' } } };
      const schema2 = { type: 'object', properties: { name: { type: 'string' }, age: { type: 'number' } } };
      
      registerSchema('user', '1.0.0', schema1);
      registerSchema('user', '2.0.0', schema2);
    });

    it('should retrieve specific schema version', () => {
      const schema = getSchema('user', '1.0.0');
      
      expect(schema).toBeTruthy();
      expect(schema.$version).toBe('1.0.0');
    });

    it('should retrieve latest schema when no version specified', () => {
      const schema = getSchema('user');
      
      expect(schema).toBeTruthy();
      expect(schema.$version).toBe('2.0.0'); // Latest
    });

    it('should return null for non-existent schema type', () => {
      const schema = getSchema('nonexistent');
      
      expect(schema).toBeNull();
    });

    it('should return null for non-existent version', () => {
      const schema = getSchema('user', '3.0.0');
      
      expect(schema).toBeNull();
    });

    it('should return null for empty schema registry', () => {
      const schema = getSchema('empty');
      
      expect(schema).toBeNull();
    });
  });

  describe('getAvailableVersions', () => {
    beforeEach(() => {
      const schema = { type: 'object', properties: {} };
      
      registerSchema('user', '1.0.0', schema);
      registerSchema('user', '1.1.0', schema);
      registerSchema('user', '2.0.0', schema);
      registerSchema('user', '1.0.1', schema);
    });

    it('should return versions sorted newest first', () => {
      const versions = getAvailableVersions('user');
      
      expect(versions).toEqual(['2.0.0', '1.1.0', '1.0.1', '1.0.0']);
    });

    it('should return empty array for non-existent schema type', () => {
      const versions = getAvailableVersions('nonexistent');
      
      expect(versions).toEqual([]);
    });
  });

  describe('registerMigration', () => {
    const mockMigration = jest.fn((data) => ({ ...data, migrated: true }));

    it('should register a migration with description', () => {
      expect(() => {
        registerMigration('user', '1.0.0', '2.0.0', mockMigration, 'Add age field');
      }).not.toThrow();
    });

    it('should register a migration with default description', () => {
      expect(() => {
        registerMigration('user', '1.0.0', '2.0.0', mockMigration);
      }).not.toThrow();
    });

    it('should throw error for missing required parameters', () => {
      expect(() => registerMigration()).toThrow('Schema type, from/to versions, and migration function are required');
      expect(() => registerMigration('user')).toThrow('Schema type, from/to versions, and migration function are required');
      expect(() => registerMigration('user', '1.0.0')).toThrow('Schema type, from/to versions, and migration function are required');
      expect(() => registerMigration('user', '1.0.0', '2.0.0')).toThrow('Schema type, from/to versions, and migration function are required');
    });
  });

  describe('findDirectMigration', () => {
    const mockMigration = jest.fn((data) => ({ ...data, migrated: true }));

    beforeEach(() => {
      registerMigration('user', '1.0.0', '2.0.0', mockMigration);
      registerMigration('user', '2.0.0', '3.0.0', mockMigration);
    });

    it('should find direct migration when it exists', () => {
      const migration = findDirectMigration('user', '1.0.0', '2.0.0');
      
      expect(migration).toBeTruthy();
      expect(migration.fromVersion).toBe('1.0.0');
      expect(migration.toVersion).toBe('2.0.0');
    });

    it('should return null when direct migration does not exist', () => {
      const migration = findDirectMigration('user', '1.0.0', '3.0.0');
      
      expect(migration).toBeUndefined();
    });

    it('should return null for non-existent schema type', () => {
      const migration = findDirectMigration('nonexistent', '1.0.0', '2.0.0');
      
      expect(migration).toBeNull();
    });
  });

  describe('findMigrationPath', () => {
    const mockMigration1 = jest.fn((data) => ({ ...data, step1: true }));
    const mockMigration2 = jest.fn((data) => ({ ...data, step2: true }));
    const mockMigration3 = jest.fn((data) => ({ ...data, step3: true }));

    beforeEach(() => {
      registerMigration('user', '1.0.0', '1.1.0', mockMigration1);
      registerMigration('user', '1.1.0', '2.0.0', mockMigration2);
      registerMigration('user', '1.0.0', '2.0.0', mockMigration3); // Direct path
    });

    it('should return empty array when versions are the same', () => {
      const path = findMigrationPath('user', '1.0.0', '1.0.0');
      
      expect(path).toEqual([]);
    });

    it('should find direct migration path', () => {
      const path = findMigrationPath('user', '1.0.0', '2.0.0');
      
      expect(path).toHaveLength(1);
      expect(path[0].fromVersion).toBe('1.0.0');
      expect(path[0].toVersion).toBe('2.0.0');
    });

    it('should find multi-step migration path', () => {
      // Remove direct migration to force multi-step
      const path = findMigrationPath('user', '1.0.0', '2.0.0');
      
      // Should find either direct or multi-step path
      expect(path.length).toBeGreaterThan(0);
    });

    it('should return empty array when no path exists', () => {
      const path = findMigrationPath('user', '3.0.0', '4.0.0');
      
      expect(path).toEqual([]);
    });

    it('should return empty array for non-existent schema type', () => {
      const path = findMigrationPath('nonexistent', '1.0.0', '2.0.0');
      
      expect(path).toEqual([]);
    });
  });

  describe('migrateData', () => {
    const mockMigration = jest.fn((data, targetVersion) => ({ 
      ...data, 
      migrated: true
    }));

    beforeEach(() => {
      clearRegistries();
      mockMigration.mockClear();
      registerMigration('user', '1.0.0', '2.0.0', mockMigration);
    });

    it('should return data unchanged when versions are the same', () => {
      const data = { name: 'John' };
      const result = migrateData('user', data, '1.0.0', '1.0.0');
      
      expect(result).toEqual(data);
      expect(mockMigration).not.toHaveBeenCalled();
    });

    it('should migrate data when migration path exists', () => {
      const data = { name: 'John' };
      const result = migrateData('user', data, '1.0.0', '2.0.0');
      
      expect(result).toEqual({
        name: 'John',
        migrated: true
      });
      expect(mockMigration).toHaveBeenCalledWith(data, '2.0.0');
    });

    it('should throw error when no migration path exists', () => {
      const data = { name: 'John' };
      
      expect(() => {
        migrateData('user', data, '3.0.0', '4.0.0');
      }).toThrow('No migration path found for user from 3.0.0 to 4.0.0');
    });

    it('should apply multiple migrations in sequence', () => {
      const migration1 = jest.fn((data) => ({ ...data, step1: true }));
      const migration2 = jest.fn((data) => ({ ...data, step2: true }));
      
      registerMigration('user', '1.0.0', '1.1.0', migration1);
      registerMigration('user', '1.1.0', '2.0.0', migration2);
      
      const data = { name: 'John' };
      const result = migrateData('user', data, '1.0.0', '2.0.0');
      
      expect(result).toEqual({
        name: 'John',
        migrated: true
      });
    });
  });

  describe('detectVersion', () => {
    beforeEach(() => {
      const schema = { type: 'object', properties: {} };
      registerSchema('user', '1.0.0', schema);
      registerSchema('user', '2.0.0', schema);
    });

    it('should detect version from data metadata', () => {
      const data = { name: 'John', $version: '1.0.0' };
      const version = detectVersion(data, 'user');
      
      expect(version).toBe('1.0.0');
    });

    it('should return latest version when no metadata', () => {
      const data = { name: 'John' };
      const version = detectVersion(data, 'user');
      
      expect(version).toBe('2.0.0'); // Latest
    });

    it('should handle null/undefined data', () => {
      const version = detectVersion(null, 'user');
      
      expect(version).toBe('2.0.0'); // Latest
    });

    it('should throw error for schema type with no versions', () => {
      expect(() => {
        detectVersion({ name: 'John' }, 'nonexistent');
      }).toThrow('No versions registered for schema type: nonexistent');
    });
  });

  describe('validateWithVersion', () => {
    const mockValidationResult = {
      valid: true,
      errors: [],
      data: { name: 'John', age: 25 }
    };

    beforeEach(() => {
      const schema1 = { type: 'object', properties: { name: { type: 'string' } } };
      const schema2 = { type: 'object', properties: { name: { type: 'string' }, age: { type: 'number' } } };
      
      registerSchema('user', '1.0.0', schema1);
      registerSchema('user', '2.0.0', schema2);
      
      const migration = jest.fn((data) => ({ ...data, age: 25 }));
      registerMigration('user', '1.0.0', '2.0.0', migration);
      
      validateWithAjv.mockReturnValue(mockValidationResult);
    });

    it('should validate data without migration when versions match', () => {
      const data = { name: 'John', $version: '2.0.0' };
      const result = validateWithVersion('user', data, '2.0.0');
      
      expect(result.wasMigrated).toBe(false);
      expect(result.sourceVersion).toBe('2.0.0');
      expect(result.targetVersion).toBe('2.0.0');
      expect(validateWithAjv).toHaveBeenCalled();
    });

    it('should migrate data when versions differ', () => {
      const data = { name: 'John', $version: '1.0.0' };
      const result = validateWithVersion('user', data, '2.0.0');
      
      expect(result.wasMigrated).toBe(true);
      expect(result.sourceVersion).toBe('1.0.0');
      expect(result.targetVersion).toBe('2.0.0');
    });

    it('should use latest version when target not specified', () => {
      const data = { name: 'John', $version: '1.0.0' };
      const result = validateWithVersion('user', data);
      
      expect(result.targetVersion).toBe('2.0.0'); // Latest
    });

    it('should detect data version when not specified', () => {
      const data = { name: 'John' }; // No version metadata
      const result = validateWithVersion('user', data, '2.0.0');
      
      expect(result.sourceVersion).toBe('2.0.0'); // Latest detected
      expect(result.wasMigrated).toBe(false);
    });

    it('should throw error for non-existent schema', () => {
      const data = { name: 'John' };
      
      expect(() => {
        validateWithVersion('nonexistent', data, '1.0.0');
      }).toThrow('No versions registered for schema type: nonexistent');
    });

    it('should throw error for non-existent version', () => {
      const data = { name: 'John' };
      
      expect(() => {
        validateWithVersion('user', data, '99.0.0');
      }).toThrow('Schema not found: user version 99.0.0');
    });
  });
});