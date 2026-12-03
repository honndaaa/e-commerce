"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  addAddressAction,
  deleteAddressAction,
} from "@/actions/addresses.actions";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { getLoginRedirectUrl } from "@/lib/client-navigation";
import { addAddressSchema, formatZodErrors } from "@/lib/validations";
import type { ActionResult, Address } from "@/types/api";

interface ProfileAddressesSectionProps {
  addresses: Address[];
  selectedAddress: Address | null;
  requestedAddressId?: string;
}

interface AddressFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  error?: string;
  type?: "text" | "tel";
  inputMode?: "text" | "tel";
  autoComplete?: string;
}

const INITIAL_ADD_STATE: ActionResult<Address[]> = {
  success: false,
};

function AddressField({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  error,
  type = "text",
  inputMode,
  autoComplete,
}: AddressFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-700 sm:text-sm">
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
        aria-describedby={error ? errorId : undefined}
        placeholder={placeholder}
        className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function ProfileAddressesSection({
  addresses,
  selectedAddress,
  requestedAddressId,
}: ProfileAddressesSectionProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [details, setDetails] = useState("");
  const [phone, setPhone] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const [addState, addFormAction] = useActionState(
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

      setName("");
      setCity("");
      setDetails("");
      setPhone("");
      setShowAddForm(false);
      toast.success(result.message ?? "Address saved successfully.");
      router.refresh();
      return result;
    },
    INITIAL_ADD_STATE,
  );

  const handleDeleteAddress = (addressId: string) => {
    if (isDeleting) return;
    setDeletingId(addressId);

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
          toast.error(result.message ?? "Unable to remove address.");
          return;
        }

        setConfirmDeleteId(null);
        toast.success(result.message ?? "Address removed.");

        if (selectedAddress?._id === addressId || requestedAddressId === addressId) {
          router.replace("/profile", { scroll: false });
        } else {
          router.refresh();
        }
      } finally {
        setDeletingId(null);
      }
    });
  };

  const missingRequestedAddress =
    Boolean(requestedAddressId) && !selectedAddress;

  return (
    <section
      aria-labelledby="profile-addresses-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="profile-addresses-heading"
            className="text-lg font-semibold text-slate-900"
          >
            Saved addresses
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Manage delivery locations, inspect full address details, or add a
            new address.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          aria-expanded={showAddForm}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 sm:text-sm"
        >
          {showAddForm ? "Close form" : "+ Add address"}
        </button>
      </div>

      {/* Add Address Form */}
      {showAddForm && (
        <form
          action={addFormAction}
          noValidate
          className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              New delivery address
            </h3>
            <span className="text-xs text-slate-500">
              Available at checkout
            </span>
          </div>

          {!addState.success && addState.message && !addState.errors && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {addState.message}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AddressField
              id="profile-address-name"
              name="name"
              label="Address label"
              value={name}
              onChange={setName}
              placeholder="Home, Office..."
              error={addState.errors?.name?.[0]}
            />
            <AddressField
              id="profile-address-city"
              name="city"
              label="City"
              value={city}
              onChange={setCity}
              autoComplete="address-level2"
              placeholder="Cairo"
              error={addState.errors?.city?.[0]}
            />
          </div>

          <AddressField
            id="profile-address-details"
            name="details"
            label="Street & building details"
            value={details}
            onChange={setDetails}
            autoComplete="street-address"
            placeholder="12 El Tahrir St, Building 4, Apt 10"
            error={addState.errors?.details?.[0]}
          />

          <AddressField
            id="profile-address-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            label="Mobile phone"
            value={phone}
            onChange={setPhone}
            autoComplete="tel"
            placeholder="01012345678"
            error={addState.errors?.phone?.[0]}
          />

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
            >
              Cancel
            </button>
            <SubmitButton
              label="Save address"
              pendingLabel="Saving..."
              className="!w-auto px-5 py-2"
            />
          </div>
        </form>
      )}

      {/* Missing / Removed Selected Address Notice */}
      {missingRequestedAddress && (
        <div
          role="status"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:text-sm"
        >
          <span>
            The requested address could not be found or has already been removed.
          </span>
          <Link
            href="/profile"
            scroll={false}
            className="font-semibold underline hover:text-amber-950"
          >
            Dismiss
          </Link>
        </div>
      )}

      {/* Selected Address Details */}
      {selectedAddress && (
        <div
          id="address-detail"
          className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-emerald-100 pb-3">
            <div>
              <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                Address Details
              </span>
              <h3 className="mt-1.5 text-base font-bold text-slate-900">
                {selectedAddress.name}
              </h3>
            </div>

            <Link
              href="/profile"
              scroll={false}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Close details
            </Link>
          </div>

          <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                City
              </dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {selectedAddress.city}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Phone
              </dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {selectedAddress.phone}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Street &amp; Building Details
              </dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {selectedAddress.details}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Address ID
              </dt>
              <dd className="mt-0.5 break-all font-mono text-xs text-slate-600">
                {selectedAddress._id}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-emerald-100 pt-3">
            <Link
              href="/checkout"
              className="inline-flex rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              Use at Checkout &rarr;
            </Link>
          </div>
        </div>
      )}

      {/* Address Cards List */}
      {addresses.length > 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {addresses.map((address) => {
            const isSelected = selectedAddress?._id === address._id;
            const isConfirming = confirmDeleteId === address._id;
            const isRemovingThis = isDeleting && deletingId === address._id;

            return (
              <article
                key={address._id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-50/20 ring-1 ring-emerald-500"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {address.name}
                    </h3>
                    {isSelected && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                        Viewing
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-700">
                    {address.details}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {address.city} &bull; {address.phone}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <Link
                    href={
                      isSelected
                        ? "/profile"
                        : `/profile?addressId=${encodeURIComponent(address._id)}#address-detail`
                    }
                    scroll={false}
                    className="text-xs font-semibold text-emerald-700 transition hover:text-emerald-800 hover:underline"
                  >
                    {isSelected ? "Hide details" : "View details"}
                  </Link>

                  {isConfirming ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(address._id)}
                        disabled={isDeleting}
                        className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isRemovingThis ? "Removing..." : "Confirm"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={isDeleting}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(address._id)}
                      disabled={isDeleting}
                      className="text-xs font-semibold text-rose-600 transition hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-8 text-center">
          <p className="text-sm font-medium text-slate-800">
            No saved addresses yet
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Save a delivery address here so you can select it with one click at
            checkout.
          </p>
        </div>
      )}
    </section>
  );
}
