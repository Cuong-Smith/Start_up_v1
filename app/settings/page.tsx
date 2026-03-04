'use client';

import { useState } from 'react';
import { Header } from '@/components/header';
import { Sidebar } from '@/components/sidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth-context';
import { AlertCircle, Save, Bell, Shield, User as UserIcon, CreditCard } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'billing' | 'notifications' | 'security'>('profile');
  
  // Use mock user for demo if not authenticated
  const currentUser = user || {
    id: 'demo_user',
    email: 'demo@example.com',
    name: 'Demo User',
    plan: 'free' as const,
    uploadsRemaining: 2,
  };

  const [profile, setProfile] = useState({
    name: currentUser.name || '',
    email: currentUser.email || '',
  });
  const [saved, setSaved] = useState(false);

  const handleSaveProfile = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <>
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 md:ml-64">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
              <p className="text-muted-foreground">Manage your account and preferences</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-border mb-8 overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id as typeof activeTab;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition whitespace-nowrap ${
                      isActive
                        ? 'border-primary text-foreground'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Content */}
            <div className="space-y-8">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  {saved && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-green-800 text-sm">
                      Profile updated successfully!
                    </div>
                  )}

                  <div className="bg-card border border-border rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-foreground mb-4">Profile Information</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
                        <Input
                          value={profile.name}
                          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                          placeholder="Your name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Email Address</label>
                        <Input
                          type="email"
                          value={profile.email}
                          onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                          placeholder="your@email.com"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Account Type</label>
                        <div className="px-4 py-2 bg-secondary/30 rounded border border-border text-foreground capitalize">
                          {currentUser.plan} Plan
                        </div>
                      </div>
                    </div>
                    <Button onClick={handleSaveProfile} className="mt-6 gap-2">
                      <Save className="w-4 h-4" />
                      Save Changes
                    </Button>
                  </div>
                </div>
              )}

              {/* Billing Tab */}
              {activeTab === 'billing' && (
                <div className="space-y-6">
                  <div className="bg-card border border-border rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-foreground mb-4">Current Plan</h3>
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Plan Type</p>
                        <p className="text-2xl font-bold text-foreground capitalize">{currentUser.plan}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Billing Cycle</p>
                        <p className="text-2xl font-bold text-foreground">Monthly</p>
                      </div>
                    </div>

                    {currentUser.plan === 'free' && (
                      <div className="bg-primary/5 border border-primary/20 rounded p-4 mb-6">
                        <p className="text-sm text-foreground mb-4">
                          Unlock unlimited uploads and full data export with a Pro subscription.
                        </p>
                        <Link href="/pricing">
                          <Button>Upgrade to Pro</Button>
                        </Link>
                      </div>
                    )}

                    {currentUser.plan === 'pro' && (
                      <div className="space-y-4">
                        <p className="text-sm text-foreground font-medium">Next Billing Date: February 28, 2025</p>
                        <Button variant="outline" className="w-full">
                          Manage Subscription
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="bg-card border border-border rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-foreground mb-4">Billing History</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-3 border-b border-border last:border-0">
                        <div>
                          <p className="font-medium text-foreground">January 2025 Invoice</p>
                          <p className="text-sm text-muted-foreground">Paid on Jan 28, 2025</p>
                        </div>
                        <Button variant="ghost" size="sm">Download</Button>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-border last:border-0">
                        <div>
                          <p className="font-medium text-foreground">December 2024 Invoice</p>
                          <p className="text-sm text-muted-foreground">Paid on Dec 28, 2024</p>
                        </div>
                        <Button variant="ghost" size="sm">Download</Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <div className="bg-card border border-border rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-foreground mb-4">Email Notifications</h3>
                    <div className="space-y-4">
                      {[
                        { label: 'Extraction completed', checked: true },
                        { label: 'Weekly digest', checked: true },
                        { label: 'Billing updates', checked: true },
                        { label: 'New features', checked: false },
                        { label: 'Marketing emails', checked: false },
                      ].map((item, idx) => (
                        <label key={idx} className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            defaultChecked={item.checked}
                            className="w-4 h-4 rounded border-border"
                          />
                          <span className="text-foreground">{item.label}</span>
                        </label>
                      ))}
                    </div>
                    <Button className="mt-6">Save Preferences</Button>
                  </div>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div className="bg-card border border-border rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-foreground mb-4">Security Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between py-4 border-b border-border">
                        <div>
                          <p className="font-medium text-foreground">Two-Factor Authentication</p>
                          <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                        </div>
                        <Button variant="outline" size="sm">Enable</Button>
                      </div>
                      <div className="flex items-center justify-between py-4 border-b border-border">
                        <div>
                          <p className="font-medium text-foreground">Password</p>
                          <p className="text-sm text-muted-foreground">Last changed 3 months ago</p>
                        </div>
                        <Button variant="outline" size="sm">Change</Button>
                      </div>
                      <div className="flex items-center justify-between py-4">
                        <div>
                          <p className="font-medium text-foreground">Active Sessions</p>
                          <p className="text-sm text-muted-foreground">1 active session</p>
                        </div>
                        <Button variant="outline" size="sm">Manage</Button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-destructive mb-4">Danger Zone</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Permanently delete your account and all associated data. This action cannot be undone.
                    </p>
                    <Button variant="destructive">Delete Account</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
