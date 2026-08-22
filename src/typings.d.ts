declare module 'slash2';
declare module '*.css';
declare module '*.less';
declare module '*.scss';
declare module '*.sass';
declare module '*.svg';
declare module '*.png';
declare module '*.jpg';
declare module '*.jpeg';
declare module '*.gif';
declare module '*.bmp';
declare module '*.tiff';
declare module 'omit.js';
declare module 'numeral';
declare module 'mockjs';
declare module 'react-fittext';

declare const REACT_APP_ENV: 'test' | 'dev' | 'pre' | false;

declare namespace API {
  type CurrentUser = {
    id?: number;
    name?: string;
    avatar?: string;
    access?: string;
    userAccount?: string;
    userRole?: 'user' | 'admin';
    accessKey?: string;
    secretKey?: string;
  };
}
