import { request } from '@umijs/max';

export type BaseResponse<T> = { code: number; data: T; message: string };
export type PageResult<T> = { records: T[]; total: number; current: number; size: number };
export type User = {
  id: number; userAccount: string; userName: string; userAvatar?: string;
  userRole: 'user' | 'admin'; accessKey?: string; secretKey?: string;
  boundInterfaceCount?: number; totalLeftNum?: number; totalInvokeNum?: number;
  successInvokeCount?: number; failedInvokeCount?: number;
  secretKeyMasked?: string; createTime?: string; updateTime?: string;
};
export type InterfaceInfo = {
  id: number; name: string; description?: string; url: string; method: string; status: number;
  requestParams?: string; requestHeader?: string; responseHeader?: string;
  boundUserCount?: number; totalLeftNum?: number; totalInvokeNum?: number;
  successInvokeCount?: number; failedInvokeCount?: number;
};
export type Authorization = {
  id: number; userId: number; interfaceInfoId: number;
  totalNum: number; leftNum: number; status: number;
};
export type InvokeLog = {
  id: number; userId: number; interfaceInfoId: number; requestPath: string;
  requestMethod: string; responseStatus?: number; responseMessage?: string;
  status: number; billingStatus?: string; createTime?: string;
};
export type InvokeStats = {
  totalInvokeCount: number; successInvokeCount: number; failedInvokeCount: number;
  interfaceStats: Array<{ interfaceInfoId: number; interfaceName: string; totalInvokeCount: number }>;
};
export type AuthorizationSummary = {
  totalBindingCount: number; enabledBindingCount: number; disabledBindingCount: number;
  totalLeftNum: number; totalInvokeNum: number; affectedUserCount: number; affectedInterfaceCount: number;
};
export type QuotaRecord = {
  id: number; userId: number; interfaceInfoId: number; changeNum: number;
  beforeLeftNum: number; afterLeftNum: number; operateType: string;
  description?: string; createTime?: string;
};
export type AuditLog = {
  id: number; operatorUserId: number; action: string; targetType?: string;
  targetId?: number; requestPath?: string; requestMethod?: string; requestIp?: string;
  detail?: string; createTime?: string;
};
export type CredentialResetResponse = { userId: number; accessKey?: string; secretKey?: string };

let csrfToken: string | undefined;

async function unwrap<T>(promise: Promise<BaseResponse<T>>): Promise<T> {
  const response = await promise;
  if (response.code !== 0) throw new Error(response.message || `业务错误 ${response.code}`);
  return response.data;
}

async function csrfHeaders(): Promise<Record<string, string>> {
  if (!csrfToken) {
    const data = await unwrap(request<BaseResponse<{ headerName: string; token: string }>>('/user/csrf'));
    csrfToken = data.token;
    return { [data.headerName]: data.token };
  }
  return { 'X-XSRF-TOKEN': csrfToken };
}

export const login = (userAccount: string, userPassword: string) =>
  unwrap(request<BaseResponse<User>>('/user/login', { method: 'POST', data: { userAccount, userPassword } }));

export const register = (userAccount: string, userPassword: string, checkPassword: string) =>
  unwrap(request<BaseResponse<number>>('/user/register', {
    method: 'POST', data: { userAccount, userPassword, checkPassword },
  }));

export async function currentUser() {
  const user = await unwrap(request<BaseResponse<User>>('/user/current'));
  return { ...user, name: user.userName, avatar: user.userAvatar, access: user.userRole } as API.CurrentUser;
}

export async function logout() {
  return unwrap(request<BaseResponse<boolean>>('/user/logout', { method: 'POST', headers: await csrfHeaders() }));
}

export async function pageInterfaces(params: Record<string, unknown>, admin = false) {
  return unwrap(request<BaseResponse<PageResult<InterfaceInfo>>>(
    admin ? '/interfaceInfo/admin/list/page' : '/interfaceInfo/list/page',
    { params: { pageNum: params.current, pageSize: params.pageSize, ...params } },
  ));
}

export async function invokeInterface(id: number, userRequestParams: string) {
  return unwrap(request<BaseResponse<string>>('/interfaceInfo/invoke', {
    method: 'POST', headers: await csrfHeaders(), data: { id, userRequestParams },
  }));
}

export async function updateInterfaceStatus(id: number, online: boolean) {
  return unwrap(request<BaseResponse<boolean>>(`/interfaceInfo/${online ? 'online' : 'offline'}`, {
    method: 'POST', headers: await csrfHeaders(), params: { id },
  }));
}

export async function addInterface(data: Partial<InterfaceInfo> & { name: string; url: string; method: string }) {
  return unwrap(request<BaseResponse<number>>('/interfaceInfo/add', {
    method: 'POST', headers: await csrfHeaders(), data,
  }));
}

export async function updateInterface(data: Partial<InterfaceInfo> & { id: number; name: string; url: string; method: string }) {
  return unwrap(request<BaseResponse<boolean>>('/interfaceInfo/update', {
    method: 'POST', headers: await csrfHeaders(), data,
  }));
}

export async function deleteInterface(id: number) {
  return unwrap(request<BaseResponse<boolean>>('/interfaceInfo/delete', {
    method: 'POST', headers: await csrfHeaders(), params: { id },
  }));
}

export async function pageAuthorizations(params: Record<string, unknown>) {
  const page = await unwrap(request<BaseResponse<PageResult<Authorization & Record<string, number>>>>('/userInterfaceInfo/list/page', {
    params: { pageNum: params.current, pageSize: params.pageSize, ...params },
  }));
  return {
    ...page,
    records: page.records.map((record) => ({
      ...record,
      userId: record.userId ?? record.user_id,
      interfaceInfoId: record.interfaceInfoId ?? record.interface_info_id,
      totalNum: record.totalNum ?? record.total_num,
      leftNum: record.leftNum ?? record.left_num,
    })),
  } as PageResult<Authorization>;
}

export async function grantQuota(userId: number, interfaceInfoId: number, grantNum: number) {
  return unwrap(request<BaseResponse<boolean>>('/userInterfaceInfo/grant', {
    method: 'POST', headers: await csrfHeaders(), data: { userId, interfaceInfoId, grantNum },
  }));
}

export async function revokeQuota(userId: number, interfaceInfoId: number, revokeNum: number) {
  return unwrap(request<BaseResponse<boolean>>('/userInterfaceInfo/revoke', {
    method: 'POST', headers: await csrfHeaders(), data: { userId, interfaceInfoId, revokeNum },
  }));
}

export async function updateAuthorizationStatus(userId: number, interfaceInfoId: number, status: number) {
  return unwrap(request<BaseResponse<boolean>>('/userInterfaceInfo/status/update', {
    method: 'POST', headers: await csrfHeaders(), data: { userId, interfaceInfoId, status },
  }));
}

export const authorizationSummary = () =>
  unwrap(request<BaseResponse<AuthorizationSummary>>('/userInterfaceInfo/admin/summary'));

export async function pageQuotaRecords(params: Record<string, unknown>) {
  return unwrap(request<BaseResponse<PageResult<QuotaRecord>>>('/userInterfaceInfo/quotaRecord/list/page', {
    params: { pageNum: params.current, pageSize: params.pageSize, ...params },
  }));
}

export async function pageInvokeLogs(params: Record<string, unknown>) {
  return unwrap(request<BaseResponse<PageResult<InvokeLog>>>('/interfaceInvokeLog/list/page', {
    params: { pageNum: params.current, pageSize: params.pageSize, ...params },
  }));
}

export const invokeStats = () => unwrap(request<BaseResponse<InvokeStats>>('/interfaceInvokeLog/stats'));

export async function pageUsers(params: Record<string, unknown>) {
  return unwrap(request<BaseResponse<PageResult<User>>>('/user/admin/list/page', {
    params: { pageNum: params.current, pageSize: params.pageSize, ...params },
  }));
}

export async function updateUserRole(userId: number, userRole: 'user' | 'admin') {
  return unwrap(request<BaseResponse<boolean>>('/user/admin/updateRole', {
    method: 'POST', headers: await csrfHeaders(), data: { userId, userRole },
  }));
}

export async function resetUserCredentials(userId: number) {
  return unwrap(request<BaseResponse<CredentialResetResponse>>('/user/admin/resetCredentials', {
    method: 'POST', headers: await csrfHeaders(),
    data: { userId, resetAccessKey: true, resetSecretKey: true },
  }));
}

export async function deleteUser(userId: number) {
  return unwrap(request<BaseResponse<boolean>>('/user/admin/delete', {
    method: 'POST', headers: await csrfHeaders(), params: { userId },
  }));
}

export async function pageAuditLogs(params: Record<string, unknown>) {
  return unwrap(request<BaseResponse<PageResult<AuditLog>>>('/adminOperateLog/list/page', {
    params: { pageNum: params.current, pageSize: params.pageSize, ...params },
  }));
}
