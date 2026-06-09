"use client";

import { useTransition } from "react";
import { LogOutIcon, UserIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { logoutAction } from "@/lib/auth/actions";
import { ROUTES } from "@/lib/routes";
import { getInitials } from "@/lib/models/user";
import type { User } from "@/lib/models/user";

interface UserMenuProps {
  user: User;
  accountHref?: string;
}

export function UserMenu({ user, accountHref = ROUTES.account }: UserMenuProps) {
  const [pending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  const roleLabel = user.role;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-10 gap-1 px-1.5 sm:gap-2 sm:px-2"
          aria-label="Menu utilisateur"
        >
          <Avatar className="size-8">
            {user.photo ? <AvatarImage src={user.photo} alt="" /> : null}
            <AvatarFallback>{getInitials(user)}</AvatarFallback>
          </Avatar>
          <div className="hidden flex-col items-start text-left leading-tight sm:flex">
            <span className="text-sm font-medium text-foreground">
              {user.firstname} {user.lastname}
            </span>
            {roleLabel ? (
              <span className="text-xs text-muted-foreground">{roleLabel}</span>
            ) : null}
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-foreground">
            {user.firstname} {user.lastname}
          </span>
          <span className="text-xs font-normal text-muted-foreground">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href={accountHref}>
            <UserIcon aria-hidden="true" />
            Mon compte
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            handleLogout();
          }}
          disabled={pending}
          variant="destructive"
        >
          {pending ? (
            <Spinner aria-hidden="true" />
          ) : (
            <LogOutIcon aria-hidden="true" />
          )}
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
