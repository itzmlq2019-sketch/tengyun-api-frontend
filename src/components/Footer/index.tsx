import { GithubOutlined } from '@ant-design/icons';
import { DefaultFooter } from '@ant-design/pro-components';
import React from 'react';

const Footer: React.FC = () => {
  return (
    <DefaultFooter
      style={{
        background: 'none',
      }}
      copyright="腾云 API 开放平台"
      links={[
        {
          key: 'github',
          title: (
            <>
              <GithubOutlined /> 项目仓库
            </>
          ),
          href: 'https://github.com/itzmlq2019-sketch/tengyun-api-platform',
          blankTarget: true,
        },
      ]}
    />
  );
};

export default Footer;
