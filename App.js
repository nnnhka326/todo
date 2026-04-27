import React, { useState, useEffect } from 'react';

const API_URL = 'https://jsonplaceholder.typicode.com/todos';

function App() {
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [currentFilter, setCurrentFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  useEffect(() => {
    loadTodos();
  }, []);

 
  const loadTodos = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}?_limit=10`);
      if (!response.ok) throw new Error('Ошибка загрузки');
      const data = await response.json();
      setTodos(data);
    } catch (err) {
      setError('Не удалось загрузить задачи');
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async () => {
    const title = inputValue.trim();
    if (!title) {
      alert('Введите задачу!');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title,
          completed: false,
          userId: 1,
        }),
      });

      if (!response.ok) throw new Error('Ошибка добавления');
      const newTodo = await response.json();

      setTodos([{ ...newTodo, id: Date.now() }, ...todos]);
      setInputValue('');
    } catch (err) {
      alert('Ошибка при добавлении');
    }
  };


  const toggleTodo = async (id, completed) => {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed: !completed }),
      });

      setTodos(
        todos.map((todo) =>
          todo.id === id ? { ...todo, completed: !completed } : todo
        )
      );
    } catch (err) {
      alert('Ошибка при обновлении');
    }
  };


  const deleteTodo = async (id) => {
    if (!window.confirm('Удалить задачу?')) return;

    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      setTodos(todos.filter((todo) => todo.id !== id));
    } catch (err) {
      alert('Ошибка при удалении');
    }
  };


  const getFilteredTodos = () => {
    switch (currentFilter) {
      case 'active':
        return todos.filter((todo) => !todo.completed);
      case 'completed':
        return todos.filter((todo) => todo.completed);
      default:
        return todos;
    }
  };

  const filteredTodos = getFilteredTodos();
  const stats = {
    total: todos.length,
    active: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
  };

  return (
    <div style={styles.app}>
      <div style={styles.container}>
   
        <div style={styles.header}>
          <div style={styles.headerIcon}></div>
          <h1 style={styles.title}>ToDo List</h1>
          <p style={styles.subtitle}></p>
        </div>

        
        <div style={styles.addSection}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTodo()}
            style={styles.input}
          />
          <button onClick={addTodo} style={styles.addButton}>
            +
          </button>
        </div>

       
        

    
        <div style={styles.filters}>
          <button
            style={{
              ...styles.filterButton,
              ...(currentFilter === 'all' ? styles.activeFilter : {}),
            }}
            onClick={() => setCurrentFilter('all')}
          >
            Все
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(currentFilter === 'active' ? styles.activeFilter : {}),
            }}
            onClick={() => setCurrentFilter('active')}
          >
            Активные
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(currentFilter === 'completed' ? styles.activeFilter : {}),
            }}
            onClick={() => setCurrentFilter('completed')}
          >
            Выполненные
          </button>
        </div>

        
        <div style={styles.todoList}>
          {loading && (
            <div style={styles.message}>
              <div style={styles.spinner}></div>
              <p>Загрузка задач...</p>
            </div>
          )}

          {error && (
            <div style={styles.message}>
              <p>x {error}</p>
              <button onClick={loadTodos} style={styles.retryButton}>
                Повторить
              </button>
            </div>
          )}

          {!loading && !error && filteredTodos.length === 0 && (
            <div style={styles.message}>
              <p>
                {currentFilter === 'active' && ' Нет активных задач!'}
                {currentFilter === 'completed' && ' Нет выполненных задач!'}
                {currentFilter === 'all' && ' Добавьте первую задачу!'}
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            filteredTodos.map((todo) => (
              <div key={todo.id} style={styles.todoItem}>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id, todo.completed)}
                  style={styles.checkbox}
                />
                <span
                  style={{
                    ...styles.todoText,
                    ...(todo.completed ? styles.completedText : {}),
                  }}
                >
                  {todo.title}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  style={styles.deleteButton}
                >
                  Удалить
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}


const styles = {
  app: {
    fontFamily: 'Arial, sans-serif',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #cd069b 0%, #cd069b  100%)',
    padding: '20px',
  },
  container: {
    maxWidth: '700px',
    margin: '0 auto',
    backgroundColor: 'white',
    borderRadius: '20px',
    boxShadow: '0 20px 60px rgba(135, 8, 114, 0.3)',
    padding: '30px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
  },
  headerIcon: {
    fontSize: '50px',
    marginBottom: '10px',
  },
  title: {
    color: '#ff00ee',
    marginBottom: '10px',
    fontSize: '2.5em',
  },
  subtitle: {
    color: '#000000',
    fontSize: '0.9em',
  },
  addSection: {
    display: 'flex',
    gap: '10px',
    marginBottom: '30px',
  },
  input: {
    flex: 1,
    padding: '12px',
    border: '2px solid #be80af',
    borderRadius: '10px',
    fontSize: '16px',
    outline: 'none',
  },
  addButton: {
    padding: '12px 24px',
    backgroundColor: '#ff00aa',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
  },
  stats: {
    display: 'flex',
    gap: '15px',
    marginBottom: '30px',
  },
  statCard: {
    flex: 1,
    textAlign: 'center',
    padding: '15px',
    backgroundColor: '#f5f5f5',
    borderRadius: '10px',
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: '5px 0',
  },
  statLabel: {
    color: '#666',
    fontSize: '12px',
  },
  filters: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    justifyContent: 'center',
  },
  filterButton: {
    padding: '8px 20px',
    backgroundColor: '#f0f0f0',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  activeFilter: {
    backgroundColor: '#ff00d0',
    color: 'white',
  },
  todoList: {
    maxHeight: '400px',
    overflowY: 'auto',
  },
  todoItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px',
    backgroundColor: '#f9f9f9',
    borderRadius: '10px',
    marginBottom: '10px',
    transition: 'all 0.3s ease',
  },
  checkbox: {
    width: '20px',
    height: '20px',
    cursor: 'pointer',
  },
  todoText: {
    flex: 1,
    fontSize: '16px',
  },
  completedText: {
    textDecoration: 'line-through',
    color: '#999',
  },
  deleteButton: {
    padding: '5px 10px',
    backgroundColor: '#ff009d',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
  },
  message: {
    textAlign: 'center',
    padding: '40px',
    color: '#999',
  },
  spinner: {
    width: '40px',
    height: '40px',
    margin: '0 auto',
    border: '3px solid #f3f3f3',
    borderTop: '3px solid #ff00aa',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  retryButton: {
    marginTop: '10px',
    padding: '8px 20px',
    backgroundColor: '#ff00c3',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
  },
};


const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);

export default App;