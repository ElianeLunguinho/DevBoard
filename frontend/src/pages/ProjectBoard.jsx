import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { projectsAPI, tasksAPI } from '../services/api';
import toast from 'react-hot-toast';
import { 
  FolderKanban, 
  Plus, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Calendar,
  User,
  Flag,
  MessageSquare,
  X,
  ChevronLeft,
  Users,
  BarChart3,
  Search
} from 'lucide-react';

const COLUMNS = [
  { id: 'backlog', title: 'Backlog', color: 'bg-gray-500' },
  { id: 'todo', title: 'A Fazer', color: 'bg-blue-500' },
  { id: 'in_progress', title: 'Em Progresso', color: 'bg-yellow-500' },
  { id: 'done', title: 'Concluído', color: 'bg-green-500' }
];

const PRIORITIES = [
  { id: 'low', label: 'Baixa', color: 'bg-gray-500' },
  { id: 'medium', label: 'Média', color: 'bg-blue-500' },
  { id: 'high', label: 'Alta', color: 'bg-orange-500' },
  { id: 'urgent', label: 'Urgente', color: 'bg-red-500' }
];

const ProjectBoard = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [draggedTask, setDraggedTask] = useState(null);
  
  // Task form
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    assignee: ''
  });

  useEffect(() => {
    fetchProject();
    fetchTasks();
  }, [id]);

  const fetchProject = async () => {
    try {
      const response = await projectsAPI.getById(id);
      setProject(response.data.project);
    } catch (error) {
      console.error('Error fetching project:', error);
      toast.error('Erro ao carregar projeto');
      navigate('/projects');
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await tasksAPI.getByProject(id);
      setTasks(response.data.tasks || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Erro ao carregar tarefas');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    
    if (!taskForm.title.trim()) {
      toast.error('Título da tarefa é obrigatório');
      return;
    }

    try {
      if (editingTask) {
        await tasksAPI.update(editingTask._id, taskForm);
        toast.success('Tarefa atualizada com sucesso!');
      } else {
        await tasksAPI.create(id, taskForm);
        toast.success('Tarefa criada com sucesso!');
      }
      
      setShowTaskModal(false);
      setEditingTask(null);
      setTaskForm({ title: '', description: '', priority: 'medium', dueDate: '', assignee: '' });
      fetchTasks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao salvar tarefa');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Tem certeza que deseja excluir esta tarefa?')) return;
    
    try {
      await tasksAPI.delete(taskId);
      toast.success('Tarefa excluída');
      fetchTasks();
    } catch (error) {
      toast.error('Erro ao excluir tarefa');
    }
  };

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, columnId) => {
    e.preventDefault();
    
    if (!draggedTask || draggedTask.status === columnId) {
      setDraggedTask(null);
      return;
    }

    try {
      await tasksAPI.updateStatus(draggedTask._id, { status: columnId });
      toast.success('Status atualizado!');
      fetchTasks();
    } catch (error) {
      toast.error('Erro ao atualizar status');
    }
    
    setDraggedTask(null);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
      assignee: task.assignee?._id || ''
    });
    setShowTaskModal(true);
  };

  const getTasksByStatus = (status) => {
    return tasks.filter(task => 
      task.status === status && 
      task.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const getColumnProgress = (status) => {
    const columnTasks = tasks.filter(t => t.status === status);
    const total = tasks.length;
    return total > 0 ? Math.round((columnTasks.length / total) * 100) : 0;
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <Navbar />
      
      <main className="pt-20 pb-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-full mx-auto">
          {/* Project Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <Link
                to="/projects"
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700"
              >
                <ChevronLeft size={20} className="text-gray-600 dark:text-gray-400" />
              </Link>
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: project?.color || '#6366f1' }}
              >
                <FolderKanban className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  {project?.name}
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {tasks.length} tarefas
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Buscar tarefas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input pl-10 py-2 w-64"
                />
              </div>
              
              {/* Members */}
              <button
                onClick={() => setShowMembersModal(true)}
                className="btn btn-secondary"
              >
                <Users size={18} />
                <span className="hidden sm:inline">Membros</span>
              </button>
              
              {/* Analytics */}
              <Link
                to={`/projects/${id}/analytics`}
                className="btn btn-secondary"
              >
                <BarChart3 size={18} />
                <span className="hidden sm:inline">Análises</span>
              </Link>
              
              {/* Add Task */}
              <button
                onClick={() => {
                  setEditingTask(null);
                  setTaskForm({ title: '', description: '', priority: 'medium', dueDate: '', assignee: '' });
                  setShowTaskModal(true);
                }}
                className="btn btn-primary"
              >
                <Plus size={18} />
                <span className="hidden sm:inline">Nova Tarefa</span>
              </button>
            </div>
          </div>

          {/* Kanban Board */}
          <div className="flex gap-4 overflow-x-auto pb-4">
            {COLUMNS.map((column) => (
              <div
                key={column.id}
                className="flex-shrink-0 w-80"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.id)}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between mb-3 px-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${column.color}`} />
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {column.title}
                    </h3>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      ({getTasksByStatus(column.id).length})
                    </span>
                  </div>
                </div>

                {/* Column Content */}
                <div className="bg-gray-100 dark:bg-dark-800 rounded-xl p-3 min-h-[calc(100vh-280px)] max-h-[calc(100vh-280px)] overflow-y-auto">
                  {getTasksByStatus(column.id).map((task) => (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task)}
                      className="card p-4 mb-3 cursor-move hover:shadow-lg transition-all group"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                          {task.title}
                        </h4>
                        <div className="relative">
                          <button className="p-1 rounded hover:bg-gray-100 dark:hover:bg-dark-700 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreVertical size={16} className="text-gray-400" />
                          </button>
                          <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-dark-800 rounded-lg shadow-lg border border-gray-100 dark:border-dark-700 overflow-hidden hidden group-hover:block z-10">
                            <button 
                              onClick={() => openEditModal(task)}
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-700"
                            >
                              <Edit size={14} />
                              Editar
                            </button>
                            <button 
                              onClick={() => handleDeleteTask(task._id)}
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <Trash2 size={14} />
                              Excluir
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      {task.description && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">
                          {task.description}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${
                            task.priority === 'urgent' ? 'bg-red-500' :
                            task.priority === 'high' ? 'bg-orange-500' :
                            task.priority === 'medium' ? 'bg-blue-500' :
                            'bg-gray-400'
                          }`} />
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {task.priority === 'urgent' ? 'Urgente' :
                             task.priority === 'high' ? 'Alta' :
                             task.priority === 'medium' ? 'Média' : 'Baixa'}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {task.dueDate && (
                            <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                              <Calendar size={12} />
                              {new Date(task.dueDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                            </span>
                          )}
                          {task.assignee && (
                            <div className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                              <span className="text-xs text-primary-600 dark:text-primary-400 font-medium">
                                {task.assignee.name?.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Add task button in column */}
                  <button
                    onClick={() => {
                      setEditingTask(null);
                      setTaskForm({ title: '', description: '', priority: 'medium', dueDate: '', assignee: '' });
                      setShowTaskModal(true);
                    }}
                    className="w-full p-3 border-2 border-dashed border-gray-200 dark:border-dark-700 rounded-lg text-gray-500 dark:text-gray-400 hover:border-primary-500 hover:text-primary-500 transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus size={18} />
                    Adicionar tarefa
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-dark-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {editingTask ? 'Editar Tarefa' : 'Nova Tarefa'}
              </h2>
              <button
                onClick={() => {
                  setShowTaskModal(false);
                  setEditingTask(null);
                }}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="p-6 space-y-5">
              {/* Title */}
              <div>
                <label className="label">Título *</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="Título da tarefa"
                  className="input"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="label">Descrição</label>
                <textarea
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder="Descrição da tarefa..."
                  rows={3}
                  className="input resize-none"
                />
              </div>

              {/* Priority */}
              <div>
                <label className="label">Prioridade</label>
                <div className="flex gap-2">
                  {PRIORITIES.map((priority) => (
                    <button
                      key={priority.id}
                      type="button"
                      onClick={() => setTaskForm({ ...taskForm, priority: priority.id })}
                      className={`flex-1 py-2 px-3 rounded-lg border-2 transition-all ${
                        taskForm.priority === priority.id
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-gray-200 dark:border-dark-700 hover:border-gray-300'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${priority.color} inline-block mr-2`} />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {priority.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="label">Data de entrega</label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                  className="input"
                />
              </div>

              {/* Submit */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowTaskModal(false);
                    setEditingTask(null);
                  }}
                  className="flex-1 btn btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 btn btn-primary"
                >
                  {editingTask ? 'Salvar' : 'Criar Tarefa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Members Modal */}
      {showMembersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-xl w-full max-w-md animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-dark-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Membros do Projeto
              </h2>
              <button
                onClick={() => setShowMembersModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="p-6">
              {project?.members?.length > 0 ? (
                <div className="space-y-3">
                  {project.members.map((member) => (
                    <div key={member.user?._id || member.user} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-dark-700/50">
                      <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                        <span className="text-primary-600 dark:text-primary-400 font-medium">
                          {member.user?.name?.charAt(0) || '?'}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {member.user?.name || 'Usuário'}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {member.user?.email || ''}
                        </p>
                      </div>
                      <span className="badge badge-primary">
                        {member.role === 'owner' ? 'Proprietário' : 
                         member.role === 'admin' ? 'Admin' : 'Membro'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                  Nenhum membro ainda
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectBoard;

