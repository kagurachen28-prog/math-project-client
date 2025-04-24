/**
 * Schema Migration Utility Component
 * 
 * A component that demonstrates schema version migrations and validation.
 */

import React, { useState, useEffect } from 'react';
import SchemaVersioning from '../utils/schemaVersioning';
import { 
  getCurrentUserSchema, 
  getUserSchema, 
  migrateUserData 
} from '../schemas/schemaRegistry';

const SchemaVersioningDemo = () => {
  const [availableVersions, setAvailableVersions] = useState([]);
  const [selectedFromVersion, setSelectedFromVersion] = useState('');
  const [selectedToVersion, setSelectedToVersion] = useState('');
  const [sourceData, setSourceData] = useState('');
  const [migrationResult, setMigrationResult] = useState(null);
  const [validationResult, setValidationResult] = useState(null);
  const [error, setError] = useState(null);

  // Load available schema versions on component mount
  useEffect(() => {
    try {
      const versions = SchemaVersioning.getAvailableVersions('user');
      setAvailableVersions(versions);
      
      if (versions.length > 0) {
        // Set default selections
        setSelectedFromVersion(versions[0]);
        setSelectedToVersion(versions[versions.length - 1]);
        
        // Generate example data for the selected schema version
        const exampleData = generateExampleData(versions[0]);
        setSourceData(JSON.stringify(exampleData, null, 2));
      }
    } catch (err) {
      setError(`Error loading schema versions: ${err.message}`);
    }
  }, []);

  // Generate example data for a schema version
  const generateExampleData = (version) => {
    const schema = getUserSchema(version);
    let exampleData = {};
    
    // Generate sample data based on the schema properties
    if (schema && schema.properties) {
      for (const [key, prop] of Object.entries(schema.properties)) {
        // Skip complex objects for initial example data
        if (prop.type === 'object' || prop.type === 'array') {
          continue;
        }
        
        if (prop.default !== undefined) {
          exampleData[key] = prop.default;
        } else if (prop.enum && prop.enum.length > 0) {
          exampleData[key] = prop.enum[0];
        } else if (prop.type === 'string') {
          if (prop.format === 'email') {
            exampleData[key] = 'user@example.com';
          } else if (prop.format === 'date-time') {
            exampleData[key] = new Date().toISOString();
          } else {
            exampleData[key] = `Sample ${key}`;
          }
        } else if (prop.type === 'number' || prop.type === 'integer') {
          exampleData[key] = 123;
        } else if (prop.type === 'boolean') {
          exampleData[key] = false;
        }
      }
    }
    
    // Add required fields if they're not already present
    if (schema && schema.required) {
      for (const requiredField of schema.required) {
        if (exampleData[requiredField] === undefined) {
          if (requiredField === 'email') {
            exampleData[requiredField] = 'required@example.com';
          } else {
            exampleData[requiredField] = `Required ${requiredField}`;
          }
        }
      }
    }
    
    return exampleData;
  };

  // Perform the migration
  const handleMigration = () => {
    try {
      setError(null);
      
      // Parse the source data
      const parsedData = JSON.parse(sourceData);
      
      // Perform the migration
      const result = migrateUserData(parsedData, selectedFromVersion, selectedToVersion);
      
      // Set the migration result
      setMigrationResult(result);
      
      // Validate the migrated data against the target schema
      const targetSchema = getUserSchema(selectedToVersion);
      const validation = SchemaVersioning.checkCompatibility('user', result, selectedToVersion);
      
      setValidationResult(validation);
    } catch (err) {
      setError(`Migration error: ${err.message}`);
      setMigrationResult(null);
      setValidationResult(null);
    }
  };

  // Generate new example data for the selected schema version
  const handleGenerateExample = () => {
    try {
      const exampleData = generateExampleData(selectedFromVersion);
      setSourceData(JSON.stringify(exampleData, null, 2));
      setMigrationResult(null);
      setValidationResult(null);
      setError(null);
    } catch (err) {
      setError(`Error generating example data: ${err.message}`);
    }
  };

  return (
    <div className="schema-versioning-demo">
      <h2>Schema Version Migration Demo</h2>
      
      {error && (
        <div className="error-message" style={{ color: 'red', margin: '10px 0' }}>
          {error}
        </div>
      )}
      
      <div className="version-selection" style={{ marginBottom: '20px' }}>
        <div>
          <label>From Version:</label>
          <select 
            value={selectedFromVersion} 
            onChange={(e) => {
              setSelectedFromVersion(e.target.value);
              // Generate example data for the selected version
              try {
                const exampleData = generateExampleData(e.target.value);
                setSourceData(JSON.stringify(exampleData, null, 2));
              } catch (err) {
                setError(`Error generating example data: ${err.message}`);
              }
            }}
          >
            {availableVersions.map(version => (
              <option key={version} value={version}>{version}</option>
            ))}
          </select>
        </div>
        
        <div style={{ marginTop: '10px' }}>
          <label>To Version:</label>
          <select 
            value={selectedToVersion} 
            onChange={(e) => setSelectedToVersion(e.target.value)}
          >
            {availableVersions.map(version => (
              <option key={version} value={version}>{version}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="data-section" style={{ display: 'flex', marginBottom: '20px' }}>
        <div style={{ flex: 1, marginRight: '10px' }}>
          <h3>Source Data (Version {selectedFromVersion})</h3>
          <button onClick={handleGenerateExample}>Generate Example Data</button>
          <textarea 
            value={sourceData} 
            onChange={(e) => setSourceData(e.target.value)}
            style={{ width: '100%', height: '300px', marginTop: '10px' }}
          />
        </div>
        
        <div style={{ flex: 1 }}>
          <h3>Migration Result (Version {selectedToVersion})</h3>
          <button onClick={handleMigration}>Perform Migration</button>
          <pre style={{ 
            width: '100%', 
            height: '300px', 
            marginTop: '10px',
            border: '1px solid #ccc',
            padding: '10px',
            overflowY: 'auto',
            backgroundColor: '#f5f5f5'
          }}>
            {migrationResult ? JSON.stringify(migrationResult, null, 2) : 'No migration performed yet'}
          </pre>
        </div>
      </div>
      
      {validationResult && (
        <div className="validation-result" style={{ marginBottom: '20px' }}>
          <h3>Validation Result</h3>
          <div style={{ 
            padding: '10px', 
            backgroundColor: validationResult.valid ? '#e6ffe6' : '#ffe6e6',
            border: `1px solid ${validationResult.valid ? 'green' : 'red'}`,
            borderRadius: '4px'
          }}>
            <p><strong>Valid:</strong> {validationResult.valid ? 'Yes' : 'No'}</p>
            
            {!validationResult.valid && validationResult.errors && (
              <div>
                <p><strong>Errors:</strong></p>
                <ul>
                  {validationResult.errors.map((error, index) => (
                    <li key={index}>
                      <strong>{error.instancePath || 'root'}:</strong> {error.message}
                      {error.params && Object.keys(error.params).length > 0 && (
                        <pre>{JSON.stringify(error.params, null, 2)}</pre>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
      
      <div className="schema-details">
        <h3>Schema Version Details</h3>
        <div style={{ display: 'flex' }}>
          <div style={{ flex: 1, marginRight: '10px' }}>
            <h4>Version {selectedFromVersion} Schema</h4>
            <pre style={{ 
              height: '200px', 
              overflow: 'auto',
              backgroundColor: '#f5f5f5',
              padding: '10px',
              border: '1px solid #ccc',
              fontSize: '12px'
            }}>
              {getUserSchema(selectedFromVersion) ? 
                JSON.stringify(getUserSchema(selectedFromVersion), null, 2) : 
                'Schema not found'}
            </pre>
          </div>
          
          <div style={{ flex: 1 }}>
            <h4>Version {selectedToVersion} Schema</h4>
            <pre style={{ 
              height: '200px', 
              overflow: 'auto',
              backgroundColor: '#f5f5f5',
              padding: '10px',
              border: '1px solid #ccc',
              fontSize: '12px'
            }}>
              {getUserSchema(selectedToVersion) ? 
                JSON.stringify(getUserSchema(selectedToVersion), null, 2) : 
                'Schema not found'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SchemaVersioningDemo;