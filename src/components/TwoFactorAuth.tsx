'use client';

import { useState } from 'react';
import { Shield, Key, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { Spinner } from '../../components/ui/spinner';

interface TwoFactorAuthProps {
  onVerify: (code: string) => Promise<boolean>;
  onUseBackupCode?: (code: string) => Promise<boolean>;
  loading?: boolean;
}

export default function TwoFactorAuth({ onVerify, onUseBackupCode, loading = false }: TwoFactorAuthProps) {
  const [code, setCode] = useState('');
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!code.trim()) {
      setError('Please enter a verification code');
      return;
    }

    try {
      const success = useBackupCode && onUseBackupCode 
        ? await onUseBackupCode(code)
        : await onVerify(code);

      if (!success) {
        setError(useBackupCode ? 'Invalid backup code' : 'Invalid verification code');
        setCode('');
      }
    } catch (err) {
      setError('Verification failed. Please try again.');
      setCode('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm dark:bg-slate-900/80">
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-slate-100 dark:to-slate-400 bg-clip-text text-transparent">
              Two-Factor Authentication
            </CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-400">
              {useBackupCode 
                ? 'Enter one of your backup codes'
                : 'Enter the 6-digit code from your authenticator app'
              }
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive" className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code" className="sr-only">
                  {useBackupCode ? 'Backup code' : 'Verification code'}
                </Label>
                <div className="relative">
                  {useBackupCode ? (
                    <Key className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  ) : (
                    <Shield className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  )}
                  <Input
                    id="code"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, useBackupCode ? 8 : 6))}
                    placeholder={useBackupCode ? '12345678' : '123456'}
                    className="pl-10 h-12 text-center text-lg font-mono tracking-widest border-slate-200 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-400"
                    autoComplete="one-time-code"
                    maxLength={useBackupCode ? 8 : 6}
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading || !code.trim()}
                className="w-full h-11 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <>
                    <Spinner className="h-4 w-4 mr-2" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4 mr-2" />
                    Verify
                  </>
                )}
              </Button>

              <div className="text-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setUseBackupCode(!useBackupCode);
                    setCode('');
                    setError('');
                  }}
                  className="text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  {useBackupCode 
                    ? 'Use authenticator app instead'
                    : 'Use backup code instead'
                  }
                </Button>
              </div>
            </form>

            <div className="text-center pt-4 border-t border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Having trouble? Contact support for assistance.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}