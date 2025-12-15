import React, { useState } from "react";
import { Card, Button, Table, Form, Modal, Row, Col } from "react-bootstrap";
import { useAuth } from "../auth/AuthContext";
import { format } from "date-fns";

export default function Dashboard() {
  const { user, getUserExpenses, addExpense, deleteExpense, getMonthlyTotal } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [newExpense, setNewExpense] = useState({
    amount: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd')
  });

  // ПОЛЬЗОВАТЕЛЬ ВИДИТ ТОЛЬКО СВОИ РАСХОДЫ
  const userExpenses = getUserExpenses();

  // Рассчитываем статистику ТОЛЬКО для текущего пользователя
  const monthlyTotal = getMonthlyTotal();
  const totalExpenses = userExpenses.length;
  const totalAmount = userExpenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);

  // Добавление расхода
  const handleAddExpense = (e) => {
    e.preventDefault();
    if (newExpense.amount && newExpense.description) {
      addExpense(newExpense);
      setNewExpense({ amount: '', description: '', date: format(new Date(), 'yyyy-MM-dd') });
      setShowModal(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Welcome, {user.name}!</h2>
        <div>
          {/* Ссылка на админ-панель только для администратора */}
          {user.role === 'admin' && (
            <Button variant="dark" href="/admin" className="me-2">
              Admin Panel
            </Button>
          )}
          <Button variant="primary" onClick={() => setShowModal(true)}>
            + Add Expense
          </Button>
        </div>
      </div>

      {/* Статистика ТОЛЬКО для текущего пользователя */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Monthly Total</Card.Title>
              <Card.Text className="h3 text-primary">
                ${monthlyTotal.toFixed(2)}
              </Card.Text>
              <small className="text-muted">This month's spending</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Total Expenses</Card.Title>
              <Card.Text className="h3">{totalExpenses}</Card.Text>
              <small className="text-muted">All your expenses</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Account Type</Card.Title>
              <Card.Text className="h3">
                <span className={user.role === 'admin' ? 'text-danger' : 'text-success'}>
                  {user.role}
                </span>
              </Card.Text>
              <small className="text-muted">
                {user.role === 'admin' ? 'Administrator' : 'Regular User'}
              </small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Таблица расходов ТОЛЬКО текущего пользователя */}
      <Card>
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <Card.Title>Your Expenses</Card.Title>
            <span className="badge bg-primary">
              {userExpenses.length} items
            </span>
          </div>
        </Card.Header>
        <Card.Body>
          {userExpenses.length === 0 ? (
            <div className="text-center py-4 text-muted">
              <p className="h5">No expenses yet</p>
              <p>Add your first expense using the button above</p>
            </div>
          ) : (
            <Table hover responsive>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {userExpenses.slice().reverse().map(exp => (
                  <tr key={exp.id}>
                    <td>{exp.date}</td>
                    <td>{exp.description}</td>
                    <td className="text-danger fw-bold">
                      ${parseFloat(exp.amount).toFixed(2)}
                    </td>
                    <td>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => {
                          if (window.confirm('Delete this expense?')) {
                            deleteExpense(exp.id);
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
        <Card.Footer className="text-muted">
          Showing only your expenses. Total: ${totalAmount.toFixed(2)}
        </Card.Footer>
      </Card>

      {/* Модальное окно для добавления расхода */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Expense</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddExpense}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Amount ($)</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                min="0"
                value={newExpense.amount}
                onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                placeholder="0.00"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                type="text"
                value={newExpense.description}
                onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                placeholder="What was this expense for?"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Date</Form.Label>
              <Form.Control
                type="date"
                value={newExpense.date}
                onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Expense
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}