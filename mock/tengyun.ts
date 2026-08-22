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

const authorizations = [
  { id: 1, userId: 1, interfaceInfoId: 1, totalNum: 5000, leftNum: 1860, status: 0 },
  { id: 2, userId: 1, interfaceInfoId: 2, totalNum: 3000, leftNum: 760, status: 0 },
  { id: 3, userId: 1, interfaceInfoId: 3, totalNum: 1000, leftNum: 240, status: 0 },
];

const quotaRecords = [
  { id: 3, userId: 1, interfaceInfoId: 1, changeNum: -1, beforeLeftNum: 1861, afterLeftNum: 1860, operateType: 'CONSUME', description: 'invoke consume', createTime: '2026-08-02 22:18:36' },
  { id: 2, userId: 1, interfaceInfoId: 2, changeNum: 1000, beforeLeftNum: 0, afterLeftNum: 1000, operateType: 'GRANT', description: '初始额度', createTime: '2026-08-02 20:10:00' },
];

const demoUsers = [
  demoUser,
  { id: 2, userAccount: 'developer', userName: '接口开发者', userRole: 'user', accessKey: 'dev-access-key', boundInterfaceCount: 2, totalLeftNum: 860, successInvokeCount: 4231, failedInvokeCount: 53 },
  { id: 3, userAccount: 'operator', userName: '运营人员', userRole: 'user', accessKey: 'ops-access-key', boundInterfaceCount: 1, totalLeftNum: 320, successInvokeCount: 980, failedInvokeCount: 12 },
];

const auditLogs = [
  { id: 2, operatorUserId: 1, action: 'AUTH_GRANT_QUOTA', targetType: 'authorization', targetId: 1, requestPath: '/userInterfaceInfo/grant', requestMethod: 'POST', requestIp: '127.0.0.1', detail: 'grantNum=1000', createTime: '2026-08-02 20:10:00' },
  { id: 1, operatorUserId: 1, action: 'INTERFACE_ONLINE', targetType: 'interface', targetId: 1, requestPath: '/interfaceInfo/online', requestMethod: 'POST', requestIp: '127.0.0.1', detail: 'status=online', createTime: '2026-08-02 20:00:00' },
];

export default {
  'POST /user/register': (req: Request, res: Response) => {
    const { userAccount } = req.body;
    const id = Math.max(...demoUsers.map((user) => user.id)) + 1;
    demoUsers.push({ id, userAccount, userName: userAccount, userRole: 'user', accessKey: `demo-ak-${id}`, boundInterfaceCount: 0, totalLeftNum: 0, successInvokeCount: 0, failedInvokeCount: 0 });
    res.send(ok(id));
  },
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
  'POST /interfaceInfo/add': (req: Request, res: Response) => {
    const id = Math.max(...interfaces.map((item) => item.id)) + 1;
    interfaces.push({ id, ...req.body, status: 0, totalInvokeNum: 0 });
    res.send(ok(id));
  },
  'POST /interfaceInfo/update': (req: Request, res: Response) => {
    const target = interfaces.find((item) => item.id === Number(req.body.id));
    if (target) Object.assign(target, req.body);
    res.send(ok(Boolean(target)));
  },
  'POST /interfaceInfo/delete': (req: Request, res: Response) => {
    const index = interfaces.findIndex((item) => item.id === Number(req.query.id));
    if (index >= 0) interfaces.splice(index, 1);
    res.send(ok(index >= 0));
  },
  'POST /interfaceInfo/invoke': (_req: Request, res: Response) => {
    res.send(ok(JSON.stringify({ success: true, source: 'demo', elapsedMs: 36 }, null, 2)));
  },
  'POST /interfaceInfo/online': (req: Request, res: Response) => {
    const target = interfaces.find((item) => item.id === Number(req.query.id));
    if (target) target.status = 1;
    res.send(ok(Boolean(target)));
  },
  'POST /interfaceInfo/offline': (req: Request, res: Response) => {
    const target = interfaces.find((item) => item.id === Number(req.query.id));
    if (target) target.status = 0;
    res.send(ok(Boolean(target)));
  },
  'GET /userInterfaceInfo/list/page': (_req: Request, res: Response) => {
    res.send(ok(page(authorizations)));
  },
  'POST /userInterfaceInfo/grant': (req: Request, res: Response) => {
    const { userId, interfaceInfoId, grantNum } = req.body;
    let target = authorizations.find((item) => item.userId === userId && item.interfaceInfoId === interfaceInfoId);
    if (!target) {
      target = { id: authorizations.length + 1, userId, interfaceInfoId, totalNum: 0, leftNum: 0, status: 0 };
      authorizations.push(target);
    }
    const before = target.leftNum;
    target.leftNum += grantNum;
    quotaRecords.unshift({ id: quotaRecords.length + 1, userId, interfaceInfoId, changeNum: grantNum,
      beforeLeftNum: before, afterLeftNum: target.leftNum, operateType: 'GRANT', description: '演示发放', createTime: new Date().toISOString() });
    res.send(ok(true));
  },
  'POST /userInterfaceInfo/revoke': (req: Request, res: Response) => {
    const { userId, interfaceInfoId, revokeNum } = req.body;
    const target = authorizations.find((item) => item.userId === userId && item.interfaceInfoId === interfaceInfoId);
    if (!target || target.leftNum < revokeNum) {
      res.send({ code: 40000, data: null, message: '剩余额度不足' });
      return;
    }
    const before = target.leftNum;
    target.leftNum -= revokeNum;
    quotaRecords.unshift({ id: quotaRecords.length + 1, userId, interfaceInfoId, changeNum: -revokeNum,
      beforeLeftNum: before, afterLeftNum: target.leftNum, operateType: 'REVOKE', description: '演示回收', createTime: new Date().toISOString() });
    res.send(ok(true));
  },
  'POST /userInterfaceInfo/status/update': (req: Request, res: Response) => {
    const { userId, interfaceInfoId, status } = req.body;
    const target = authorizations.find((item) => item.userId === userId && item.interfaceInfoId === interfaceInfoId);
    if (target) target.status = status;
    res.send(ok(Boolean(target)));
  },
  'GET /userInterfaceInfo/admin/summary': (_req: Request, res: Response) => res.send(ok({
    totalBindingCount: authorizations.length,
    enabledBindingCount: authorizations.filter((item) => item.status === 0).length,
    disabledBindingCount: authorizations.filter((item) => item.status === 1).length,
    totalLeftNum: authorizations.reduce((sum, item) => sum + item.leftNum, 0),
    totalInvokeNum: authorizations.reduce((sum, item) => sum + item.totalNum, 0),
    affectedUserCount: new Set(authorizations.map((item) => item.userId)).size,
    affectedInterfaceCount: new Set(authorizations.map((item) => item.interfaceInfoId)).size,
  })),
  'GET /userInterfaceInfo/quotaRecord/list/page': (_req: Request, res: Response) => res.send(ok(page(quotaRecords))),
  'GET /interfaceInvokeLog/list/page': (_req: Request, res: Response) => {
    res.send(ok(page([
      { id: 10521, userId: 1, interfaceInfoId: 1, requestPath: '/api/avatar/random', requestMethod: 'GET', responseStatus: 200, status: 0, billingStatus: 'SUCCESS', createTime: '2026-08-02 22:18:36' },
      { id: 10520, userId: 1, interfaceInfoId: 2, requestPath: '/api/weather/current', requestMethod: 'GET', responseStatus: 200, status: 0, billingStatus: 'SUCCESS', createTime: '2026-08-02 22:17:09' },
      { id: 10519, userId: 1, interfaceInfoId: 3, requestPath: '/api/ip/location', requestMethod: 'POST', responseStatus: 502, status: 1, billingStatus: 'SKIPPED', createTime: '2026-08-02 22:15:42' },
    ])));
  },
  'GET /user/admin/list/page': (_req: Request, res: Response) => {
    res.send(ok(page(demoUsers)));
  },
  'POST /user/admin/updateRole': (req: Request, res: Response) => {
    const target = demoUsers.find((item) => item.id === Number(req.body.userId));
    if (target) target.userRole = req.body.userRole;
    res.send(ok(Boolean(target)));
  },
  'POST /user/admin/resetCredentials': (req: Request, res: Response) => {
    const target = demoUsers.find((item) => item.id === Number(req.body.userId));
    if (target) target.accessKey = `demo-ak-${target.id}-${Date.now()}`;
    res.send(ok({ userId: target?.id, accessKey: target?.accessKey, secretKey: target ? `demo-sk-${target.id}-${Date.now()}` : undefined }));
  },
  'POST /user/admin/delete': (req: Request, res: Response) => {
    const index = demoUsers.findIndex((item) => item.id === Number(req.query.userId));
    if (index >= 0) demoUsers.splice(index, 1);
    res.send(ok(index >= 0));
  },
  'GET /adminOperateLog/list/page': (_req: Request, res: Response) => res.send(ok(page(auditLogs))),
};
