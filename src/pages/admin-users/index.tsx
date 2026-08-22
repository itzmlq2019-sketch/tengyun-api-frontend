import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { App, Popconfirm } from 'antd';
import React, { useRef } from 'react';
import {
  deleteUser,
  pageUsers,
  resetUserCredentials,
  type User,
  updateUserRole,
} from '@/services/tengyun/api';

const AdminUsersPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const { message, modal } = App.useApp();
  const columns: ProColumns<User>[] = [
    { title: '用户 ID', dataIndex: 'id', width: 90, search: false },
    { title: '账号', dataIndex: 'userAccount' },
    { title: '昵称', dataIndex: 'userName' },
    {
      title: '角色',
      dataIndex: 'userRole',
      valueEnum: { user: '普通用户', admin: '管理员' },
    },
    {
      title: 'Access Key',
      dataIndex: 'accessKey',
      search: false,
      copyable: true,
    },
    { title: '绑定接口', dataIndex: 'boundInterfaceCount', search: false },
    { title: '剩余额度', dataIndex: 'totalLeftNum', search: false },
    { title: '成功调用', dataIndex: 'successInvokeCount', search: false },
    { title: '失败调用', dataIndex: 'failedInvokeCount', search: false },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => [
        <Popconfirm
          key="role"
          title={`确认将用户设为${record.userRole === 'admin' ? '普通用户' : '管理员'}？`}
          onConfirm={async () => {
            await updateUserRole(
              record.id,
              record.userRole === 'admin' ? 'user' : 'admin',
            );
            message.success('用户角色已更新');
            actionRef.current?.reload();
          }}
        >
          <a>{record.userRole === 'admin' ? '取消管理员' : '设为管理员'}</a>
        </Popconfirm>,
        <a
          key="credentials"
          onClick={async () => {
            const credentials = await resetUserCredentials(record.id);
            modal.info({
              title: `用户 ${record.userAccount} 的新凭证`,
              width: 620,
              content: (
                <pre style={{ whiteSpace: 'pre-wrap' }}>
                  {`Access Key: ${credentials.accessKey || '-'}\nSecret Key: ${credentials.secretKey || '-'}`}
                </pre>
              ),
            });
            actionRef.current?.reload();
          }}
        >
          重置 AK/SK
        </a>,
        <Popconfirm
          key="delete"
          title="确认删除该用户？该操作不会删除已有调用日志。"
          onConfirm={async () => {
            await deleteUser(record.id);
            message.success('用户已删除');
            actionRef.current?.reload();
          }}
        >
          <a>删除</a>
        </Popconfirm>,
      ],
    },
  ];
  return (
    <PageContainer title="用户管理">
      <ProTable<User>
        actionRef={actionRef}
        rowKey="id"
        columns={columns}
        request={async (params) => {
          const page = await pageUsers(params);
          return { data: page.records, total: page.total, success: true };
        }}
      />
    </PageContainer>
  );
};

export default AdminUsersPage;
