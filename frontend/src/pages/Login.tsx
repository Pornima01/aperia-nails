import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Eye, EyeOff } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail]       = useState('admin@nailstudio.com');
  const [password, setPassword] = useState('admin123');
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    const res = await api.login(email, password);
    if (res.token) {
      login(res.token, res.user);
      navigate('/dashboard');
    } else {
      setError(res.error || 'Login failed');
    }
    setLoading(false);
  };

  const C = {
    lav50:  '#f5f3ff',
    lav100: '#ede9fe',
    lav200: '#ddd6fe',
    lav300: '#c4b5fd',
    lav400: '#a78bfa',
    lav600: '#7c3aed',
    text:   '#2d2640',
    muted:  '#9e95b8',
    butter: '#fef08a',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    border: `1.5px solid ${C.lav200}`,
    borderRadius: '12px',
    padding: '12px 16px',
    fontSize: '14px',
    background: C.lav50,
    color: C.text,
    outline: 'none',
    transition: 'border 0.18s, box-shadow 0.18s',
    boxSizing: 'border-box',
  };

  const focusInput = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.border = `1.5px solid ${C.lav400}`;
    e.currentTarget.style.boxShadow = `0 0 0 3px rgba(167,139,250,0.18)`;
  };
  const blurInput = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.border = `1.5px solid ${C.lav200}`;
    e.currentTarget.style.boxShadow = 'none';
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      background: `linear-gradient(135deg, ${C.lav50} 0%, #fdfcfa 50%, #fef9c3 100%)`,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Blobs */}
      <div style={{
        position: 'fixed', top: 0, right: 0,
        width: 380, height: 380, borderRadius: '50%',
        background: `radial-gradient(circle, ${C.lav300}, transparent)`,
        opacity: 0.22, transform: 'translate(30%, -30%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', bottom: 0, left: 0,
        width: 320, height: 320, borderRadius: '50%',
        background: `radial-gradient(circle, ${C.butter}, transparent)`,
        opacity: 0.18, transform: 'translate(-30%, 30%)',
        pointerEvents: 'none',
      }} />

      {/* Card */}
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: 440,
        background: 'rgba(255,255,255,0.95)',
        borderRadius: '24px',
        border: `1px solid ${C.lav100}`,
        boxShadow: '0 8px 40px rgba(139,92,246,0.13)',
        padding: '40px 36px',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            display: 'inline-flex',
            width: 64, height: 64,
            alignItems: 'center', justifyContent: 'center',
            borderRadius: 16,
            background: `linear-gradient(135deg, ${C.lav400}, ${C.lav600})`,
            boxShadow: '0 4px 18px rgba(139,92,246,0.32)',
            marginBottom: 14,
          }}>
            <Sparkles size={28} color="#fff" />
          </div>
          <h1 style={{
            fontSize: 28, fontWeight: 700, color: C.text,
            margin: '0 0 6px',
            fontFamily: '"DM Serif Display", Georgia, serif',
          }}>Welcome Back</h1>
          <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>
            Sign in to manage your studio
          </p>
        </div>

        {/* Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{
              display: 'block', fontSize: 11, fontWeight: 700,
              color: C.lav600, textTransform: 'uppercase',
              letterSpacing: '0.06em', marginBottom: 6,
            }}>Email</label>
            <input
              type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              placeholder="admin@nailstudio.com"
              style={inputStyle} onFocus={focusInput} onBlur={blurInput}
            />
          </div>

          <div>
            <label style={{
              display: 'block', fontSize: 11, fontWeight: 700,
              color: C.lav600, textTransform: 'uppercase',
              letterSpacing: '0.06em', marginBottom: 6,
            }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPass ? 'text' : 'password'} value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                placeholder="••••••••"
                style={{ ...inputStyle, paddingRight: 44 }}
                onFocus={focusInput} onBlur={blurInput}
              />
              <button
                type="button" onClick={() => setShowPass(!showPass)}
                style={{
                  position: 'absolute', right: 13, top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none', border: 'none',
                  cursor: 'pointer', color: C.lav300,
                  display: 'flex', alignItems: 'center',
                  padding: 0, transition: 'color 0.18s',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = C.lav600)}
                onMouseLeave={e => (e.currentTarget.style.color = C.lav300)}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div style={{
              fontSize: 13, textAlign: 'center',
              padding: '10px 16px', borderRadius: 12,
              background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444',
            }}>{error}</div>
          )}

          <button
            onClick={handleSubmit} disabled={loading}
            style={{
              width: '100%', padding: '14px', marginTop: 4,
              borderRadius: 12, border: 'none',
              fontSize: 14, fontWeight: 700, color: '#fff',
              cursor: loading ? 'not-allowed' : 'pointer',
              background: loading ? C.lav300 : `linear-gradient(135deg, ${C.lav400}, ${C.lav600})`,
              boxShadow: loading ? 'none' : '0 4px 16px rgba(139,92,246,0.35)',
              opacity: loading ? 0.75 : 1,
              transition: 'all 0.18s',
            }}
            onMouseEnter={e => {
              if (!loading) {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 6px 22px rgba(139,92,246,0.45)';
              }
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(139,92,246,0.35)';
            }}
          >
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>
        </div>

        <p style={{
          textAlign: 'center', fontSize: 12,
          color: C.lav300, marginTop: 20, marginBottom: 0,
        }}>
          Default: admin@nailstudio.com / admin123
        </p>
      </div>
    </div>
  );
}