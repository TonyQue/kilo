try {
  console.log('[Game] 开始加载模块...');
  const App = require('./js/app');
  console.log('[Game] 模块加载完成，开始初始化...');
  App.init();
  console.log('[Game] 初始化完成');
} catch (e) {
  console.error('[Game] 初始化失败:', e);
  console.error('[Game] 错误信息:', e.message);
  console.error('[Game] 错误堆栈:', e.stack);
}
