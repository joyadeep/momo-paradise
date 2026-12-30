import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCustomerDetails } from "@/lib/shopify/customer";
import { ProfileForm } from "./profileForm";

export default async function AccountProfilePage() {
  const customer = await getCustomerDetails();

  if (!customer) {
    return null;
  }

  return (
    <div className="grid gap-6 font-ibm-plex-mono lg:grid-cols-3">
      <Card className="border border-pink-200/70 bg-[#fffaf6] shadow-none ring-0 lg:col-span-2">
        <CardHeader className="pb-0">
          <CardTitle className="flex items-center gap-2 font-ibm-plex-mono text-sm font-semibold tracking-wider text-[#7b2d2d]">
            PERSONAL INFORMATION
            <span className="text-xl text-pink-300" aria-hidden="true">
              ✿
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <hr className="border-0 border-t-2 border-dotted border-pink-200" />
          <ProfileForm
            initialFirstName={customer.firstName}
            initialLastName={customer.lastName}
            email={customer.email ?? null}
          />
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="border border-pink-200/70 bg-[#fffaf6] shadow-none ring-0">
          <CardHeader className="pb-0">
            <CardTitle className="font-ibm-plex-mono text-sm font-semibold tracking-wider text-[#7b2d2d]">
              CONTACT
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <hr className="border-0 border-t-2 border-dotted border-pink-200" />
            <div>
              <p className="text-xs uppercase tracking-wider text-stone-500">
                Email
              </p>
              <p className="mt-1 break-all font-medium text-stone-800">
                {customer.email ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-stone-500">
                Phone
              </p>
              <p className="mt-1 font-medium text-stone-800">
                {customer.phoneNumber ?? "Not provided"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-pink-200/70 bg-[#fffaf6] shadow-none ring-0">
          <CardHeader className="pb-0">
            <CardTitle className="font-ibm-plex-mono text-sm font-semibold tracking-wider text-[#7b2d2d]">
              SAVED ADDRESSES
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <hr className="border-0 border-t-2 border-dotted border-pink-200" />
            {customer.addresses.length > 0 ? (
              customer.addresses.map((address, index) => {
                const isDefault = customer.defaultAddress?.id === address.id;
                return (
                  <div key={address.id} className="space-y-1.5">
                    {index > 0 && (
                      <hr className="my-3 border-0 border-t border-dotted border-pink-200" />
                    )}
                    {isDefault && (
                      <Badge variant="default" className="text-[#842C3A]">
                        Default
                      </Badge>
                    )}
                    <div className="leading-relaxed text-stone-800">
                      {address.formatted.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="font-lora text-stone-600">
                No saved addresses yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
