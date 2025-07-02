/**
 * Schema Version Manager
 * 
 * This utility provides functions to manage schema versions and migrations,
 * ensuring backward compatibility and data integrity when schemas evolve.
 */

/**
 * Schema version metadata structure
 * @typedef {Object} SchemaVersionMeta
 * @property {string} version - Semantic version of the schema (e.g., "1.0.0")
 * @property {string} releaseDate - ISO date string when this version was released
 * @property {string} description - Description of this schema version
 * @property {string[]} [changes] - List of changes from previous version
 * @property {string} [previousVersion] - Reference to previous version
 */

/**
 * Schema migration function
 * @typedef {function(Object, string): Object} MigrationFunction
 * @param {Object} data - Data to migrate
 * @param {string} targetVersion - Target version to migrate to
 * @returns {Object} Migrated data
 */

/**
 * Schema migration definition
 * @typedef {Object} SchemaMigration
 * @property {string} fromVersion - Source schema version
 * @property {string} toVersion - Target schema version
 * @property {MigrationFunction} migrate - Function to transform data
 * @property {string} [description] - Description of this migration
 */

// Store schema definitions by type and version
const schemaRegistry = {};

// Store migration functions between versions
const migrationRegistry = {};

/**
 * Register a schema with version information
 * 
 * @param {string} schemaType - Type of schema (e.g., 'user', 'exam_result')
 * @param {string} version - Schema version (e.g., '1.0.0')
 * @param {Object} schema - JSON Schema definition
 * @param {SchemaVersionMeta} meta - Metadata about this schema version
 * @returns {Object} The registered schema with added metadata
 */
export const registerSchema = (schemaType, version, schema, meta = {}) => {
  if (!schemaType || !version || !schema) {
    throw new Error('Schema type, version, and definition are required');
  }
  
  // Initialize registry for this schema type if needed
  if (!schemaRegistry[schemaType]) {
    schemaRegistry[schemaType] = {};
  }
  
  // Add version metadata to the schema
  const schemaWithMeta = {
    ...schema,
    $version: version,
    $schemaType: schemaType,
    $meta: {
      version,
      releaseDate: meta.releaseDate || new Date().toISOString(),
      description: meta.description || `Version ${version} of ${schemaType} schema`,
      changes: meta.changes || [],
      previousVersion: meta.previousVersion || null
    }
  };
  
  // Register the schema
  schemaRegistry[schemaType][version] = schemaWithMeta;
  
  return schemaWithMeta;
};

/**
 * Retrieve a schema by type and version
 * 
 * @param {string} schemaType - Type of schema (e.g., 'user', 'exam_result')
 * @param {string} [version] - Schema version (e.g., '1.0.0'); if omitted, returns latest
 * @returns {Object|null} The requested schema or null if not found
 */
export const getSchema = (schemaType, version) => {
  if (!schemaRegistry[schemaType]) {
    return null;
  }
  
  // If version is specified, return that version or null if not found
  if (version) {
    return schemaRegistry[schemaType][version] || null;
  }
  
  // Otherwise, find the latest version
  const versions = Object.keys(schemaRegistry[schemaType])
    .sort((a, b) => compareVersions(b, a)); // Sort descending
    
  if (versions.length === 0) {
    return null;
  }
  
  return schemaRegistry[schemaType][versions[0]];
};

/**
 * Get all available versions for a schema type
 * 
 * @param {string} schemaType - Type of schema
 * @returns {string[]} Array of available versions, sorted newest first
 */
export const getAvailableVersions = (schemaType) => {
  if (!schemaRegistry[schemaType]) {
    return [];
  }
  
  return Object.keys(schemaRegistry[schemaType])
    .sort((a, b) => compareVersions(b, a)); // Sort descending
};

/**
 * Compare two semantic version strings
 * 
 * @param {string} a - First version
 * @param {string} b - Second version
 * @returns {number} -1 if a < b, 0 if a === b, 1 if a > b
 */
export const compareVersions = (a, b) => {
  const partsA = a.split('.').map(Number);
  const partsB = b.split('.').map(Number);
  
  for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
    const partA = i < partsA.length ? partsA[i] : 0;
    const partB = i < partsB.length ? partsB[i] : 0;
    
    if (partA > partB) {
      return 1;
    }
    if (partA < partB) {
      return -1;
    }
  }
  
  return 0;
};

/**
 * Register a migration between schema versions
 * 
 * @param {string} schemaType - Type of schema (e.g., 'user', 'exam_result')
 * @param {string} fromVersion - Source schema version
 * @param {string} toVersion - Target schema version
 * @param {MigrationFunction} migrationFn - Function to transform data
 * @param {string} [description] - Description of this migration
 */
export const registerMigration = (
  schemaType, 
  fromVersion, 
  toVersion, 
  migrationFn,
  description = ''
) => {
  if (!schemaType || !fromVersion || !toVersion || !migrationFn) {
    throw new Error('Schema type, from/to versions, and migration function are required');
  }
  
  // Initialize registry for this schema type if needed
  if (!migrationRegistry[schemaType]) {
    migrationRegistry[schemaType] = [];
  }
  
  // Add migration
  migrationRegistry[schemaType].push({
    fromVersion,
    toVersion,
    migrate: migrationFn,
    description: description || `Migrate ${schemaType} from ${fromVersion} to ${toVersion}`
  });
};

/**
 * Find a direct migration path between versions
 * 
 * @param {string} schemaType - Type of schema
 * @param {string} fromVersion - Source version
 * @param {string} toVersion - Target version
 * @returns {SchemaMigration|null} Migration path or null if not found
 */
export const findDirectMigration = (schemaType, fromVersion, toVersion) => {
  if (!migrationRegistry[schemaType]) {
    return null;
  }
  
  return migrationRegistry[schemaType].find(
    migration => 
      migration.fromVersion === fromVersion && 
      migration.toVersion === toVersion
  );
};

/**
 * Find the best migration path between versions
 * 
 * @param {string} schemaType - Type of schema
 * @param {string} fromVersion - Source version
 * @param {string} toVersion - Target version
 * @returns {SchemaMigration[]} Array of migrations to apply in sequence
 */
export const findMigrationPath = (schemaType, fromVersion, toVersion) => {
  if (!migrationRegistry[schemaType]) {
    return [];
  }
  
  // If versions are the same, no migration needed
  if (fromVersion === toVersion) {
    return [];
  }
  
  // Check for direct migration
  const directMigration = findDirectMigration(schemaType, fromVersion, toVersion);
  if (directMigration) {
    return [directMigration];
  }
  
  // Implement breadth-first search to find shortest path
  const queue = [{ version: fromVersion, path: [] }];
  const visited = new Set([fromVersion]);
  
  while (queue.length > 0) {
    const { version, path } = queue.shift();
    
    // Find all migrations starting from this version
    const possibleMigrations = migrationRegistry[schemaType].filter(
      migration => migration.fromVersion === version
    );
    
    for (const migration of possibleMigrations) {
      if (migration.toVersion === toVersion) {
        // Found a path to the target
        return [...path, migration];
      }
      
      if (!visited.has(migration.toVersion)) {
        visited.add(migration.toVersion);
        queue.push({
          version: migration.toVersion,
          path: [...path, migration]
        });
      }
    }
  }
  
  // No path found
  return [];
};

/**
 * Migrate data from one schema version to another
 * 
 * @param {string} schemaType - Type of schema
 * @param {Object} data - Data to migrate
 * @param {string} fromVersion - Source version
 * @param {string} toVersion - Target version
 * @returns {Object} Migrated data
 * @throws {Error} If no migration path is found
 */
export const migrateData = (schemaType, data, fromVersion, toVersion) => {
  // If versions are the same, return data as is
  if (fromVersion === toVersion) {
    return data;
  }
  
  // Find migration path
  const migrationPath = findMigrationPath(schemaType, fromVersion, toVersion);
  
  if (migrationPath.length === 0) {
    throw new Error(
      `No migration path found for ${schemaType} from ${fromVersion} to ${toVersion}`
    );
  }
  
  // Apply migrations in sequence
  let migratedData = { ...data };
  
  for (const migration of migrationPath) {
    migratedData = migration.migrate(migratedData, migration.toVersion);
  }
  
  return migratedData;
};

/**
 * Get the schema version from data or use latest
 * 
 * @param {Object} data - Data object
 * @param {string} schemaType - Type of schema
 * @returns {string} Schema version to use
 */
export const detectVersion = (data, schemaType) => {
  // Check if data has version metadata
  if (data && data.$version) {
    return data.$version;
  }
  
  // Otherwise use latest version
  const versions = getAvailableVersions(schemaType);
  if (versions.length === 0) {
    throw new Error(`No versions registered for schema type: ${schemaType}`);
  }
  
  return versions[0]; // Latest version
};

/**
 * Validate data against a schema with version awareness
 * 
 * @param {string} schemaType - Type of schema
 * @param {Object} data - Data to validate
 * @param {string} [targetVersion] - Target schema version (default: latest)
 * @returns {Object} Validation result with migrated data if needed
 */
export const validateWithVersion = (schemaType, data, targetVersion) => {
  // Detect data version
  const dataVersion = detectVersion(data, schemaType);
  
  // Determine target version if not specified
  const versions = getAvailableVersions(schemaType);
  const actualTargetVersion = targetVersion || versions[0];
  
  // Get the appropriate schema
  const schema = getSchema(schemaType, actualTargetVersion);
  if (!schema) {
    throw new Error(`Schema not found: ${schemaType} version ${actualTargetVersion}`);
  }
  
  // If data needs migration, migrate it
  let processedData = data;
  let wasMigrated = false;
  
  if (dataVersion !== actualTargetVersion) {
    processedData = migrateData(schemaType, data, dataVersion, actualTargetVersion);
    wasMigrated = true;
  }
  
  // Import the validation function dynamically to avoid circular dependencies
  const { validateWithAjv } = require('./schemaValidation');
  
  // Validate with the target schema
  const validation = validateWithAjv(schema, processedData);
  
  return {
    ...validation,
    data: processedData,
    wasMigrated,
    sourceVersion: dataVersion,
    targetVersion: actualTargetVersion
  };
};

// Helper functions for testing
export const clearRegistries = () => {
  Object.keys(schemaRegistry).forEach(key => delete schemaRegistry[key]);
  Object.keys(migrationRegistry).forEach(key => delete migrationRegistry[key]);
};

export default {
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
};