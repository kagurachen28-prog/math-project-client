// Mock semver to handle version comparisons
jest.mock('semver', () => ({
  valid: jest.fn(),
  compare: jest.fn()
}));

// Mock ajv
jest.mock('ajv', () => {
  const mockCompile = jest.fn();
  return jest.fn(() => ({
    compile: mockCompile
  }));
});

jest.mock('ajv-formats', () => jest.fn());

import semver from 'semver';
import Ajv from 'ajv';
import schemaVersioning from '../../utils/schemaVersioning';

describe('schemaVersioning', () => {
  let mockValidator;
  let mockCompile;

  beforeEach(() => {
    // Reset the singleton instance for each test
    schemaVersioning.schemas = {};
    schemaVersioning.migrations = {};
    
    // Setup mock validator
    mockValidator = jest.fn();
    mockValidator.errors = [];
    
    mockCompile = jest.fn(() => mockValidator);
    schemaVersioning.ajv = { compile: mockCompile };
    
    // Setup semver mocks
    semver.valid.mockImplementation((version) => {
      return /^\d+\.\d+\.\d+$/.test(version);
    });
    
    semver.compare.mockImplementation((a, b) => {
      const parseVersion = (v) => v.split('.').map(Number);
      const versionA = parseVersion(a);
      const versionB = parseVersion(b);
      
      for (let i = 0; i < 3; i++) {
        if (versionA[i] > versionB[i]) return 1;
        if (versionA[i] < versionB[i]) return -1;
      }
      return 0;
    });
    
    jest.clearAllMocks();
  });

  describe('registerSchema', () => {
    it('should register a schema with valid parameters', () => {
      const schema = {
        type: 'object',
        properties: {
          name: { type: 'string' }
        }
      };

      const result = schemaVersioning.registerSchema('user', '1.0.0', schema);

      expect(result).toBe(true);
      expect(semver.valid).toHaveBeenCalledWith('1.0.0');
      expect(mockCompile).toHaveBeenCalledWith(schema);
      expect(schemaVersioning.schemas.user).toBeDefined();
      expect(schemaVersioning.schemas.user.versions['1.0.0']).toBeDefined();
      expect(schemaVersioning.schemas.user.current).toBe('1.0.0');
    });

    it('should register schema with options', () => {
      const schema = { type: 'object', properties: {} };
      const options = {
        setCurrent: false,
        createdAt: '2023-01-01T00:00:00Z',
        description: 'Test schema'
      };

      const result = schemaVersioning.registerSchema('test', '1.0.0', schema, options);

      expect(result).toBe(true);
      expect(schemaVersioning.schemas.test.versions['1.0.0'].createdAt).toBe('2023-01-01T00:00:00Z');
      expect(schemaVersioning.schemas.test.versions['1.0.0'].description).toBe('Test schema');
    });

    it('should set first version as current by default', () => {
      const schema = { type: 'object', properties: {} };

      schemaVersioning.registerSchema('user', '1.0.0', schema);

      expect(schemaVersioning.schemas.user.current).toBe('1.0.0');
    });

    it('should not change current version when setCurrent is false', () => {
      const schema = { type: 'object', properties: {} };

      schemaVersioning.registerSchema('user', '1.0.0', schema);
      schemaVersioning.registerSchema('user', '2.0.0', schema, { setCurrent: false });

      expect(schemaVersioning.schemas.user.current).toBe('1.0.0');
    });

    it('should throw error for missing required parameters', () => {
      expect(() => {
        schemaVersioning.registerSchema();
      }).toThrow('Schema name, version, and schema object are required');

      expect(() => {
        schemaVersioning.registerSchema('user');
      }).toThrow('Schema name, version, and schema object are required');

      expect(() => {
        schemaVersioning.registerSchema('user', '1.0.0');
      }).toThrow('Schema name, version, and schema object are required');
    });

    it('should throw error for invalid version format', () => {
      const schema = { type: 'object', properties: {} };
      
      semver.valid.mockReturnValue(false);

      expect(() => {
        schemaVersioning.registerSchema('user', 'invalid', schema);
      }).toThrow('Invalid version format: invalid. Must be semver format (e.g., 1.0.0)');
    });

    it('should throw error for invalid schema', () => {
      const schema = { type: 'object', properties: {} };
      
      mockCompile.mockImplementation(() => {
        throw new Error('Invalid schema');
      });

      expect(() => {
        schemaVersioning.registerSchema('user', '1.0.0', schema);
      }).toThrow('Invalid schema for user version 1.0.0: Invalid schema');
    });
  });

  describe('registerMigration', () => {
    beforeEach(() => {
      const schema = { type: 'object', properties: {} };
      schemaVersioning.registerSchema('user', '1.0.0', schema);
      schemaVersioning.registerSchema('user', '2.0.0', schema);
    });

    it('should register migration with valid parameters', () => {
      const upMigration = jest.fn();
      const downMigration = jest.fn();

      const result = schemaVersioning.registerMigration(
        'user', 
        '1.0.0', 
        '2.0.0', 
        upMigration, 
        downMigration
      );

      expect(result).toBe(true);
      expect(schemaVersioning.migrations.user['1.0.0']['2.0.0']).toBe(upMigration);
      expect(schemaVersioning.migrations.user['2.0.0']['1.0.0']).toBe(downMigration);
    });

    it('should throw error for missing required parameters', () => {
      expect(() => {
        schemaVersioning.registerMigration();
      }).toThrow('Schema name, both versions, and both migration functions are required');

      expect(() => {
        schemaVersioning.registerMigration('user', '1.0.0', '2.0.0', jest.fn());
      }).toThrow('Schema name, both versions, and both migration functions are required');
    });

    it('should throw error for invalid version format', () => {
      semver.valid.mockReturnValue(false);

      expect(() => {
        schemaVersioning.registerMigration('user', 'invalid', '2.0.0', jest.fn(), jest.fn());
      }).toThrow('Invalid version format. Must be semver format (e.g., 1.0.0)');
    });

    it('should throw error for non-existent schema versions', () => {
      expect(() => {
        schemaVersioning.registerMigration('user', '1.0.0', '3.0.0', jest.fn(), jest.fn());
      }).toThrow('Cannot register migration: one or both schema versions not found');
    });
  });

  describe('getAvailableVersions', () => {
    it('should return sorted versions', () => {
      const schema = { type: 'object', properties: {} };
      
      schemaVersioning.registerSchema('user', '2.0.0', schema);
      schemaVersioning.registerSchema('user', '1.0.0', schema);
      schemaVersioning.registerSchema('user', '1.1.0', schema);

      const versions = schemaVersioning.getAvailableVersions('user');

      expect(versions).toEqual(['1.0.0', '1.1.0', '2.0.0']);
      expect(semver.compare).toHaveBeenCalled();
    });

    it('should return empty array for non-existent schema', () => {
      const versions = schemaVersioning.getAvailableVersions('nonexistent');

      expect(versions).toEqual([]);
    });
  });

  describe('getCurrentVersion', () => {
    it('should return current version', () => {
      const schema = { type: 'object', properties: {} };
      schemaVersioning.registerSchema('user', '1.0.0', schema);

      const current = schemaVersioning.getCurrentVersion('user');

      expect(current).toBe('1.0.0');
    });

    it('should throw error for non-existent schema', () => {
      expect(() => {
        schemaVersioning.getCurrentVersion('nonexistent');
      }).toThrow('Schema nonexistent not found');
    });
  });

  describe('getSchema', () => {
    beforeEach(() => {
      const schema1 = { type: 'object', properties: { name: { type: 'string' } } };
      const schema2 = { type: 'object', properties: { name: { type: 'string' }, age: { type: 'number' } } };
      
      schemaVersioning.registerSchema('user', '1.0.0', schema1);
      schemaVersioning.registerSchema('user', '2.0.0', schema2, { setCurrent: true });
    });

    it('should return specific version', () => {
      const schema = schemaVersioning.getSchema('user', '1.0.0');

      expect(schema).toEqual({ type: 'object', properties: { name: { type: 'string' } } });
    });

    it('should return current version when version is "current"', () => {
      const schema = schemaVersioning.getSchema('user', 'current');

      // Should return current version (which is 2.0.0 - the last one registered)
      expect(schema).toEqual({ type: 'object', properties: { name: { type: 'string' }, age: { type: 'number' } } });
    });

    it('should return current version when version is "latest"', () => {
      const schema = schemaVersioning.getSchema('user', 'latest');

      // Should return current version (which is 2.0.0 - the last one registered)
      expect(schema).toEqual({ type: 'object', properties: { name: { type: 'string' }, age: { type: 'number' } } });
    });

    it('should return current version when no version specified', () => {
      const schema = schemaVersioning.getSchema('user');

      // Should return current version (which is 2.0.0 - the last one registered)
      expect(schema).toEqual({ type: 'object', properties: { name: { type: 'string' }, age: { type: 'number' } } });
    });

    it('should throw error for non-existent schema', () => {
      expect(() => {
        schemaVersioning.getSchema('nonexistent');
      }).toThrow('Schema nonexistent not found');
    });

    it('should throw error for non-existent version', () => {
      expect(() => {
        schemaVersioning.getSchema('user', '3.0.0');
      }).toThrow('Version 3.0.0 not found for schema user');
    });
  });

  describe('setCurrentVersion', () => {
    beforeEach(() => {
      const schema = { type: 'object', properties: {} };
      schemaVersioning.registerSchema('user', '1.0.0', schema);
      schemaVersioning.registerSchema('user', '2.0.0', schema, { setCurrent: false });
    });

    it('should set current version', () => {
      const result = schemaVersioning.setCurrentVersion('user', '2.0.0');

      expect(result).toBe(true);
      expect(schemaVersioning.schemas.user.current).toBe('2.0.0');
    });

    it('should throw error for non-existent schema', () => {
      expect(() => {
        schemaVersioning.setCurrentVersion('nonexistent', '1.0.0');
      }).toThrow('Schema nonexistent not found');
    });

    it('should throw error for non-existent version', () => {
      expect(() => {
        schemaVersioning.setCurrentVersion('user', '3.0.0');
      }).toThrow('Version 3.0.0 not found for schema user');
    });
  });

  describe('checkCompatibility', () => {
    beforeEach(() => {
      const schema = { type: 'object', properties: { name: { type: 'string' } } };
      schemaVersioning.registerSchema('user', '1.0.0', schema);
    });

    it('should return valid result for compatible data', () => {
      mockValidator.mockReturnValue(true);
      
      const result = schemaVersioning.checkCompatibility('user', { name: 'John' }, '1.0.0');

      expect(result).toEqual({
        valid: true,
        errors: null
      });
      expect(mockValidator).toHaveBeenCalledWith({ name: 'John' });
    });

    it('should return invalid result for incompatible data', () => {
      mockValidator.mockReturnValue(false);
      mockValidator.errors = [{ field: 'name', message: 'required' }];
      
      const result = schemaVersioning.checkCompatibility('user', {}, '1.0.0');

      expect(result).toEqual({
        valid: false,
        errors: [{ field: 'name', message: 'required' }]
      });
    });

    it('should use current version when version is "current"', () => {
      mockValidator.mockReturnValue(true);
      
      const result = schemaVersioning.checkCompatibility('user', { name: 'John' }, 'current');

      expect(result.valid).toBe(true);
    });

    it('should throw error for non-existent schema', () => {
      expect(() => {
        schemaVersioning.checkCompatibility('nonexistent', {});
      }).toThrow('Schema nonexistent not found');
    });

    it('should throw error for non-existent version', () => {
      expect(() => {
        schemaVersioning.checkCompatibility('user', {}, '2.0.0');
      }).toThrow('Version 2.0.0 not found for schema user');
    });
  });

  describe('_findMigrationPath', () => {
    beforeEach(() => {
      const schema = { type: 'object', properties: {} };
      schemaVersioning.registerSchema('user', '1.0.0', schema);
      schemaVersioning.registerSchema('user', '1.1.0', schema);
      schemaVersioning.registerSchema('user', '2.0.0', schema);
    });

    it('should return empty array for same versions', () => {
      const path = schemaVersioning._findMigrationPath('user', '1.0.0', '1.0.0');

      expect(path).toEqual([]);
    });

    it('should return forward migration path', () => {
      const path = schemaVersioning._findMigrationPath('user', '1.0.0', '2.0.0');

      expect(path).toEqual(['1.0.0', '1.1.0', '2.0.0']);
    });

    it('should return backward migration path', () => {
      const path = schemaVersioning._findMigrationPath('user', '2.0.0', '1.0.0');

      expect(path).toEqual(['2.0.0', '1.1.0', '1.0.0']);
    });

    it('should resolve current version', () => {
      // Set current version first
      schemaVersioning.setCurrentVersion('user', '2.0.0');
      const path = schemaVersioning._findMigrationPath('user', 'current', '1.0.0');

      expect(path).toEqual(['2.0.0', '1.1.0', '1.0.0']);
    });

    it('should throw error for non-existent versions', () => {
      expect(() => {
        schemaVersioning._findMigrationPath('user', '1.0.0', '3.0.0');
      }).toThrow('Cannot find migration path: one or both versions not found');
    });
  });

  describe('migrateData', () => {
    beforeEach(() => {
      const schema = { type: 'object', properties: {} };
      schemaVersioning.registerSchema('user', '1.0.0', schema);
      schemaVersioning.registerSchema('user', '1.1.0', schema);
      schemaVersioning.registerSchema('user', '2.0.0', schema);
    });

    it('should return data unchanged for same versions', () => {
      const data = { name: 'John' };
      const result = schemaVersioning.migrateData('user', data, '1.0.0', '1.0.0');

      expect(result).toEqual(data);
    });

    it('should migrate data through single step', () => {
      const migration = jest.fn((data) => ({ ...data, migrated: true }));
      schemaVersioning.registerMigration('user', '1.0.0', '1.1.0', migration, jest.fn());

      const data = { name: 'John' };
      const result = schemaVersioning.migrateData('user', data, '1.0.0', '1.1.0');

      expect(result).toEqual({ name: 'John', migrated: true });
      expect(migration).toHaveBeenCalledWith(data);
    });

    it('should migrate data through multiple steps', () => {
      const migration1 = jest.fn((data) => ({ ...data, step1: true }));
      const migration2 = jest.fn((data) => ({ ...data, step2: true }));
      
      schemaVersioning.registerMigration('user', '1.0.0', '1.1.0', migration1, jest.fn());
      schemaVersioning.registerMigration('user', '1.1.0', '2.0.0', migration2, jest.fn());

      const data = { name: 'John' };
      const result = schemaVersioning.migrateData('user', data, '1.0.0', '2.0.0');

      expect(result).toEqual({ name: 'John', step1: true, step2: true });
      expect(migration1).toHaveBeenCalled();
      expect(migration2).toHaveBeenCalled();
    });

    it('should throw error for missing migration function', () => {
      const data = { name: 'John' };

      expect(() => {
        schemaVersioning.migrateData('user', data, '1.0.0', '1.1.0');
      }).toThrow('No migration function found from 1.0.0 to 1.1.0');
    });

    it('should throw error when migration function throws', () => {
      const migration = jest.fn(() => {
        throw new Error('Migration failed');
      });
      schemaVersioning.registerMigration('user', '1.0.0', '1.1.0', migration, jest.fn());

      const data = { name: 'John' };

      expect(() => {
        schemaVersioning.migrateData('user', data, '1.0.0', '1.1.0');
      }).toThrow('Migration error from 1.0.0 to 1.1.0: Migration failed');
    });

    it('should throw error for non-existent schema', () => {
      expect(() => {
        schemaVersioning.migrateData('nonexistent', {}, '1.0.0', '2.0.0');
      }).toThrow('Schema nonexistent not found');
    });
  });

  describe('getMigrationPathInfo', () => {
    beforeEach(() => {
      const schema = { type: 'object', properties: {} };
      schemaVersioning.registerSchema('user', '1.0.0', schema);
      schemaVersioning.registerSchema('user', '1.1.0', schema);
      schemaVersioning.registerSchema('user', '2.0.0', schema);
    });

    it('should return migration path info with all migrations available', () => {
      const migration1 = jest.fn();
      const migration2 = jest.fn();
      
      schemaVersioning.registerMigration('user', '1.0.0', '1.1.0', migration1, jest.fn());
      schemaVersioning.registerMigration('user', '1.1.0', '2.0.0', migration2, jest.fn());

      const info = schemaVersioning.getMigrationPathInfo('user', '1.0.0', '2.0.0');

      expect(info).toEqual({
        schemaName: 'user',
        fromVersion: '1.0.0',
        toVersion: '2.0.0',
        steps: [
          { from: '1.0.0', to: '1.1.0', hasMigration: true },
          { from: '1.1.0', to: '2.0.0', hasMigration: true }
        ],
        complete: true
      });
    });

    it('should return migration path info with missing migrations', () => {
      const migration1 = jest.fn();
      schemaVersioning.registerMigration('user', '1.0.0', '1.1.0', migration1, jest.fn());
      // Missing migration from 1.1.0 to 2.0.0

      const info = schemaVersioning.getMigrationPathInfo('user', '1.0.0', '2.0.0');

      expect(info).toEqual({
        schemaName: 'user',
        fromVersion: '1.0.0',
        toVersion: '2.0.0',
        steps: [
          { from: '1.0.0', to: '1.1.0', hasMigration: true },
          { from: '1.1.0', to: '2.0.0', hasMigration: false }
        ],
        complete: false
      });
    });

    it('should handle current version resolution', () => {
      // Set current version first
      schemaVersioning.setCurrentVersion('user', '2.0.0');
      const info = schemaVersioning.getMigrationPathInfo('user', 'current', '1.0.0');

      expect(info.fromVersion).toBe('2.0.0');
      expect(info.toVersion).toBe('1.0.0');
    });
  });
});