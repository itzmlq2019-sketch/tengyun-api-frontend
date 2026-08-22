import type { ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import React from 'react';
import { type AuditLog, pageAuditLogs } from '@/services/tengyun/api';

const AuditLogsPage: React.FC = () => {
  const columns: ProColumns<AuditLog>[] = [
    { title: 'ID', dataIndex: 'id', search: false, width: 80 },
    { title: '管理员 ID', dataIndex: 'operatorUserId' },
    { title: '动作', dataIndex: 'action' },
    { title: '对象类型', dataIndex: 'targetType' },
    { title: '对象 ID', dataIndex: 'targetId' },
    { title: '请求', dataIndex: 'requestPath', search: false, ellipsis: true },
    { title: 'IP', dataIndex: 'requestIp', search: false },
    { title: '详情', dataIndex: 'detail', search: false, ellipsis: true },
    {
      title: '时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      search: false,
    },
  ];
  return (
    <PageContainer title="管理员审计日志">
      <ProTable<AuditLog>
        rowKey="id"
        columns={columns}
        request={async (params) => {
          const page = await pageAuditLogs(params);
          return { data: page.records, total: page.total, success: true };
        }}
      />
    </PageContainer>
  );
};

export default AuditLogsPage;
