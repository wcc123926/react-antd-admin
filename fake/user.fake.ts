import { defineFakeRoute } from "vite-plugin-fake-server/client";

import { ADMIN_TOKEN } from "./constants";
import { resultSuccess } from "./utils";

const userList = [
	{
		id: 1,
		username: "admin",
		realName: "管理员",
		email: "<EMAIL>",
		phoneNumber: "13800138000",
		avatar: "https://avatars.githubusercontent.com/u/47056890",
		roles: ["admin"],
		status: 1,
		createTime: 1737023155000,
		updateTime: 1737023164000,
	},
	{
		id: 2,
		username: "tom",
		realName: "汤姆",
		email: "<EMAIL>",
		phoneNumber: "13900139000",
		avatar: "https://avatar.vercel.sh/avatar.svg?text=Tom",
		roles: ["user"],
		status: 1,
		createTime: 1737023156000,
		updateTime: 1737023165000,
	},
	{
		id: 3,
		username: "lucy",
		realName: "露西",
		email: "<EMAIL>",
		phoneNumber: "13700137000",
		avatar: "https://avatar.vercel.sh/avatar.svg?text=Lucy",
		roles: ["user"],
		status: 0,
		createTime: 1737023157000,
		updateTime: 1737023166000,
	},
	{
		id: 4,
		username: "jack",
		realName: "杰克",
		email: "<EMAIL>",
		phoneNumber: "13600136000",
		avatar: "https://avatar.vercel.sh/avatar.svg?text=Jack",
		roles: ["user"],
		status: 1,
		createTime: 1737023158000,
		updateTime: 1737023167000,
	},
	{
		id: 5,
		username: "rose",
		realName: "玫瑰",
		email: "<EMAIL>",
		phoneNumber: "13500135000",
		avatar: "https://avatar.vercel.sh/avatar.svg?text=Rose",
		roles: ["user"],
		status: 0,
		createTime: 1737023159000,
		updateTime: 1737023168000,
	},
	{
		id: 6,
		username: "mike",
		realName: "迈克",
		email: "<EMAIL>",
		phoneNumber: "13400134000",
		avatar: "https://avatar.vercel.sh/avatar.svg?text=Mike",
		roles: ["user"],
		status: 1,
		createTime: 1737023160000,
		updateTime: 1737023169000,
	},
	{
		id: 7,
		username: "nancy",
		realName: "南希",
		email: "<EMAIL>",
		phoneNumber: "13300133000",
		avatar: "https://avatar.vercel.sh/avatar.svg?text=Nancy",
		roles: ["user"],
		status: 1,
		createTime: 1737023161000,
		updateTime: 1737023170000,
	},
	{
		id: 8,
		username: "bob",
		realName: "鲍勃",
		email: "<EMAIL>",
		phoneNumber: "13200132000",
		avatar: "https://avatar.vercel.sh/avatar.svg?text=Bob",
		roles: ["user"],
		status: 0,
		createTime: 1737023162000,
		updateTime: 1737023171000,
	},
];

export default defineFakeRoute([
	{
		url: "/user-info",
		timeout: 1000,
		method: "get",
		response: ({ headers }) => {
			if (headers.authorization?.split?.(" ")?.[1] === ADMIN_TOKEN) {
				return resultSuccess({
					id: 1,
					avatar: "https://avatars.githubusercontent.com/u/47056890",
					username: "Admin",
					email: "<EMAIL>",
					phoneNumber: "1234567890",
					description: "manager",
					roles: ["admin"],
				});
			}
			else {
				return resultSuccess({
					id: 2,
					avatar: "https://avatar.vercel.sh/avatar.svg?text=Common",
					username: "Tom",
					email: "<EMAIL>",
					phoneNumber: "9876543210",
					description: "employee",
					roles: ["common"],
				});
			}
		},
	},
	{
		url: "/user-list",
		method: "get",
		response: ({ body }) => {
			let filteredList = userList.filter((item) => {
				const matchKeyword = !body?.keyword
					|| item.username.includes(body.keyword)
					|| item.realName.includes(body.keyword)
					|| item.email.includes(body.keyword);
				const matchStatus = body?.status === undefined || body?.status === "" || item.status === Number(body.status);
				return matchKeyword && matchStatus;
			});

			const pageSize = body?.pageSize || 10;
			const current = body?.current || 1;
			const start = (current - 1) * pageSize;
			const end = start + pageSize;
			const paginatedList = filteredList.slice(start, end);

			return resultSuccess({
				list: paginatedList,
				total: filteredList.length,
				pageSize,
				current,
			});
		},
	},
	{
		url: "/user-item",
		method: "put",
		response: ({ body }) => {
			const index = userList.findIndex((u) => u.id === body.id);
			if (index !== -1) {
				userList[index] = { ...userList[index], ...body, updateTime: Date.now() };
			}
			return resultSuccess(body);
		},
	},
	{
		url: "/user-item/batch",
		method: "put",
		response: ({ body }) => {
			const { ids, status } = body;
			ids.forEach((id: number) => {
				const index = userList.findIndex((u) => u.id === id);
				if (index !== -1) {
					userList[index].status = status;
					userList[index].updateTime = Date.now();
				}
			});
			return resultSuccess({ ids, status });
		},
	},
]);
