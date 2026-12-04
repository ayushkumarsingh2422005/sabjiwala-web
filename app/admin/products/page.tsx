"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { FiEdit2, FiPlus, FiTrash2, FiUpload, FiX } from "react-icons/fi";
import { AdminModal } from "@/components/admin/AdminModal";
import {
  TypeFilter,
  type TypeFilterValue,
} from "@/components/admin/TypeFilter";
import { Field } from "@/components/ui/Field";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import type { CatalogProduct, ProductType } from "@/lib/catalog";
import { formatInr } from "@/lib/money";

type FormState = {
  name: string;
  type: ProductType;
  unit: string;
  price: string;
  stock: string;
  organic: boolean;
  description: string;
  images: string[];
  active: boolean;
};

const emptyForm: FormState = {
  name: "",
  type: "vegetable",
  unit: "kg",
  price: "",
  stock: "0",
  organic: true,
  description: "",
  images: [],
  active: true,
};

export default function AdminProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [filter, setFilter] = useState<TypeFilterValue>("all");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/products?all=1");
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed to load");
      setProducts(data.products);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(product: CatalogProduct) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      type: product.type,
      unit: product.unit,
      price: String(product.price),
      stock: String(product.stock),
      organic: product.organic,
      description: product.description,
      images: product.images,
      active: product.active,
    });
    setOpen(true);
  }

  function closeModal() {
    setOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function uploadFile(file: File) {
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Upload failed");
      setForm((f) => ({ ...f, images: [data.url, ...f.images] }));
      toast.success(data.mocked ? "Placeholder image set" : "Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        type: form.type,
        unit: form.unit.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        organic: form.organic,
        description: form.description,
        images: form.images,
        active: form.active,
      };
      if (!payload.name || !payload.unit || Number.isNaN(payload.price)) {
        throw new Error("Name, unit and price are required");
      }

      const res = await fetch(
        editingId ? `/api/products/${editingId}` : "/api/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Save failed");
      toast.success(editingId ? "Product updated" : "Product created");
      closeModal();
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Deactivate this product?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      toast.success("Product deactivated");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  const visible =
    filter === "all"
      ? products
      : products.filter((p) => p.type === filter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl text-ink sm:text-3xl md:text-4xl">
          Products
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <TypeFilter value={filter} onChange={setFilter} />
          <button
            type="button"
            className="btn btn-primary inline-flex items-center gap-1.5 py-2 text-sm"
            onClick={openCreate}
          >
            <FiPlus size={16} aria-hidden />
            Add
          </button>
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : (
          <div className="overflow-x-auto border border-line bg-white">
            <table className="table-grid min-w-[720px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-ink-muted">
                      {products.length === 0
                        ? "No products yet — add your first item"
                        : "No products in this filter"}
                    </td>
                  </tr>
                ) : (
                  visible.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 overflow-hidden bg-bg-deep">
                            <Image
                              src={product.image}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          </div>
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-xs text-ink-muted">
                              /{product.unit}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="capitalize">{product.type}</td>
                      <td>{formatInr(product.price)}</td>
                      <td>{product.stock}</td>
                      <td>
                        <span className="status-pill">
                          {product.active ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 text-sm text-leaf hover:underline"
                            onClick={() => openEdit(product)}
                          >
                            <FiEdit2 size={14} aria-hidden />
                            Edit
                          </button>
                          {product.active && (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 text-sm text-danger hover:underline"
                              onClick={() => remove(product.id)}
                            >
                              <FiTrash2 size={14} aria-hidden />
                              Hide
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal
        open={open}
        title={editingId ? "Edit product" : "Add product"}
        onClose={closeModal}
        size="xl"
      >
        <div className="grid max-h-[75vh] gap-4 overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name" htmlFor="p-name" className="sm:col-span-2">
              <input
                id="p-name"
                className="input-field"
                placeholder="e.g. Organic Tomato"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </Field>
            <Field label="Type" htmlFor="p-type">
              <select
                id="p-type"
                className="input-field"
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    type: e.target.value as ProductType,
                  }))
                }
              >
                <option value="vegetable">Vegetable</option>
                <option value="seed">Seed</option>
              </select>
            </Field>
            <Field
              label="Unit"
              htmlFor="p-unit"
              hint="Sold as kg, bunch, packet, pc…"
            >
              <input
                id="p-unit"
                className="input-field"
                placeholder="e.g. kg"
                value={form.unit}
                onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
              />
            </Field>
            <Field label="Price (₹)" htmlFor="p-price">
              <input
                id="p-price"
                className="input-field"
                type="number"
                min={0}
                placeholder="e.g. 48"
                value={form.price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, price: e.target.value }))
                }
              />
            </Field>
            <Field label="Stock" htmlFor="p-stock" hint="Units available">
              <input
                id="p-stock"
                className="input-field"
                type="number"
                min={0}
                placeholder="e.g. 100"
                value={form.stock}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stock: e.target.value }))
                }
              />
            </Field>
            <Field
              label="Description"
              htmlFor="p-desc"
              className="sm:col-span-2"
            >
              <textarea
                id="p-desc"
                className="input-field min-h-28"
                placeholder="Short product story for the storefront…"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
              />
            </Field>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.organic}
                onChange={(e) =>
                  setForm((f) => ({ ...f, organic: e.target.checked }))
                }
              />
              Organic
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) =>
                  setForm((f) => ({ ...f, active: e.target.checked }))
                }
              />
              Active on storefront
            </label>
          </div>

          <Field label="Product image" hint="JPG or PNG · shown on shop & PDP">
            <div className="flex flex-wrap items-start gap-4">
              <label className="btn btn-ghost inline-flex cursor-pointer items-center gap-1.5 text-sm">
                {uploading ? (
                  <Spinner size="sm" />
                ) : (
                  <FiUpload size={14} aria-hidden />
                )}
                {uploading ? "Uploading…" : "Upload image"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadFile(file);
                    e.target.value = "";
                  }}
                />
              </label>
              {form.images[0] && (
                <div className="relative h-32 w-32 overflow-hidden border border-line bg-bg-deep">
                  <Image
                    src={form.images[0]}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="128px"
                  />
                  <button
                    type="button"
                    className="absolute right-1 top-1 bg-white/90 p-1 text-ink"
                    onClick={() => setForm((f) => ({ ...f, images: [] }))}
                    aria-label="Remove image"
                  >
                    <FiX size={14} />
                  </button>
                </div>
              )}
            </div>
          </Field>

          <div className="mt-2 flex justify-end gap-2 border-t border-line pt-4">
            <button
              type="button"
              className="btn btn-ghost inline-flex items-center gap-1.5"
              onClick={closeModal}
            >
              <FiX size={14} aria-hidden />
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-dark inline-flex items-center gap-1.5"
              disabled={saving}
              onClick={save}
            >
              {saving ? (
                <Spinner size="sm" className="border-white/30 border-t-white" />
              ) : (
                <FiPlus size={14} aria-hidden />
              )}
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </AdminModal>
    </div>
  );
}
