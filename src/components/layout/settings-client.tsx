"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocaleToggle } from "@/components/layout/locale-toggle";

type Settings = {
  name: string;
  email: string;
  country: string;
  defaultWalletAddress: string;
  locale: string;
  taxYear: number;
  costBasisMethod: string;
};

export function SettingsClient() {
  const t = useTranslations("settings");
  const nav = useTranslations("nav");
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings));
  }, []);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("Failed to save");
      return;
    }
    toast.success(t("saved"));
  }

  if (!settings) return <p>Loading...</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="font-display text-3xl font-semibold">{t("title")}</h1>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("profile")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={settings.name}
                onChange={(e) =>
                  setSettings({ ...settings, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={settings.email} disabled />
            </div>
            <div className="space-y-2">
              <Label>{t("defaultWallet")}</Label>
              <Input
                value={settings.defaultWalletAddress ?? ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    defaultWalletAddress: e.target.value,
                  })
                }
                placeholder="0x..."
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("taxSettings")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t("country")}</Label>
              <Input
                value={settings.country}
                onChange={(e) =>
                  setSettings({ ...settings, country: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Tax year</Label>
              <Input
                type="number"
                value={settings.taxYear}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    taxYear: parseInt(e.target.value, 10),
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>{t("costBasis")}</Label>
              <Select value={settings.costBasisMethod} disabled>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fifo">FIFO</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("language")}</Label>
              <LocaleToggle />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>
            Save
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            {nav("logout")}
          </Button>
        </div>
      </form>
    </div>
  );
}
