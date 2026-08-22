import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { LoginForm, ProFormText } from '@ant-design/pro-components';
import { Helmet, history, useModel } from '@umijs/max';
import { App, Button } from 'antd';
import React from 'react';
import { currentUser, login } from '@/services/tengyun/api';

const LoginPage: React.FC = () => {
  const { message } = App.useApp();
  const { setInitialState } = useModel('@@initialState');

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
        <title>登录 - 腾云 API 开放平台</title>
      </Helmet>
      <LoginForm
        title="腾云 API 开放平台"
        subTitle="统一管理接口、调用凭证、额度和调用记录"
        logo={<img alt="腾云" src="/logo.svg" />}
        onFinish={async (values) => {
          await login(values.userAccount, values.userPassword);
          const user = await currentUser();
          await setInitialState((state) => ({ ...state, currentUser: user }));
          message.success('登录成功');
          const redirect = new URL(window.location.href).searchParams.get(
            'redirect',
          );
          history.push(redirect || '/welcome');
          return true;
        }}
      >
        <ProFormText
          name="userAccount"
          fieldProps={{ size: 'large', prefix: <UserOutlined /> }}
          placeholder="账号"
          rules={[{ required: true, message: '请输入账号' }]}
        />
        <ProFormText.Password
          name="userPassword"
          fieldProps={{ size: 'large', prefix: <LockOutlined /> }}
          placeholder="密码"
          rules={[{ required: true, message: '请输入密码' }]}
        />
        <Button type="link" block onClick={() => history.push('/register')}>
          没有账号？立即注册
        </Button>
      </LoginForm>
    </div>
  );
};

export default LoginPage;
