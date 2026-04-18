import type { AppRouteRecordRaw } from "#src/router/types";
import type { AuthType, BatchUpdateStatusParams, LoginInfo, UserInfoType, UserItemType, UserListParams } from "./types";

import { request } from "#src/utils/request";
import { REFRESH_TOKEN_PATH } from "#src/utils/request/constants";

export * from "./types";

export function fetchLogin(data: LoginInfo) {
	return request
		.post("login", { json: data })
		.json<ApiResponse<AuthType>>();
}

export function fetchLogout() {
	return request.post("logout").json();
}

export function fetchAsyncRoutes() {
	return request.get("get-async-routes").json<ApiResponse<AppRouteRecordRaw[]>>();
}

export function fetchUserInfo() {
	return request.get("user-info").json<ApiResponse<UserInfoType>>();
}

export interface RefreshTokenResult {
	token: string
	refreshToken: string
}

export function fetchRefreshToken(data: { readonly refreshToken: string }) {
	return request.post(REFRESH_TOKEN_PATH, { json: data }).json<ApiResponse<RefreshTokenResult>>();
}

export function fetchUserList(params: UserListParams) {
	return request.get("user-list", { searchParams: params }).json<ApiResponse<{ list: UserItemType[]; total: number; pageSize: number; current: number }>>();
}

export function fetchUpdateUserItem(data: Partial<UserItemType> & { id: number }) {
	return request.put("user-item", { json: data }).json<ApiResponse<Partial<UserItemType>>>();
}

export function fetchBatchUpdateStatus(data: BatchUpdateStatusParams) {
	return request.put("user-item/batch", { json: data }).json<ApiResponse<BatchUpdateStatusParams>>();
}
