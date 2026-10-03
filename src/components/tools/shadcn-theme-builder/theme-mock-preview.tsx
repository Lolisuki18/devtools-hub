"use client";

import { STRINGS } from "./theme-mock-preview.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { Bell,CreditCard,TrendingUp,Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
Card,
CardContent,
CardDescription,
CardHeader,
CardTitle,
} from "@/components/ui/card";

export function ThemeMockPreview() {
  const ui = useToolStrings(STRINGS);
  const t = {
    revenue: ui.revenue,
    users: ui.users,
    growth: ui.growth,
    newUser: ui.newUser,
    inviteTitle: ui.inviteTeammate,
    inviteDesc:
      ui.sendAnEmailInviteTo,
    emailPlaceholder: "teammate@example.com",
    sendInvite: ui.sendInvite,
    cancel: ui.cancel,
    notifications: ui.emailNotifications,
    active: ui.active,
    pro: "Pro",
  };

  return (
    <div data-theme-preview className="flex flex-col gap-4 bg-background p-4 text-foreground sm:p-6">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-border bg-card px-4 py-3 text-card-foreground shadow-sm">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-[var(--radius-md)] bg-primary text-primary-foreground">
            <TrendingUp className="size-4" />
          </div>
          <span className="text-sm font-semibold">Acme Dashboard</span>
          <Badge variant="secondary">{t.pro}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon-sm" aria-label={ui.notifications}>
            <Bell className="size-4" />
          </Button>
          <Button size="sm">{ui.upgrade}</Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <CreditCard className="size-3.5" />
              {t.revenue}
            </CardDescription>
            <CardTitle className="text-2xl">$12,480</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="outline" className="text-xs">
              +12.4%
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Users className="size-3.5" />
              {t.users}
            </CardDescription>
            <CardTitle className="text-2xl">1,204</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className="text-xs">{t.newUser}: 48</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <TrendingUp className="size-3.5" />
              {t.growth}
            </CardDescription>
            <CardTitle className="text-2xl">+18.2%</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="destructive" className="text-xs">
              -2.1% MoM
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Form-ish card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t.inviteTitle}</CardTitle>
          <CardDescription>{t.inviteDesc}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Input placeholder={t.emailPlaceholder} />

          <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-border px-3 py-2">
            <span className="text-sm">{t.notifications}</span>
            <Switch defaultChecked aria-label={ui.enableNotifications} />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button>{t.sendInvite}</Button>
            <Button variant="outline">{t.cancel}</Button>
            <Button variant="secondary">{ui.saveDraft}</Button>
            <Button variant="ghost">{ui.skip}</Button>
            <Button variant="destructive">{ui.delete}</Button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <Badge>{t.active}</Badge>
            <Badge variant="secondary">Beta</Badge>
            <Badge variant="outline">v2.1.0</Badge>
            <Badge variant="destructive">{ui.expired}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
