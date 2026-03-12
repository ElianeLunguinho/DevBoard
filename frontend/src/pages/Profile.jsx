import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { usersAPI, projectsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { 
  User, 
  Mail, 
  Code, 
  Edit, 
  Save, 
  X,
  FolderKanban,
  Calendar
} from 'lucide-react';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [projects, setProjects] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    bio: '',
    technologies: []
  });
  const [techInput, setTechInput] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [projectsRes] = await Promise.all([
        projectsAPI.getAll()
      ]);
      
      const userProjects = (projectsRes.data.projects || []).filter(p => 
        p.members?.some(m => m.user?._id === user?._id) || p.creator?._id === user?._id
      );
      setProjects(userProjects);
      
      if (user) {
        setFormData({
          name: user.name || '',
          email: user.email || '',
          bio: user.bio || '',
          technologies: user.technologies || []
        });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddTech = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tech = techInput.trim();
      if (tech && !formData.technologies.includes(tech)) {
        setFormData({ 
          ...formData, 
          technologies: [...formData.technologies, tech] 
        });
      }
      setTechInput('');
    }
  };

  const handleRemoveTech = (techToRemove) => {
    setFormData({
      ...formData,
      technologies: formData.technologies.filter(t => t !== techToRemove)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Nome é obrigatório');
      return;
    }

    setSubmitting(true);
    try {
      const response = await usersAPI.updateProfile(formData);
      updateUser(response.data.user);
      toast.success('Perfil atualizado com sucesso!');
      setEditing(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao atualizar perfil');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <Navbar />
      
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Meu Perfil
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Gerencie suas informações pessoais
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="card p-6 text-center">
              {/* Avatar */}
              <div className="relative inline-block mb-4">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center mx-auto">
                  {user?.photo ? (
                    <img 
                      src={user.photo} 
                      alt={user.name} 
                      className="w-32 h-32 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-5xl font-bold text-white">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {user?.name}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                {user?.email}
              </p>
              
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
                <Calendar size={16} />
                <span>
                  Membro desde {new Date(user?.createdAt).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                </span>
              </div>
              
              <button
                onClick={() => setEditing(!editing)}
                className="btn btn-secondary w-full"
              >
                {editing ? (
                  <>
                    <X size={18} />
                    Cancelar
                  </>
                ) : (
                  <>
                    <Edit size={18} />
                    Editar Perfil
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                {editing ? 'Editar Informações' : 'Informações do Perfil'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name */}
                <div>
                  <label className="label flex items-center gap-2">
                    <User size={16} />
                    Nome
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!editing}
                    className="input"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="label flex items-center gap-2">
                    <Mail size={16} />
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    disabled
                    className="input bg-gray-100 dark:bg-dark-700 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    O email não pode ser alterado
                  </p>
                </div>

                {/* Bio */}
                <div>
                  <label className="label">Biografia</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="Conte um pouco sobre você..."
                    rows={4}
                    className="input resize-none"
                  />
                </div>

                {/* Technologies */}
                <div>
                  <label className="label flex items-center gap-2">
                    <Code size={16} />
                    Tecnologias
                  </label>
                  {editing ? (
                    <>
                      <input
                        type="text"
                        value={techInput}
                        onChange={(e) => setTechInput(e.target.value)}
                        onKeyDown={handleAddTech}
                        placeholder="Pressione Enter para adicionar"
                        className="input"
                      />
                      {formData.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {formData.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm"
                            >
                              {tech}
                              {editing && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveTech(tech)}
                                  className="hover:text-red-500"
                                >
                                  ×
                                </button>
                              )}
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {formData.technologies.length > 0 ? (
                        formData.technologies.map((tech) => (
                          <span key={tech} className="badge badge-primary">
                            {tech}
                          </span>
                        ))
                      ) : (
                        <p className="text-gray-500 dark:text-gray-400">
                          Nenhuma tecnologia adicionada
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                {editing && (
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        setFormData({
                          name: user.name,
                          email: user.email,
                          bio: user.bio,
                          technologies: user.technologies || []
                        });
                      }}
                      className="flex-1 btn btn-secondary"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 btn btn-primary"
                    >
                      {submitting ? (
                        <span className="flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                          Salvando...
                        </span>
                      ) : (
                        <>
                          <Save size={18} />
                          Salvar
                        </>
                      )}
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Projects Section */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Meus Projetos
          </h3>
          
          {projects.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <div key={project._id} className="card p-4 hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: project.color || '#6366f1' }}
                    >
                      <FolderKanban className="text-white" size={20} />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {project.name}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {project.members?.length || 1} membros
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center">
              <FolderKanban className="mx-auto text-gray-300 dark:text-gray-600 mb-4" size={48} />
              <p className="text-gray-500 dark:text-gray-400">
                Você ainda não participa de nenhum projeto
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Profile;

