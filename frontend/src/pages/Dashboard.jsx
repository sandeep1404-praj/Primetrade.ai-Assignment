import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksAPI } from '../api/index.js';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '', status: 'pending' });
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(storedUser));
    loadTasks();
  }, [navigate]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const response = await tasksAPI.getAll();
      setTasks(response.tasks);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', status: 'pending' });
    setEditingTaskId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    try {
      if (!formData.title.trim()) {
        setMessage({ type: 'error', text: 'Title is required' });
        return;
      }

      if (editingTaskId) {
        await tasksAPI.update(editingTaskId, formData);
        setMessage({ type: 'success', text: 'Task updated successfully' });
      } else {
        await tasksAPI.create(formData.title, formData.description, formData.status);
        setMessage({ type: 'success', text: 'Task created successfully' });
      }

      resetForm();
      loadTasks();
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message;
      setMessage({ type: 'error', text: errorMsg });
    }
  };

  const handleEdit = (task) => {
    setEditingTaskId(task.id);
    setFormData({
      title: task.title,
      description: task.description || '',
      status: task.status,
    });
    setShowForm(true);
  };

  const handleDelete = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await tasksAPI.delete(taskId);
      setMessage({ type: 'success', text: 'Task deleted successfully' });
      loadTasks();
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message;
      setMessage({ type: 'error', text: errorMsg });
    }
  };

  const getStatusClass = (status) => {
    return `status-${status.replace('-', '')}`;
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading tasks...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="header">
        <div>
          <h1>Task Manager</h1>
        </div>
        <div className="user-info">
          {user && (
            <>
              <div>
                <div>{user.name}</div>
                <div style={{ fontSize: '0.85rem', color: '#666' }}>{user.email}</div>
                <div style={{ fontSize: '0.75rem', color: '#999' }}>Role: {user.role}</div>
              </div>
              <button className="button-secondary" onClick={() => setShowForm(!showForm)}>
                {showForm ? 'Close' : '+ New Task'}
              </button>
              <button className="button-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </div>

      <div className="container">
        {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        {showForm && (
          <div className="card">
            <h2>{editingTaskId ? 'Edit Task' : 'Create New Task'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  placeholder="Enter task title"
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Enter task description"
                  rows="4"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleFormChange}>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="flex">
                <button type="submit">{editingTaskId ? 'Update Task' : 'Create Task'}</button>
                <button type="button" className="button-secondary" onClick={resetForm}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <h2>Your Tasks ({tasks.length})</h2>
        {tasks.length === 0 ? (
          <div className="card">
            <p style={{ color: '#666', textAlign: 'center' }}>
              No tasks yet. Create one to get started!
            </p>
          </div>
        ) : (
          <div>
            {tasks.map((task) => (
              <div key={task.id} className="task-card">
                <h3>{task.title}</h3>
                <p>{task.description}</p>
                <div className="flex" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <span className={`task-status ${getStatusClass(task.status)}`}>
                      {task.status}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: '#999' }}>
                      Created: {new Date(task.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex">
                    <button
                      className="button-secondary"
                      onClick={() => handleEdit(task)}
                      style={{ padding: '5px 15px', fontSize: '0.9rem' }}
                    >
                      Edit
                    </button>
                    <button
                      className="button-secondary"
                      onClick={() => handleDelete(task.id)}
                      style={{
                        padding: '5px 15px',
                        fontSize: '0.9rem',
                        background: '#dc3545',
                      }}
                      onMouseEnter={(e) => (e.target.style.background = '#c82333')}
                      onMouseLeave={(e) => (e.target.style.background = '#dc3545')}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
