import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ProgressBar from '../components/ProgressBar';
import LoadingSpinner from '../components/LoadingSpinner';
import { projectsAPI, tasksAPI } from '../services/api';
import { 
  FolderKanban, 
  ChevronLeft, 
  Users, 
  CheckCircle, 
  Clock, 
  Activity,
  TrendingUp,
  Calendar
} from 'lucide-react';

const Analytics = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        projectsAPI.getById(id),
        tasksAPI.getByProject(id)
      ]);
      
      setProject(projectRes.data.project);
      setTasks(tasksRes.data.tasks || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  const todoTasks = tasks.filter(t => t.status === 'todo').length;
  const backlogTasks = tasks.filter(t => t.status === 'backlog').length;
  
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  // Priority distribution
  const priorityStats = {
    urgent: tasks.filter(t => t.priority === 'urgent').length,
    high: tasks.filter(t => t.priority === 'high').length,
    medium: tasks.filter(t => t.priority === 'medium').length,
    low: tasks.filter(t => t.priority === 'low').length
  };

  // Member productivity
  const memberStats = {};
  tasks.forEach(task => {
    if (task.assignee) {
      const memberId = task.assignee._id || task.assignee;
      if (!memberStats[memberId]) {
        memberStats[memberId] = { 
          name: task.assignee.name || 'Membro',
          completed: 0, 
          total: 0 
        };
      }
      memberStats[memberId].total++;
      if (task.status === 'done') {
        memberStats[memberId].completed++;
      }
    }
  });

  // Tasks by status for pie chart simulation
  const statusData = [
    { name: 'Backlog', value: backlogTasks, color: 'bg-gray-500' },
    { name: 'A Fazer', value: todoTasks, color: 'bg-blue-500' },
    { name: 'Em Progresso', value: inProgressTasks, color: 'bg-yellow-500' },
    { name: 'Concluído', value: completedTasks, color: 'bg-green-500' }
  ];

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  const statCards = [
    {
      title: 'Total de Tarefas',
      value: totalTasks,
      icon: FolderKanban,
      color: 'bg-blue-500',
      description: 'tarefas criadas'
    },
    {
      title: 'Concluídas',
      value: completedTasks,
      icon: CheckCircle,
      color: 'bg-green-500',
      description: 'tarefas finalizadas'
    },
    {
      title: 'Em Progresso',
      value: inProgressTasks,
      icon: Clock,
      color: 'bg-yellow-500',
      description: 'tarefas ativas'
    },
    {
      title: 'Produtividade',
      value: `${progress}%`,
      icon: TrendingUp,
      color: 'bg-purple-500',
      description: 'taxa de conclusão'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <Navbar />
      
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(`/projects/${id}`)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700"
          >
            <ChevronLeft size={20} className="text-gray-600 dark:text-gray-400" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Análises do Projeto
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {project?.name}
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div
              key={stat.title}
              className="card p-6 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="text-white" size={24} />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {stat.value}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {stat.title}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {stat.description}
              </p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Progress Overview */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Progresso do Projeto
            </h3>
            
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Progresso Geral</span>
                <span className={`text-lg font-bold ${
                  progress >= 70 ? 'text-green-600 dark:text-green-400' :
                  progress >= 30 ? 'text-yellow-600 dark:text-yellow-400' :
                  'text-red-600 dark:text-red-400'
                }`}>
                  {progress}%
                </span>
              </div>
              <ProgressBar progress={progress} size="lg" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-dark-700/50 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">Concluídas</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{completedTasks}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-dark-700/50 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">Pendentes</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{inProgressTasks + todoTasks + backlogTasks}</p>
              </div>
            </div>
          </div>

          {/* Task Distribution */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Distribuição de Tarefas
            </h3>
            
            <div className="space-y-4">
              {statusData.map((status) => (
                <div key={status.name}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${status.color}`} />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{status.name}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {status.value} ({totalTasks > 0 ? Math.round((status.value / totalTasks) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-dark-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${status.color} transition-all duration-500`}
                      style={{ width: `${totalTasks > 0 ? (status.value / totalTasks) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Priority Distribution */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Distribuição por Prioridade
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(priorityStats).map(([priority, count]) => (
                <div key={priority} className="p-4 bg-gray-50 dark:bg-dark-700/50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-2 h-2 rounded-full ${
                      priority === 'urgent' ? 'bg-red-500' :
                      priority === 'high' ? 'bg-orange-500' :
                      priority === 'medium' ? 'bg-blue-500' :
                      'bg-gray-400'
                    }`} />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {priority === 'urgent' ? 'Urgente' :
                       priority === 'high' ? 'Alta' :
                       priority === 'medium' ? 'Média' : 'Baixa'}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{count}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Team Productivity */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Produtividade da Equipe
            </h3>
            
            {Object.keys(memberStats).length > 0 ? (
              <div className="space-y-4">
                {Object.values(memberStats).map((member, index) => {
                  const memberProgress = member.total > 0 ? Math.round((member.completed / member.total) * 100) : 0;
                  return (
                    <div key={index} className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                        <span className="text-primary-600 dark:text-primary-400 font-medium">
                          {member.name.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {member.name}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {member.completed}/{member.total} tarefas
                          </span>
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-dark-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-500 transition-all duration-500"
                            style={{ width: `${memberProgress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="mx-auto text-gray-300 dark:text-gray-600 mb-4" size={40} />
                <p className="text-gray-500 dark:text-gray-400">
                  Nenhum membro com tarefas atribuídas
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card p-6 mt-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Tarefas Recentes
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-700">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Tarefa</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Prioridade</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Responsável</th>
                </tr>
              </thead>
              <tbody>
                {tasks.slice(0, 5).map((task) => (
                  <tr key={task._id} className="border-b border-gray-100 dark:border-dark-700/50">
                    <td className="py-3 px-4">
                      <span className="text-sm text-gray-900 dark:text-white">{task.title}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`badge ${
                        task.status === 'done' ? 'badge-success' :
                        task.status === 'in_progress' ? 'badge-warning' :
                        task.status === 'todo' ? 'badge-primary' :
                        'badge-gray'
                      }`}>
                        {task.status === 'done' ? 'Concluído' :
                         task.status === 'in_progress' ? 'Em Progresso' :
                         task.status === 'todo' ? 'A Fazer' : 'Backlog'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`badge ${
                        task.priority === 'urgent' ? 'badge-danger' :
                        task.priority === 'high' ? 'badge-warning' :
                        task.priority === 'medium' ? 'badge-primary' :
                        'badge-gray'
                      }`}>
                        {task.priority === 'urgent' ? 'Urgente' :
                         task.priority === 'high' ? 'Alta' :
                         task.priority === 'medium' ? 'Média' : 'Baixa'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {task.assignee ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                            <span className="text-xs text-primary-600 dark:text-primary-400">
                              {task.assignee.name?.charAt(0)}
                            </span>
                          </div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {task.assignee.name}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">Não atribuído</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;

