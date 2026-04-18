import type { AppRouteRecordRaw } from "#src/router/types";

export interface AuthType {
	token: string
	refreshToken: string
}

export interface LoginInfo {
	username: string
	password: string
}

export interface UserInfoType {
	id: string
	avatar: string
	username: string
	email: string
	phoneNumber: string
	description: string
	roles: Array<string>
	menus?: AppRouteRecordRaw[]
}

export interface AuthListProps {
	label: string
	name: string
	auth: string[]
}

export interface UserItemType {
	id: number
	username: string
	realName: string
	email: string
	phoneNumber: string
	avatar: string
	roles: string[]
	status: number
	createTime: number
	updateTime: number
}

export interface UserListParams {
	[key: string]: string | number | boolean | undefined
	keyword?: string
	status?: number | ""
	pageSize?: number
	current?: number
}

export interface BatchUpdateStatusParams {
	ids: number[]
	status: number
}
