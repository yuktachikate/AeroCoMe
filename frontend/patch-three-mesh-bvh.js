// Patch to handle missing BatchedMesh in three.js
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'node_modules', 'three-mesh-bvh', 'src', 'utils', 'ExtensionUtilities.js');

if (fs.existsSync(filePath)) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace BatchedMesh import with a conditional check
  if (content.includes("BatchedMesh")) {
    content = content.replace(
      /import\s*\{[^}]*BatchedMesh[^}]*\}\s*from\s*['"]three['"]/g,
      "// BatchedMesh not available in this three.js version"
    );
    
    // Add fallback for BatchedMesh usage
    content = content.replace(
      /THREE\.BatchedMesh/g,
      "(THREE.BatchedMesh || class BatchedMesh {})"
    );
    
    fs.writeFileSync(filePath, content);
    console.log('✅ Patched three-mesh-bvh ExtensionUtilities.js');
  }
}
