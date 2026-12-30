import { useCallback, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContextLogic';
import { authService } from '../services/authService';

export function useLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleEmailChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    setError(null);
  }, []);

  const handlePasswordChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
    setError(null);
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (!email.trim() || !password.trim()) {
        setError('Email and password are required.');
        return;
      }

      setSubmitting(true);
      setError(null);

      try {
        const user = await authService.login({
          email: email.trim(),
          password,
        });
        login(user);
        navigate('/', { replace: true });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to sign in. Please try again.'
        );
      } finally {
        setSubmitting(false);
      }
    },
    [email, password, login, navigate]
  );

  return {
    email,
    password,
    error,
    submitting,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
  };
}

