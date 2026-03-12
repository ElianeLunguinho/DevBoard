import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import ProgressBar from '../components/ProgressBar';
import LoadingSpinner from '../components/LoadingSpinner';
import { projectsAPI, tasksAPI } from '../services/api';
import toast from 'react-hot-toast';
import { 
  FolderKanban, 
  CheckCircle, 
  Clock, 
  Users, 
  TrendingUp,
  Plus,
  ArrowRight,
  Calendar,
  Activity
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    productivity: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const projectsRes = await projectsAPI.getAll();
      
      const projects = projectsRes.data.projects || [];
      setProjects(projects);
      
      // Aggregate stats from projects
      const totalProjects = projects.length;
      const totalTasks = projects.reduce((sum, p) => sum + p.totalTasks, 0);
      const completedTasksTotal = projects.reduce((sum, p) => sum + p.completedTasks, 0);
      const inProgressTasksTotal = projects.reduce((sum, p) => {
        const projectTasks = p.tasks || [];
        return sum + projectTasks.filter(t => t.status === 'in_progress').length;
      }, 0);
      const productivity = totalTasks > 0 
        ? Math.round((completedTasksTotal / totalTasks) * 100) 
        : 0;
      
      setStats({
        totalProjects,
        totalTasks,
        completedTasks: completedTasksTotal,
        inProgressTasks: inProgressTasksTotal,
        productivity
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Calculate project progress
  const getProjectProgress = (project) => {
    return project.progress || 0;
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  const statCards = [
    {
      title: 'Total de Projetos',
      value: stats.totalProjects,
      icon: FolderKanban,
      color: 'bg-blue-500',
      description: 'Projetos ativos'
    },
    {
      title: 'Total de Tarefas',
      value: stats.totalTasks,
      icon: Clock,
      color: 'bg-purple-500',
      description: 'Tarefas criadas'
    },
    {
      title: 'Tarefas Concluídas',
      value: stats.completedTasks,
      icon: CheckCircle,
      color: 'bg-green-500',
      description: 'Completadas'
    },
    {
      title: 'Em Progresso',
      value: stats.inProgressTasks,
      icon: Activity,
      color: 'bg-yellow-500',
      description: 'Tarefas ativas'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <Navbar />
      
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Olá, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Bem-vindo de volta. Aqui está o resumo das suas atividades.
          </p>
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
                <TrendingUp className="text-green-500" size={20} />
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

        {/* Productivity Card */}
        <div className="card p-6 mb-8 animate-slide-up delay-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Produtividade da Equipe
            </h2>
            <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {stats.productivity}%
            </span>
          </div>
          <ProgressBar progress={stats.productivity} size="lg" />
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
            {stats.completedTasks} de {stats.totalTasks} tarefas concluídas
          </p>
        </div>

        {/* Projects Section */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Projects */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Projetos Recentes
              </h2>
              <Link
                to="/projects"
                className="text-sm link flex items-center gap-1"
              >
                Ver todos <ArrowRight size={16} />
              </Link>
            </div>

            {projects.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {projects.slice(0, 4).map((project) => (
                  <Link
                    key={project._id}
                    to={`/projects/${project._id}`}
                    className="card p-5 hover:shadow-lg transition-all duration-300 group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: project.color || '#6366f1' }}
                      >
                        <FolderKanban className="text-white" size={20} />
                      </div>
                      <ArrowRight className="text-gray-400 group-hover:text-primary-500 transition-colors" size={20} />
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">
                      {project.description || 'Sem descrição'}
                    </p>
                    <ProgressBar progress={getProjectProgress(project._id)} showLabel={true} size="sm" />
                    <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Users size={14} />
                        {project.members?.length || 1}
                      </span>
                      <span class-center gap-1Name="flex items">
                        <Calendar size={14} />
                        {new Date(project.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="card p-8 text-center">
                <FolderKanban className="mx-auto text-gray-300 dark:text-gray-600 mb-4" size={48} />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Nenhum projeto ainda
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  Crie seu primeiro projeto para começar
                </p>
                <Link to="/projects" className="btn btn-primary">
                  <Plus size={18} />
                  Criar Projeto
                </Link>
              </div>
            )}
          </div>

          {/* Recent Tasks */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Tarefas Recentes
              </h2>
            </div>

            {tasks.length > 0 ? (
              <div className="card divide-y divide-gray-100 dark:divide-dark-700">
                {tasks.slice(0, 5).map((task) => (
                  <div key={task._id} className="p-4 hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${
                        task.status === 'done' ? 'bg-green-500' :
                        task.status === 'in_progress' ? 'bg-yellow-500' :
                        task.status === 'todo' ? 'bg-blue-500' :
                        'bg-gray-400'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {task.title}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {task.project?.name || 'Projeto'}
                        </p>
                      </div>
                      <span className={`badge ${
                        task.priority === 'urgent' ? 'badge-danger' :
                        task.priority === 'high' ? 'badge-warning' :
                        task.priority === 'low' ? 'badge-gray' :
                        'badge-primary'
                      }`}>
                        {task.priority === 'urgent' ? 'Urgente' :
                         task.priority === 'high' ? 'Alta' :
                         task.priority === 'low' ? 'Baixa' :
                         'Média'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card p-6 text-center">
                <Clock className="mx-auto text-gray-300 dark:text-gray-600 mb-4" size={40} />
                <p className="text-gray-500 dark:text-gray-400">
                  Nenhuma tarefa recente
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Ações Rápidas
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/projects"
              className="card p-4 flex items-center gap-4 hover:shadow-lg transition-shadow group"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus className="text-blue-600 dark:text-blue-400" size={20} />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Novo Projeto</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Criar um novo projeto</p>
              </div>
            </Link>
            <Link
              to="/projects"
              className="card p-4 flex items-center gap-4 hover:shadow-lg transition-shadow group"
            >
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                <CheckCircle className="text-green-600 dark:text-green-400" size={20} />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Ver Tarefas</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Acessar suas tarefas</p>
              </div>
            </Link>
            <Link
              to="/profile"
              className="card p-4 flex items-center gap-4 hover:shadow-lg transition-shadow group"
            >
              <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users className="text-purple-600 dark:text-purple-400" size={20} />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Equipe</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Gerenciar membros</p>
              </div>
            </Link>
            <Link
              to={`/projects/${projects[0]?._id || ''}/analytics`}
              className="card p-4 flex items-center gap-4 hover:shadow-lg transition-shadow group"
            >
              <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Activity className="text-yellow-600 dark:text-yellow-400" size={20} />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Análises</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Ver métricas</p>
              </div>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

