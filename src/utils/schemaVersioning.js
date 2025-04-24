/**
 * Schema Versioning Utility
 * 
 * This utility manages schema versioning, migrations, and validation.
 * It provides functions to register schemas with versions, register migrations
 * between versions, and validate data against schemas.
 */

import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import semver from 'semver';

class SchemaVersioning {
  constructor() {
    // Initialize schema registry
    this.schemas = {};
    
    // Initialize migration functions registry
    this.migrations = {};
    
    // Initialize AJV validator
    this.ajv = new Ajv({ allErrors: true });
    addFormats(this.ajv);
  }

  /**
   * Register a schema with a specific version
   * @param {string} schemaName - The name of the schema
   * @param {string} version - The version of the schema (semver format)
   * @param {object} schema - The JSON schema definition
   * @param {object} options - Additional options
   * @param {boolean} options.setCurrent - Whether to set as current active version
   * @param {string} options.createdAt - The schema creation date
   * @param {string} options.description - Schema description
   */
  registerSchema(schemaName, version, schema, options = {}) {
    if (!schemaName || !version || !schema) {
      throw new Error('Schema name, version, and schema object are required');
    }

    // Validate version is in semver format
    if (!semver.valid(version)) {
      throw new Error(`Invalid version format: ${version}. Must be semver format (e.g., 1.0.0)`);
    }

    // Initialize schema registry for this schema name if it doesn't exist
    if (!this.schemas[schemaName]) {
      this.schemas[schemaName] = {
        versions: {},
        current: null
      };
    }

    // Add the schema to the registry
    this.schemas[schemaName].versions[version] = {
      schema,
      createdAt: options.createdAt || new Date().toISOString(),
      description: options.description || '',
    };

    // Set as current active version if specified or if this is the first version
    if (options.setCurrent || Object.keys(this.schemas[schemaName].versions).length === 1) {
      this.schemas[schemaName].current = version;
    }

    // Pre-compile schema for validation
    try {
      const validator = this.ajv.compile(schema);
      this.schemas[schemaName].versions[version].validator = validator;
    } catch (error) {
      throw new Error(`Invalid schema for ${schemaName} version ${version}: ${error.message}`);
    }

    return true;
  }

  /**
   * Register a migration function between schema versions
   * @param {string} schemaName - The name of the schema
   * @param {string} fromVersion - Source version
   * @param {string} toVersion - Target version
   * @param {Function} upMigration - Function to migrate from source to target
   * @param {Function} downMigration - Function to migrate from target back to source
   */
  registerMigration(schemaName, fromVersion, toVersion, upMigration, downMigration) {
    if (!schemaName || !fromVersion || !toVersion || !upMigration || !downMigration) {
      throw new Error('Schema name, both versions, and both migration functions are required');
    }

    // Validate versions are in semver format
    if (!semver.valid(fromVersion) || !semver.valid(toVersion)) {
      throw new Error('Invalid version format. Must be semver format (e.g., 1.0.0)');
    }

    // Check if schemas exist
    if (!this.schemas[schemaName] || 
        !this.schemas[schemaName].versions[fromVersion] ||
        !this.schemas[schemaName].versions[toVersion]) {
      throw new Error(`Cannot register migration: one or both schema versions not found`);
    }

    // Initialize migrations registry for this schema name if it doesn't exist
    if (!this.migrations[schemaName]) {
      this.migrations[schemaName] = {};
    }

    // Initialize migrations for the source version if it doesn't exist
    if (!this.migrations[schemaName][fromVersion]) {
      this.migrations[schemaName][fromVersion] = {};
    }

    // Initialize migrations for the target version if it doesn't exist
    if (!this.migrations[schemaName][toVersion]) {
      this.migrations[schemaName][toVersion] = {};
    }

    // Register the up and down migrations
    this.migrations[schemaName][fromVersion][toVersion] = upMigration;
    this.migrations[schemaName][toVersion][fromVersion] = downMigration;

    return true;
  }

  /**
   * Get all available versions for a schema
   * @param {string} schemaName - The name of the schema
   * @returns {Array} - Array of available versions
   */
  getAvailableVersions(schemaName) {
    if (!this.schemas[schemaName]) {
      return [];
    }

    // Get all versions and sort them by semver
    const versions = Object.keys(this.schemas[schemaName].versions);
    return versions.sort((a, b) => semver.compare(a, b));
  }

  /**
   * Get the current active version of a schema
   * @param {string} schemaName - The name of the schema
   * @returns {string} - Current version
   */
  getCurrentVersion(schemaName) {
    if (!this.schemas[schemaName]) {
      throw new Error(`Schema ${schemaName} not found`);
    }

    return this.schemas[schemaName].current;
  }

  /**
   * Get a schema by name and version
   * @param {string} schemaName - The name of the schema
   * @param {string} version - The version to get (or 'current' for the current version)
   * @returns {object} - The schema object
   */
  getSchema(schemaName, version = 'current') {
    if (!this.schemas[schemaName]) {
      throw new Error(`Schema ${schemaName} not found`);
    }

    let resolvedVersion = version;
    
    // Resolve 'current' to the actual current version
    if (version === 'current' || version === 'latest') {
      resolvedVersion = this.schemas[schemaName].current;
    }

    if (!this.schemas[schemaName].versions[resolvedVersion]) {
      throw new Error(`Version ${version} not found for schema ${schemaName}`);
    }

    return this.schemas[schemaName].versions[resolvedVersion].schema;
  }

  /**
   * Set the current active version of a schema
   * @param {string} schemaName - The name of the schema
   * @param {string} version - The version to set as current
   */
  setCurrentVersion(schemaName, version) {
    if (!this.schemas[schemaName]) {
      throw new Error(`Schema ${schemaName} not found`);
    }

    if (!this.schemas[schemaName].versions[version]) {
      throw new Error(`Version ${version} not found for schema ${schemaName}`);
    }

    this.schemas[schemaName].current = version;
    return true;
  }

  /**
   * Check if data is compatible with a schema version
   * @param {string} schemaName - The name of the schema
   * @param {object} data - The data to validate
   * @param {string} version - The version to validate against (or 'current')
   * @returns {object} - Validation result { valid, errors }
   */
  checkCompatibility(schemaName, data, version = 'current') {
    if (!this.schemas[schemaName]) {
      throw new Error(`Schema ${schemaName} not found`);
    }

    let resolvedVersion = version;
    
    // Resolve 'current' to the actual current version
    if (version === 'current' || version === 'latest') {
      resolvedVersion = this.schemas[schemaName].current;
    }

    if (!this.schemas[schemaName].versions[resolvedVersion]) {
      throw new Error(`Version ${version} not found for schema ${schemaName}`);
    }

    const validator = this.schemas[schemaName].versions[resolvedVersion].validator;
    const valid = validator(data);

    return {
      valid,
      errors: valid ? null : validator.errors
    };
  }

  /**
   * Find migration path between two versions
   * @param {string} schemaName - The name of the schema
   * @param {string} fromVersion - Source version
   * @param {string} toVersion - Target version
   * @returns {Array} - Array of version steps to migrate through
   * @private
   */
  _findMigrationPath(schemaName, fromVersion, toVersion) {
    // Resolve 'current' to the actual current version
    let resolvedFromVersion = fromVersion === 'current' || fromVersion === 'latest' 
      ? this.schemas[schemaName].current 
      : fromVersion;
      
    let resolvedToVersion = toVersion === 'current' || toVersion === 'latest'
      ? this.schemas[schemaName].current 
      : toVersion;

    // If source and target are the same, no migration needed
    if (resolvedFromVersion === resolvedToVersion) {
      return [];
    }

    // For simplicity, we'll use a greedy approach for now
    // In a more complex system, you might want a graph-based approach to find the optimal path
    
    const versions = this.getAvailableVersions(schemaName);
    const fromIndex = versions.indexOf(resolvedFromVersion);
    const toIndex = versions.indexOf(resolvedToVersion);
    
    if (fromIndex === -1 || toIndex === -1) {
      throw new Error(`Cannot find migration path: one or both versions not found`);
    }
    
    // Determine if we need to migrate up or down
    if (fromIndex < toIndex) {
      // Migrate up
      return versions.slice(fromIndex, toIndex + 1);
    } else {
      // Migrate down
      return versions.slice(toIndex, fromIndex + 1).reverse();
    }
  }

  /**
   * Migrate data from one schema version to another
   * @param {string} schemaName - The name of the schema
   * @param {object} data - The data to migrate
   * @param {string} fromVersion - Source version
   * @param {string} toVersion - Target version
   * @returns {object} - The migrated data
   */
  migrateData(schemaName, data, fromVersion, toVersion) {
    if (!this.schemas[schemaName]) {
      throw new Error(`Schema ${schemaName} not found`);
    }

    // Resolve 'current' to the actual current version
    let resolvedFromVersion = fromVersion === 'current' || fromVersion === 'latest' 
      ? this.schemas[schemaName].current 
      : fromVersion;
      
    let resolvedToVersion = toVersion === 'current' || toVersion === 'latest'
      ? this.schemas[schemaName].current 
      : toVersion;

    // If source and target are the same, no migration needed
    if (resolvedFromVersion === resolvedToVersion) {
      return data;
    }

    // Find migration path
    const migrationPath = this._findMigrationPath(schemaName, resolvedFromVersion, resolvedToVersion);
    
    if (migrationPath.length <= 1) {
      // No migration steps needed
      return data;
    }

    // Migrate data step by step
    let migratedData = { ...data };
    
    for (let i = 0; i < migrationPath.length - 1; i++) {
      const currentVersion = migrationPath[i];
      const nextVersion = migrationPath[i + 1];
      
      // Get migration function
      const migrationFn = this.migrations[schemaName]?.[currentVersion]?.[nextVersion];
      
      if (!migrationFn) {
        throw new Error(`No migration function found from ${currentVersion} to ${nextVersion}`);
      }
      
      try {
        // Apply migration
        migratedData = migrationFn(migratedData);
      } catch (error) {
        throw new Error(`Migration error from ${currentVersion} to ${nextVersion}: ${error.message}`);
      }
    }
    
    return migratedData;
  }

  /**
   * Get migration path information between two versions
   * @param {string} schemaName - The name of the schema
   * @param {string} fromVersion - Source version
   * @param {string} toVersion - Target version
   * @returns {object} - Migration path info
   */
  getMigrationPathInfo(schemaName, fromVersion, toVersion) {
    // Resolve 'current' to the actual current version
    let resolvedFromVersion = fromVersion === 'current' || fromVersion === 'latest' 
      ? this.schemas[schemaName].current 
      : fromVersion;
      
    let resolvedToVersion = toVersion === 'current' || toVersion === 'latest'
      ? this.schemas[schemaName].current 
      : toVersion;

    const path = this._findMigrationPath(schemaName, resolvedFromVersion, resolvedToVersion);
    
    const steps = [];
    
    for (let i = 0; i < path.length - 1; i++) {
      const currentVersion = path[i];
      const nextVersion = path[i + 1];
      
      steps.push({
        from: currentVersion,
        to: nextVersion,
        hasMigration: !!this.migrations[schemaName]?.[currentVersion]?.[nextVersion]
      });
    }
    
    return {
      schemaName,
      fromVersion: resolvedFromVersion,
      toVersion: resolvedToVersion,
      steps,
      complete: steps.every(step => step.hasMigration)
    };
  }
}

// Create singleton instance
const instance = new SchemaVersioning();
export default instance;