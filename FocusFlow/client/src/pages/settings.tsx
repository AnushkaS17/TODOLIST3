import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Settings as SettingsIcon, Clock, Bell, Palette, Database, Download, Upload } from "lucide-react";
import { SettingsService } from "@/lib/db/schema";
import { useToast } from "@/hooks/use-toast";
import type { Settings } from "@/types";

export default function Settings() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const userSettings = await SettingsService.get();
        setSettings(userSettings);
      } catch (error) {
        console.error('Failed to load settings:', error);
        toast({
          title: "Error",
          description: "Failed to load settings. Please refresh the page.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    loadSettings();
  }, [toast]);

  const updateSetting = async (key: keyof Settings, value: any) => {
    if (!settings) return;

    try {
      setIsSaving(true);
      const updated = await SettingsService.update({ [key]: value });
      setSettings(updated);
      
      toast({
        title: "Settings updated",
        description: "Your preferences have been saved.",
      });
    } catch (error) {
      console.error('Failed to update settings:', error);
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        await updateSetting('enableNotifications', true);
        toast({
          title: "Notifications enabled",
          description: "You'll now receive timer notifications.",
        });
      } else {
        toast({
          title: "Notifications blocked",
          description: "Please enable notifications in your browser settings.",
          variant: "destructive",
        });
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <SettingsIcon className="h-8 w-8 text-slate-400 mx-auto mb-2 animate-spin" />
          <p className="text-slate-500">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <SettingsIcon className="h-8 w-8 text-slate-400 mx-auto mb-2" />
          <p className="text-slate-500">Failed to load settings</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
            <span className="text-sm text-slate-500">
              Customize your FocusFlow experience
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl space-y-6">
          {/* Timer Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Timer Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="work-duration">Work Duration (minutes)</Label>
                  <Input
                    id="work-duration"
                    type="number"
                    min="1"
                    max="60"
                    value={settings.workDuration}
                    onChange={(e) => updateSetting('workDuration', parseInt(e.target.value))}
                    data-testid="input-work-duration"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="short-break">Short Break (minutes)</Label>
                  <Input
                    id="short-break"
                    type="number"
                    min="1"
                    max="30"
                    value={settings.shortBreakDuration}
                    onChange={(e) => updateSetting('shortBreakDuration', parseInt(e.target.value))}
                    data-testid="input-short-break"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="long-break">Long Break (minutes)</Label>
                  <Input
                    id="long-break"
                    type="number"
                    min="1"
                    max="60"
                    value={settings.longBreakDuration}
                    onChange={(e) => updateSetting('longBreakDuration', parseInt(e.target.value))}
                    data-testid="input-long-break"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="pomodoros-until-long">Pomodoros until long break</Label>
                <Select
                  value={settings.pomodorosUntilLongBreak.toString()}
                  onValueChange={(value) => updateSetting('pomodorosUntilLongBreak', parseInt(value))}
                >
                  <SelectTrigger className="w-full md:w-48" data-testid="select-pomodoros-long-break">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">2 pomodoros</SelectItem>
                    <SelectItem value="3">3 pomodoros</SelectItem>
                    <SelectItem value="4">4 pomodoros</SelectItem>
                    <SelectItem value="5">5 pomodoros</SelectItem>
                    <SelectItem value="6">6 pomodoros</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Notifications</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="enable-notifications">Browser Notifications</Label>
                  <p className="text-sm text-slate-500">
                    Get notified when timer sessions complete
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  {!('Notification' in window) && (
                    <Badge variant="destructive">Not supported</Badge>
                  )}
                  {('Notification' in window) && Notification.permission === 'denied' && (
                    <Badge variant="destructive">Blocked</Badge>
                  )}
                  {('Notification' in window) && Notification.permission === 'default' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={requestNotificationPermission}
                      data-testid="button-enable-notifications"
                    >
                      Enable
                    </Button>
                  )}
                  <Switch
                    id="enable-notifications"
                    checked={settings.enableNotifications}
                    onCheckedChange={(checked) => updateSetting('enableNotifications', checked)}
                    disabled={!('Notification' in window) || Notification.permission === 'denied'}
                    data-testid="switch-notifications"
                  />
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="enable-sounds">Sound Effects</Label>
                  <p className="text-sm text-slate-500">
                    Play sounds when timer starts and stops
                  </p>
                </div>
                <Switch
                  id="enable-sounds"
                  checked={settings.enableSounds}
                  onCheckedChange={(checked) => updateSetting('enableSounds', checked)}
                  data-testid="switch-sounds"
                />
              </div>
            </CardContent>
          </Card>

          {/* Appearance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Palette className="h-5 w-5" />
                <span>Appearance</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="theme">Theme</Label>
                <Select
                  value={settings.theme}
                  onValueChange={(value) => updateSetting('theme', value)}
                >
                  <SelectTrigger className="w-full md:w-48" data-testid="select-theme">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Data & Sync */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>Data & Sync</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="sync-enabled">Cloud Sync</Label>
                  <p className="text-sm text-slate-500">
                    Sync your data across devices (requires Supabase configuration)
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline">Coming Soon</Badge>
                  <Switch
                    id="sync-enabled"
                    checked={settings.syncEnabled}
                    onCheckedChange={(checked) => updateSetting('syncEnabled', checked)}
                    disabled={true}
                    data-testid="switch-sync"
                  />
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h4 className="font-medium">Data Management</h4>
                <div className="flex space-x-4">
                  <Button variant="outline" disabled data-testid="button-export">
                    <Download className="h-4 w-4 mr-2" />
                    Export Data
                  </Button>
                  <Button variant="outline" disabled data-testid="button-import">
                    <Upload className="h-4 w-4 mr-2" />
                    Import Data
                  </Button>
                </div>
                <p className="text-xs text-slate-500">
                  Export and import functionality coming soon
                </p>
              </div>
            </CardContent>
          </Card>

          {/* App Info */}
          <Card>
            <CardHeader>
              <CardTitle>About FocusFlow</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium">Version</p>
                  <p className="text-slate-500">1.0.0</p>
                </div>
                <div>
                  <p className="font-medium">Storage</p>
                  <p className="text-slate-500">Local (IndexedDB)</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="text-xs text-slate-500">
                <p>FocusFlow is a productivity app that helps you organize tasks using the Eisenhower Matrix and stay focused with the Pomodoro Technique.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
