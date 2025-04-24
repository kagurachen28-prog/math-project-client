/**
 * Schema Editor Service
 * 
 * 提供与Schema编辑器API交互的服务
 */

import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8888/api';
const SCHEMA_EDITOR_API = `${API_BASE_URL}/schema-editor`;

/**
 * 获取所有可用的Schema列表
 * @returns {Promise<Array>} Schema列表
 */
export const getSchemaList = async () => {
  try {
    const response = await axios.get(`${SCHEMA_EDITOR_API}/schemas`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    });
    return response.data.schemas;
  } catch (error) {
    console.error('获取Schema列表失败:', error);
    throw error;
  }
};

/**
 * 获取单个Schema的详细信息
 * @param {string} schemaName - Schema名称
 * @returns {Promise<Object>} Schema详细信息
 */
export const getSchemaDetails = async (schemaName) => {
  try {
    const response = await axios.get(`${SCHEMA_EDITOR_API}/schemas/${schemaName}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    });
    return response.data;
  } catch (error) {
    console.error(`获取Schema ${schemaName} 详细信息失败:`, error);
    throw error;
  }
};

/**
 * 更新Schema验证规则
 * @param {string} schemaName - Schema名称
 * @param {string} fieldPath - 字段路径
 * @param {Array} rules - 规则数组
 * @returns {Promise<Object>} 更新结果
 */
export const updateSchemaRules = async (schemaName, fieldPath, rules) => {
  try {
    const response = await axios.patch(
      `${SCHEMA_EDITOR_API}/schemas/${schemaName}/rules`,
      { fieldPath, rules },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error(`更新Schema ${schemaName} 规则失败:`, error);
    throw error;
  }
};

/**
 * 添加新的验证规则
 * @param {string} schemaName - Schema名称
 * @param {string} fieldPath - 字段路径
 * @param {string} ruleType - 规则类型
 * @param {any} ruleValue - 规则值
 * @returns {Promise<Object>} 添加结果
 */
export const addSchemaRule = async (schemaName, fieldPath, ruleType, ruleValue) => {
  try {
    const response = await axios.post(
      `${SCHEMA_EDITOR_API}/schemas/${schemaName}/rules`,
      { fieldPath, ruleType, ruleValue },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error(`添加Schema ${schemaName} 规则失败:`, error);
    throw error;
  }
};

/**
 * 删除验证规则
 * @param {string} schemaName - Schema名称
 * @param {string} ruleId - 规则ID
 * @param {string} fieldPath - 字段路径
 * @returns {Promise<Object>} 删除结果
 */
export const deleteSchemaRule = async (schemaName, ruleId, fieldPath) => {
  try {
    const response = await axios.delete(
      `${SCHEMA_EDITOR_API}/schemas/${schemaName}/rules/${ruleId}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        data: { fieldPath }
      }
    );
    return response.data;
  } catch (error) {
    console.error(`删除Schema ${schemaName} 规则失败:`, error);
    throw error;
  }
};

/**
 * 获取规则类型和可用选项
 * @returns {Promise<Object>} 规则类型和选项
 */
export const getRuleTypes = async () => {
  try {
    const response = await axios.get(`${SCHEMA_EDITOR_API}/rule-types`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    });
    return response.data.ruleTypes;
  } catch (error) {
    console.error('获取规则类型失败:', error);
    throw error;
  }
};

/**
 * 验证数据是否符合Schema
 * @param {string} schemaName - Schema名称
 * @param {Object} data - 需要验证的数据
 * @returns {Promise<Object>} 验证结果
 */
export const validateData = async (schemaName, data) => {
  try {
    const response = await axios.post(
      `${SCHEMA_EDITOR_API}/validate/${schemaName}`,
      { data },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error(`验证数据失败:`, error);
    throw error;
  }
};

export default {
  getSchemaList,
  getSchemaDetails,
  updateSchemaRules,
  addSchemaRule,
  deleteSchemaRule,
  getRuleTypes,
  validateData
};