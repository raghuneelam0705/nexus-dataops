
"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAssetMutations } from "@/Hooks/useAssets";
import type { AssetType, AssetStatus } from "@/types";
import type { Asset } from "@/lib/api/asset.types";

interface Props {
  open: boolean;
  onClose: () => void;
  asset?: Asset | null;
}

const assetTypes: { label: string; value: AssetType }[] = [
  { label: "Database", value: "DATABASE" },
  { label: "File", value: "FILE" },
  { label: "Object Storage", value: "OBJECT_STORAGE" },
  { label: "Table", value: "TABLE" },
  { label: "Data Warehouse", value: "DATA_WAREHOUSE" },
  { label: "API / Data Source", value: "API_DATA_SOURCE" },
  { label: "Stream", value: "STREAM" },
];

const statuses: AssetStatus[] = ["ACTIVE", "INACTIVE", "ARCHIVED"];

const initialForm = {
  name: "",
  assetType: "DATABASE" as AssetType,
  description: "",
  sourceSystem: "",
  storageLocation: "",
  format: "",
  sizeBytes: "",
  status: "ACTIVE" as AssetStatus,
  tags: "",
};

export default function CreateAssetDrawer({
  open,
  onClose,
  asset = null,
}: Props) {
  const [form, setForm] = useState(initialForm);
  const { create, update } = useAssetMutations();

  const isEdit = Boolean(asset);
  const isPending = create.isPending || update.isPending;
  const mutationError = isEdit ? update.error : create.error;
  const hasError = isEdit ? update.isError : create.isError;

  useEffect(() => {
    if (!open) return;

    if (asset) {
      setForm({
        name: asset.name,
        assetType: asset.assetType,
        description: asset.description ?? "",
        sourceSystem: asset.sourceSystem ?? "",
        storageLocation: asset.storageLocation ?? "",
        format: asset.format ?? "",
        sizeBytes: String(asset.sizeBytes ?? ""),
        status: asset.status,
        tags: (asset.tags ?? []).join(", "),
      });
    } else {
      setForm(initialForm);
    }
  }, [open, asset]);

  if (!open) return null;

  function updateField(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload = {
      name: form.name.trim(),
      assetType: form.assetType,
      description: form.description.trim(),
      sourceSystem: form.sourceSystem.trim(),
      storageLocation: form.storageLocation.trim(),
      format: form.format.trim(),
      ...(form.sizeBytes !== ""
        ? { sizeBytes: Number(form.sizeBytes) }
        : {}),
      status: form.status,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };

    try {
      if (asset) {
        await update.mutateAsync({
          id: asset._id,
          data: payload,
        });
      } else {
        await create.mutateAsync(payload);
      }

      setForm(initialForm);
      onClose();
    } catch {
      // Mutation error is displayed below.
    }
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "text-sm font-medium text-slate-700";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close drawer"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/30"
      />

      <aside className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEdit ? "Edit Data Asset" : "Register Data Asset"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isEdit
                ? "Update the details of this data asset."
                : "Add an asset to the Nexus registry."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            <div>
              <label className={labelClass}>Asset Name *</label>
              <input
                required
                minLength={2}
                maxLength={150}
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="e.g. Customer Database"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Asset Type *</label>
              <select
                value={form.assetType}
                onChange={(e) => updateField("assetType", e.target.value)}
                className={inputClass}
              >
                {assetTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                rows={3}
                maxLength={1000}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe this data asset"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Source System</label>
              <input
                maxLength={150}
                value={form.sourceSystem}
                onChange={(e) => updateField("sourceSystem", e.target.value)}
                placeholder="e.g. PostgreSQL"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Storage Location</label>
              <input
                maxLength={500}
                value={form.storageLocation}
                onChange={(e) => updateField("storageLocation", e.target.value)}
                placeholder="e.g. AWS Mumbai"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Format</label>
                <input
                  maxLength={50}
                  value={form.format}
                  onChange={(e) => updateField("format", e.target.value)}
                  placeholder="e.g. Relational"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Size (bytes)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.sizeBytes}
                  onChange={(e) => updateField("sizeBytes", e.target.value)}
                  placeholder="e.g. 1073741824"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Status</label>
              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className={inputClass}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Tags</label>
              <input
                value={form.tags}
                onChange={(e) => updateField("tags", e.target.value)}
                placeholder="Finance, Customer, Critical"
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-400">
                Separate tags using commas. Maximum 20 tags.
              </p>
            </div>

            {hasError && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {mutationError instanceof Error
                  ? mutationError.message
                  : `Failed to ${isEdit ? "update" : "create"} asset.`}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 p-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isPending || !form.name.trim()}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending
                ? isEdit ? "Saving..." : "Creating..."
                : isEdit ? "Save Changes" : "Create Asset"}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
