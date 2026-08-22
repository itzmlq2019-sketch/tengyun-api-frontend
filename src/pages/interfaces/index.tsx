import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { useModel } from '@umijs/max';
import {
  App,
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Tag,
} from 'antd';
import React, { useRef, useState } from 'react';
import {
  addInterface,
  deleteInterface,
  type InterfaceInfo,
  invokeInterface,
  pageInterfaces,
  updateInterface,
  updateInterfaceStatus,
} from '@/services/tengyun/api';

type InterfaceForm = Pick<InterfaceInfo, 'name' | 'url' | 'method'> &
  Pick<
    InterfaceInfo,
    'description' | 'requestParams' | 'requestHeader' | 'responseHeader'
  >;

const InterfacesPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const { initialState } = useModel('@@initialState');
  const { message } = App.useApp();
  const isAdmin = initialState?.currentUser?.access === 'admin';
  const [selected, setSelected] = useState<InterfaceInfo>();
  const [body, setBody] = useState('');
  const [result, setResult] = useState('');
  const [editing, setEditing] = useState<InterfaceInfo>();
  const [editorOpen, setEditorOpen] = useState(false);
  const [form] = Form.useForm<InterfaceForm>();

  const openEditor = (record?: InterfaceInfo) => {
    setEditing(record);
    if (record) form.setFieldsValue(record);
    else form.resetFields();
    setEditorOpen(true);
  };

  const columns: ProColumns<InterfaceInfo>[] = [
    { title: 'ID', dataIndex: 'id', width: 70, search: false },
    { title: '接口名称', dataIndex: 'name' },
    { title: '方法', dataIndex: 'method', width: 90 },
    { title: '路径', dataIndex: 'url', search: false },
    {
      title: '状态',
      dataIndex: 'status',
      valueEnum: {
        0: { text: '下线', status: 'Default' },
        1: { text: '上线', status: 'Success' },
      },
    },
    {
      title: '累计调用',
      dataIndex: 'totalInvokeNum',
      search: false,
      hideInTable: !isAdmin,
    },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => [
        <a
          key="invoke"
          onClick={() => {
            setSelected(record);
            setBody('');
            setResult('');
          }}
        >
          调试
        </a>,
        isAdmin && (
          <a key="edit" onClick={() => openEditor(record)}>
            编辑
          </a>
        ),
        isAdmin && (
          <a
            key="status"
            onClick={async () => {
              await updateInterfaceStatus(record.id, record.status !== 1);
              message.success('接口状态已更新');
              actionRef.current?.reload();
            }}
          >
            {record.status === 1 ? '下线' : '上线'}
          </a>
        ),
        isAdmin && record.status !== 1 && (
          <Popconfirm
            key="delete"
            title="确认删除该接口？"
            onConfirm={async () => {
              await deleteInterface(record.id);
              message.success('接口已删除');
              actionRef.current?.reload();
            }}
          >
            <a>删除</a>
          </Popconfirm>
        ),
      ],
    },
  ];

  return (
    <PageContainer title="接口目录" subTitle="查看、调试和管理开放接口">
      <ProTable<InterfaceInfo>
        actionRef={actionRef}
        rowKey="id"
        columns={columns}
        toolBarRender={() =>
          isAdmin
            ? [
                <Button
                  key="create"
                  type="primary"
                  onClick={() => openEditor()}
                >
                  新增接口
                </Button>,
              ]
            : []
        }
        request={async (params) => {
          const page = await pageInterfaces(params, isAdmin);
          return { data: page.records, total: page.total, success: true };
        }}
      />
      <Modal
        title={editing ? '编辑接口' : '新增接口'}
        open={editorOpen}
        onCancel={() => setEditorOpen(false)}
        onOk={() => form.submit()}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={async (values) => {
            if (editing) await updateInterface({ id: editing.id, ...values });
            else await addInterface(values);
            message.success(editing ? '接口已更新' : '接口已创建');
            setEditorOpen(false);
            actionRef.current?.reload();
          }}
        >
          <Form.Item name="name" label="接口名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="说明">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item
            name="url"
            label="接口路径"
            rules={[{ required: true }]}
            extra="填写 /api/... 路径，也可以输入完整 HTTP(S) URL，后端会自动规范化"
          >
            <Input placeholder="/api/name/user" />
          </Form.Item>
          <Form.Item
            name="method"
            label="请求方法"
            rules={[{ required: true }]}
            initialValue="POST"
          >
            <Select options={[{ value: 'GET' }, { value: 'POST' }]} />
          </Form.Item>
          <Form.Item name="requestParams" label="请求参数说明">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="requestHeader" label="请求头说明">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="responseHeader" label="响应头说明">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title={`接口调试${selected ? `：${selected.name}` : ''}`}
        open={Boolean(selected)}
        onCancel={() => setSelected(undefined)}
        footer={null}
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          <Tag color="blue">
            {selected?.method} {selected?.url}
          </Tag>
          <Input.TextArea
            rows={6}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="请求体"
          />
          <Button
            type="primary"
            onClick={async () =>
              selected && setResult(await invokeInterface(selected.id, body))
            }
          >
            发送请求
          </Button>
          <Input.TextArea
            rows={6}
            value={result}
            readOnly
            placeholder="响应结果"
          />
        </Space>
      </Modal>
    </PageContainer>
  );
};

export default InterfacesPage;
