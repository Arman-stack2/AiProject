import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Mail, Lock, Eye, EyeOff, ArrowRight, Chrome } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import FloatingScene from '@/components/3d/FloatingScene';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex bg-background relative overflow-hidden">
      {/* 3D Background */}
      <FloatingScene variant="full" />

      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-md"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center glow-primary">
              <Wallet className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-heading text-3xl font-bold text-foreground">BudgetAI</span>
          </div>
          <h1 className="text-4xl font-heading font-bold text-foreground mb-4 leading-tight">
            Your AI-Powered{' '}
            <span className="text-gradient">Financial Companion</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Track spending, set smart budgets, and get personalized AI advice — all in one beautiful dashboard.
          </p>
          <div className="space-y-4">
            {[
              { title: 'Smart Tracking', desc: 'Auto-categorize expenses with AI' },
              { title: 'Budget Health', desc: 'Real-time alerts when you overspend' },
              { title: 'AI Advisor', desc: 'Personalized tips to save more' },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.15 }}
                className="flex items-center gap-3"
              >
                <div className="w-2 h-2 rounded-full bg-primary glow-primary" />
                <div>
                  <span className="text-sm font-semibold text-foreground">{feature.title}</span>
                  <span className="text-sm text-muted-foreground ml-2">— {feature.desc}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Wallet className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-heading text-2xl font-bold">BudgetAI</span>
          </div>

          <div className="glass-card p-8 backdrop-blur-2xl border-border/30">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-heading font-bold text-foreground">
                {isLogin ? 'Welcome back' : 'Create account'}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {isLogin ? 'Sign in to your account' : 'Start your financial journey'}
              </p>
            </div>

            {/* Google Sign In */}
            <Button
              variant="outline"
              className="w-full h-12 text-sm font-medium gap-3 mb-6 border-border/50 bg-secondary/30 hover:bg-secondary/50"
              onClick={() => navigate('/')}
            >
              <Chrome className="w-5 h-5" />
              Continue with Google
            </Button>

            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border/50" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-card px-3 text-muted-foreground">or continue with email</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="Full name"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="h-12 pl-4 bg-secondary/30 border-border/50 text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </motion.div>
              )}

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="h-12 pl-11 bg-secondary/30 border-border/50 text-foreground placeholder:text-muted-foreground"
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="h-12 pl-11 pr-11 bg-secondary/30 border-border/50 text-foreground placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {isLogin && (
                <div className="flex justify-end">
                  <button type="button" className="text-xs text-primary hover:text-primary/80 transition-colors">
                    Forgot password?
                  </button>
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-12 gradient-primary text-primary-foreground font-semibold text-sm gap-2 hover:opacity-90 transition-opacity"
              >
                {isLogin ? 'Sign In' : 'Create Account'}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-6">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-primary font-semibold hover:text-primary/80 transition-colors"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
