export default {
  dev: {
    '/user/': { target: 'http://localhost:7529', changeOrigin: true },
    '/interfaceInfo/': { target: 'http://localhost:7529', changeOrigin: true },
    '/userInterfaceInfo/': { target: 'http://localhost:7529', changeOrigin: true },
    '/interfaceInvokeLog/': { target: 'http://localhost:7529', changeOrigin: true },
    '/adminOperateLog/': { target: 'http://localhost:7529', changeOrigin: true },
  },
};
