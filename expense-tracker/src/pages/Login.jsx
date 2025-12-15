import React, { useState } from "react";
import { Form, Button, Alert, Card, Container } from "react-bootstrap";
import { useAuth } from "../auth/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    // Проверяем заполненность полей
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    // Пытаемся войти
    const result = login(email, password);

    if (result.success) {
      navigate('/'); // Успех - на главную
    } else {
      setError(result.message);
    }
  };

  // Быстрый вход демо пользователей
  const handleDemo = (type) => {
    if (type === 'admin') {
      setEmail('admin@expense.com');
      setPassword('admin123');
    } else {
      setEmail('user@expense.com');
      setPassword('user123');
    }
  };

  return (
    <Container className="min-vh-100 d-flex align-items-center">
      <Card className="w-100 max-w-400 mx-auto p-4">
        <h2 className="text-center mb-4">Expense Tracker</h2>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </Form.Group>

          <Button type="submit" variant="primary" className="w-100 mb-3">
            Login
          </Button>

          <div className="d-flex gap-2 mb-3">
            <Button
              variant="outline-secondary"
              className="w-50"
              onClick={() => handleDemo('user')}
            >
              Demo User
            </Button>
            <Button
              variant="outline-dark"
              className="w-50"
              onClick={() => handleDemo('admin')}
            >
              Demo Admin
            </Button>
          </div>

          <div className="text-center">
            <small>
              Need an account? <Link to="/register">Register</Link>
            </small>
          </div>
        </Form>
      </Card>
    </Container>
  );
}