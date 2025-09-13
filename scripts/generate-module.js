#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

// Get the module name from command line arguments
const moduleName = process.argv[2];

if (!moduleName) {
  console.error('❌ Please provide a module name');
  console.log('Usage: node scripts/generate-module.js <module-name>');
  console.log('Example: node scripts/generate-module.js test');
  process.exit(1);
}

console.log(`🚀 Generating module: ${moduleName}`);
console.log(`📝 This will create: src/modules/${moduleName}/`);
console.log('');
console.log('Please run the following command manually:');
console.log(`npx nest generate resource modules/${moduleName} --no-spec`);
console.log('');
console.log('When prompted:');
console.log('1. Select "REST API"');
console.log('2. Select "Y" for CRUD entry points');
console.log('');
console.log('Or use the direct command:');
console.log(`npm run g:module:direct ${moduleName}`);