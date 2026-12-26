export default {
 base:'./',
 server:{watch:{ignored:['**/runtime/**','**/art/**','**/qa/**','**/tools/**','**/*.zip']}},
 build:{rollupOptions:{output:{manualChunks:{three:['three','three/addons/loaders/GLTFLoader.js']}}},chunkSizeWarningLimit:850}
}
