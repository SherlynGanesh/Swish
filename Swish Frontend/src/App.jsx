import { useState } from 'react';
import Register from './Register';
import Login from './Login';

function App() {
  const [page, setPage] = useState('login'); // 'login' | 'register'

  return page === 'login' ? (
    <Login onGoToRegister={() => setPage('register')} />
  ) : (
    <Register onGoToLogin={() => setPage('login')} />
  );
}

export default App;
