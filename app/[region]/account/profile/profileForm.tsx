"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfileAction, type UpdateProfileResult } from "./actions";

interface ProfileFormProps {
  initialFirstName: string | null;
  initialLastName: string | null;
  email: string | null;
}

export function ProfileForm({
  initialFirstName,
  initialLastName,
  email,
}: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState<
    UpdateProfileResult | null,
    FormData
  >(updateProfileAction, null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toast.success(state.message);
    } else {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-6 font-ibm-plex-mono">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label
            htmlFor="firstName"
            className="text-xs uppercase tracking-wider text-stone-500"
          >
            First Name
          </Label>
          <Input
            id="firstName"
            name="firstName"
            defaultValue={initialFirstName ?? ""}
            placeholder="First name"
            className="border-b-pink-200 focus-visible:border-b-[#842C3A]"
          />
        </div>
        <div className="space-y-1.5">
          <Label
            htmlFor="lastName"
            className="text-xs uppercase tracking-wider text-stone-500"
          >
            Last Name
          </Label>
          <Input
            id="lastName"
            name="lastName"
            defaultValue={initialLastName ?? ""}
            placeholder="Last name"
            className="border-b-pink-200 focus-visible:border-b-[#842C3A]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="email"
          className="text-xs uppercase tracking-wider text-stone-500"
        >
          Email Address
        </Label>
        <Input
          id="email"
          type="email"
          value={email ?? ""}
          disabled
          readOnly
          className="border-b-pink-200 text-stone-500"
        />
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="bg-[#842C3A] text-[#fffaf6] hover:bg-[#7b2d2d]"
      >
        {isPending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
