

"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { Trash2, ChevronDown } from "lucide-react";
import type { Asset } from "@/lib/api/asset.types";
import {
    Search,
    Database,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
} from "lucide-react";
import { Plus } from "lucide-react";
import CreateAssetDrawer from "@/components/assets/CreateAssetDrawer";
import { useAssets } from "@/Hooks/useAssets";
import { useAssetMutations } from "@/Hooks/useAssets";
import type { AssetStatus, AssetType } from "@/types";

const PAGE_SIZE = 10;

const ASSET_TYPES: { label: string; value: AssetType }[] = [
    { label: "Database", value: "DATABASE" },
    { label: "File", value: "FILE" },
    { label: "Object Storage", value: "OBJECT_STORAGE" },
    { label: "Table", value: "TABLE" },
    { label: "Data Warehouse", value: "DATA_WAREHOUSE" },
    { label: "API / Data Source", value: "API_DATA_SOURCE" },
    { label: "Stream", value: "STREAM" },
];

const ASSET_STATUSES: AssetStatus[] = [
    "ACTIVE",
    "INACTIVE",
    "ARCHIVED",
];

function formatBytes(bytes: number) {
    if (!bytes) return "0 B";

    const units = ["B", "KB", "MB", "GB", "TB"];
    const index = Math.floor(Math.log(bytes) / Math.log(1024));

    return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
}

function formatLabel(value: string) {
    return value
        .toLowerCase()
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

function StatusBadge({ status }: { status: AssetStatus }) {
    const styles: Record<AssetStatus, string> = {
        ACTIVE: "bg-blue-50 text-blue-700",
        INACTIVE: "bg-gray-100 text-gray-600",
        ARCHIVED: "bg-slate-100 text-slate-700",
    };

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${styles[status]}`}
        >
            {formatLabel(status)}
        </span>
    );
}

export default function AssetsPage() {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [assetType, setAssetType] = useState("");
    const [status, setStatus] = useState("");
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
    const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);
    const [deleteError, setDeleteError] = useState("");

    const { remove } = useAssetMutations();
    const { data, isLoading, isError, error, refetch, isFetching } =
        useAssets({
            page,
            pageSize: PAGE_SIZE,
            search,
            assetType,
            status,
            sortBy: "createdAt",
            sortOrder: "desc",
        });

    const assets = data?.items ?? [];
    const pagination = data?.pagination;

    async function handleDelete() {
        if (!assetToDelete) return;

        try {
            setDeleteError("");

            await remove.mutateAsync(assetToDelete._id);

            setAssetToDelete(null);
        } catch (error) {
            setDeleteError(
                error instanceof Error ? error.message : "Failed to delete asset."
            );
        }
    }

    return (
        <div className="space-y-6">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">
                        Data Assets
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Discover and manage your enterprise data assets.
                    </p>
                </div>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <button
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
                        Refresh
                    </button>
                    <button
                        onClick={() => setIsCreateOpen(true)}
                        className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Plus size={16} />
                        Register Asset
                    </button>
                </div>

            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                            <Database size={20} />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Total Assets</p>
                            <p className="text-2xl font-semibold text-slate-900">
                                {pagination?.total ?? "—"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Current Page</p>
                    <p className="mt-1 text-2xl font-semibold text-slate-900">
                        {pagination?.page ?? "—"}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Total Pages</p>
                    <p className="mt-1 text-2xl font-semibold text-slate-900">
                        {pagination?.totalPages ?? "—"}
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 md:flex-row">
                <div className="relative flex-1">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPage(1);
                        }}
                        placeholder="Search assets..."
                        className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                </div>

                <div className="relative min-w-[190px]">
                    <select
                        value={assetType}
                        onChange={(event) => {
                            setAssetType(event.target.value);
                            setPage(1);
                        }}
                        className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-3 pr-10 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="">All asset types</option>
                        {ASSET_TYPES.map((type) => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </select>

                    <ChevronDown
                        size={16}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                </div>

                <div className="relative min-w-[190px]">
                    <select
                        value={status}
                        onChange={(event) => {
                            setStatus(event.target.value);
                            setPage(1);
                        }}
                        className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-3 pr-10 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="">All statuses</option>

                        {ASSET_STATUSES.map((item) => (
                            <option key={item} value={item}>
                                {formatLabel(item)}
                            </option>
                        ))}
                    </select>

                    <ChevronDown
                        size={16}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                </div>
            </div>

            {/* Assets table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-5 py-4">
                    <h2 className="font-semibold text-slate-900">All Assets</h2>
                    <p className="mt-1 text-sm text-slate-500">
                        {pagination?.total ?? 0} assets found
                    </p>
                </div>

                {isLoading ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                        Loading assets...
                    </div>
                ) : isError ? (
                    <div className="p-10 text-center">
                        <p className="text-sm text-red-600">
                            {error instanceof Error
                                ? error.message
                                : "Unable to load assets."}
                        </p>
                        <button
                            onClick={() => refetch()}
                            className="mt-3 text-sm font-medium text-blue-600 hover:underline"
                        >
                            Try again
                        </button>
                    </div>
                ) : assets.length === 0 ? (
                    <div className="p-10 text-center">
                        <Database className="mx-auto text-slate-300" size={32} />
                        <p className="mt-3 font-medium text-slate-700">
                            No assets found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Asset Name</th>
                                    <th className="px-5 py-3 font-medium">Type</th>
                                    <th className="px-5 py-3 font-medium">Source System</th>
                                    <th className="px-5 py-3 font-medium">Storage</th>
                                    <th className="px-5 py-3 font-medium">Size</th>
                                    <th className="px-5 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 text-right font-medium whitespace-nowrap">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {assets.map((asset) => (
                                    <tr
                                        key={asset._id}
                                        className="hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-medium text-slate-900">
                                                {asset.name}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {asset.description || "No description"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-slate-700">
                                            {formatLabel(asset.assetType)}
                                        </td>

                                        <td className="px-5 py-4 text-slate-700">
                                            {asset.sourceSystem || "—"}
                                        </td>

                                        <td className="px-5 py-4 text-slate-700">
                                            {asset.storageLocation || "—"}
                                        </td>

                                        <td className="px-5 py-4 text-slate-700">
                                            {formatBytes(asset.sizeBytes)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <StatusBadge status={asset.status} />
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedAsset(asset)}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                                >
                                                    <Pencil size={14} />
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setAssetToDelete(asset)}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                                                >
                                                    <Trash2 size={14} />
                                                    Delete
                                                </button>
                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                <div className="flex flex-col justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
                    <p className="text-sm text-slate-500">
                        Showing {assets.length} of {pagination?.total ?? 0} assets
                    </p>

                    <div className="flex items-center gap-3">
                        <button
                            disabled={!pagination?.hasPreviousPage || isFetching}
                            onClick={() => setPage((current) => current - 1)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={16} />
                            Previous
                        </button>

                        <span className="text-sm text-slate-600">
                            Page {pagination?.page ?? 1} of {pagination?.totalPages ?? 1}
                        </span>

                        <button
                            disabled={!pagination?.hasNextPage || isFetching}
                            onClick={() => setPage((current) => current + 1)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
            <CreateAssetDrawer
                open={isCreateOpen || Boolean(selectedAsset)}
                asset={selectedAsset}
                onClose={() => {
                    setIsCreateOpen(false);
                    setSelectedAsset(null);
                }}
            />
            {assetToDelete && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-red-50 p-3 text-red-600">
                                <Trash2 size={22} />
                            </div>

                            <h2 className="text-lg font-semibold text-slate-900">
                                Delete Data Asset
                            </h2>
                        </div>

                        <p className="mt-4 text-sm text-slate-600">
                            Are you sure you want to delete{" "}
                            <strong className="text-slate-900">
                                {assetToDelete.name}
                            </strong>
                            ? This action cannot be undone.
                        </p>

                        {deleteError && (
                            <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                {deleteError}
                            </p>
                        )}

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                disabled={remove.isPending}
                                onClick={() => {
                                    setAssetToDelete(null);
                                    setDeleteError("");
                                }}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                disabled={remove.isPending}
                                onClick={handleDelete}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                {remove.isPending ? "Deleting..." : "Delete Asset"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
