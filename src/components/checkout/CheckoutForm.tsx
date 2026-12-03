"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  addAddressAction,
  deleteAddressAction,
} from "@/actions/addresses.actions";
import {
  createCashOrderAction,
  createCheckoutSessionAction,
} from "@/actions/orders.actions";
import { SafeImage } from "@/components/ui/SafeImage";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { getLoginRedirectUrl } from "@/lib/client-navigation";
import { formatPrice } from "@/lib/format";
import {
  addAddressSchema,
  formatZodErrors,
  shippingAddressSchema,
} from "@/lib/validations";
import type { ActionResult, Address, CartProduct } from "@/types/api";

interface CheckoutFormProps {
  cartId: string;
  items: CartProduct[];
  totalCartPrice: number;
  totalAfterDiscount?: number;
  savedAddresses: Address[];
}

interface AddressTextFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  error?: string;
  hint?: string;
  type?: "text" | "tel";
  inputMode?: "text" | "tel";
  autoComplete?: string;
  labelClassName?: string;
}

const INITIAL_CHECKOUT_STATE: ActionResult = {
  success: false,
};

const INITIAL_ADDRESS_STATE: ActionResult<Address[]> = {
  success: false,
};

function AddressTextField({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  error,
  hint,
  type = "text",
  inputMode,
  autoComplete,
  labelClassName = "block text-sm font-medium text-slate-700",
}: AddressTextFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        placeholder={placeholder}
        className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
      />
      {!error && hint && (
        <p id={hintId} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function CheckoutForm({
  cartId,
  items,
  totalCartPrice,
  totalAfterDiscount,
  savedAddresses,
}: CheckoutFormProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [addresses, setAddresses] = useState<Address[]>(savedAddresses);
  const initialAddress = savedAddresses[0] ?? null;
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    initialAddress?._id ?? null,
  );

  useEffect(() => {
    setAddresses(savedAddresses);
  }, [savedAddresses]);
  const [details, setDetails] = useState(initialAddress?.details ?? "");
  const [phone, setPhone] = useState(initialAddress?.phone ?? "");
  const [city, setCity] = useState(initialAddress?.city ?? "");
  const [saveShippingAddress, setSaveShippingAddress] = useState(false);
  const [addressLabel, setAddressLabel] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card">("cash");

  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [newAddressName, setNewAddressName] = useState("");
  const [newAddressDetails, setNewAddressDetails] = useState("");
  const [newAddressPhone, setNewAddressPhone] = useState("");
  const [newAddressCity, setNewAddressCity] = useState("");

  const [deletingAddressId, setDeletingAddressId] = useState<string | null>(
    null,
  );
  const [isDeletingAddress, startDeleteTransition] = useTransition();

  const totalUnits = items.reduce((sum, item) => sum + item.count, 0);
  const hasDiscount =
    typeof totalAfterDiscount === "number" &&
    totalAfterDiscount > 0 &&
    totalAfterDiscount < totalCartPrice;
  const finalTotal = hasDiscount
    ? (totalAfterDiscount ?? totalCartPrice)
    : totalCartPrice;

  const applySelectedAddress = (address: Address) => {
    setSelectedAddressId(address._id);
    setDetails(address.details);
    setPhone(address.phone);
    setCity(address.city);
    setSaveShippingAddress(false);
    setAddressLabel("");
  };

  const [addAddressState, addAddressFormAction] = useActionState(
    async (
      prevState: ActionResult<Address[]>,
      formData: FormData,
    ): Promise<ActionResult<Address[]>> => {
      const clientParsed = addAddressSchema.safeParse({
        name: formData.get("name"),
        details: formData.get("details"),
        phone: formData.get("phone"),
        city: formData.get("city"),
      });

      if (!clientParsed.success) {
        return {
          success: false,
          message: "Please fix the highlighted address fields.",
          errors: formatZodErrors(clientParsed.error),
        };
      }

      const result = await addAddressAction(prevState, formData);

      if (result.requiresLogin) {
        toast.info(result.message ?? "Please sign in to save addresses.");
        router.push(
          getLoginRedirectUrl(pathname, {
            sessionExpired: result.sessionExpired,
          }),
        );
        return result;
      }

      if (!result.success) {
        if (result.message && !result.errors) {
          toast.error(result.message);
        }
        return result;
      }

      const nextAddresses = result.data ?? addresses;
      if (result.data) {
        setAddresses(result.data);
      }

      const previousIds = new Set(addresses.map((addr) => addr._id));
      const createdAddress =
        nextAddresses.find((addr) => !previousIds.has(addr._id)) ??
        (nextAddresses.length > 0
          ? nextAddresses[nextAddresses.length - 1]
          : null);

      if (createdAddress) {
        applySelectedAddress(createdAddress);
      } else {
        setSelectedAddressId(null);
        setDetails(clientParsed.data.details);
        setPhone(clientParsed.data.phone);
        setCity(clientParsed.data.city);
        setSaveShippingAddress(false);
      }

      setNewAddressName("");
      setNewAddressDetails("");
      setNewAddressPhone("");
      setNewAddressCity("");
      setShowAddAddressForm(false);
      toast.success(result.message ?? "Address saved.");
      router.refresh();
      return result;
    },
    INITIAL_ADDRESS_STATE,
  );

  const [checkoutState, checkoutFormAction] = useActionState(
    async (
      _prevState: ActionResult,
      formData: FormData,
    ): Promise<ActionResult> => {
      const rawAddress = {
        details: String(formData.get("details") ?? ""),
        phone: String(formData.get("phone") ?? ""),
        city: String(formData.get("city") ?? ""),
      };

      const parsedAddress = shippingAddressSchema.safeParse(rawAddress);
      if (!parsedAddress.success) {
        return {
          success: false,
          message: "Please fix the highlighted shipping address fields.",
          errors: formatZodErrors(parsedAddress.error),
        };
      }

      if (formData.get("saveAddress") === "on") {
        const parsedNewAddress = addAddressSchema.safeParse({
          name: String(formData.get("addressName") ?? ""),
          ...parsedAddress.data,
        });

        if (!parsedNewAddress.success) {
          return {
            success: false,
            message: "Please provide a valid label to save this address.",
            errors: formatZodErrors(parsedNewAddress.error),
          };
        }

        const saveFormData = new FormData();
        saveFormData.set("name", parsedNewAddress.data.name);
        saveFormData.set("details", parsedNewAddress.data.details);
        saveFormData.set("phone", parsedNewAddress.data.phone);
        saveFormData.set("city", parsedNewAddress.data.city);

        const saveResult = await addAddressAction(
          INITIAL_ADDRESS_STATE,
          saveFormData,
        );
        if (saveResult.requiresLogin) {
          toast.info(saveResult.message ?? "Please sign in to save addresses.");
          router.push(
            getLoginRedirectUrl(pathname, {
              sessionExpired: saveResult.sessionExpired,
            }),
          );
          return {
            success: false,
            requiresLogin: true,
            sessionExpired: saveResult.sessionExpired,
            message: saveResult.message,
          };
        }

        if (!saveResult.success) {
          if (saveResult.message && !saveResult.errors) {
            toast.error(saveResult.message);
          }
          return {
            success: false,
            message: saveResult.message,
            errors: saveResult.errors,
          };
        }

        const nextAddresses = saveResult.data ?? addresses;
        if (saveResult.data) {
          setAddresses(saveResult.data);
        }
        const previousIds = new Set(addresses.map((addr) => addr._id));
        const createdAddress =
          nextAddresses.find((addr) => !previousIds.has(addr._id)) ??
          (nextAddresses.length > 0
            ? nextAddresses[nextAddresses.length - 1]
            : null);
        if (createdAddress) {
          setSelectedAddressId(createdAddress._id);
        }
        setSaveShippingAddress(false);
        setAddressLabel("");
        toast.success("Address saved to your address book.");
        router.refresh();
      }

      const chosenMethod =
        formData.get("paymentMethod") === "card" ? "card" : "cash";

      const result =
        chosenMethod === "card"
          ? await createCheckoutSessionAction(cartId, parsedAddress.data)
          : await createCashOrderAction(cartId, parsedAddress.data);

      // Next.js returns undefined from a redirecting Server Action while navigating.
      if (!result) {
        return { success: true };
      }

      if (result.requiresLogin) {
        toast.info(result.message ?? "Please sign in to complete your order.");
        router.push(
          getLoginRedirectUrl(pathname, {
            sessionExpired: result.sessionExpired,
          }),
        );
        return result;
      }

      if (!result.success) {
        if (result.message && !result.errors) {
          toast.error(result.message);
        }
        return result;
      }

      return result;
    },
    INITIAL_CHECKOUT_STATE,
  );

  const handleClearSelectedAddress = () => {
    setSelectedAddressId(null);
    setDetails("");
    setPhone("");
    setCity("");
  };

  const handleDeleteAddress = (addressId: string) => {
    if (isDeletingAddress) return;
    setDeletingAddressId(addressId);

    startDeleteTransition(async () => {
      try {
        const result = await deleteAddressAction(addressId);
        if (result.requiresLogin) {
          toast.info(result.message ?? "Please sign in to manage addresses.");
          router.push(
            getLoginRedirectUrl(pathname, {
              sessionExpired: result.sessionExpired,
            }),
          );
          return;
        }
        if (!result.success) {
          toast.error(result.message ?? "Could not delete this address.");
          return;
        }
        if (result.data) {
          setAddresses(result.data);
        } else {
          setAddresses((prev) => prev.filter((addr) => addr._id !== addressId));
        }
        if (selectedAddressId === addressId) {
          handleClearSelectedAddress();
        }
        toast.success(result.message ?? "Address removed.");
        router.refresh();
      } finally {
        setDeletingAddressId(null);
      }
    });
  };

  const handleCustomShippingChange =
    (setter: (value: string) => void) => (value: string) => {
      setter(value);
      if (selectedAddressId) {
        setSelectedAddressId(null);
      }
    };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {/* Saved Addresses Selector + Standalone Add Address Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Saved Addresses
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Select a saved delivery address or add a new one to your address
                book.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddAddressForm((prev) => !prev)}
              aria-expanded={showAddAddressForm}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 sm:text-sm"
            >
              {showAddAddressForm ? "Close" : "+ Save new address"}
            </button>
          </div>

          {showAddAddressForm && (
            <form
              action={addAddressFormAction}
              noValidate
              className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Add a new address
                </h3>
                <span className="text-xs text-slate-500">
                  Saved for future orders
                </span>
              </div>

              {!addAddressState.success &&
                addAddressState.message &&
                !addAddressState.errors && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                  >
                    {addAddressState.message}
                  </div>
                )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <AddressTextField
                  id="new-address-name"
                  name="name"
                  label="Address label"
                  value={newAddressName}
                  onChange={setNewAddressName}
                  placeholder="Home, Office..."
                  error={addAddressState.errors?.name?.[0]}
                  labelClassName="block text-xs font-medium text-slate-700 sm:text-sm"
                />

                <AddressTextField
                  id="new-address-city"
                  name="city"
                  label="City"
                  value={newAddressCity}
                  onChange={setNewAddressCity}
                  placeholder="Cairo"
                  error={addAddressState.errors?.city?.[0]}
                  labelClassName="block text-xs font-medium text-slate-700 sm:text-sm"
                />
              </div>

              <AddressTextField
                id="new-address-details"
                name="details"
                label="Street & building details"
                value={newAddressDetails}
                onChange={setNewAddressDetails}
                placeholder="12 El Tahrir St, Building 4, Apt 10"
                error={addAddressState.errors?.details?.[0]}
                labelClassName="block text-xs font-medium text-slate-700 sm:text-sm"
              />

              <AddressTextField
                id="new-address-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                label="Mobile phone"
                value={newAddressPhone}
                onChange={setNewAddressPhone}
                placeholder="01012345678"
                error={addAddressState.errors?.phone?.[0]}
                labelClassName="block text-xs font-medium text-slate-700 sm:text-sm"
              />

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddAddressForm(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
                >
                  Cancel
                </button>
                <SubmitButton
                  label="Save address"
                  pendingLabel="Saving address..."
                  className="!w-auto px-5 py-2"
                />
              </div>
            </form>
          )}

          {addresses.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {addresses.map((address) => {
                const isSelected = selectedAddressId === address._id;
                const isRemovingThis =
                  isDeletingAddress && deletingAddressId === address._id;

                return (
                  <div
                    key={address._id}
                    className={`relative flex flex-col justify-between rounded-xl border p-4 transition ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-600"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => applySelectedAddress(address)}
                      className="text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
                          <span
                            className={`h-3.5 w-3.5 rounded-full border-2 ${
                              isSelected
                                ? "border-emerald-600 bg-emerald-600"
                                : "border-slate-300 bg-white"
                            }`}
                            aria-hidden="true"
                          />
                          {address.name}
                        </span>
                        {isSelected && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-5 text-slate-700">
                        {address.details}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {address.city} &bull; {address.phone}
                      </p>
                    </button>

                    <div className="mt-3 flex items-center justify-end border-t border-slate-100 pt-2">
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(address._id)}
                        disabled={isDeletingAddress}
                        className="text-xs font-semibold text-rose-600 transition hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isRemovingThis ? "Removing..." : "Delete"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-600">
              You have no saved addresses yet. Enter your shipping details below
              or save one now for faster future checkouts.
            </p>
          )}
        </section>

        {/* Main Checkout Form */}
        <form
          action={checkoutFormAction}
          noValidate
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Shipping Details
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Confirm where we should deliver your order.
              </p>
            </div>
            {selectedAddressId && (
              <button
                type="button"
                onClick={handleClearSelectedAddress}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                Use a different address
              </button>
            )}
          </div>

          {!checkoutState.success &&
            checkoutState.message &&
            !checkoutState.errors && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
              >
                {checkoutState.message}
              </div>
            )}

          <div className="space-y-4">
            <AddressTextField
              id="checkout-details"
              name="details"
              label="Address details"
              autoComplete="street-address"
              value={details}
              onChange={handleCustomShippingChange(setDetails)}
              placeholder="Street name, building number, floor & apartment"
              error={checkoutState.errors?.details?.[0]}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AddressTextField
                id="checkout-city"
                name="city"
                label="City"
                autoComplete="address-level2"
                value={city}
                onChange={handleCustomShippingChange(setCity)}
                placeholder="Cairo"
                error={checkoutState.errors?.city?.[0]}
              />

              <AddressTextField
                id="checkout-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                label="Phone number"
                autoComplete="tel"
                value={phone}
                onChange={handleCustomShippingChange(setPhone)}
                placeholder="01012345678"
                hint="Egyptian mobile number (010, 011, 012, or 015)."
                error={checkoutState.errors?.phone?.[0]}
              />
            </div>

            {!selectedAddressId && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-800">
                  <input
                    type="checkbox"
                    name="saveAddress"
                    checked={saveShippingAddress}
                    onChange={(event) =>
                      setSaveShippingAddress(event.target.checked)
                    }
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Save this address to my address book</span>
                </label>

                {saveShippingAddress && (
                  <div className="mt-3">
                    <AddressTextField
                      id="checkout-address-name"
                      name="addressName"
                      label="Address label"
                      value={addressLabel}
                      onChange={setAddressLabel}
                      placeholder="e.g. Home, Work"
                      error={checkoutState.errors?.name?.[0]}
                      labelClassName="block text-xs font-medium text-slate-700"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Payment Method */}
          <fieldset className="border-t border-slate-100 pt-6">
            <legend className="text-lg font-bold text-slate-900">
              Payment Method
            </legend>
            <p className="mt-0.5 text-sm text-slate-600">
              Choose how you would like to pay for this order.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  paymentMethod === "cash"
                    ? "border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-600"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  checked={paymentMethod === "cash"}
                  onChange={() => setPaymentMethod("cash")}
                  className="mt-1 h-4 w-4 border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <div>
                  <span className="block text-sm font-bold text-slate-900">
                    Cash on Delivery
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-slate-600">
                    Pay in cash when your order arrives at your doorstep.
                  </span>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  paymentMethod === "card"
                    ? "border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-600"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={() => setPaymentMethod("card")}
                  className="mt-1 h-4 w-4 border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <div>
                  <span className="block text-sm font-bold text-slate-900">
                    Pay Online (Stripe)
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-slate-600">
                    Pay securely with Visa or Mastercard via Stripe Checkout.
                  </span>
                </div>
              </label>
            </div>
          </fieldset>

          <div className="border-t border-slate-100 pt-5">
            <SubmitButton
              label={
                paymentMethod === "card"
                  ? "Proceed to Stripe Payment"
                  : "Place Cash Order"
              }
              pendingLabel={
                paymentMethod === "card"
                  ? "Redirecting to Stripe..."
                  : "Placing order..."
              }
            />
          </div>
        </form>
      </div>

      {/* Order Summary Sidebar */}
      <aside className="lg:col-span-4">
        <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <Link
              href="/cart"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Edit Cart
            </Link>
          </div>

          <ul className="mt-5 max-h-80 space-y-3 overflow-y-auto border-b border-slate-100 pb-5 pr-1">
            {items.map((item) => {
              const unitPrice = Number.isFinite(item.price) ? item.price : 0;
              const lineTotal = unitPrice * (item.count || 0);

              return (
                <li key={item._id} className="flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                    <SafeImage
                      src={item.product.imageCover}
                      alt={item.product.title}
                      sizes="56px"
                      className="object-contain p-1"
                      fallbackText="No img"
                      fallbackClassName="text-[10px] text-slate-400"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {item.product.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.count} &times; {formatPrice(unitPrice)}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-slate-900">
                    {formatPrice(lineTotal)}
                  </p>
                </li>
              );
            })}
          </ul>

          <dl className="mt-5 space-y-3 border-b border-slate-100 pb-5 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <dt>
                Subtotal ({totalUnits} {totalUnits === 1 ? "unit" : "units"})
              </dt>
              <dd className="font-semibold text-slate-900">
                {formatPrice(totalCartPrice)}
              </dd>
            </div>

            {hasDiscount && (
              <div className="flex items-center justify-between text-emerald-700">
                <dt>Discount applied</dt>
                <dd className="font-semibold">
                  -{formatPrice(totalCartPrice - finalTotal)}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between text-slate-600">
              <dt>Shipping</dt>
              <dd className="font-semibold text-emerald-700">Free</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-baseline justify-between">
            <span className="text-base font-semibold text-slate-900">
              Total
            </span>
            <span className="text-2xl font-bold text-emerald-700">
              {formatPrice(finalTotal)}
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
}
