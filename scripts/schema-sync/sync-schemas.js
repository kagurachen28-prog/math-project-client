#!/usr/bin/env node
/**
 * Schema Synchronization Script (Client Version)
 * 
 * 此脚本用于从服务端同步JSON Schema文件到客户端。
 * 它有两种工作模式：
 * 1. 单独repo模式：从指定路径的服务端repo获取schema
 * 2. 离线模式：检查schema更新并提醒开发者需要从服务端获取更新
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// 配置
const clientSchemaDir = path.resolve(__dirname, '../../src/schemas');
const schemaExtension = '.json';

// 可能的服务端schema目录位置
const possibleServerPaths = [
  // 同级目录的服务端项目(两个repo在同一父目录下)
  path.resolve(__dirname, '../../../math-project-server/data/schema'),
  // 环境变量指定的服务端路径
  process.env.SERVER_SCHEMA_PATH ? path.resolve(process.env.SERVER_SCHEMA_PATH) : null
].filter(Boolean);

// 确保客户端schema目录存在
if (!fs.existsSync(clientSchemaDir)) {
  fs.mkdirSync(clientSchemaDir, { recursive: true });
  console.log(`创建客户端schema目录: ${clientSchemaDir}`);
}

// 寻找服务端schema目录
let serverSchemaDir = null;
for (const testPath of possibleServerPaths) {
  if (fs.existsSync(testPath)) {
    serverSchemaDir = testPath;
    console.log(`找到服务端schema目录: ${serverSchemaDir}`);
    break;
  }
}

// 确定操作模式
if (serverSchemaDir) {
  // 服务端可用，执行同步
  syncFromServer();
} else {
  // 服务端不可用，检查本地schema状态
  checkLocalSchemas();
}

/**
 * 从服务端同步schema
 */
function syncFromServer() {
  console.log('开始从服务端同步schema...');
  
  // 获取服务端schema文件列表
  const serverSchemaFiles = fs.readdirSync(serverSchemaDir)
    .filter(file => file.endsWith(schemaExtension) && !file.startsWith('.'));

  console.log(`在服务端目录中找到 ${serverSchemaFiles.length} 个schema文件.`);

  // 添加版本标记
  const schemaMetadata = {
    syncTimestamp: new Date().toISOString(),
    schemas: []
  };

  // 跟踪变更
  let addedCount = 0;
  let updatedCount = 0;
  let unchangedCount = 0;

  // 复制每个schema文件到客户端目录
  serverSchemaFiles.forEach(filename => {
    const serverFilePath = path.join(serverSchemaDir, filename);
    const clientFilePath = path.join(clientSchemaDir, filename);
    
    const serverSchema = JSON.parse(fs.readFileSync(serverFilePath, 'utf8'));
    
    // 添加同步元数据
    serverSchema._syncMetadata = {
      syncedAt: schemaMetadata.syncTimestamp,
      sourceRepo: 'math-project-server',
      schemaVersion: serverSchema.version || '1.0.0'
    };
    
    // 添加UI扩展如果它们不存在
    enhanceSchemaWithUIExtensions(serverSchema);
    
    // 检查客户端文件是否存在
    const clientFileExists = fs.existsSync(clientFilePath);
    
    schemaMetadata.schemas.push({
      name: filename.replace(schemaExtension, ''),
      version: serverSchema.version || '1.0.0',
      lastSync: schemaMetadata.syncTimestamp
    });
    
    if (clientFileExists) {
      // 比较内容以确定是否需要更新
      const clientSchema = JSON.parse(fs.readFileSync(clientFilePath, 'utf8'));
      
      // 保留客户端中已有的UI扩展
      preserveUIExtensions(serverSchema, clientSchema);
      
      // 比较schema(stringifying用于深度比较)
      if (JSON.stringify(clientSchema) !== JSON.stringify(serverSchema)) {
        // 写入更新后的schema到客户端
        fs.writeFileSync(clientFilePath, JSON.stringify(serverSchema, null, 2));
        console.log(`更新schema: ${filename}`);
        updatedCount++;
      } else {
        console.log(`Schema无变化: ${filename}`);
        unchangedCount++;
      }
    } else {
      // 写入新schema到客户端
      fs.writeFileSync(clientFilePath, JSON.stringify(serverSchema, null, 2));
      console.log(`添加新schema: ${filename}`);
      addedCount++;
    }
  });

  // 写入同步元数据文件
  fs.writeFileSync(path.join(clientSchemaDir, 'schema-sync-metadata.json'), 
    JSON.stringify(schemaMetadata, null, 2));

  console.log('\nSchema同步完成!');
  console.log(`新增: ${addedCount}, 更新: ${updatedCount}, 无变化: ${unchangedCount}`);

  // 生成索引文件以便于导入
  generateSchemaIndex();
}

/**
 * 检查本地schema状态，提示开发者何时需要从服务端更新
 */
function checkLocalSchemas() {
  console.log('服务端schema目录不可用，正在检查本地schema状态...');
  
  // 检查是否有本地schema
  const schemaFiles = fs.readdirSync(clientSchemaDir)
    .filter(file => file.endsWith(schemaExtension) && !file.startsWith('.'));
  
  if (schemaFiles.length === 0) {
    console.error('警告: 客户端没有任何schema文件!');
    console.error('请从服务端项目同步schema文件，或联系后端开发人员获取schema。');
    process.exit(1);
  }
  
  // 检查元数据文件
  const metadataPath = path.join(clientSchemaDir, 'schema-sync-metadata.json');
  if (!fs.existsSync(metadataPath)) {
    console.warn('警告: 无法找到schema同步元数据文件。');
    console.warn('无法确定schema是否是最新的。建议从服务端同步schema。');
    generateSchemaIndex();
    process.exit(0);
  }
  
  // 读取元数据并检查时间戳
  try {
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    const lastSyncDate = new Date(metadata.syncTimestamp);
    const now = new Date();
    const daysSinceLastSync = Math.floor((now - lastSyncDate) / (1000 * 60 * 60 * 24));
    
    console.log(`上次schema同步时间: ${lastSyncDate.toLocaleString()}`);
    
    if (daysSinceLastSync > 7) {
      console.warn(`警告: schema已有${daysSinceLastSync}天未同步。`);
      console.warn('建议与后端团队确认schema是否有更新。');
    } else {
      console.log(`schema状态正常，${daysSinceLastSync}天前同步。`);
    }
    
    // 生成索引文件以确保它存在
    generateSchemaIndex();
  } catch (err) {
    console.error('读取元数据时出错:', err.message);
    console.error('建议重新从服务端同步schema。');
    process.exit(1);
  }
}

/**
 * 如果schema属性中不存在UI扩展，则添加UI扩展
 * 
 * @param {Object} schema - 要增强的Schema对象
 */
function enhanceSchemaWithUIExtensions(schema) {
  if (!schema.properties) return;
  
  Object.entries(schema.properties).forEach(([name, property]) => {
    // 如果不存在UI属性则初始化
    if (!property.ui) {
      property.ui = {};
    }
    
    // 根据属性类型设置适当的UI组件
    if (property.type === 'string') {
      // 对于长度>100的文本字段，默认使用多行输入
      if (property.maxLength && property.maxLength > 100 && !property.ui.widget) {
        property.ui.multiline = true;
      }
      
      // 对于枚举字段，默认使用选择器
      if (property.enum && !property.ui.presentation) {
        property.ui.presentation = 'select';
      }
    }
    
    // 对于布尔字段，默认使用复选框
    if (property.type === 'boolean' && !property.ui.presentation) {
      property.ui.presentation = 'checkbox';
    }
    
    // 对于有最小/最大值的数字字段，考虑使用滑块
    if ((property.type === 'number' || property.type === 'integer') && 
        property.minimum !== undefined && 
        property.maximum !== undefined && 
        !property.ui.presentation) {
      // 仅当范围合理时才建议使用滑块
      if (property.maximum - property.minimum <= 100) {
        property.ui.presentation = 'slider';
      }
    }
    
    // 处理嵌套对象
    if (property.type === 'object' && property.properties) {
      enhanceSchemaWithUIExtensions(property);
    }
    
    // 处理数组项
    if (property.type === 'array' && property.items && 
        property.items.type === 'object' && property.items.properties) {
      enhanceSchemaWithUIExtensions(property.items);
    }
  });
}

/**
 * 保留客户端schema中已有的UI扩展
 * 
 * @param {Object} serverSchema - 服务端schema
 * @param {Object} clientSchema - 客户端现有schema
 */
function preserveUIExtensions(serverSchema, clientSchema) {
  if (!serverSchema.properties || !clientSchema.properties) return;
  
  Object.keys(serverSchema.properties).forEach(name => {
    const serverProperty = serverSchema.properties[name];
    const clientProperty = clientSchema.properties[name];
    
    // 如果属性在两者中都存在且客户端有UI扩展
    if (clientProperty && clientProperty.ui) {
      // 如果服务端schema中不存在UI属性则初始化
      if (!serverProperty.ui) {
        serverProperty.ui = {};
      }
      
      // 从客户端复制UI扩展到服务端
      Object.assign(serverProperty.ui, clientProperty.ui);
    }
    
    // 处理嵌套对象
    if (serverProperty.type === 'object' && serverProperty.properties &&
        clientProperty && clientProperty.type === 'object' && clientProperty.properties) {
      preserveUIExtensions(serverProperty, clientProperty);
    }
    
    // 处理数组项
    if (serverProperty.type === 'array' && serverProperty.items && 
        serverProperty.items.type === 'object' && serverProperty.items.properties &&
        clientProperty && clientProperty.type === 'array' && clientProperty.items &&
        clientProperty.items.type === 'object' && clientProperty.items.properties) {
      preserveUIExtensions(serverProperty.items, clientProperty.items);
    }
  });
}

/**
 * 生成便于导入的索引文件
 */
function generateSchemaIndex() {
  const schemaFiles = fs.readdirSync(clientSchemaDir)
    .filter(file => file.endsWith(schemaExtension) && !file.startsWith('.') && file !== 'schema-sync-metadata.json');
  
  let indexContent = `/**
 * Schema Index
 * 
 * 此文件提供所有JSON Schema定义的集中导入。
 * 由schema-sync脚本在 ${new Date().toISOString()} 自动生成。
 */\n\n`;
  
  // 添加导入
  schemaFiles.forEach(file => {
    const schemaName = file.replace(schemaExtension, '');
    indexContent += `import ${schemaName} from './${file}';\n`;
  });
  
  indexContent += '\n// 导出单个schema\n';
  
  // 添加单独导出
  schemaFiles.forEach(file => {
    const schemaName = file.replace(schemaExtension, '');
    indexContent += `export { ${schemaName} };\n`;
  });
  
  // 添加默认导出
  indexContent += '\n// 默认导出所有schema\n';
  indexContent += 'export default {\n';
  schemaFiles.forEach(file => {
    const schemaName = file.replace(schemaExtension, '');
    indexContent += `  ${schemaName},\n`;
  });
  indexContent += '};\n';
  
  // 写入索引文件
  fs.writeFileSync(path.join(clientSchemaDir, 'index.js'), indexContent);
  console.log('生成schema索引文件');
}