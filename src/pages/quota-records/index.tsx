import type { ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import React from 'react';
import { pageQuotaRecords, type QuotaRecord } from '@/services/tengyun/api';

const QuotaRecordsPage: React.FC = () => {
  const columns: ProColumns<QuotaRecord>[] = [
    { title: '流水 ID', dataIndex: 'id', search: false, width: 90 },
    { title: '用户 ID', dataIndex: 'userId' },
    { title: '接口 ID', dataIndex: 'interfaceInfoId' },
    {
      title: '类型',
      dataIndex: 'operateType',
      valueEnum: {
        GRANT: { text: '发放', status: 'Success' },
        REVOKE: { text: '回收', status: 'Warning' },
        CONSUME: { text: '调用扣减', status: 'Processing' },
      },
    },
    { title: '变动', dataIndex: 'changeNum', search: false },
    { title: '变动前', dataIndex: 'beforeLeftNum', search: false },
    { title: '变动后', dataIndex: 'afterLeftNum', search: false },
    { title: '说明', dataIndex: 'description', search: false, ellipsis: true },
    {
      title: '时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      search: false,
    },
  ];
  return (
    <PageContainer title="额度流水" subTitle="追踪发放、回收和调用扣减">
      <ProTable<QuotaRecord>
        rowKey="id"
        columns={columns}
        request={async (params) => {
          const page = await pageQuotaRecords(params);
          return { data: page.records, total: page.total, success: true };
        }}
      />
    </PageContainer>
  );
};

export default QuotaRecordsPage;
