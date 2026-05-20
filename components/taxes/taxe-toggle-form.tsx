"use client";

import { useTransition } from "react";

import { toggleTypeTaxeAction } from "@/app/actions/type-taxe-actions";

interface Props {
  id: string;
  actif: boolean;
}

export function TaxeToggleForm({ id, actif }: Props) {
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    const fd = new FormData();
    fd.set("id", id);
    fd.set("actif", actif ? "1" : "0");
    startTransition(async () => {
      await toggleTypeTaxeAction(fd);
    });
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={actif}
      onClick={onClick}
      disabled={pending}
      className={`relative inline-flex h-5 w-9 cursor-pointer rounded-full transition-colors ${
        actif ? "bg-primary" : "bg-muted-foreground/40"
      } ${pending ? "opacity-50" : ""}`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-0.5 size-4 rounded-full bg-white transition-all ${
          actif ? "left-[18px]" : "left-0.5"
        }`}
      />
    </button>
  );
}
