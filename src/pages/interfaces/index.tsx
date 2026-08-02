import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { useModel } from '@umijs/max';
import { App, Button, Input, Modal, Space, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { type InterfaceInfo, invokeInterface, pageInterfaces, updateInterfaceStatus } from '@/services/tengyun/api';

const InterfacesPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const { initialState } = useModel('@@initialState');
  const { message } = App.useApp();
  const isAdmin = initialState?.currentUser?.access === 'admin';
  const [selected, setSelected] = useState<InterfaceInfo>();
  const [body, setBody] = useState('');
  const [result, setResult] = useState('');

  const columns: ProColumns<InterfaceInfo>[] = [
    { title: 'ID', dataIndex: 'id', width: 70, search: false },
    { title: '接口名称', dataIndex: 'name' },
    { title: '方法', dataIndex: 'method', width: 90 },
    { title: '路径', dataIndex: 'url', search: false },
    { title: '状态', dataIndex: 'status', valueEnum: { 0: { text: '下线', status: 'Default' }, 1: { text: '上线', status: 'Success' } } },
    { title: '累计调用', dataIndex: 'totalInvokeNum', search: false, hideInTable: !isAdmin },
    {
      title: '操作', valueType: 'option', render: (_, record) => [
        <a key="invoke" onClick={() => { setSelected(record); setBody(''); setResult(''); }}>调试</a>,
        isAdmin && <a key="status" onClick={async () => {
          await updateInterfaceStatus(record.id, record.status !== 1);
          message.success('接口状态已更新'); actionRef.current?.reload();
        }}>{record.status === 1 ? '下线' : '上线'}</a>,
      ],
    },
  ];

  return (
    <PageContainer title="接口目录" subTitle="查看、调试和管理开放接口">
      <ProTable<InterfaceInfo>
        actionRef={actionRef}
        rowKey="id"
        columns={columns}
        request={async (params) => {
          const page = await pageInterfaces(params, isAdmin);
          return { data: page.records, total: page.total, success: true };
        }}
      />
      <Modal title={`接口调试${selected ? `：${selected.name}` : ''}`} open={Boolean(selected)}
        onCancel={() => setSelected(undefined)} footer={null}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Tag color="blue">{selected?.method} {selected?.url}</Tag>
          <Input.TextArea rows={6} value={body} onChange={(event) => setBody(event.target.value)} placeholder="请求体" />
          <Button type="primary" onClick={async () => selected && setResult(await invokeInterface(selected.id, body))}>发送请求</Button>
          <Input.TextArea rows={6} value={result} readOnly placeholder="响应结果" />
        </Space>
      </Modal>
    </PageContainer>
  );
};

export default InterfacesPage;
