/**
 * User Schema Versions
 * 
 * This file contains different versions of the user schema and
 * migration functions between them.
 */

// User Schema Version 1.0.0 (Initial version)
export const userSchemaV1 = {
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["email", "provider"],
  "properties": {
    "id": {
      "type": "integer",
      "description": "User ID"
    },
    "email": {
      "type": "string",
      "format": "email",
      "description": "User email address"
    },
    "name": {
      "type": "string",
      "description": "User display name"
    },
    "provider": {
      "type": "string",
      "enum": ["local", "google", "facebook", "apple"],
      "description": "Authentication provider"
    },
    "role": {
      "type": "string",
      "enum": ["user", "admin", "teacher"],
      "default": "user",
      "description": "User role"
    },
    "password": {
      "type": "string",
      "description": "User password (hashed)"
    },
    "avatar": {
      "type": "string",
      "description": "User avatar URL"
    },
    "created_at": {
      "type": "string",
      "format": "date-time",
      "description": "Account creation timestamp"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time",
      "description": "Account last update timestamp"
    }
  },
  "additionalProperties": false
};

// User Schema Version 1.1.0 (Add phone number field)
export const userSchemaV1_1 = {
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["email", "provider"],
  "properties": {
    "id": {
      "type": "integer",
      "description": "User ID"
    },
    "email": {
      "type": "string",
      "format": "email",
      "description": "User email address"
    },
    "name": {
      "type": "string",
      "description": "User display name"
    },
    "phone": {
      "type": "string",
      "description": "User phone number"
    },
    "provider": {
      "type": "string",
      "enum": ["local", "google", "facebook", "apple"],
      "description": "Authentication provider"
    },
    "role": {
      "type": "string",
      "enum": ["user", "admin", "teacher"],
      "default": "user",
      "description": "User role"
    },
    "password": {
      "type": "string",
      "description": "User password (hashed)"
    },
    "avatar": {
      "type": "string",
      "description": "User avatar URL"
    },
    "created_at": {
      "type": "string",
      "format": "date-time",
      "description": "Account creation timestamp"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time",
      "description": "Account last update timestamp"
    }
  },
  "additionalProperties": false
};

// User Schema Version 2.0.0 (Add profile object, replace phone with phone_numbers array)
export const userSchemaV2 = {
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["email", "provider"],
  "properties": {
    "id": {
      "type": "integer",
      "description": "User ID"
    },
    "email": {
      "type": "string",
      "format": "email",
      "description": "User email address"
    },
    "name": {
      "type": "string",
      "description": "User display name"
    },
    "profile": {
      "type": "object",
      "properties": {
        "first_name": {
          "type": "string",
          "description": "User's first name"
        },
        "last_name": {
          "type": "string",
          "description": "User's last name"
        },
        "phone_numbers": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "type": {
                "type": "string",
                "enum": ["home", "work", "mobile"],
                "default": "mobile"
              },
              "number": {
                "type": "string"
              }
            },
            "required": ["number"]
          },
          "description": "User's phone numbers"
        },
        "address": {
          "type": "object",
          "properties": {
            "street": {
              "type": "string"
            },
            "city": {
              "type": "string"
            },
            "state": {
              "type": "string"
            },
            "zip": {
              "type": "string"
            },
            "country": {
              "type": "string"
            }
          }
        }
      }
    },
    "provider": {
      "type": "string",
      "enum": ["local", "google", "facebook", "apple", "twitter", "github"],
      "description": "Authentication provider"
    },
    "role": {
      "type": "string",
      "enum": ["user", "admin", "teacher", "parent"],
      "default": "user",
      "description": "User role"
    },
    "password": {
      "type": "string",
      "description": "User password (hashed)"
    },
    "avatar": {
      "type": "string",
      "description": "User avatar URL"
    },
    "settings": {
      "type": "object",
      "properties": {
        "language": {
          "type": "string",
          "default": "en-US"
        },
        "theme": {
          "type": "string",
          "enum": ["light", "dark", "system"],
          "default": "system"
        },
        "notifications": {
          "type": "object",
          "properties": {
            "email": {
              "type": "boolean",
              "default": true
            },
            "push": {
              "type": "boolean",
              "default": true
            }
          }
        }
      }
    },
    "created_at": {
      "type": "string",
      "format": "date-time",
      "description": "Account creation timestamp"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time",
      "description": "Account last update timestamp"
    }
  },
  "additionalProperties": false
};

// Migration functions

/**
 * Migrate user data from v1.0.0 to v1.1.0
 * (Add phone field)
 */
export const migrateUserV1ToV1_1 = (userData) => {
  return {
    ...userData,
    phone: '' // Add empty phone field
  };
};

/**
 * Migrate user data from v1.1.0 back to v1.0.0
 * (Remove phone field)
 */
export const migrateUserV1_1ToV1 = (userData) => {
  const { phone, ...rest } = userData;
  return rest;
};

/**
 * Migrate user data from v1.1.0 to v2.0.0
 * (Add profile object, replace phone with phone_numbers array)
 */
export const migrateUserV1_1ToV2 = (userData) => {
  const { phone, ...rest } = userData;
  
  // Extract first and last name from name if possible
  let firstName = '';
  let lastName = '';
  
  if (userData.name) {
    const nameParts = userData.name.split(' ');
    firstName = nameParts[0] || '';
    lastName = nameParts.slice(1).join(' ') || '';
  }
  
  return {
    ...rest,
    profile: {
      first_name: firstName,
      last_name: lastName,
      phone_numbers: phone ? [{ type: 'mobile', number: phone }] : [],
      address: {}
    },
    settings: {
      language: 'en-US',
      theme: 'system',
      notifications: {
        email: true,
        push: true
      }
    }
  };
};

/**
 * Migrate user data from v2.0.0 back to v1.1.0
 * (Remove profile object, restore phone field)
 */
export const migrateUserV2ToV1_1 = (userData) => {
  const { profile, settings, ...rest } = userData;
  
  // Get primary phone from phone_numbers if it exists
  let phone = '';
  if (profile && profile.phone_numbers && profile.phone_numbers.length > 0) {
    phone = profile.phone_numbers[0].number;
  }
  
  // Combine first and last name if profile exists
  let name = userData.name;
  if (profile && profile.first_name) {
    name = profile.first_name;
    if (profile.last_name) {
      name += ' ' + profile.last_name;
    }
  }
  
  return {
    ...rest,
    name,
    phone
  };
};