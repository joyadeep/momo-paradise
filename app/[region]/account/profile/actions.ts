"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getCustomerProfile, saveCustomerProfile } from "@/lib/shopify/cookies";
import { customerAccountFetch } from "@/lib/shopify/customer";

export interface UpdateProfileResult {
  ok: boolean;
  message: string;
}

export async function updateProfileAction(
  _prevState: UpdateProfileResult | null,
  formData: FormData
): Promise<UpdateProfileResult> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("customer_access_token")?.value;

  if (!accessToken) {
    return { ok: false, message: "Your session expired. Please sign in again." };
  }

  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();

  const { data, error } = await customerAccountFetch<{
    customerUpdate?: {
      customer?: {
        firstName?: string | null;
        lastName?: string | null;
        displayName?: string | null;
      } | null;
      userErrors?: Array<{ field?: string[]; message: string }>;
    };
  }>(
    accessToken,
    `
      mutation UpdateCustomerProfile($input: CustomerUpdateInput!) {
        customerUpdate(input: $input) {
          customer {
            firstName
            lastName
            displayName
          }
          userErrors {
            field
            message
          }
        }
      }
    `,
    {
      input: {
        firstName,
        lastName,
      },
    }
  );

  if (error) {
    return { ok: false, message: error };
  }

  const userErrors = data?.customerUpdate?.userErrors ?? [];
  if (userErrors.length > 0) {
    return {
      ok: false,
      message: userErrors.map((e) => e.message).join(", "),
    };
  }

  const existingProfile = await getCustomerProfile();
  const updatedName = [firstName, lastName].filter(Boolean).join(" ").trim();
  if (existingProfile) {
    await saveCustomerProfile({
      ...existingProfile,
      name: updatedName || existingProfile.name,
    });
  }

  revalidatePath("/account");
  revalidatePath("/account/profile");
  revalidatePath("/", "layout");

  return { ok: true, message: "Profile updated." };
}
