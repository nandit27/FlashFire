import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

const Settings = () => {
  const [apiKey, setApiKey] = useState('');
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [apiKeyError, setApiKeyError] = useState('');

  useEffect(() => {
    // Load saved settings
    const savedApiKey = localStorage.getItem('geminiApiKey') || '';
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    const savedNotifications = localStorage.getItem('notifications') !== 'false';
    
    setApiKey(savedApiKey);
    setDarkMode(savedDarkMode);
    setNotifications(savedNotifications);
  }, []);

  const handleSaveSettings = () => {
    // Basic API key validation
    if (apiKey && !apiKey.startsWith('AIza')) {
      setApiKeyError('Invalid API key format. Gemini API keys typically start with "AIza"');
      return;
    }
    
    setApiKeyError('');
    
    // Save to localStorage
    localStorage.setItem('geminiApiKey', apiKey);
    localStorage.setItem('darkMode', darkMode.toString());
    localStorage.setItem('notifications', notifications.toString());
    
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="flex flex-col gap-6">
      <h2 className="font-display text-4xl font-black tracking-tight text-text-primary-dark">Settings</h2>
      
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-border-dark bg-surface-dark/50 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-bold">API Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="apiKey" className="text-text-primary-dark">Gemini API Key</Label>
              <Input
                id="apiKey"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your Gemini API key"
                className="mt-1 border-border-dark bg-surface-dark text-text-primary-dark focus:border-primary focus:ring-primary"
              />
              {apiKeyError && (
                <p className="mt-1 text-xs text-red-500">{apiKeyError}</p>
              )}
              <p className="mt-1 text-xs text-text-secondary-dark">
                Required for resume optimization. Get your API key from{' '}
                <a 
                  href="https://makersuite.google.com/app/apikey" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Google AI Studio
                </a>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border-dark bg-surface-dark/50 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Application Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="darkMode" className="text-text-primary-dark">Dark Mode</Label>
                <p className="text-xs text-text-secondary-dark">Enable dark mode for the application</p>
              </div>
              <Switch
                id="darkMode"
                checked={darkMode}
                onCheckedChange={setDarkMode}
                className="data-[state=checked]:bg-primary"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="notifications" className="text-text-primary-dark">Notifications</Label>
                <p className="text-xs text-text-secondary-dark">Enable notifications for optimization completion</p>
              </div>
              <Switch
                id="notifications"
                checked={notifications}
                onCheckedChange={setNotifications}
                className="data-[state=checked]:bg-primary"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border-dark bg-surface-dark/50 shadow-lg lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-xl font-bold">About</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-text-primary-dark">Resume Optimizer Dashboard</p>
              <p className="text-text-secondary-dark">Version 1.0.0</p>
              <p className="text-text-secondary-dark">
                Built with React, Tailwind CSS, shadcn/ui, Node.js, Express, MongoDB, and Gemini API.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        {saveSuccess && (
          <div className="mr-4 rounded-md bg-green-500/10 px-4 py-2 text-green-500">
            Settings saved successfully!
          </div>
        )}
        <Button 
          onClick={handleSaveSettings}
          className="bg-primary text-background-dark hover:bg-primary/90"
        >
          Save Settings
        </Button>
      </div>
    </div>
  );
};

export default Settings;