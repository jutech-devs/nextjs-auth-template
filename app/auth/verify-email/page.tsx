'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, CheckCircle, AlertCircle, Send, ArrowLeft, RefreshCw } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../../components/ui/card';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import { Spinner } from '../../../components/ui/spinner';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const success = searchParams.get('success');
  const error = searchParams.get('error');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [email, setEmail] = useState('');
  const [showResendForm, setShowResendForm] = useState(false);

  useEffect(() => {
    if (success === 'true') {
      setMessage('Email verified successfully! You can now log in.');
    } else if (error) {
      switch (error) {
        case 'missing-token':
          setErrorMsg('Verification token is missing.');
          setShowResendForm(true);
          break;
        case 'invalid-token':
          setErrorMsg('Invalid or expired verification token.');
          setShowResendForm(true);
          break;
        case 'server-error':
          setErrorMsg('Server error occurred. Please try again.');
          setShowResendForm(true);
          break;
        default:
          setErrorMsg('An error occurred during verification.');
          setShowResendForm(true);
      }
    } else if (token) {
      verifyEmail(token);
    } else {
      setShowResendForm(true);
    }
  }, [token, success, error]);

  const verifyEmail = async (verificationToken: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: verificationToken }),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('Email verified successfully! You can now log in.');
      } else {
        setErrorMsg(data.message);
        setShowResendForm(true);
      }
    } catch (err) {
      setErrorMsg('An unexpected error occurred');
      setShowResendForm(true);
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setMessage('');

    try {
      const response = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('Verification email sent! Please check your inbox.');
        setEmail('');
      } else {
        setErrorMsg(data.message);
      }
    } catch (err) {
      setErrorMsg('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !showResendForm) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Card className="w-full max-w-md shadow-2xl border-0 bg-white/80 backdrop-blur-sm dark:bg-slate-900/80">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Spinner className="h-8 w-8 mb-4" />
            <p className="text-slate-600 dark:text-slate-400">Verifying your email...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm dark:bg-slate-900/80">
          <CardHeader className="space-y-1 text-center">
            <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 ${
              message ? 'bg-gradient-to-r from-green-600 to-blue-600' : 
              errorMsg ? 'bg-gradient-to-r from-red-600 to-orange-600' :
              'bg-gradient-to-r from-blue-600 to-purple-600'
            }`}>
              {message ? (
                <CheckCircle className="w-6 h-6 text-white" />
              ) : errorMsg ? (
                <AlertCircle className="w-6 h-6 text-white" />
              ) : (
                <Mail className="w-6 h-6 text-white" />
              )}
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-slate-100 dark:to-slate-400 bg-clip-text text-transparent">
              Email Verification
            </CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-400">
              {message ? 'Your email has been verified' :
               errorMsg ? 'Verification failed' :
               'Verify your email address'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {message && (
              <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                <AlertDescription className="text-green-700 dark:text-green-300">
                  {message}
                </AlertDescription>
              </Alert>
            )}

            {errorMsg && (
              <Alert variant="destructive" className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errorMsg}</AlertDescription>
              </Alert>
            )}

            {showResendForm && (
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                    Resend Verification Email
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Enter your email address to receive a new verification link
                  </p>
                </div>
                
                <form onSubmit={handleResendVerification} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Email address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 h-11 border-slate-200 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-400"
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    {loading ? (
                      <>
                        <Spinner className="h-4 w-4 mr-2" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Resend Verification Email
                      </>
                    )}
                  </Button>
                </form>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col space-y-2">
            {message ? (
              <Link href="/auth/login">
                <Button className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Go to Login
                </Button>
              </Link>
            ) : (
              <Link 
                href="/auth/login" 
                className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back to sign in
              </Link>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}