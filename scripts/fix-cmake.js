const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

// 1. Remove CONFIGURE_DEPENDS from CMakeLists.txt
const cmakeFiles = [
  path.join(root, 'node_modules', 'react-native-reanimated', 'android', 'CMakeLists.txt'),
  path.join(root, 'node_modules', 'react-native-worklets', 'android', 'CMakeLists.txt'),
];

cmakeFiles.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    try {
      let content = fs.readFileSync(filePath, 'utf8');
      if (content.includes('CONFIGURE_DEPENDS')) {
        content = content.replace(/ CONFIGURE_DEPENDS/g, '');
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`[fix-cmake] Removed CONFIGURE_DEPENDS from ${path.basename(filePath)}`);
      }
    } catch (e) {
      console.warn(`[fix-cmake] Failed to patch ${filePath}:`, e);
    }
  }
});

// 2. Fix fix-prefab.gradle.kts in worklets to stop touching prefab_config.json on every evaluation
const fixPrefabFile = path.join(root, 'node_modules', 'react-native-worklets', 'android', 'fix-prefab.gradle.kts');
if (fs.existsSync(fixPrefabFile)) {
  try {
    let content = fs.readFileSync(fixPrefabFile, 'utf8');
    let changed = false;
    if (content.includes('outputs.upToDateWhen { false }')) {
      content = content.replace('outputs.upToDateWhen { false }', '// outputs.upToDateWhen { false }');
      changed = true;
    }
    if (content.includes('if (prefabFile.exists()) prefabFile.setLastModified(System.currentTimeMillis())')) {
      content = content.replace('if (prefabFile.exists()) prefabFile.setLastModified(System.currentTimeMillis())', '// if (prefabFile.exists()) prefabFile.setLastModified(System.currentTimeMillis())');
      changed = true;
    }
    if (changed) {
      fs.writeFileSync(fixPrefabFile, content, 'utf8');
      console.log('[fix-cmake] Patched fix-prefab.gradle.kts in react-native-worklets');
    }
  } catch (e) {
    console.warn('[fix-cmake] Failed to patch fix-prefab.gradle.kts:', e);
  }
}

// 3. Disable version = WORKLETS_VERSION so prefab doesn't emit overly-long ConfigVersion.cmake
const workletsGradleFile = path.join(root, 'node_modules', 'react-native-worklets', 'android', 'build.gradle.kts');
if (fs.existsSync(workletsGradleFile)) {
  try {
    let content = fs.readFileSync(workletsGradleFile, 'utf8');
    if (content.includes('\nversion = WORKLETS_VERSION')) {
      content = content.replace('\nversion = WORKLETS_VERSION', '\n// version = WORKLETS_VERSION');
      fs.writeFileSync(workletsGradleFile, content, 'utf8');
      console.log('[fix-cmake] Disabled version in react-native-worklets build.gradle.kts');
    }
  } catch (e) {
    console.warn('[fix-cmake] Failed to patch worklets build.gradle.kts:', e);
  }
}

// 4. Ensure reanimated links directly to worklets so if prefab emits empty interface
const reanimatedCmake = path.join(root, 'node_modules', 'react-native-reanimated', 'android', 'CMakeLists.txt');
if (fs.existsSync(reanimatedCmake)) {
  try {
    let content = fs.readFileSync(reanimatedCmake, 'utf8');
    if (!content.includes('libworklets.so')) {
      const searchStr = 'target_link_libraries(\n  reanimated\n  log\n  ReactAndroid::reactnative\n  ReactAndroid::jsi\n  fbjni::fbjni\n  android\n  react-native-worklets::worklets)';
      const replaceStr = `target_link_libraries(
  reanimated
  log
  ReactAndroid::reactnative
  ReactAndroid::jsi
  fbjni::fbjni
  android
  react-native-worklets::worklets
  "\${PACKAGE_ROOT_DIR}/../react-native-worklets/android/build/intermediates/cmake/release/obj/\${ANDROID_ABI}/libworklets.so")`;
      if (content.includes(searchStr)) {
        content = content.replace(searchStr, replaceStr);
        fs.writeFileSync(reanimatedCmake, content, 'utf8');
        console.log('[fix-cmake] Added libworklets.so link to reanimated CMakeLists.txt');
      }
    }
  } catch (e) {
    console.warn('[fix-cmake] Failed to patch reanimated CMakeLists.txt:', e);
  }
}
