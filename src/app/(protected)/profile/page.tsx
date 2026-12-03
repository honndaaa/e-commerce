import type { Metadata } from "next";
import Link from "next/link";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { ProfileAddressesSection } from "@/components/profile/ProfileAddressesSection";
import { ProfileDetailsForm } from "@/components/profile/ProfileDetailsForm";
import { formatDateTime } from "@/lib/format";
import { requirePageSession, runProtectedLoad } from "@/lib/server-auth";
import { getAddressById, getAddresses } from "@/services/addresses";
import { getUserById } from "@/services/users";

export const metadata: Metadata = {
  title: "Profile",
  description:
    "Manage your FreshCart account details, saved delivery addresses, and password.",
};

interface ProfilePageProps {
  searchParams: Promise<{ addressId?: string }>;
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const session = await requirePageSession("/profile");

  const resolvedSearch = await searchParams;
  const requestedAddressId = resolvedSearch.addressId?.trim() ?? "";

  const [userProfile, addresses, selectedAddress] = await runProtectedLoad(
    "/profile",
    () =>
      Promise.all([
        getUserById(session.userId, { token: session.accessToken }),
        getAddresses({ token: session.accessToken }),
        requestedAddressId
          ? getAddressById(requestedAddressId, { token: session.accessToken })
          : Promise.resolve(null),
      ]),
  );

  const displayName = userProfile?.name ?? session.userName;
  const displayEmail = userProfile?.email ?? session.userEmail;
  const displayPhone = userProfile?.phone ?? "";
  const displayRole = userProfile?.role ?? session.userRole;
  const initials = (displayName[0] || displayEmail[0] || "U").toUpperCase();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Account
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Update your personal details, manage saved delivery addresses, and
            keep your password secure.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/orders"
            className="inline-flex rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
          >
            My Orders
          </Link>
          <Link
            href="/wishlist"
            className="inline-flex rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
          >
            Wishlist
          </Link>
        </div>
      </div>

      {/* Account Summary Banner */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xl font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-bold text-slate-900">
                {displayName || "FreshCart Member"}
              </h2>
              <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-emerald-700">
                {displayRole}
              </span>
            </div>
            <p className="mt-0.5 truncate text-sm text-slate-600">
              {displayEmail || "—"}
            </p>
            {displayPhone && (
              <p className="mt-0.5 text-xs text-slate-500">
                Phone: {displayPhone}
              </p>
            )}
          </div>
        </div>

        <dl className="flex flex-wrap gap-6 border-t border-slate-100 pt-4 text-sm sm:border-t-0 sm:pt-0">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Saved Addresses
            </dt>
            <dd className="mt-0.5 font-bold text-slate-900">
              {addresses.length}
            </dd>
          </div>
          {userProfile?.createdAt && (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Member Since
              </dt>
              <dd className="mt-0.5 font-medium text-slate-700">
                {formatDateTime(userProfile.createdAt)}
              </dd>
            </div>
          )}
        </dl>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <ProfileDetailsForm
            initialName={displayName}
            initialEmail={displayEmail}
            initialPhone={displayPhone}
          />

          <ProfileAddressesSection
            addresses={addresses}
            selectedAddress={selectedAddress}
            requestedAddressId={requestedAddressId || undefined}
          />
        </div>

        <div className="lg:col-span-5">
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}
