import { PageContainer, ProCard } from '@ant-design/pro-components';
import { useRequest } from '@umijs/max';
import { Alert, Skeleton, Statistic } from 'antd';
import React from 'react';
import { type InvokeStats, invokeStats } from '@/services/tengyun/api';

const Dashboard: React.FC = () => {
  const { data, loading, error } = useRequest(invokeStats, {
    formatResult: (result) => result,
  }) as {
    data?: InvokeStats;
    loading: boolean;
    error?: Error;
  };
  return (
    <PageContainer title="运行概览" subTitle="当前账号的 API 调用情况">
      {error && <Alert type="error" showIcon message="统计数据加载失败" />}
      {loading ? (
        <Skeleton active />
      ) : (
        <ProCard split="vertical">
          <ProCard>
            <Statistic title="总调用数" value={data?.totalInvokeCount || 0} />
          </ProCard>
          <ProCard>
            <Statistic
              title="成功调用"
              value={data?.successInvokeCount || 0}
              valueStyle={{ color: '#3f8600' }}
            />
          </ProCard>
          <ProCard>
            <Statistic
              title="失败调用"
              value={data?.failedInvokeCount || 0}
              valueStyle={{ color: '#cf1322' }}
            />
          </ProCard>
          <ProCard>
            <Statistic
              title="涉及接口"
              value={data?.interfaceStats?.length || 0}
            />
          </ProCard>
        </ProCard>
      )}
    </PageContainer>
  );
};

export default Dashboard;
