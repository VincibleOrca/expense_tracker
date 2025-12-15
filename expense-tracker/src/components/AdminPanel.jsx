import React, { useState } from "react";
import { Card, Table, Button, Alert, Modal, Badge } from "react-bootstrap";
import { useAuth } from "../auth/AuthContext";
import { format } from "date-fns";

export default function AdminPanel() {
  const { user, getAllUsers, deleteUser } = useAuth();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [alert, setAlert] = useState({ show: false, message: '', variant: 'success' });

  // АДМИН ВИДИТ ВСЕХ ПОЛЬЗОВАТЕЛЕЙ
  const users = getAllUsers();

  // Если пользователь не админ - показываем ошибку
  if (user?.role !== 'admin') {
    return (
      <div className="container py-4">
        <Alert variant="danger">
          <Alert.Heading>Access Denied</Alert.Heading>
          <p>You need administrator privileges to access this page.</p>
        </Alert>
      </div>
    );
  }

  // Подготовка к удалению пользователя
  const handleDeleteClick = (userId, userName) => {
    if (userId === user.id) {
      setAlert({
        show: true,
        message: 'You cannot delete your own account!',
        variant: 'danger'
      });
      return;
    }

    setUserToDelete({ id: userId, name: userName });
    setShowDeleteModal(true);
  };

  // Удаление пользователя
  const confirmDelete = () => {
    if (userToDelete && deleteUser(userToDelete.id)) {
      setAlert({
        show: true,
        message: `User "${userToDelete.name}" has been deleted`,
        variant: 'success'
      });
    } else {
      setAlert({
        show: true,
        message: 'Failed to delete user',
        variant: 'danger'
      });
    }
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4">👑 Admin Panel</h2>

      {alert.show && (
        <Alert variant={alert.variant} onClose={() => setAlert({...alert, show: false})} dismissible>
          {alert.message}
        </Alert>
      )}

      {/* Статистика для админа */}
      <Card className="mb-4">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h5>System Overview</h5>
              <p className="text-muted mb-0">Total registered users: {users.length}</p>
            </div>
            <div>
              <Badge bg="danger" className="fs-6">
                Administrator
              </Badge>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Таблица всех пользователей */}
      <Card>
        <Card.Header>
          <Card.Title>All Registered Users</Card.Title>
        </Card.Header>
        <Card.Body>
          {users.length === 0 ? (
            <p className="text-center text-muted">No users found</p>
          ) : (
            <Table hover responsive>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Expenses</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td><code>{u.id}</code></td>
                    <td>
                      {u.name}
                      {u.id === user.id && (
                        <Badge bg="info" className="ms-2">You</Badge>
                      )}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <Badge bg={u.role === 'admin' ? 'danger' : 'primary'}>
                        {u.role}
                      </Badge>
                    </td>
                    <td>{format(new Date(u.createdAt), 'MMM dd, yyyy')}</td>
                    <td>
                      <Badge bg="secondary">{u.expensesCount}</Badge>
                    </td>
                    <td>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDeleteClick(u.id, u.name)}
                        disabled={u.id === user.id || u.role === 'admin'}
                        title={
                          u.id === user.id
                            ? "Cannot delete yourself"
                            : u.role === 'admin'
                            ? "Cannot delete other admins"
                            : "Delete user"
                        }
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
          <small>
            <strong>Note:</strong> You can only delete regular users. Admin accounts are protected.
          </small>
        </Card.Footer>
      </Card>

      {/* Модальное окно подтверждения удаления */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="warning">
            <strong>Warning:</strong> This action cannot be undone!
          </Alert>
          <p>
            Are you sure you want to delete user <strong>{userToDelete?.name}</strong>?
          </p>
          <p className="text-danger">
            This will permanently delete:
          </p>
          <ul>
            <li>User account</li>
            <li>All their expenses</li>
            <li>All their data</li>
          </ul>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Delete Permanently
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}