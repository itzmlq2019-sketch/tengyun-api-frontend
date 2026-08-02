import type { RequestConfig } from '@umijs/max';
import { message } from 'antd';

type BackendResponse = { code?: number; message?: string; data?: unknown };

export const errorConfig: RequestConfig = {
  errorConfig: {
    errorThrower: (response) => {
      const result = response as BackendResponse;
      if (typeof result.code === 'number' && result.code !== 0) {
        const error = new Error(result.message || `业务错误 ${result.code}`) as Error & {
          info?: BackendResponse;
        };
        error.name = 'BizError';
        error.info = result;
        throw error;
      }
    },
    errorHandler: (error: any, options: any) => {
      if (options?.skipErrorHandler) throw error;
      if (error.name === 'BizError') {
        message.error(error.info?.message || error.message);
      } else if (error.response?.status === 401) {
        message.error('登录状态已失效，请重新登录');
      } else if (error.response?.status === 403) {
        message.error('没有权限执行该操作');
      } else if (error.response) {
        message.error(`请求失败：HTTP ${error.response.status}`);
      } else {
        message.error('网络请求失败，请稍后重试');
      }
    },
  },
};
