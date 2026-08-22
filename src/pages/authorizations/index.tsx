import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProCard, ProTable } from '@ant-design/pro-components';
import { history, useModel } from '@umijs/max';
import { App, Button, InputNumber, Modal, Space } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import {
  type Authorization,
  type AuthorizationSummary,
  authorizationSummary,
  grantQuota,
  pageAuthorizations,
  revokeQuota,
  updateAuthorizationStatus,
} from '@/services/tengyun/api';

const AuthorizationsPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const { initialState } = useModel('@@initialState');
  const { message } = App.useApp();
  const isAdmin = initialState?.currentUser?.access === 'admin';
  const [grantOpen, setGrantOpen] = useState(false);
  const [userId, setUserId] = useState<number>();
  const [interfaceId, setInterfaceId] = useState<number>();
  const [amount, setAmount] = useState(10);
  const [revokeTarget, setRevokeTarget] = useState<Authorization>();
  const [revokeAmount, setRevokeAmount] = useState(1);
  const [summary, setSummary] = useState<AuthorizationSummary>();

  const reload = () => {
    actionRef.current?.reload();
    if (isAdmin) authorizationSummary().then(setSummary);
  };

  useEffect(() => {
    if (isAdmin) authorizationSummary().then(setSummary);
  }, [isAdmin]);
  const columns: ProColumns<Authorization>[] = [
    { title: '用户 ID', dataIndex: 'userId', hideInSearch: !isAdmin },
    { title: '接口 ID', dataIndex: 'interfaceInfoId' },
    { title: '累计调用', dataIndex: 'totalNum', search: false },
    { title: '剩余额度', dataIndex: 'leftNum', search: false },
    {
      title: '状态',
      dataIndex: 'status',
      valueEnum: {
        0: { text: '启用', status: 'Success' },
        1: { text: '禁用', status: 'Error' },
      },
    },
    {
      title: '操作',
      valueType: 'option',
      hideInTable: !isAdmin,
      render: (_, record) => [
        <a
          key="revoke"
          onClick={() => {
            setRevokeTarget(record);
            setRevokeAmount(1);
          }}
        >
          回收
        </a>,
        <a
          key="status"
          onClick={async () => {
            await updateAuthorizationStatus(
              record.userId,
              record.interfaceInfoId,
              record.status === 0 ? 1 : 0,
            );
            message.success(record.status === 0 ? '授权已禁用' : '授权已启用');
            reload();
          }}
        >
          {record.status === 0 ? '禁用' : '启用'}
        </a>,
      ],
    },
  ];
  return (
    <PageContainer title="授权与额度">
      {isAdmin && summary && (
        <ProCard split="vertical" style={{ marginBottom: 16 }}>
          <ProCard title="授权总数">{summary.totalBindingCount}</ProCard>
          <ProCard title="启用授权">{summary.enabledBindingCount}</ProCard>
          <ProCard title="剩余额度">{summary.totalLeftNum}</ProCard>
          <ProCard title="累计调用">{summary.totalInvokeNum}</ProCard>
        </ProCard>
      )}
      <ProTable<Authorization>
        actionRef={actionRef}
        rowKey="id"
        columns={columns}
        toolBarRender={() => [
          <Button key="records" onClick={() => history.push('/quota-records')}>
            查看额度流水
          </Button>,
          isAdmin && (
            <Button
              key="grant"
              type="primary"
              onClick={() => setGrantOpen(true)}
            >
              发放额度
            </Button>
          ),
        ]}
        request={async (params) => {
          const page = await pageAuthorizations(params);
          return { data: page.records, total: page.total, success: true };
        }}
      />
      <Modal
        title="发放调用额度"
        open={grantOpen}
        onCancel={() => setGrantOpen(false)}
        onOk={async () => {
          if (!userId || !interfaceId || amount <= 0) return;
          await grantQuota(userId, interfaceId, amount);
          message.success('额度已发放');
          setGrantOpen(false);
          reload();
        }}
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          <InputNumber
            style={{ width: '100%' }}
            min={1}
            placeholder="用户 ID"
            onChange={(value) => setUserId(value || undefined)}
          />
          <InputNumber
            style={{ width: '100%' }}
            min={1}
            placeholder="接口 ID"
            onChange={(value) => setInterfaceId(value || undefined)}
          />
          <InputNumber
            style={{ width: '100%' }}
            min={1}
            value={amount}
            onChange={(value) => setAmount(value || 1)}
          />
        </Space>
      </Modal>
      <Modal
        title="回收调用额度"
        open={Boolean(revokeTarget)}
        onCancel={() => setRevokeTarget(undefined)}
        onOk={async () => {
          if (!revokeTarget || revokeAmount <= 0) return;
          await revokeQuota(
            revokeTarget.userId,
            revokeTarget.interfaceInfoId,
            revokeAmount,
          );
          message.success('额度已回收');
          setRevokeTarget(undefined);
          reload();
        }}
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          <span>
            用户 {revokeTarget?.userId} / 接口 {revokeTarget?.interfaceInfoId}
            ，当前剩余 {revokeTarget?.leftNum}
          </span>
          <InputNumber
            style={{ width: '100%' }}
            min={1}
            max={revokeTarget?.leftNum}
            value={revokeAmount}
            onChange={(value) => setRevokeAmount(value || 1)}
          />
        </Space>
      </Modal>
    </PageContainer>
  );
};

export default AuthorizationsPage;
