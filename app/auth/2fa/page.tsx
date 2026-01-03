'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, CheckCircle, AlertCircle, QrCode, Key, ArrowLeft, Settings } from 'lucide-react';
import { useAuth } from '../../src/contexts/AuthContext';
import ProtectedRoute from '../../src/components/ProtectedRoute';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { Badge } from '../../components/ui/badge';
import { Separator } from '../../components/ui/separator';

interface TwoFactorData {
  enabled: boolean;
  backupCodesCount: number;
}

interface SetupData {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export default function TwoFactorPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [twoFactorData, setTwoFactorData] = useState<TwoFactorData | null>(null);
  const [setupData, setSetupData] = useState<SetupData | null>(null);
  const [showSetup, setShowSetup] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchTwoFactorStatus();
  }, []);

  const fetchTwoFactorStatus = async () => {
    try {
      const response = await fetch('/api/auth/2fa', {
        credentials: 'include',
      });
      const data = await response.json();
      
      if (data.success) {
        setTwoFactorData(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch 2FA status:', err);
    }
  };

  const handleEnable2FA = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/api/auth/2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ enable: true }),
      });

      const data = await response.json();
      
      if (data.success) {
        setSetupData(data.data);
        setShowSetup(true);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDisable2FA = async () => {
    if (!verificationCode) {
      setError('Please enter verification code');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/api/auth/2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ enable: false, code: verificationCode }),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage(data.message);
        setTwoFactorData({ enabled: false, backupCodesCount: 0 });
        setVerificationCode('');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSetup = async () => {
    if (!verificationCode) {
      setError('Please enter verification code');
      return;
    }

    // In production, verify the TOTP code
    setMessage('Two-factor authentication enabled successfully!');
    setTwoFactorData({ enabled: true, backupCodesCount: setupData?.backupCodes.length || 0 });
    setShowSetup(false);
    setSetupData(null);
    setVerificationCode('');
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-700">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-semibold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-slate-100 dark:to-slate-400 bg-clip-text text-transparent">
                  Two-Factor Authentication
                </h1>
              </div>
              <Link href="/dashboard">
                <Button variant="outline" className="border-slate-200 dark:border-slate-700">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {error && (
              <Alert variant="destructive" className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {message && (
              <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                <AlertDescription className="text-green-700 dark:text-green-300">{message}</AlertDescription>
              </Alert>
            )}

            <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm dark:bg-slate-900/80">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <Settings className="w-5 h-5" />
                      <span>Security Settings</span>
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Add an extra layer of security to your account
                    </CardDescription>
                  </div>
                  <Badge 
                    variant={twoFactorData?.enabled ? "default" : "secondary"}
                    className={twoFactorData?.enabled ? 
                      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" :
                      "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                    }
                  >
                    {twoFactorData?.enabled ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {!showSetup ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          twoFactorData?.enabled ? 
                          'bg-green-100 dark:bg-green-900' : 
                          'bg-red-100 dark:bg-red-900'
                        }`}>
                          <Shield className={`w-5 h-5 ${
                            twoFactorData?.enabled ? 
                            'text-green-600 dark:text-green-400' : 
                            'text-red-600 dark:text-red-400'
                          }`} />
                        </div>
                        <div>
                          <h3 className="font-medium text-slate-900 dark:text-slate-100">
                            Two-Factor Authentication
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {twoFactorData?.enabled ? 
                              `Enabled • ${twoFactorData.backupCodesCount} backup codes remaining` :
                              'Disabled • Add extra security to your account'
                            }
                          </p>
                        </div>
                      </div>
                    </div>

                    {!twoFactorData?.enabled ? (
                      <div className="space-y-4">
                        <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                          <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                            Why enable 2FA?
                          </h4>
                          <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                            <li>• Protect your account from unauthorized access</li>
                            <li>• Required for accessing sensitive features</li>
                            <li>• Industry standard security practice</li>
                          </ul>
                        </div>
                        <Button
                          onClick={handleEnable2FA}
                          disabled={loading}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                        >
                          {loading ? 'Setting up...' : 'Enable 2FA'}
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <Separator />
                        <div>
                          <h4 className="font-medium text-slate-900 dark:text-slate-100 mb-4">
                            Disable Two-Factor Authentication
                          </h4>
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label htmlFor="verificationCode" className="text-sm font-medium">
                                Enter verification code to disable
                              </Label>
                              <div className="relative max-w-xs">
                                <Shield className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input
                                  id="verificationCode"
                                  type="text"
                                  value={verificationCode}
                                  onChange={(e) => setVerificationCode(e.target.value)}
                                  className="pl-10 text-center font-mono tracking-widest"
                                  placeholder="000000"
                                  maxLength={6}
                                />
                              </div>
                            </div>
                            <Button
                              onClick={handleDisable2FA}
                              disabled={loading}
                              variant="destructive"
                            >
                              {loading ? 'Disabling...' : 'Disable 2FA'}
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="text-center">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                        Set up Two-Factor Authentication
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Follow these steps to secure your account
                      </p>
                    </div>
                    
                    <div className="space-y-6">
                      {/* Step 1: QR Code */}
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                            1
                          </div>
                          <h4 className="font-medium text-slate-900 dark:text-slate-100">
                            Scan QR Code
                          </h4>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 ml-8">
                          Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                        </p>
                        <div className="ml-8 p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                            <QrCode className="w-4 h-4" />
                            <span>QR Code URL:</span>
                          </div>
                          <p className="text-xs font-mono break-all text-slate-700 dark:text-slate-300">
                            {setupData?.qrCode}
                          </p>
                        </div>
                      </div>

                      {/* Step 2: Backup Codes */}
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                            2
                          </div>
                          <h4 className="font-medium text-slate-900 dark:text-slate-100">
                            Save Backup Codes
                          </h4>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 ml-8">
                          Save these backup codes in a safe place. You can use them to access your account if you lose your device.
                        </p>
                        <div className="ml-8 p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
                            <Key className="w-4 h-4" />
                            <span>Backup Codes:</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {setupData?.backupCodes.map((code, index) => (
                              <div key={index} className="text-sm font-mono bg-white dark:bg-slate-700 p-2 rounded border">
                                {code}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Step 3: Verify */}
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                            3
                          </div>
                          <h4 className="font-medium text-slate-900 dark:text-slate-100">
                            Verify Setup
                          </h4>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 ml-8">
                          Enter the 6-digit code from your authenticator app to complete setup.
                        </p>
                        <div className="ml-8 space-y-4">
                          <div className="space-y-2">
                            <div className="relative max-w-xs">
                              <Shield className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                              <Input
                                type="text"
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                                className="pl-10 text-center font-mono tracking-widest"
                                placeholder="000000"
                                maxLength={6}
                              />
                            </div>
                          </div>
                          <div className="flex space-x-3">
                            <Button
                              onClick={handleConfirmSetup}
                              disabled={loading}
                              className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                            >
                              Complete Setup
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setShowSetup(false);
                                setSetupData(null);
                                setVerificationCode('');
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}