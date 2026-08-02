import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { useModel } from '@umijs/max';
import { App, Button, InputNumber, Modal, Space } from 'antd';
import React, { useRef, useState } from 'react';
import { type Authorization, grantQuota, pageAuthorizations } from '@/services/tengyun/api';

const AuthorizationsPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const { initialState } = useModel('@@initialState');
  const { message } = App.useApp();
  const isAdmin = initialState?.currentUser?.access === 'admin';
  const [grantOpen, setGrantOpen] = useState(false);
  const [userId, setUserId] = useState<number>();
  const [interfaceId, setInterfaceId] = useState<number>();
  const [amount, setAmount] = useState(10);
  const columns: ProColumns<Authorization>[] = [
    { title: '用户 ID', dataIndex: 'userId', hideInSearch: !isAdmin },
    { title: '接口 ID', dataIndex: 'interfaceInfoId' },
    { title: '累计调用', dataIndex: 'totalNum', search: false },
    { title: '剩余额度', dataIndex: 'leftNum', search: false },
    { title: '状态', dataIndex: 'status', valueEnum: { 0: { text: '启用', status: 'Success' }, 1: { text: '禁用', status: 'Error' } } },
  ];
  return (
    <PageContainer title="授权与额度">
      <ProTable<Authorization> actionRef={actionRef} rowKey="id" columns={columns}
        toolBarRender={() => isAdmin ? [<Button key="grant" type="primary" onClick={() => setGrantOpen(true)}>发放额度</Button>] : []}
        request={async (params) => { const page = await pageAuthorizations(params); return { data: page.records, total: page.total, success: true }; }} />
      <Modal title="发放调用额度" open={grantOpen} onCancel={() => setGrantOpen(false)} onOk={async () => {
        if (!userId || !interfaceId || amount <= 0) return;
        await grantQuota(userId, interfaceId, amount); message.success('额度已发放'); setGrantOpen(false); actionRef.current?.reload();
      }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <InputNumber style={{ width: '100%' }} min={1} placeholder="用户 ID" onChange={(value) => setUserId(value || undefined)} />
          <InputNumber style={{ width: '100%' }} min={1} placeholder="接口 ID" onChange={(value) => setInterfaceId(value || undefined)} />
          <InputNumber style={{ width: '100%' }} min={1} value={amount} onChange={(value) => setAmount(value || 1)} />
        </Space>
      </Modal>
    </PageContainer>
  );
};

export default AuthorizationsPage;
