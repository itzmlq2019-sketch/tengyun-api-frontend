import type { ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import React from 'react';
import { pageUsers, type User } from '@/services/tengyun/api';

const AdminUsersPage: React.FC = () => {
  const columns: ProColumns<User>[] = [
    { title: '用户 ID', dataIndex: 'id', width: 90, search: false },
    { title: '账号', dataIndex: 'userAccount' },
    { title: '昵称', dataIndex: 'userName' },
    { title: '角色', dataIndex: 'userRole', valueEnum: { user: '普通用户', admin: '管理员' } },
    { title: 'Access Key', dataIndex: 'accessKey', search: false, copyable: true },
    { title: '绑定接口', dataIndex: 'boundInterfaceCount', search: false },
    { title: '剩余额度', dataIndex: 'totalLeftNum', search: false },
    { title: '成功调用', dataIndex: 'successInvokeCount', search: false },
    { title: '失败调用', dataIndex: 'failedInvokeCount', search: false },
  ];
  return (
    <PageContainer title="用户管理">
      <ProTable<User> rowKey="id" columns={columns}
        request={async (params) => { const page = await pageUsers(params); return { data: page.records, total: page.total, success: true }; }} />
    </PageContainer>
  );
};

export default AdminUsersPage;
