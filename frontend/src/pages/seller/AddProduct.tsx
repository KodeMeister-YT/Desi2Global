// ============================================================================
// Add Product page.
// ============================================================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import { Button, Card, SectionHeading } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { productApi } from "../../api/endpoints";

const CATEGORIES = [
  "Handicrafts",
  "Textiles",
  "Home Decor",
  "Jewellery",
  "Traditional Art",
  "Regional Products",
];

interface FormState {
  name: string;
  category: string;
  description: string;
  material: string;
  price: string;
  weight: string;
  length: string;
  width: string;
  height: string;
  quantity: string;
  origin: string;
}

const initialState: FormState = {
  name: "",
  category: CATEGORIES[0],
  description: "",
  material: "",
  price: "",
  weight: "",
  length: "",
  width: "",
  height: "",
  quantity: "",
  origin: "",
};

export default function AddProduct() {
  const { sellerProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellerProfile) return;

    if (!form.name || !form.price || !form.origin) {
      showToast("Please fill in at least name, price and origin", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const { product } = await productApi.create({
        sellerId: sellerProfile.id,
        name: form.name,
        category: form.category,
        description: form.description,
        material: form.material || undefined,
        price: Number(form.price),
        weight: Number(form.weight) || 0,
        dimensions: {
          length: Number(form.length) || 0,
          width: Number(form.width) || 0,
          height: Number(form.height) || 0,
        },
        origin: form.origin,
        quantity: Number(form.quantity) || 0,
      });
      showToast("Product created. Now let's build an international listing.", "success");
      navigate(`/seller/products/${product.id}/ai`);
    } catch (err: any) {
      showToast(err?.message ?? "Failed to create product", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout variant="seller">
      <SectionHeading
        title="Add Product"
        subtitle="Describe your product in your own words. AI will help translate it into an international-ready listing next."
      />

      <Card className="p-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-medium text-ink-950">Product name</label>
            <input
              value={form.name}
              onChange={update("name")}
              placeholder="e.g. Handmade Kutch Embroidery Bag"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-ink-950">Category</label>
              <select
                value={form.category}
                onChange={update("category")}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-ink-950">Price (INR)</label>
              <input
                type="number"
                value={form.price}
                onChange={update("price")}
                placeholder="1600"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-ink-950">
              Description (basic details, any language)
            </label>
            <textarea
              value={form.description}
              onChange={update("description")}
              rows={3}
              placeholder="e.g. હાથે બનાવેલી કચ્છી ભરતકામની બેગ"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <p className="text-xs text-slate-400 mt-1">
              You can write this in your own language &mdash; the AI Listing
              Assistant can translate it in the next step.
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-ink-950">
              Material / technique (optional)
            </label>
            <input
              value={form.material}
              onChange={update("material")}
              placeholder="e.g. Cotton, mirror work, hand thread embroidery"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <p className="text-xs text-slate-400 mt-1">
              Helps the AI describe the craft accurately to international buyers.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-ink-950">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={form.weight}
                onChange={update("weight")}
                placeholder="0.6"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ink-950">Quantity available</label>
              <input
                type="number"
                value={form.quantity}
                onChange={update("quantity")}
                placeholder="25"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ink-950">Origin</label>
              <input
                value={form.origin}
                onChange={update("origin")}
                placeholder="Kutch, Gujarat, India"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-ink-950">
              Dimensions (cm, optional)
            </label>
            <div className="grid grid-cols-3 gap-4 mt-1">
              <input
                type="number"
                value={form.length}
                onChange={update("length")}
                placeholder="Length"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <input
                type="number"
                value={form.width}
                onChange={update("width")}
                placeholder="Width"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <input
                type="number"
                value={form.height}
                onChange={update("height")}
                placeholder="Height"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-ink-950">Product images</label>
            <div className="mt-1 rounded-lg border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-400">
              Image upload isn&apos;t wired up in this prototype &mdash; a
              placeholder image will be used automatically.
            </div>
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Saving..." : "Continue to AI Listing Assistant"}
          </Button>
        </form>
      </Card>
    </DashboardLayout>
  );
}
