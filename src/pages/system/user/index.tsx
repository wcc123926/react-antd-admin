import type { ActionType, ProColumns } from "@ant-design/pro-components";

import type { UserItemType } from "#src/api/user/types";
import { fetchBatchUpdateStatus, fetchUserList } from "#src/api/user/index";
import { BasicContent } from "#src/components/basic-content";
import { BasicTable } from "#src/components/basic-table";

import { CheckCircleOutlined, CloseCircleOutlined, SearchOutlined, SyncOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Button, DatePicker, Form, Input, message, Select, Space, Tag, Tooltip } from "antd";
import dayjs from "dayjs";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const { RangePicker } = DatePicker;

interface FilterParams {
	keyword?: string
	status?: number | ""
	startTime?: number
	endTime?: number
}

export default function User() {
	const { t } = useTranslation();
	const actionRef = useRef<ActionType>(null);
	const [form] = Form.useForm<FilterParams>();
	const [selectedRows, setSelectedRows] = useState<UserItemType[]>([]);
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
	const [messageApi, contextHolder] = message.useMessage();

	const batchUpdateMutation = useMutation({
		mutationFn: fetchBatchUpdateStatus,
	});

	const handleSearch = useCallback(async () => {
		const values = form.getFieldsValue();
		actionRef.current?.reloadAndRest?.();
		void messageApi.success({
			content: t("common.searchSuccess"),
			icon: <SearchOutlined />,
		});
	}, [form, messageApi, t]);

	const handleReset = useCallback(() => {
		form.resetFields();
		actionRef.current?.reloadAndRest?.();
		setSelectedRows([]);
		setSelectedRowKeys([]);
		void messageApi.info({
			content: t("common.resetSuccess"),
			icon: <SyncOutlined spin />,
		});
	}, [form, messageApi, t]);

	const handleBatchEnable = useCallback(async () => {
		if (selectedRowKeys.length === 0) {
			void messageApi.warning(t("common.pleaseSelectItems"));
			return;
		}
		try {
			await batchUpdateMutation.mutateAsync({
				ids: selectedRowKeys as number[],
				status: 1,
			});
			actionRef.current?.reload?.();
			setSelectedRows([]);
			setSelectedRowKeys([]);
			void messageApi.success({
				content: `${t("common.batchEnableSuccess")} (${selectedRowKeys.length})`,
				icon: <CheckCircleOutlined />,
			});
		}
		catch {
			void messageApi.error(t("common.operationFailed"));
		}
	}, [selectedRowKeys, batchUpdateMutation, messageApi, t]);

	const handleBatchDisable = useCallback(async () => {
		if (selectedRowKeys.length === 0) {
			void messageApi.warning(t("common.pleaseSelectItems"));
			return;
		}
		try {
			await batchUpdateMutation.mutateAsync({
				ids: selectedRowKeys as number[],
				status: 0,
			});
			actionRef.current?.reload?.();
			setSelectedRows([]);
			setSelectedRowKeys([]);
			void messageApi.success({
				content: `${t("common.batchDisableSuccess")} (${selectedRowKeys.length})`,
				icon: <CloseCircleOutlined />,
			});
		}
		catch {
			void messageApi.error(t("common.operationFailed"));
		}
	}, [selectedRowKeys, batchUpdateMutation, messageApi, t]);

	const handleBatchClear = useCallback(() => {
		setSelectedRows([]);
		setSelectedRowKeys([]);
		actionRef.current?.clearSelected?.();
		void messageApi.info({
			content: t("common.selectionCleared"),
		});
	}, [messageApi, t]);

	const columns: ProColumns<UserItemType>[] = [
		{
			dataIndex: "index",
			title: t("common.index"),
			valueType: "indexBorder",
			width: 60,
		},
		{
			title: t("system.user.username"),
			dataIndex: "username",
			width: 120,
			ellipsis: true,
			render: (_, record) => (
				<Tooltip title={record.username}>
					<span>{record.username}</span>
				</Tooltip>
			),
		},
		{
			title: t("system.user.realName"),
			dataIndex: "realName",
			width: 100,
			ellipsis: true,
		},
		{
			title: t("form.email"),
			dataIndex: "email",
			width: 180,
			ellipsis: true,
			copyable: true,
		},
		{
			title: t("form.phoneNumber"),
			dataIndex: "phoneNumber",
			width: 130,
			ellipsis: true,
		},
		{
			title: t("common.status"),
			dataIndex: "status",
			valueType: "select",
			width: 90,
			render: (_, record) => (
				<Tag color={record.status === 1 ? "success" : "default"}>
					{record.status === 1 ? t("common.enabled") : t("common.deactivated")}
				</Tag>
			),
			valueEnum: {
				1: { text: t("common.enabled"), status: "Success" },
				0: { text: t("common.deactivated"), status: "Default" },
			},
		},
		{
			title: t("common.roles"),
			dataIndex: "roles",
			width: 120,
			render: (_, record) => (
				<>
					{record.roles.map((role) => (
						<Tag key={role} color="processing">{role}</Tag>
					))}
				</>
			),
		},
		{
			title: t("common.createTime"),
			dataIndex: "createTime",
			valueType: "date",
			width: 110,
			render: (_, record) => dayjs(record.createTime).format("YYYY-MM-DD"),
		},
		{
			title: t("common.updateTime"),
			dataIndex: "updateTime",
			valueType: "dateTime",
			width: 170,
			search: false,
		},
	];

	const rowSelection = {
		selectedRowKeys,
		onChange: (keys: React.Key[], rows: UserItemType[]) => {
			setSelectedRowKeys(keys);
			setSelectedRows(rows);
		},
	};

	const requestData = async (params: {
		pageSize?: number
		current?: number
		keyword?: string
		status?: number | ""
	}) => {
		const values = form.getFieldsValue();
		const response = await fetchUserList({
			...params,
			keyword: values.keyword,
			status: values.status,
		});
		return {
			data: response.result.list,
			total: response.result.total,
			success: true,
		};
	};

	return (
		<BasicContent className="h-full">
			{contextHolder}
			<Form
				form={form}
				layout="inline"
				className="mb-4 flex flex-wrap gap-y-2"
			>
				<Form.Item name="keyword" className="mb-0">
					<Input
						placeholder={t("common.keywordPlaceholder")}
						style={{ width: 200 }}
						allowClear
						prefix={<SearchOutlined className="text-gray-400" />}
					/>
				</Form.Item>
				<Form.Item name="status" className="mb-0">
					<Select
						placeholder={t("common.statusPlaceholder")}
						style={{ width: 120 }}
						allowClear
						options={[
							{ label: t("common.enabled"), value: 1 },
							{ label: t("common.deactivated"), value: 0 },
						]}
					/>
				</Form.Item>
				<Form.Item name="dateRange" className="mb-0">
					<RangePicker
						style={{ width: 260 }}
						placeholder={[t("common.startDate"), t("common.endDate")]}
					/>
				</Form.Item>
				<Form.Item className="mb-0">
					<Space>
						<Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
							{t("common.search")}
						</Button>
						<Button icon={<SyncOutlined />} onClick={handleReset}>
							{t("common.reset")}
						</Button>
					</Space>
				</Form.Item>
			</Form>

			{selectedRows.length > 0 && (
				<div className="mb-4 flex items-center justify-between rounded-lg bg-blue-50 p-3 border border-blue-200">
					<div className="flex items-center gap-3">
						<span className="text-blue-600 font-medium">
							{t("common.selectedCount", { count: selectedRows.length })}
						</span>
						<Tooltip title={t("common.clearSelection")}>
							<Button size="small" type="link" onClick={handleBatchClear}>
								{t("common.clear")}
							</Button>
						</Tooltip>
					</div>
					<Space>
						<Button
							size="small"
							icon={<CheckCircleOutlined />}
							type="primary"
							loading={batchUpdateMutation.isPending}
							onClick={handleBatchEnable}
						>
							{t("common.batchEnable")}
						</Button>
						<Button
							size="small"
							icon={<CloseCircleOutlined />}
							danger
							loading={batchUpdateMutation.isPending}
							onClick={handleBatchDisable}
						>
							{t("common.batchDisable")}
						</Button>
					</Space>
				</div>
			)}

			<BasicTable<UserItemType>
				adaptive
				columns={columns}
				actionRef={actionRef}
				request={requestData}
				rowSelection={rowSelection}
				headerTitle={`${t("menu.user")} （${t("common.demoOnly")}）`}
				toolBarRender={() => [
					<Button key="refresh" icon={<SyncOutlined />} onClick={() => actionRef.current?.reload?.()}>
						{t("common.refresh")}
					</Button>,
				]}
			/>
		</BasicContent>
	);
}