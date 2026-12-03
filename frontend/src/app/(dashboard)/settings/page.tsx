'use client';

import * as React from 'react';
import {
  Building2,
  ShieldCheck,
  Palette,
  Layers,
  Sun,
  Moon,
  Check,
  Loader2,
  MapPin,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  useCompany,
  useBranches,
  useBranding,
  useUpdatePreferences,
  useModules,
  useToggleModule,
} from '@/queries/company.queries';
import { useUiStore } from '@/stores/ui.store';
import { toast } from 'sonner';

const ACCENT_PRESETS = [
  { name: 'Horizon Ember', accent: '#bc411c', primary: '#dc471a' },
  { name: 'Solar Amber', accent: '#b45309', primary: '#f59e0b' },
  { name: 'Indigo Dusk', accent: '#4338ca', primary: '#6366f1' },
  { name: 'Emerald Leaf', accent: '#047857', primary: '#10b981' },
];

export default function SettingsPage() {
  const { data: company } = useCompany();
  const { data: branches } = useBranches();
  const { data: branding } = useBranding();
  const { data: modules, isLoading: modulesLoading } = useModules();
  const updatePreferences = useUpdatePreferences();
  const toggleModule = useToggleModule();

  const { theme, setTheme, sidebarCollapsed, setSidebarCollapsed } = useUiStore();
  const [selectedAccent, setSelectedAccent] = React.useState(
    branding?.theme?.primary || '#dc471a',
  );

  React.useEffect(() => {
    if (branding?.theme?.primary) {
      setSelectedAccent(branding.theme.primary);
    }
  }, [branding?.theme?.primary]);

  const handleSavePreferences = async (
    nextMode: 'light' | 'dark',
    preset?: { accent: string; primary: string },
    nextCompact?: boolean,
  ) => {
    setTheme(nextMode);
    if (nextCompact !== undefined) {
      setSidebarCollapsed(nextCompact);
    }
    try {
      await updatePreferences.mutateAsync({
        mode: nextMode,
        accent: preset?.accent ?? branding?.theme?.accent ?? '#bc411c',
        primary: preset?.primary ?? selectedAccent,
        compactSidebar: nextCompact ?? sidebarCollapsed,
      });
      toast.success('Horizon preferences saved');
    } catch {
      toast.error('Could not save preferences to server');
    }
  };

  const handleToggleModule = async (featureCode: number, currentEnabled: boolean) => {
    try {
      await toggleModule.mutateAsync({
        featureCode,
        isEnabled: !currentEnabled,
      });
      toast.success(
        `Module ${featureCode} ${!currentEnabled ? 'enabled' : 'disabled'}`,
      );
    } catch {
      toast.error('Failed to update module status');
    }
  };

  return (
    <PageShell
      title="Organization & Horizon Settings"
      description="Manage company profile, Horizon theme preferences, and licensed module toggles."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Settings' },
      ]}
    >
      <Tabs defaultValue="organization" className="w-full space-y-4">
        <TabsList className="bg-muted/60 p-1 rounded-xl">
          <TabsTrigger value="organization" className="rounded-lg gap-1.5 text-xs">
            <Building2 className="h-3.5 w-3.5" />
            Organization
          </TabsTrigger>
          <TabsTrigger value="preferences" className="rounded-lg gap-1.5 text-xs">
            <Palette className="h-3.5 w-3.5" />
            Theme &amp; Preferences
          </TabsTrigger>
          <TabsTrigger value="modules" className="rounded-lg gap-1.5 text-xs">
            <Layers className="h-3.5 w-3.5" />
            Modules ({modules?.length ?? 0})
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Organization */}
        <TabsContent value="organization" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base font-semibold">
                    Company Profile
                  </CardTitle>
                </div>
                <CardDescription>Primary legal entity details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">
                    Legal Name
                  </label>
                  <Input
                    readOnly
                    value={company?.name || 'Acme Technologies Pvt Ltd'}
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">
                      Default Currency
                    </label>
                    <Input
                      readOnly
                      value={company?.currency || 'INR'}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">
                      Timezone
                    </label>
                    <Input
                      readOnly
                      value={company?.timezone || 'Asia/Kolkata'}
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-500" />
                  <CardTitle className="text-base font-semibold">
                    solERP Horizon License
                  </CardTitle>
                </div>
                <CardDescription>Active enterprise feature suite</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl border bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800">
                  <span className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
                    All Enterprise Modules Unlocked
                  </span>
                  <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">
                    Active
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Core, HRMS, CRM, Sales, Inventory, Purchase, Manufacturing,
                  Logistics, Accounting, Projects, Analytics, and Ask solERP.
                </p>
              </CardContent>
            </Card>
          </div>

          {branches && branches.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base font-semibold">
                    Branches ({branches.length})
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {branches.map((branch) => (
                  <div
                    key={branch.id}
                    className="rounded-xl border border-border/70 p-3 bg-white/50 dark:bg-white/5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{branch.name}</span>
                      <Badge variant="secondary" className="text-[10px]">
                        {branch.code}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {[branch.city, branch.state].filter(Boolean).join(', ') ||
                        'Headquarters'}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Tab 2: Theme & Preferences */}
        <TabsContent value="preferences" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Appearance Mode
                </CardTitle>
                <CardDescription>
                  Switch between Horizon Light and Horizon Dark glassmorphic themes
                </CardDescription>
              </CardHeader>
              <CardContent className="flex gap-3">
                <Button
                  variant={theme === 'light' ? 'default' : 'outline'}
                  className="flex-1 gap-2"
                  onClick={() => handleSavePreferences('light')}
                >
                  <Sun className="h-4 w-4" />
                  Horizon Light
                </Button>
                <Button
                  variant={theme === 'dark' ? 'default' : 'outline'}
                  className="flex-1 gap-2"
                  onClick={() => handleSavePreferences('dark')}
                >
                  <Moon className="h-4 w-4" />
                  Horizon Dark
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Accent Palette &amp; Layout
                </CardTitle>
                <CardDescription>
                  Choose tenant accent color and sidebar density
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {ACCENT_PRESETS.map((preset) => {
                    const active = selectedAccent === preset.primary;
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          setSelectedAccent(preset.primary);
                          handleSavePreferences(theme, preset);
                        }}
                        className="flex items-center justify-between rounded-xl border border-border/80 px-3 py-2 text-xs font-medium hover:bg-muted/60 transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 rounded-full"
                            style={{ backgroundColor: preset.primary }}
                          />
                          {preset.name}
                        </span>
                        {active && <Check className="h-3.5 w-3.5 text-primary" />}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/60">
                  <div>
                    <p className="text-xs font-semibold">Compact Sidebar</p>
                    <p className="text-[11px] text-muted-foreground">
                      Collapse navigation rail to icons by default
                    </p>
                  </div>
                  <Switch
                    checked={sidebarCollapsed}
                    onCheckedChange={(checked) =>
                      handleSavePreferences(theme, undefined, checked)
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 3: Modules */}
        <TabsContent value="modules">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Feature Module Registry
              </CardTitle>
              <CardDescription>
                Enable or disable modules per tenant using numeric feature codes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {modulesLoading ? (
                <div className="flex items-center gap-2 py-8 justify-center text-xs text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading module registry...
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(modules ?? []).map((mod) => (
                    <div
                      key={mod.code}
                      className="flex items-center justify-between rounded-xl border border-border/70 p-3 bg-white/50 dark:bg-white/5"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold truncate">
                            {mod.name}
                          </span>
                          <Badge variant="secondary" className="text-[10px] font-mono">
                            {mod.code}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {mod.key}
                        </p>
                      </div>
                      <Switch
                        checked={mod.isEnabled}
                        disabled={mod.code === 100 || toggleModule.isPending}
                        onCheckedChange={() =>
                          handleToggleModule(mod.code, mod.isEnabled)
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}
