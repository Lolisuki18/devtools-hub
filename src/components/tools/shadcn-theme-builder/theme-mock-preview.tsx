"use client";

import { Bell, CreditCard, TrendingUp, Users } from "lucide-react";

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

interface ThemeMockPreviewProps {
  language: "vi" | "en";
}

export function ThemeMockPreview({ language }: ThemeMockPreviewProps) {
  const t = {
    revenue: language === "vi" ? "Doanh thu" : "Revenue",
    users: language === "vi" ? "Người dùng" : "Users",
    growth: language === "vi" ? "Tăng trưởng" : "Growth",
    newUser: language === "vi" ? "Người dùng mới" : "New user",
    inviteTitle: language === "vi" ? "Mời thành viên" : "Invite teammate",
    inviteDesc:
      language === "vi"
        ? "Gửi lời mời qua email để thêm người vào workspace."
        : "Send an email invite to add someone to this workspace.",
    emailPlaceholder: "teammate@example.com",
    sendInvite: language === "vi" ? "Gửi lời mời" : "Send invite",
    cancel: language === "vi" ? "Hủy" : "Cancel",
    notifications: language === "vi" ? "Thông báo email" : "Email notifications",
    active: language === "vi" ? "Đang hoạt động" : "Active",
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
          <Button variant="ghost" size="icon-sm" aria-label={language === "vi" ? "Thông báo" : "Notifications"}>
            <Bell className="size-4" />
          </Button>
          <Button size="sm">{language === "vi" ? "Nâng cấp" : "Upgrade"}</Button>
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
            <Switch defaultChecked aria-label={language === "vi" ? "Bật thông báo" : "Enable notifications"} />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button>{t.sendInvite}</Button>
            <Button variant="outline">{t.cancel}</Button>
            <Button variant="secondary">{language === "vi" ? "Lưu nháp" : "Save draft"}</Button>
            <Button variant="ghost">{language === "vi" ? "Bỏ qua" : "Skip"}</Button>
            <Button variant="destructive">{language === "vi" ? "Xóa" : "Delete"}</Button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <Badge>{t.active}</Badge>
            <Badge variant="secondary">Beta</Badge>
            <Badge variant="outline">v2.1.0</Badge>
            <Badge variant="destructive">{language === "vi" ? "Hết hạn" : "Expired"}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
