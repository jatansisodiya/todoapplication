import { useCallback, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContextLogic';
import { authService } from '../services/authService';

export function useRegister() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleFullNameChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setFullName(event.target.value);
    setError(null);
  }, []);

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

      if (!fullName.trim() || !email.trim() || !password.trim()) {
        setError('All fields are required.');
        return;
      }

      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }

      setSubmitting(true);
      setError(null);

      try {
        const user = await authService.register({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        });
        login(user);
        navigate('/', { replace: true });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to register. Please try again.'
        );
      } finally {
        setSubmitting(false);
      }
    },
    [fullName, email, password, login, navigate]
  );

  return {
    fullName,
    email,
    password,
    error,
    submitting,
    handleFullNameChange,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
  };
}

