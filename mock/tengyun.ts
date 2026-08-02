import type { Request, Response } from 'express';

const ok = <T>(data: T) => ({ code: 0, data, message: 'ok' });

let loggedIn = false;

const demoUser = {
  id: 1,
  userAccount: 'admin',
  userName: '演示管理员',
  userRole: 'admin',
  accessKey: 'demo-access-key',
  boundInterfaceCount: 3,
  totalLeftNum: 2860,
  totalInvokeNum: 12480,
  successInvokeCount: 12136,
  failedInvokeCount: 344,
};

const page = <T>(records: T[]) => ({ records, total: records.length, current: 1, size: 10 });

const interfaces = [
  { id: 1, name: '随机头像', description: '返回随机风格头像', url: '/api/avatar/random', method: 'GET', status: 1, totalInvokeNum: 6380 },
  { id: 2, name: '天气查询', description: '按城市查询实时天气', url: '/api/weather/current', method: 'GET', status: 1, totalInvokeNum: 4120 },
  { id: 3, name: 'IP 归属地', description: '查询 IP 地址归属信息', url: '/api/ip/location', method: 'POST', status: 1, totalInvokeNum: 1980 },
];

export default {
  'POST /user/login': (req: Request, res: Response) => {
    const { userAccount, userPassword } = req.body;
    if (userAccount !== 'admin' || userPassword !== '12345678') {
      res.send({ code: 40000, data: null, message: '演示账号或密码错误' });
      return;
    }
    loggedIn = true;
    res.send(ok(demoUser));
  },
  'GET /user/current': (_req: Request, res: Response) => {
    res.send(loggedIn ? ok(demoUser) : { code: 40100, data: null, message: '请先登录' });
  },
  'GET /user/csrf': (_req: Request, res: Response) => {
    res.send(ok({ headerName: 'X-XSRF-TOKEN', token: 'demo-csrf-token' }));
  },
  'POST /user/logout': (_req: Request, res: Response) => {
    loggedIn = false;
    res.send(ok(true));
  },
  'GET /interfaceInvokeLog/stats': (_req: Request, res: Response) => {
    res.send(ok({
      totalInvokeCount: 12480,
      successInvokeCount: 12136,
      failedInvokeCount: 344,
      interfaceStats: [
        { interfaceInfoId: 1, interfaceName: '随机头像', totalInvokeCount: 6380 },
        { interfaceInfoId: 2, interfaceName: '天气查询', totalInvokeCount: 4120 },
        { interfaceInfoId: 3, interfaceName: 'IP 归属地', totalInvokeCount: 1980 },
      ],
    }));
  },
  'GET /interfaceInfo/list/page': (_req: Request, res: Response) => res.send(ok(page(interfaces))),
  'GET /interfaceInfo/admin/list/page': (_req: Request, res: Response) => res.send(ok(page(interfaces))),
  'POST /interfaceInfo/invoke': (_req: Request, res: Response) => {
    res.send(ok(JSON.stringify({ success: true, source: 'demo', elapsedMs: 36 }, null, 2)));
  },
  'POST /interfaceInfo/online': (_req: Request, res: Response) => res.send(ok(true)),
  'POST /interfaceInfo/offline': (_req: Request, res: Response) => res.send(ok(true)),
  'GET /userInterfaceInfo/list/page': (_req: Request, res: Response) => {
    res.send(ok(page([
      { id: 1, userId: 1, interfaceInfoId: 1, totalNum: 5000, leftNum: 1860, status: 0 },
      { id: 2, userId: 1, interfaceInfoId: 2, totalNum: 3000, leftNum: 760, status: 0 },
      { id: 3, userId: 1, interfaceInfoId: 3, totalNum: 1000, leftNum: 240, status: 0 },
    ])));
  },
  'POST /userInterfaceInfo/grant': (_req: Request, res: Response) => res.send(ok(true)),
  'GET /interfaceInvokeLog/list/page': (_req: Request, res: Response) => {
    res.send(ok(page([
      { id: 10521, userId: 1, interfaceInfoId: 1, requestPath: '/api/avatar/random', requestMethod: 'GET', responseStatus: 200, status: 0, billingStatus: 'SUCCESS', createTime: '2026-08-02 22:18:36' },
      { id: 10520, userId: 1, interfaceInfoId: 2, requestPath: '/api/weather/current', requestMethod: 'GET', responseStatus: 200, status: 0, billingStatus: 'SUCCESS', createTime: '2026-08-02 22:17:09' },
      { id: 10519, userId: 1, interfaceInfoId: 3, requestPath: '/api/ip/location', requestMethod: 'POST', responseStatus: 502, status: 1, billingStatus: 'SKIPPED', createTime: '2026-08-02 22:15:42' },
    ])));
  },
  'GET /user/admin/list/page': (_req: Request, res: Response) => {
    res.send(ok(page([
      demoUser,
      { id: 2, userAccount: 'developer', userName: '接口开发者', userRole: 'user', accessKey: 'dev-access-key', boundInterfaceCount: 2, totalLeftNum: 860, successInvokeCount: 4231, failedInvokeCount: 53 },
      { id: 3, userAccount: 'operator', userName: '运营人员', userRole: 'user', accessKey: 'ops-access-key', boundInterfaceCount: 1, totalLeftNum: 320, successInvokeCount: 980, failedInvokeCount: 12 },
    ])));
  },
};
