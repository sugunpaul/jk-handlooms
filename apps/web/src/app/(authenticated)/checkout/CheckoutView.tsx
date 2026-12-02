"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Check, Minus, Plus, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { api } from "@/lib/api";


const shippingSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  address1: z.string().trim().min(5, "Enter your address").max(200),
  address2: z.string().trim().max(200),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.string().trim().min(2, "Enter your state").max(80),
  pin: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit PIN code"),
});
type Shipping = z.infer<typeof shippingSchema>;
const emptyShipping: Shipping = { email: "", phone: "", fullName: "", address1: "", address2: "", city: "", state: "", pin: "" };
const fields: { key: keyof Shipping; label: string; wide?: boolean; type?: string; mode?: "numeric" | "tel" | "email" }[] = [
  { key: "email", label: "Email address", type: "email", mode: "email" },
  { key: "phone", label: "Mobile number", type: "tel", mode: "tel" },
  { key: "fullName", label: "Full name", wide: true },
  { key: "address1", label: "Address", wide: true },
  { key: "address2", label: "Apartment or landmark (optional)", wide: true },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "pin", label: "PIN code", mode: "numeric" },
];
const deliveryOptions = [
  { id: "standard", label: "Standard delivery", note: "5–7 working days", price: 0 },
  { id: "express", label: "Express delivery", note: "2–3 working days", price: 250 },
] as const;
const payments = ["UPI", "Credit / Debit Card", "Net Banking", "Cash on Delivery"];
const steps = ["Bag", "Shipping", "Confirm"];

export function CheckoutView() {
  const { cart, updateQuantity, removeFromCart, clearCart } = useStore();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Shipping>(emptyShipping);
  const [errors, setErrors] = useState<Partial<Record<keyof Shipping, string>>>({});
  const [delivery, setDelivery] = useState<(typeof deliveryOptions)[number]["id"]>("standard");
  const [payment, setPayment] = useState(payments[0]!);
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const subtotal = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const shipping = deliveryOptions.find((d) => d.id === delivery)!.price;
  const total = subtotal + shipping;

  const go = (n: number) => { setStep(n); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const submitShipping = (e: React.FormEvent) => {
    e.preventDefault();
    const r = shippingSchema.safeParse(form);
    if (!r.success) {
      const errs: Partial<Record<keyof Shipping, string>> = {};
      r.error.issues.forEach((i) => { errs[i.path[0] as keyof Shipping] ??= i.message; });
      setErrors(errs);
      return;
    }
    setErrors({});
    setForm(r.data);
    go(2);
  };

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const { order } = await api.createOrder({
        subtotal, shipping, discount: 0, total,
        paymentMethod: payment, shippingAddress: { ...form, delivery },
        items: cart.map((i) => ({
          productSlug: i.product.slug, productName: i.product.name,
          unitPrice: i.product.price, quantity: i.quantity, imageUrl: i.product.image,
        })),
      });
      clearCart();
      setOrderId(order.id);
      window.scrollTo({ top: 0 });
    } catch {
      toast.error("Something went wrong placing your order. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  if (orderId) return (
    <main className="section-shell py-20 text-center sm:py-28">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-primary text-primary"><Check size={24} strokeWidth={1.4} /></span>
      <p className="eyebrow mt-6">ORDER CONFIRMED</p>
      <h1 className="mx-auto mt-3 max-w-xl font-display text-4xl sm:text-5xl">Thank you for choosing handloom.</h1>
      <p className="mx-auto mt-5 max-w-md text-muted-foreground">Your order #{orderId.slice(0, 8).toUpperCase()} is being prepared by our team. We’ll send delivery details to {form.email}.</p>
      <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
        <button onClick={() => router.push(`/order/${orderId}`)} className="button-primary">VIEW ORDER</button>
        <Link href="/shop" className="button-outline">CONTINUE SHOPPING</Link>
      </div>
    </main>
  );

  if (!cart.length) return (
    <main className="section-shell py-24 text-center">
      <p className="eyebrow">CHECKOUT</p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">Your bag is empty.</h1>
      <p className="mt-4 text-muted-foreground">Six yards of heritage are waiting to be discovered.</p>
      <Link href="/shop" className="button-primary mt-8 inline-flex">EXPLORE SAREES</Link>
    </main>
  );

  return (
    <main className="section-shell pb-32 pt-10 sm:py-16 lg:pb-20">
      <h1 className="font-display text-4xl sm:text-5xl">Checkout</h1>
      <ol className="mt-6 flex items-center gap-2 text-[11px] tracking-[0.18em] sm:gap-4" aria-label="Checkout progress">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-2 sm:gap-4">
            <button type="button" disabled={i > step} onClick={() => go(i)} aria-current={i === step ? "step" : undefined}
              className={`flex min-h-11 items-center gap-2 ${i <= step ? "text-foreground" : "text-muted-foreground"} disabled:cursor-default`}>
              <span className={`flex size-6 items-center justify-center rounded-full border text-[10px] ${i < step ? "border-primary bg-primary text-primary-foreground" : i === step ? "border-primary" : "border-border"}`}>{i < step ? <Check size={12} /> : i + 1}</span>
              {s.toUpperCase()}
            </button>
            {i < steps.length - 1 && <span className="h-px w-5 bg-border sm:w-12" />}
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
        <div className="min-w-0">
          {step === 0 && (
            <section>
              <h2 className="font-display text-3xl">Review your bag</h2>
              <ul className="mt-5 divide-y divide-border border-y border-border">
                {cart.map(({ product, quantity }) => (
                  <li key={product.slug} className="flex gap-4 py-5">
                    <img src={product.image} alt={product.name} className="aspect-[3/4] w-20 shrink-0 object-cover sm:w-24" loading="lazy" />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-display text-lg leading-tight">{product.name}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{product.weave}</p>
                        </div>
                        <p className="shrink-0 text-sm font-medium">{formatPrice(product.price * quantity)}</p>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center border border-border">
                          <button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(product.slug, quantity - 1)} className="flex size-10 items-center justify-center"><Minus size={14} /></button>
                          <span className="w-8 text-center text-sm" aria-live="polite">{quantity}</span>
                          <button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(product.slug, quantity + 1)} className="flex size-10 items-center justify-center"><Plus size={14} /></button>
                        </div>
                        <button type="button" onClick={() => removeFromCart(product.slug)} className="flex min-h-11 items-center gap-1.5 text-xs tracking-wider text-muted-foreground hover:text-foreground"><Trash2 size={14} /> REMOVE</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => go(1)} className="button-primary mt-8 hidden w-full sm:w-auto lg:inline-flex">CONTINUE TO SHIPPING</button>
            </section>
          )}

          {step === 1 && (
            <form id="shipping-form" onSubmit={submitShipping} noValidate className="space-y-10">
              <section>
                <h2 className="font-display text-3xl">Shipping details</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {fields.map((f) => (
                    <label key={f.key} className={f.wide ? "sm:col-span-2" : ""}>
                      <span className="mb-1.5 block text-xs tracking-wider text-muted-foreground">{f.label}</span>
                      <input type={f.type ?? "text"} inputMode={f.mode} value={form[f.key]} aria-invalid={!!errors[f.key]}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                        className={`h-12 w-full border bg-card px-3 text-base outline-none focus:border-primary sm:text-sm ${errors[f.key] ? "border-destructive" : "border-border"}`} />
                      {errors[f.key] && <span className="mt-1 block text-xs text-destructive">{errors[f.key]}</span>}
                    </label>
                  ))}
                </div>
              </section>
              <section>
                <h2 className="font-display text-3xl">Delivery</h2>
                <div className="mt-4 grid gap-2">
                  {deliveryOptions.map((d) => (
                    <label key={d.id} className={`flex min-h-14 cursor-pointer items-center gap-3 border px-4 ${delivery === d.id ? "border-primary bg-card" : "border-border"}`}>
                      <input type="radio" name="delivery" checked={delivery === d.id} onChange={() => setDelivery(d.id)} className="accent-primary" />
                      <span className="flex-1 text-sm">{d.label}<span className="block text-xs text-muted-foreground">{d.note}</span></span>
                      <span className="text-sm">{d.price ? formatPrice(d.price) : "Free"}</span>
                    </label>
                  ))}
                </div>
              </section>
              <section>
                <h2 className="font-display text-3xl">Payment</h2>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {payments.map((p) => (
                    <label key={p} className={`flex min-h-12 cursor-pointer items-center gap-3 border px-4 ${payment === p ? "border-primary bg-card" : "border-border"}`}>
                      <input type="radio" name="payment" checked={payment === p} onChange={() => setPayment(p)} className="accent-primary" />
                      <span className="text-sm">{p}</span>
                    </label>
                  ))}
                </div>
              </section>
              <div className="hidden gap-3 lg:flex">
                <button type="button" onClick={() => go(0)} className="button-outline">BACK TO BAG</button>
                <button type="submit" className="button-primary">REVIEW ORDER</button>
              </div>
            </form>
          )}

          {step === 2 && (
            <section className="space-y-8">
              <h2 className="font-display text-3xl">Confirm your order</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="border border-border bg-card p-5 text-sm leading-relaxed">
                  <div className="flex justify-between"><p className="eyebrow">SHIP TO</p><button type="button" onClick={() => go(1)} className="text-xs underline underline-offset-4">Edit</button></div>
                  <p className="mt-3 font-medium">{form.fullName}</p>
                  <p>{form.address1}{form.address2 && `, ${form.address2}`}</p>
                  <p>{form.city}, {form.state} {form.pin}</p>
                  <p className="mt-2 text-muted-foreground">{form.phone} · {form.email}</p>
                </div>
                <div className="border border-border bg-card p-5 text-sm leading-relaxed">
                  <div className="flex justify-between"><p className="eyebrow">DELIVERY & PAYMENT</p><button type="button" onClick={() => go(1)} className="text-xs underline underline-offset-4">Edit</button></div>
                  <p className="mt-3">{deliveryOptions.find((d) => d.id === delivery)!.label}</p>
                  <p className="text-muted-foreground">{deliveryOptions.find((d) => d.id === delivery)!.note}</p>
                  <p className="mt-2">{payment}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">By placing this order you agree to our <Link href="/terms" className="underline">Terms</Link> and <Link href="/returns" className="underline">Return Policy</Link>.</p>
              <div className="hidden gap-3 lg:flex">
                <button type="button" onClick={() => go(1)} className="button-outline">BACK</button>
                <button type="button" disabled={placing} onClick={placeOrder} className="button-primary">{placing ? "PLACING ORDER…" : `PLACE ORDER · ${formatPrice(total)}`}</button>
              </div>
            </section>
          )}
        </div>

        <aside className="h-fit border border-border-soft bg-cream p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl">Order summary</h2>
          <ul className="mt-4 space-y-3">
            {cart.map((i) => (
              <li key={i.product.slug} className="flex items-center gap-3 text-sm">
                <img src={i.product.image} alt="" className="aspect-[3/4] w-11 shrink-0 object-cover" loading="lazy" />
                <span className="min-w-0 flex-1 truncate">{i.product.name} <span className="text-muted-foreground">× {i.quantity}</span></span>
                <span className="shrink-0">{formatPrice(i.product.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd>{shipping ? formatPrice(shipping) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
          </dl>
        </aside>
      </div>

      {/* Mobile/tablet sticky action bar; page has bottom padding so it never covers content */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-header/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="min-w-0 flex-1"><p className="text-[11px] tracking-wider text-muted-foreground">TOTAL</p><p className="font-semibold">{formatPrice(total)}</p></div>
          {step === 0 && <button type="button" onClick={() => go(1)} className="button-primary flex-1">CONTINUE</button>}
          {step === 1 && <button type="submit" form="shipping-form" className="button-primary flex-1">REVIEW ORDER</button>}
          {step === 2 && <button type="button" disabled={placing} onClick={placeOrder} className="button-primary flex-1">{placing ? "PLACING…" : "PLACE ORDER"}</button>}
        </div>
      </div>
    </main>
  );
}
