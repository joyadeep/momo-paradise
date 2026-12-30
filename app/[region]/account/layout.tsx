import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/shopify/customer";
import { AccountNav } from "./_components/accountNav";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const customer = await getCurrentCustomer();

  if (!customer) {
    redirect("/api/auth/login");
  }

  const initials = customer.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <section className="mx-auto w-full max-w-6xl px-3 py-8 md:px-10 lg:px-20">
      <div className="mb-6 flex items-center gap-4">
        {customer.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={customer.image}
            alt={customer.name}
            referrerPolicy="no-referrer"
            className="size-14 shrink-0 rounded-full border border-pink-200 object-cover"
          />
        ) : (
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full border border-pink-200 bg-[#fffaf6] font-ibm-plex-mono text-sm font-semibold text-[#842C3A]">
            {initials || "A"}
          </div>
        )}
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-lora text-2xl font-medium uppercase tracking-wider text-[#842C3A] md:text-3xl">
              {customer.name}
            </h1>
            <span className="text-2xl text-pink-300" aria-hidden="true">
              ✿
            </span>
          </div>
          {customer.email && (
            <p className="font-ibm-plex-mono text-xs tracking-wide text-stone-500">
              {customer.email}
            </p>
          )}
        </div>
      </div>

      <AccountNav />

      <div className="mt-8">{children}</div>
    </section>
  );
}
