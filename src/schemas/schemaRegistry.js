/**
 * Schema Version Registry Initialization
 * 
 * This module initializes the schema versioning registry with all
 * available schemas and migrations.
 */

import SchemaVersioning from '../utils/schemaVersioning';
import { 
  userSchemaV1, 
  userSchemaV1_1, 
  userSchemaV2,
  migrateUserV1ToV1_1,
  migrateUserV1_1ToV1,
  migrateUserV1_1ToV2,
  migrateUserV2ToV1_1
} from './userSchemaVersions';

/**
 * Initialize the schema version registry with all schemas and migrations
 */
export const initializeSchemaRegistry = () => {
  // Register user schema versions
  SchemaVersioning.registerSchema('user', '1.0.0', userSchemaV1, {
    createdAt: '2024-04-01T00:00:00Z',
    setCurrent: false
  });
  
  SchemaVersioning.registerSchema('user', '1.1.0', userSchemaV1_1, {
    createdAt: '2024-04-10T00:00:00Z',
    setCurrent: false
  });
  
  SchemaVersioning.registerSchema('user', '2.0.0', userSchemaV2, {
    createdAt: '2024-04-22T00:00:00Z',
    setCurrent: true // Set as the current version
  });
  
  // Register user schema migrations
  SchemaVersioning.registerMigration(
    'user', 
    '1.0.0', 
    '1.1.0', 
    migrateUserV1ToV1_1, 
    migrateUserV1_1ToV1
  );
  
  SchemaVersioning.registerMigration(
    'user', 
    '1.1.0', 
    '2.0.0', 
    migrateUserV1_1ToV2, 
    migrateUserV2ToV1_1
  );
  
  // Add additional schema registrations here as needed
};

/**
 * Get the current active user schema
 * 
 * @returns {Object} Current user schema
 */
export const getCurrentUserSchema = () => {
  return SchemaVersioning.getSchema('user', 'current');
};

/**
 * Get a specific version of the user schema
 * 
 * @param {string} version - Version to retrieve
 * @returns {Object} User schema for the specified version
 */
export const getUserSchema = (version) => {
  return SchemaVersioning.getSchema('user', version);
};

/**
 * Migrate user data between schema versions
 * 
 * @param {Object} userData - User data to migrate
 * @param {string} fromVersion - Source version (or 'current')
 * @param {string} toVersion - Target version (or 'latest')
 * @returns {Object} Migrated user data
 */
export const migrateUserData = (userData, fromVersion = 'current', toVersion = 'latest') => {
  return SchemaVersioning.migrateData('user', userData, fromVersion, toVersion);
};

// Initialize the schema registry when this module is imported
initializeSchemaRegistry();

export default {
  getCurrentUserSchema,
  getUserSchema,
  migrateUserData
};