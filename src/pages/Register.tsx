import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { LoginForm, ProFormText } from '@ant-design/pro-components';
import { Helmet, history } from '@umijs/max';
import { App, Button } from 'antd';
import React from 'react';
import { register } from '@/services/tengyun/api';

const RegisterPage: React.FC = () => {
  const { message } = App.useApp();
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: '#f5f7fa',
      }}
    >
      <Helmet>
        <title>注册 - 腾云 API 开放平台</title>
      </Helmet>
      <LoginForm
        title="创建开发者账号"
        subTitle="注册后将自动生成 API 调用凭证"
        submitter={{ searchConfig: { submitText: '注册' } }}
        onFinish={async (values) => {
          await register(
            values.userAccount,
            values.userPassword,
            values.checkPassword,
          );
          message.success('注册成功，请登录');
          history.push('/login');
          return true;
        }}
      >
        <ProFormText
          name="userAccount"
          fieldProps={{ prefix: <UserOutlined /> }}
          placeholder="账号（至少 4 位）"
          rules={[{ required: true }, { min: 4, message: '账号至少 4 位' }]}
        />
        <ProFormText.Password
          name="userPassword"
          fieldProps={{ prefix: <LockOutlined /> }}
          placeholder="密码（至少 8 位）"
          rules={[{ required: true }, { min: 8, message: '密码至少 8 位' }]}
        />
        <ProFormText.Password
          name="checkPassword"
          fieldProps={{ prefix: <LockOutlined /> }}
          placeholder="确认密码"
          dependencies={['userPassword']}
          rules={[
            { required: true },
            ({ getFieldValue }) => ({
              validator: (_, value) =>
                value === getFieldValue('userPassword')
                  ? Promise.resolve()
                  : Promise.reject(new Error('两次密码不一致')),
            }),
          ]}
        />
        <Button type="link" block onClick={() => history.push('/login')}>
          已有账号，返回登录
        </Button>
      </LoginForm>
    </div>
  );
};

export default RegisterPage;
