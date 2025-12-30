import React, { useState } from 'react';
import { Trophy, Mail, Lock, User, ArrowRight, Shield, Star, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (!formData.username || !formData.email || !formData.full_name) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:4000/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          full_name: formData.full_name,
          phone: formData.phone || null,
          role: 'admin',
          is_active: true
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Success - redirect to login
        alert('Account created successfully! 🎉 Please login.');
        navigate('/login');
      } else {
        setError(data.error || 'Registration failed. Please try again.');
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div style={styles.container}>
      <div style={styles.backgroundPattern}></div>
      <div style={styles.floatingBall1}></div>
      <div style={styles.floatingBall2}></div>
      <div style={styles.floatingBall3}></div>

      <div style={styles.wrapper}>
        <div style={styles.header}>
          <div style={styles.logoContainer}>
            <Trophy style={styles.logoIcon} />
            <div style={styles.logoGlow}></div>
          </div>
          <h1 style={styles.title}>Football Stats</h1>
          <p style={styles.subtitle}>Create your account</p>
        </div>

        <div style={styles.card}>
          <div style={styles.cardGlow}></div>
          
          <div style={styles.formContainer}>
            {error && (
              <div style={styles.errorBox}>
                <AlertCircle style={styles.errorIcon} />
                <span>{error}</span>
              </div>
            )}

            <div style={styles.formGroup}>
              <label style={styles.label}>Username *</label>
              <div style={styles.inputWrapper}>
                <User style={styles.inputIcon} />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  style={styles.input}
                  placeholder="Enter username"
                  required
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Full Name *</label>
              <div style={styles.inputWrapper}>
                <User style={styles.inputIcon} />
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  style={styles.input}
                  placeholder="Enter full name"
                  required
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Email Address *</label>
              <div style={styles.inputWrapper}>
                <Mail style={styles.inputIcon} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  style={styles.input}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Phone (Optional)</label>
              <div style={styles.inputWrapper}>
                <User style={styles.inputIcon} />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  style={styles.input}
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Password *</label>
              <div style={styles.inputWrapper}>
                <Lock style={styles.inputIcon} />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  style={styles.input}
                  placeholder="Create password (min. 6 characters)"
                  required
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Confirm Password *</label>
              <div style={styles.inputWrapper}>
                <Lock style={styles.inputIcon} />
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  style={styles.input}
                  placeholder="Confirm your password"
                  required
                />
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 15px 40px rgba(34, 197, 94, 0.5)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(34, 197, 94, 0.4)';
              }}
              style={{
                ...styles.submitButton,
                ...(loading ? styles.submitButtonDisabled : {})
              }}
            >
              {loading ? (
                <>
                  <div style={styles.spinner}></div>
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight style={styles.buttonIcon} />
                </>
              )}
            </button>
          </div>

          <div style={styles.signupSection}>
            <p style={styles.signupText}>
              Already have an account?{' '}
              <Link 
                to="/login"
                style={styles.signupLink}
                onMouseEnter={(e) => e.target.style.color = '#16a34a'}
                onMouseLeave={(e) => e.target.style.color = '#22c55e'}
              >
                Sign in
              </Link>
            </p>
          </div>

          <div style={styles.demoNotice}>
            <Shield style={styles.demoIcon} />
            <p style={styles.demoText}>Your data is secure and encrypted</p>
          </div>
        </div>

        <div style={styles.features}>
          <div style={styles.feature}>
            <Star style={styles.featureIcon} />
            <span style={styles.featureText}>Live Stats</span>
          </div>
          <div style={styles.feature}>
            <Trophy style={styles.featureIcon} />
            <span style={styles.featureText}>Real-time Updates</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes gradientMove {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-20px) translateX(10px); }
        }

        @keyframes float2 {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(20px) translateX(-10px); }
        }

        @keyframes float3 {
          0%, 100% { transform: translateY(0px) translateX(0px) scale(1); }
          50% { transform: translateY(-15px) translateX(15px) scale(1.1); }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1) rotate(-5deg); }
          50% { transform: scale(1.05) rotate(-5deg); }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.3); }
          50% { box-shadow: 0 0 40px rgba(34, 197, 94, 0.6); }
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 25%, #0a5f38 50%, #064e3b 75%, #0f172a 100%)',
    backgroundSize: '400% 400%',
    animation: 'gradientMove 15s ease infinite',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },

  backgroundPattern: {
    position: 'absolute',
    inset: 0,
    backgroundImage: `
      repeating-linear-gradient(0deg, rgba(34, 197, 94, 0.03) 0px, transparent 1px, transparent 40px, rgba(34, 197, 94, 0.03) 41px),
      repeating-linear-gradient(90deg, rgba(34, 197, 94, 0.03) 0px, transparent 1px, transparent 40px, rgba(34, 197, 94, 0.03) 41px)
    `,
    opacity: 0.4
  },

  floatingBall1: {
    position: 'absolute',
    top: '10%',
    left: '10%',
    width: '300px',
    height: '300px',
    background: 'radial-gradient(circle, rgba(34, 197, 94, 0.15) 0%, transparent 70%)',
    borderRadius: '50%',
    animation: 'float 8s ease-in-out infinite',
    pointerEvents: 'none'
  },

  floatingBall2: {
    position: 'absolute',
    bottom: '15%',
    right: '15%',
    width: '250px',
    height: '250px',
    background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)',
    borderRadius: '50%',
    animation: 'float2 10s ease-in-out infinite',
    pointerEvents: 'none'
  },

  floatingBall3: {
    position: 'absolute',
    top: '50%',
    right: '5%',
    width: '200px',
    height: '200px',
    background: 'radial-gradient(circle, rgba(168, 85, 247, 0.12) 0%, transparent 70%)',
    borderRadius: '50%',
    animation: 'float3 12s ease-in-out infinite',
    pointerEvents: 'none'
  },

  wrapper: {
    maxWidth: '450px',
    width: '100%',
    position: 'relative',
    zIndex: 10,
    animation: 'fadeInUp 0.8s ease-out'
  },

  header: {
    textAlign: 'center',
    marginBottom: '40px'
  },

  logoContainer: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '90px',
    height: '90px',
    background: 'linear-gradient(135deg, #22c55e, #16a34a)',
    borderRadius: '24px',
    marginBottom: '24px',
    boxShadow: '0 20px 40px rgba(34, 197, 94, 0.4)',
    animation: 'pulse 3s ease-in-out infinite',
    position: 'relative',
    transform: 'rotate(-5deg)',
    transition: 'all 0.4s ease'
  },

  logoIcon: {
    width: '50px',
    height: '50px',
    color: 'white',
    filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.3))',
    position: 'relative',
    zIndex: 2
  },

  logoGlow: {
    position: 'absolute',
    inset: '-10px',
    background: 'radial-gradient(circle, rgba(34, 197, 94, 0.3), transparent 70%)',
    borderRadius: '50%',
    animation: 'glow 2s ease-in-out infinite'
  },

  title: {
    fontSize: '3rem',
    fontWeight: '900',
    color: 'white',
    marginBottom: '12px',
    textShadow: '0 4px 12px rgba(0,0,0,0.3), 0 0 30px rgba(34, 197, 94, 0.3)',
    letterSpacing: '-1px',
    animation: 'slideIn 0.8s ease-out 0.2s backwards'
  },

  subtitle: {
    fontSize: '1.125rem',
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '400',
    animation: 'slideIn 0.8s ease-out 0.3s backwards'
  },

  card: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(20px)',
    borderRadius: '28px',
    padding: '48px 40px',
    boxShadow: '0 30px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)',
    position: 'relative',
    overflow: 'hidden',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    animation: 'fadeInUp 0.8s ease-out 0.4s backwards'
  },

  cardGlow: {
    position: 'absolute',
    top: 0,
    left: '-100%',
    width: '100%',
    height: '100%',
    background: 'linear-gradient(90deg, transparent, rgba(34, 197, 94, 0.1), transparent)',
    transition: 'left 0.6s ease'
  },

  formContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },

  formGroup: {
    animation: 'slideIn 0.6s ease-out'
  },

  label: {
    display: 'block',
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '10px',
    letterSpacing: '0.3px'
  },

  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },

  inputIcon: {
    position: 'absolute',
    left: '16px',
    width: '20px',
    height: '20px',
    color: '#9ca3af',
    transition: 'all 0.3s ease',
    pointerEvents: 'none',
    zIndex: 2
  },

  input: {
    width: '100%',
    padding: '14px 16px 14px 48px',
    fontSize: '1rem',
    color: '#1f2937',
    background: 'white',
    border: '2px solid #e5e7eb',
    borderRadius: '14px',
    outline: 'none',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit'
  },

  errorBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    background: '#fee2e2',
    border: '1px solid #fecaca',
    borderRadius: '12px',
    color: '#dc2626',
    fontSize: '0.9rem',
    animation: 'slideIn 0.3s ease-out'
  },

  errorIcon: {
    width: '18px',
    height: '18px',
    flexShrink: 0
  },

  submitButton: {
    width: '100%',
    padding: '16px 32px',
    fontSize: '1.05rem',
    fontWeight: '600',
    color: 'white',
    background: 'linear-gradient(135deg, #22c55e, #16a34a)',
    border: 'none',
    borderRadius: '14px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    transition: 'all 0.4s ease',
    boxShadow: '0 10px 30px rgba(34, 197, 94, 0.4)',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: 'inherit',
    marginTop: '8px'
  },

  submitButtonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed'
  },

  buttonIcon: {
    width: '20px',
    height: '20px',
    transition: 'transform 0.3s ease'
  },

  spinner: {
    width: '20px',
    height: '20px',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderTop: '2px solid white',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite'
  },

  signupSection: {
    textAlign: 'center',
    marginTop: '32px',
    paddingTop: '32px',
    borderTop: '1px solid #e5e7eb'
  },

  signupText: {
    fontSize: '0.95rem',
    color: '#6b7280'
  },

  signupLink: {
    color: '#22c55e',
    textDecoration: 'none',
    fontWeight: '600',
    marginLeft: '4px',
    transition: 'all 0.3s ease'
  },

  demoNotice: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid #e5e7eb'
  },

  demoIcon: {
    width: '16px',
    height: '16px',
    color: '#22c55e'
  },

  demoText: {
    fontSize: '0.85rem',
    color: '#9ca3af',
    fontStyle: 'italic'
  },

  features: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '32px',
    marginTop: '32px',
    animation: 'fadeInUp 0.8s ease-out 0.6s backwards'
  },

  feature: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 20px',
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.2)'
  },

  featureIcon: {
    width: '18px',
    height: '18px',
    color: '#22c55e'
  },

  featureText: {
    fontSize: '0.9rem',
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500'
  }
};

export default Signup;