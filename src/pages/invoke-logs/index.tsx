import type { ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import React from 'react';
import { type InvokeLog, pageInvokeLogs } from '@/services/tengyun/api';

const InvokeLogsPage: React.FC = () => {
  const columns: ProColumns<InvokeLog>[] = [
    { title: '日志 ID', dataIndex: 'id', width: 90, search: false },
    { title: '用户 ID', dataIndex: 'userId' },
    { title: '接口 ID', dataIndex: 'interfaceInfoId' },
    { title: '方法', dataIndex: 'requestMethod', search: false },
    { title: '路径', dataIndex: 'requestPath', search: false },
    { title: 'HTTP 状态', dataIndex: 'responseStatus', search: false },
    { title: '调用结果', dataIndex: 'status', valueEnum: { 0: { text: '成功', status: 'Success' }, 1: { text: '失败', status: 'Error' } } },
    { title: '计费状态', dataIndex: 'billingStatus', search: false },
    { title: '调用时间', dataIndex: 'createTime', valueType: 'dateTime', search: false },
  ];
  return (
    <PageContainer title="调用日志">
      <ProTable<InvokeLog> rowKey="id" columns={columns}
        request={async (params) => { const page = await pageInvokeLogs(params); return { data: page.records, total: page.total, success: true }; }} />
    </PageContainer>
  );
};

export default InvokeLogsPage;
