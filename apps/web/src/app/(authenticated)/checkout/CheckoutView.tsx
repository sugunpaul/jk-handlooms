"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  ChevronDown,
  ClipboardCheck,
  CreditCard,
  Home,
  Landmark,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Percent,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { api } from "@/lib/api";

/* ----------------------------------------------------------------------------
 * Config
 * ------------------------------------------------------------------------- */

const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
];

const deliveryOptions = [
  { id: "standard", label: "Standard Delivery", note: "5–7 working days", price: 0 },
  { id: "express", label: "Express Delivery", note: "2–3 working days", price: 250 },
] as const;
type DeliveryId = (typeof deliveryOptions)[number]["id"];

const paymentOptions: { id: string; label: string; note: string; icon: LucideIcon }[] = [
  { id: "UPI", label: "UPI", note: "Google Pay, PhonePe, Paytm or any UPI app", icon: Smartphone },
  { id: "Credit / Debit Card", label: "Credit / Debit Card", note: "Visa, Mastercard, RuPay", icon: CreditCard },
  { id: "Net Banking", label: "Net Banking", note: "All major Indian banks", icon: Landmark },
  { id: "Cash on Delivery", label: "Cash on Delivery", note: "Pay when your saree arrives", icon: Banknote },
];

/** Promo codes → percentage off the subtotal. Update to match live offers. */
const PROMO_CODES: Record<string, number> = { HANDLOOM10: 10 };

const steps: { label: string; icon: LucideIcon }[] = [
  { label: "Shipping", icon: Truck },
  { label: "Payment", icon: CreditCard },
  { label: "Review", icon: ClipboardCheck },
];

const shippingSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(50),
  lastName: z.string().trim().min(1, "Enter your last name").max(50),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  address1: z.string().trim().min(5, "Enter your address").max(200),
  address2: z.string().trim().max(200),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.string().trim().min(2, "Select your state").max(80),
  pin: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit PIN code"),
});
type Shipping = z.infer<typeof shippingSchema>;
type Errors = Partial<Record<keyof Shipping, string>>;
const emptyShipping: Shipping = {
  firstName: "", lastName: "", email: "", phone: "", address1: "", address2: "", city: "", state: "", pin: "",
};

/* ----------------------------------------------------------------------------
 * View
 * ------------------------------------------------------------------------- */

export function CheckoutView() {
  const { cart, clearCart } = useStore();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Shipping>(emptyShipping);
  const [errors, setErrors] = useState<Errors>({});
  const [delivery, setDelivery] = useState<DeliveryId>("standard");
  const [payment, setPayment] = useState(paymentOptions[0]!.id);
  const [promo, setPromo] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const subtotal = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const deliveryOption = deliveryOptions.find((d) => d.id === delivery)!;
  const shipping = deliveryOption.price;
  const discount = promo ? Math.round((subtotal * (PROMO_CODES[promo] ?? 0)) / 100) : 0;
  const total = subtotal + shipping - discount;
  const paymentOption = paymentOptions.find((p) => p.id === payment)!;
console.log(total);

  const go = (n: number) => {
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const update = (key: keyof Shipping, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submitShipping = (e: React.FormEvent) => {
    e.preventDefault();
    const r = shippingSchema.safeParse(form);
    if (!r.success) {
      const errs: Errors = {};
      r.error.issues.forEach((i) => {
        errs[i.path[0] as keyof Shipping] ??= i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setForm(r.data);
    go(1);
  };

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const { order } = await api.createOrder({
        subtotal,
        shipping,
        discount,
        total,
        paymentMethod: payment,
        shippingAddress: {
          ...form,
          fullName: `${form.firstName} ${form.lastName}`,
          delivery,
          ...(promo ? { promoCode: promo } : {}),
        },
        items: cart.map((i) => ({
          productSlug: i.product.slug,
          productName: i.product.name,
          unitPrice: i.product.price,
          quantity: i.quantity,
          imageUrl: i.product.image,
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

  /* --- Confirmation ------------------------------------------------------ */
  if (orderId)
    return (
      <main className="bg-sidebar-warm font-body">
        <div className="section-shell flex justify-center py-16 sm:py-24">
          <div className="w-full max-w-lg rounded-xl border border-border bg-card p-8 text-center shadow-[var(--shadow-soft)] sm:p-12">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-700">
              <Check size={28} strokeWidth={2} />
            </span>
            <h1 className="mt-6 font-heading text-xl font-bold sm:text-2xl">Order placed successfully</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Order <span className="font-medium text-foreground">#{orderId.slice(0, 8).toUpperCase()}</span>
            </p>
            <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              Thank you for choosing handloom. We’ll send delivery updates to{" "}
              <span className="text-foreground">{form.email}</span>.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button onClick={() => router.push(`/order/${orderId}`)} className={btnPrimary}>
                View Order
              </button>
              <Link href="/shop" className={btnOutline}>
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </main>
    );

  /* --- Empty ------------------------------------------------------------- */
  if (!cart.length)
    return (
      <main className="bg-sidebar-warm font-body">
        <div className="section-shell flex justify-center py-20 sm:py-28">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-10 text-center shadow-[var(--shadow-soft)]">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-cream text-primary">
              <ShoppingBag size={26} strokeWidth={1.5} />
            </span>
            <h1 className="mt-6 font-heading text-xl font-bold">Your bag is empty</h1>
            <p className="mt-2 text-sm text-muted-foreground">Add a saree to your bag to check out.</p>
            <Link href="/shop" className={`${btnPrimary} mt-7`}>
              Explore Sarees
            </Link>
          </div>
        </div>
      </main>
    );

  /* --- Checkout ---------------------------------------------------------- */
  return (
    <main className="min-h-screen bg-sidebar-warm pb-32 font-body lg:pb-20">
      <div className="section-shell pt-8 sm:pt-12">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft size={15} /> Back to bag
            </Link>
            <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-[26px]">Checkout</h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <Lock size={12} /> Secure Checkout
          </span>
        </div>

        <Stepper step={step} onSelect={(i) => i < step && go(i)} />

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-8">
          {/* Left column */}
          <div className="min-w-0">
            {step === 0 && (
              <form id="shipping-form" onSubmit={submitShipping} noValidate>
                <Card>
                  <CardTitle icon={MapPin}>Shipping Information</CardTitle>

                  <div className="mt-6 grid gap-x-5 gap-y-5 sm:grid-cols-2">
                    <Field label="First Name" required error={errors.firstName} icon={User}>
                      <input {...inputProps("firstName", form, update, errors)} autoComplete="given-name" placeholder="Priya" />
                    </Field>
                    <Field label="Last Name" required error={errors.lastName}>
                      <input {...inputProps("lastName", form, update, errors)} autoComplete="family-name" placeholder="Sharma" />
                    </Field>
                    <Field label="Email" required error={errors.email} icon={Mail}>
                      <input {...inputProps("email", form, update, errors)} type="email" inputMode="email" autoComplete="email" placeholder="priya@example.com" />
                    </Field>
                    <Field label="Mobile Number" required error={errors.phone} icon={Phone}>
                      <input {...inputProps("phone", form, update, errors)} type="tel" inputMode="tel" autoComplete="tel-national" maxLength={10} placeholder="98765 43210" />
                    </Field>
                    <Field label="Address" required error={errors.address1} icon={Home} wide>
                      <input {...inputProps("address1", form, update, errors)} autoComplete="address-line1" placeholder="House no., street, area" />
                    </Field>
                    <Field label="Apartment / Landmark" error={errors.address2} wide hint="Optional">
                      <input {...inputProps("address2", form, update, errors)} autoComplete="address-line2" placeholder="Near City Mall" />
                    </Field>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-3">
                    <Field label="City" required error={errors.city}>
                      <input {...inputProps("city", form, update, errors)} autoComplete="address-level2" placeholder="Hyderabad" />
                    </Field>
                    <Field label="State" required error={errors.state}>
                      <div className="relative">
                        <select
                          value={form.state}
                          onChange={(e) => update("state", e.target.value)}
                          aria-invalid={!!errors.state}
                          autoComplete="address-level1"
                          className={`${inputBase} appearance-none pr-10 ${form.state ? "" : "text-muted-foreground"} ${errors.state ? inputError : ""}`}
                        >
                          <option value="">Select state</option>
                          {INDIAN_STATES.map((s) => (
                            <option key={s} value={s} className="text-foreground">
                              {s}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      </div>
                    </Field>
                    <Field label="PIN Code" required error={errors.pin}>
                      <input {...inputProps("pin", form, update, errors)} inputMode="numeric" autoComplete="postal-code" maxLength={6} placeholder="500001" />
                    </Field>
                  </div>

                  <div className="my-8 h-px bg-border" />

                  <h3 className="font-heading text-sm font-semibold">Shipping Method</h3>
                  <div className="mt-4 grid gap-3">
                    {deliveryOptions.map((d) => (
                      <RadioCard
                        key={d.id}
                        name="delivery"
                        checked={delivery === d.id}
                        onChange={() => setDelivery(d.id)}
                        title={d.label}
                        note={d.note}
                        aside={d.price ? formatPrice(d.price) : <span className="text-emerald-700">Free</span>}
                      />
                    ))}
                  </div>

                  <div className="mt-8 hidden justify-end lg:flex">
                    <button type="submit" className={btnPrimary}>
                      Continue to Payment <ArrowRight size={16} />
                    </button>
                  </div>
                </Card>
              </form>
            )}

            {step === 1 && (
              <Card>
                <CardTitle icon={CreditCard}>Payment Method</CardTitle>
                <p className="mt-1.5 text-sm text-muted-foreground">Choose how you’d like to pay for your order.</p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {paymentOptions.map((p) => (
                    <RadioCard
                      key={p.id}
                      name="payment"
                      checked={payment === p.id}
                      onChange={() => setPayment(p.id)}
                      title={p.label}
                      note={p.note}
                      icon={p.icon}
                    />
                  ))}
                </div>

                <div className="mt-8 hidden justify-between lg:flex">
                  <button type="button" onClick={() => go(0)} className={btnOutline}>
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button type="button" onClick={() => go(2)} className={btnPrimary}>
                    Continue to Review <ArrowRight size={16} />
                  </button>
                </div>
              </Card>
            )}

            {step === 2 && (
              <Card>
                <CardTitle icon={ClipboardCheck}>Review Your Order</CardTitle>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <ReviewBlock title="Shipping Address" onEdit={() => go(0)}>
                    <p className="font-medium text-foreground">
                      {form.firstName} {form.lastName}
                    </p>
                    <p>
                      {form.address1}
                      {form.address2 && `, ${form.address2}`}
                    </p>
                    <p>
                      {form.city}, {form.state} – {form.pin}
                    </p>
                    <p className="mt-2">{form.phone}</p>
                    <p>{form.email}</p>
                  </ReviewBlock>
                  <div className="grid gap-4">
                    <ReviewBlock title="Shipping Method" onEdit={() => go(0)}>
                      <p className="font-medium text-foreground">{deliveryOption.label}</p>
                      <p>
                        {deliveryOption.note} · {shipping ? formatPrice(shipping) : "Free"}
                      </p>
                    </ReviewBlock>
                    <ReviewBlock title="Payment Method" onEdit={() => go(1)}>
                      <p className="flex items-center gap-2 font-medium text-foreground">
                        <paymentOption.icon size={16} className="text-primary" /> {paymentOption.label}
                      </p>
                    </ReviewBlock>
                  </div>
                </div>

                <h3 className="mt-8 font-heading text-sm font-semibold">Items ({cart.reduce((n, i) => n + i.quantity, 0)})</h3>
                <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
                  {cart.map(({ product, quantity }) => (
                    <li key={product.slug} className="flex items-center gap-4 p-4">
                      <img src={product.image} alt="" className="aspect-[3/4] w-14 shrink-0 rounded-md object-cover" loading="lazy" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-heading text-[13px] font-semibold">{product.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {product.weave} · Qty {quantity}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-medium">{formatPrice(product.price * quantity)}</p>
                    </li>
                  ))}
                </ul>

                <p className="mt-6 text-xs leading-5 text-muted-foreground">
                  By placing this order you agree to our{" "}
                  <Link href="/terms" className="text-primary underline underline-offset-2">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/returns" className="text-primary underline underline-offset-2">
                    Return Policy
                  </Link>
                  .
                </p>

                <div className="mt-6 hidden justify-between lg:flex">
                  <button type="button" onClick={() => go(1)} className={btnOutline}>
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button type="button" disabled={placing} onClick={placeOrder} className={btnPrimary}>
                    {placing ? "Placing Order…" : `Place Order · ${formatPrice(total)}`}
                  </button>
                </div>
              </Card>
            )}
          </div>

          {/* Right column */}
          <aside className="h-fit space-y-5 lg:sticky lg:top-28">
            <Card className="!p-6">
              <CardTitle icon={ShoppingBag} small>
                Order Summary
              </CardTitle>

              <ul className="mt-5 space-y-4">
                {cart.map(({ product, quantity }) => (
                  <li key={product.slug} className="flex gap-3.5">
                    <div className="relative shrink-0">
                      <img src={product.image} alt="" className="aspect-square w-14 rounded-lg border border-border object-cover" loading="lazy" />
                      <span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                        {quantity}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-heading text-[13px] font-semibold">{product.name}</p>
                      <p className="mt-1 flex items-baseline gap-1.5 text-xs">
                        <span className="font-medium">{formatPrice(product.price)}</span>
                        {product.compareAtPrice && (
                          <span className="text-muted-foreground line-through">{formatPrice(product.compareAtPrice)}</span>
                        )}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold">{formatPrice(product.price * quantity)}</p>
                  </li>
                ))}
              </ul>

              <PromoCode applied={promo} onApply={setPromo} />

              <dl className="mt-5 space-y-3 border-t border-border pt-5 text-[13px]">
                <Row label="Subtotal" value={formatPrice(subtotal)} />
                {discount > 0 && (
                  <Row label={`Discount (${promo})`} value={`−${formatPrice(discount)}`} className="text-emerald-700" />
                )}
                <Row label="Shipping" value={shipping ? formatPrice(shipping) : "Free"} />
                <Row label="Taxes" value="Included" muted />
              </dl>
              <div className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
                <span className="font-heading text-sm font-bold">Total</span>
                <span className="font-heading text-lg font-bold">{formatPrice(total)}</span>
              </div>
            </Card>

            <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700">
                <ShieldCheck size={18} />
              </span>
              <div>
                <p className="font-heading text-sm font-semibold">Secure Checkout</p>
                <p className="text-xs leading-5 text-muted-foreground">Your personal details are protected and never shared.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile/tablet sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="font-heading text-base font-bold">{formatPrice(total)}</p>
          </div>
          {step > 0 && (
            <button type="button" onClick={() => go(step - 1)} className={`${btnOutline} !px-4`} aria-label="Back">
              <ArrowLeft size={16} />
            </button>
          )}
          {step === 0 && (
            <button type="submit" form="shipping-form" className={`${btnPrimary} flex-1`}>
              Continue <ArrowRight size={16} />
            </button>
          )}
          {step === 1 && (
            <button type="button" onClick={() => go(2)} className={`${btnPrimary} flex-1`}>
              Review <ArrowRight size={16} />
            </button>
          )}
          {step === 2 && (
            <button type="button" disabled={placing} onClick={placeOrder} className={`${btnPrimary} flex-1`}>
              {placing ? "Placing…" : "Place Order"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

/* ----------------------------------------------------------------------------
 * Building blocks
 * ------------------------------------------------------------------------- */

const btnPrimary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-foreground disabled:cursor-not-allowed disabled:opacity-60";
const btnOutline =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-input bg-card px-5 text-[13px] font-medium text-foreground transition-colors hover:border-primary hover:text-primary";
const inputBase =
  "h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10";
const inputError = "border-destructive focus:border-destructive focus:ring-destructive/10";

function inputProps(
  key: keyof Shipping,
  form: Shipping,
  update: (k: keyof Shipping, v: string) => void,
  errors: Errors,
) {
  return {
    id: `checkout-${key}`,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => update(key, e.target.value),
    "aria-invalid": !!errors[key],
    className: `${inputBase} ${errors[key] ? inputError : ""}`,
  };
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-soft)] sm:p-7 ${className}`}>
      {children}
    </section>
  );
}

function CardTitle({ icon: Icon, children, small }: { icon: LucideIcon; children: ReactNode; small?: boolean }) {
  return (
    <h2 className={`flex items-center gap-3 font-heading font-bold ${small ? "text-base" : "text-lg sm:text-xl"}`}>
      <span className={`grid shrink-0 place-items-center rounded-lg bg-cream text-primary ${small ? "size-8" : "size-9"}`}>
        <Icon size={small ? 15 : 17} strokeWidth={1.8} />
      </span>
      {children}
    </h2>
  );
}

function Stepper({ step, onSelect }: { step: number; onSelect: (i: number) => void }) {
  return (
    <ol className="mt-8 flex items-center" aria-label="Checkout progress">
      {steps.map(({ label, icon: Icon }, i) => {
        const done = i < step;
        const active = i === step;
        return (
          <li key={label} className={`flex items-center ${i < steps.length - 1 ? "flex-1" : ""}`}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              disabled={!done}
              aria-current={active ? "step" : undefined}
              className="flex items-center gap-2.5 disabled:cursor-default"
            >
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground ring-4 ring-primary/15"
                    : done
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-input bg-card text-muted-foreground"
                }`}
              >
                {done ? <Check size={17} strokeWidth={2.5} /> : <Icon size={17} strokeWidth={1.8} />}
              </span>
              <span
                className={`hidden font-heading text-[13px] font-semibold sm:inline ${
                  active || done ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
            </button>
            {i < steps.length - 1 && (
              <span className="mx-3 h-0.5 flex-1 rounded-full bg-input sm:mx-4">
                <span className={`block h-full rounded-full bg-primary transition-all duration-500 ${done ? "w-full" : "w-0"}`} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Field({
  label,
  required,
  error,
  icon: Icon,
  wide,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string | undefined;
  icon?: LucideIcon;
  wide?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 flex items-center justify-between text-[13px] font-medium text-foreground">
        <span>
          {label}
          {required && <span className="ml-0.5 text-destructive">*</span>}
        </span>
        {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
      </span>
      {Icon ? (
        <span className="relative block [&_input]:pl-10">
          <Icon size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          {children}
        </span>
      ) : (
        children
      )}
      {error && <span className="mt-1.5 block text-xs text-destructive">{error}</span>}
    </label>
  );
}

function RadioCard({
  name,
  checked,
  onChange,
  title,
  note,
  aside,
  icon: Icon,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  note: string;
  aside?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-4 rounded-lg border p-4 transition-all ${
        checked ? "border-primary bg-cream/60 ring-1 ring-primary" : "border-input bg-card hover:border-primary/40"
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span
        className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${checked ? "border-primary" : "border-input"}`}
        aria-hidden
      >
        {checked && <span className="size-2.5 rounded-full bg-primary" />}
      </span>
      {Icon && (
        <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${checked ? "bg-primary text-primary-foreground" : "bg-cream text-primary"}`}>
          <Icon size={18} strokeWidth={1.8} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-[13px] font-semibold">{title}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{note}</span>
      </span>
      {aside && <span className="shrink-0 text-[13px] font-semibold">{aside}</span>}
    </label>
  );
}

function ReviewBlock({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-background p-4 text-[13px] leading-6 text-muted-foreground">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-heading text-xs font-semibold uppercase tracking-wider text-foreground">{title}</p>
        <button type="button" onClick={onEdit} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          <Pencil size={12} /> Edit
        </button>
      </div>
      {children}
    </div>
  );
}

function Row({ label, value, className = "", muted }: { label: string; value: string; className?: string; muted?: boolean }) {
  return (
    <div className={`flex justify-between ${className}`}>
      <dt className={className ? "" : "text-muted-foreground"}>{label}</dt>
      <dd className={muted ? "text-muted-foreground" : "font-medium"}>{value}</dd>
    </div>
  );
}

function PromoCode({ applied, onApply }: { applied: string | null; onApply: (code: string | null) => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  if (applied)
    return (
      <div className="mt-5 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <Percent size={15} /> {applied}
          <span className="font-normal text-emerald-700">applied</span>
        </span>
        <button type="button" onClick={() => onApply(null)} aria-label="Remove promo code" className="rounded p-1 hover:bg-emerald-100">
          <X size={15} />
        </button>
      </div>
    );

  const apply = () => {
    const c = code.trim().toUpperCase();
    if (!c) return;
    if (PROMO_CODES[c] === undefined) {
      setError("This code isn’t valid.");
      return;
    }
    setError("");
    setCode("");
    onApply(c);
  };

  return (
    <div className="mt-5">
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), apply())}
          placeholder="Promo code"
          aria-label="Promo code"
          className={`${inputBase} h-10 uppercase placeholder:normal-case ${error ? inputError : ""}`}
        />
        <button type="button" onClick={apply} className={`${btnOutline} h-10 shrink-0 px-4`}>
          Apply
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}
