import React, { createContext, useState, useContext, useEffect } from 'react';
import { format } from 'date-fns';

// Создаем контекст для управления авторизацией
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // Состояния для данных приложения
  const [user, setUser] = useState(null); // Текущий пользователь
  const [expenses, setExpenses] = useState([]); // Все расходы
  const [users, setUsers] = useState([]); // Все пользователи

  // При загрузке приложения получаем данные из localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('expenseUser');
    const savedExpenses = localStorage.getItem('expenses');
    const savedUsers = localStorage.getItem('expenseUsers');

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses));

    // Если нет сохраненных пользователей, создаем демо-админа
    if (!savedUsers) {
      const adminUser = {
        id: 1,
        email: 'admin@expense.com',
        password: 'admin123',
        role: 'admin',
        name: 'Admin',
        createdAt: new Date().toISOString()
      };
      const initialUsers = [adminUser];
      setUsers(initialUsers);
      localStorage.setItem('expenseUsers', JSON.stringify(initialUsers));
    } else {
      setUsers(JSON.parse(savedUsers));
    }
  }, []);

  // Функция регистрации нового пользователя
  const register = (name, email, password) => {
    // Проверяем, есть ли уже пользователь с таким email
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return { success: false, message: 'Email already registered' };
    }

    // Создаем нового пользователя (ВСЕГДА с ролью 'user')
    const newUser = {
      id: Date.now(), // Уникальный ID на основе времени
      email,
      password, // Внимание: в реальном приложении нужно хешировать пароль!
      role: 'user', // НЕ МОЖНО зарегистрироваться как админ
      name,
      createdAt: new Date().toISOString()
    };

    // Добавляем пользователя и сохраняем
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('expenseUsers', JSON.stringify(updatedUsers));

    // Автоматически входим под новым пользователем
    const userData = { ...newUser, password: undefined };
    setUser(userData);
    localStorage.setItem('expenseUser', JSON.stringify(userData));

    return { success: true, user: userData };
  };

  // Функция входа в систему
  const login = (email, password) => {
    // Ищем пользователя по email и паролю
    const foundUser = users.find(u => u.email === email && u.password === password);

    if (foundUser) {
      // Создаем копию без пароля для безопасности
      const userData = { ...foundUser, password: undefined };
      setUser(userData);
      localStorage.setItem('expenseUser', JSON.stringify(userData));
      return { success: true, user: userData };
    }

    return { success: false, message: 'Invalid email or password' };
  };

  // Выход из системы
  const logout = () => {
    setUser(null);
    localStorage.removeItem('expenseUser');
  };

  // Добавление нового расхода
  const addExpense = (expense) => {
    const newExpense = {
      ...expense,
      id: Date.now(),
      userId: user.id, // Привязываем к текущему пользователю
      date: format(new Date(expense.date), 'yyyy-MM-dd'),
      createdAt: new Date().toISOString()
    };

    const updatedExpenses = [...expenses, newExpense];
    setExpenses(updatedExpenses);
    localStorage.setItem('expenses', JSON.stringify(updatedExpenses));
  };

  // Удаление расхода
  const deleteExpense = (id) => {
    const updatedExpenses = expenses.filter(exp => exp.id !== id);
    setExpenses(updatedExpenses);
    localStorage.setItem('expenses', JSON.stringify(updatedExpenses));
  };

  // ПОЛЬЗОВАТЕЛЬ ВИДИТ ТОЛЬКО СВОИ РАСХОДЫ
  const getUserExpenses = () => {
    return expenses.filter(exp => exp.userId === user.id);
  };

  // АДМИН ВИДИТ ВСЕХ ПОЛЬЗОВАТЕЛЕЙ
  const getAllUsers = () => {
    // Возвращаем всех пользователей, но только если текущий пользователь - админ
    if (user?.role === 'admin') {
      // Убираем пароли из данных пользователей для безопасности
      return users.map(u => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        createdAt: u.createdAt,
        expensesCount: expenses.filter(exp => exp.userId === u.id).length // Количество расходов
      }));
    }
    return []; // Обычные пользователи не видят других пользователей
  };

  // УДАЛЕНИЕ ПОЛЬЗОВАТЕЛЯ (только для админа)
  const deleteUser = (userId) => {
    // Проверяем права и что пользователь не удаляет себя
    if (user?.role !== 'admin' || userId === user.id) {
      return false;
    }

    // Удаляем пользователя
    const updatedUsers = users.filter(u => u.id !== userId);
    setUsers(updatedUsers);
    localStorage.setItem('expenseUsers', JSON.stringify(updatedUsers));

    // Удаляем все расходы этого пользователя
    const updatedExpenses = expenses.filter(exp => exp.userId !== userId);
    setExpenses(updatedExpenses);
    localStorage.setItem('expenses', JSON.stringify(updatedExpenses));

    return true;
  };

  // Рассчитываем общую сумму за текущий месяц
  const getMonthlyTotal = () => {
    const userExpenses = getUserExpenses();
    const currentMonth = format(new Date(), 'yyyy-MM');
    return userExpenses
      .filter(exp => exp.date.startsWith(currentMonth))
      .reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
  };

  // Предоставляем все функции и данные через контекст
  return (
    <AuthContext.Provider value={{
      user,
      register,
      login,
      logout,
      addExpense,
      deleteExpense,
      getUserExpenses,
      getAllUsers,
      deleteUser,
      getMonthlyTotal
    }}>
      {children}
    </AuthContext.Provider>
  );
};