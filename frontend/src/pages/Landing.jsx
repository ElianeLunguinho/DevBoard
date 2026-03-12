import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { 
  FolderKanban, 
  Users, 
  MessageSquare, 
  BarChart3, 
  Zap, 
  Shield,
  ArrowRight,
  CheckCircle,
  Star
} from 'lucide-react';

const Landing = () => {
  const { user } = useAuth();
  const { theme } = useTheme();

  const features = [
    {
      icon: FolderKanban,
      title: 'Quadros Kanban',
      description: 'Organize suas tarefas em quadros Kanban intuitivos com drag and drop.'
    },
    {
      icon: Users,
      title: 'Colaboração em Equipe',
      description: 'Convite membros, atribua tarefas e acompanhe o progressoogether.'
    },
    {
      icon: MessageSquare,
      title: 'Comentários e Atividades',
      description: 'Comunique-se diretamente nas tarefas e mantenha everyone informado.'
    },
    {
      icon: BarChart3,
      title: 'Análises e Relatórios',
      description: 'Acompanhe a produtividade com gráficos e métricas detalhadas.'
    },
    {
      icon: Zap,
      title: 'Alta Performance',
      description: 'Interface rápida e responsiva que funciona em qualquer dispositivo.'
    },
    {
      icon: Shield,
      title: 'Segurança',
      description: 'Seus dados protegidos com criptografia e autenticação JWT.'
    }
  ];

  const plans = [
    {
      name: 'Gratuito',
      price: 'R$ 0',
      period: '/mês',
      features: [
        'Até 3 projetos',
        '5 membros por projeto',
        'Quadros Kanban',
        'Comentários',
        'Suporte por email'
      ],
      popular: false
    },
    {
      name: 'Pro',
      price: 'R$ 29',
      period: '/mês',
      features: [
        'Projetos ilimitados',
        'Membros ilimitados',
        'Análises avançadas',
        'Prioridade de suporte',
        'API access',
        'Integrações'
      ],
      popular: true
    },
    {
      name: 'Enterprise',
      price: 'R$ 99',
      period: '/mês',
      features: [
        'Tudo do Pro',
        'Gestão de equipes',
        'SSO',
        'Audit log',
        'SLA garantido',
        'Gerente de conta'
      ],
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-dark-900">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center animate-fade-in">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm font-medium mb-6">
              🚀 A nova forma de gerenciar projetos
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
              Organize seu trabalho com{' '}
              <span className="text-gradient">DevBoard</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-10">
              Uma plataforma moderna e intuitiva para gestão de projetos e colaboração entre desenvolvedores. 
              Inspirada nas melhores ferramentas do mercado.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to={user ? "/dashboard" : "/register"}
                className="btn btn-primary text-lg px-8 py-3"
              >
                Começar Gratuitamente
                <ArrowRight size={20} />
              </Link>
              <Link
                to="/login"
                className="btn btn-secondary text-lg px-8 py-3"
              >
                Ver Demonstração
              </Link>
            </div>
          </div>

          {/* Hero Image */}
          <div className="mt-16 relative animate-slide-up">
            <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-dark-900 via-transparent to-transparent z-10" />
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-dark-700">
              <div className="bg-gray-100 dark:bg-dark-800 p-4 border-b border-gray-200 dark:border-dark-700">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-dark-900 p-6 min-h-[300px] flex items-center justify-center">
                <div className="text-center text-gray-400 dark:text-gray-500">
                  <FolderKanban size={64} className="mx-auto mb-4 opacity-50" />
                  <p>Preview do Dashboard Kanban</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-dark-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Tudo que você precisa
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Ferramentas poderosas para equipes de desenvolvimento colaborarem de forma eficiente.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card p-6 hover:shadow-lg transition-shadow duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-4">
                  <feature.icon className="text-primary-600 dark:text-primary-400" size={24} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Planos flexíveis
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Escolha o plano ideal para sua equipe. Sem surpresa.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <div
                key={index}
                className={`card p-6 relative ${
                  plan.popular 
                    ? 'ring-2 ring-primary-500 dark:ring-primary-400 transform scale-105' 
                    : ''
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary-500 text-white text-sm font-medium rounded-full">
                    Mais Popular
                  </span>
                )}
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-bold text-gray-900 dark:text-white">
                    {plan.price}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    {plan.period}
                  </span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  to={user ? "/dashboard" : "/register"}
                  className={`w-full btn ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}
                >
                  Escolher {plan.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gray-50 dark:bg-dark-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              O que dizem nossos usuários
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Carlos Silva',
                role: 'Desenvolvedor Full Stack',
                text: 'DevBoard transformou a forma como nossa equipe trabalha. O Kanban é intuitivo e rápido.',
                rating: 5
              },
              {
                name: 'Ana Rodrigues',
                role: 'Tech Lead',
                text: 'A melhor ferramenta de gestão que já utilizei. Super recomendo para times ágeis.',
                rating: 5
              },
              {
                name: 'Pedro Santos',
                role: 'Product Manager',
                text: ' Conseguimos aumentar muito nossa produtividade desde que começamos a usar DevBoard.',
                rating: 5
              }
            ].map((testimonial, index) => (
              <div key={index} className="card p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} size={18} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  "{testimonial.text}"
                </p>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {testimonial.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6">
            Pronto para transformar sua produtividade?
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-10">
            Junte-se a milhares de desenvolvedores que já usam DevBoard.
          </p>
          <Link
            to={user ? "/dashboard" : "/register"}
            className="btn btn-primary text-lg px-10 py-4"
          >
            Começar Agora - É Grátis
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">D</span>
                </div>
                <span className="text-xl font-bold">DevBoard</span>
              </div>
              <p className="text-gray-400">
                Plataforma moderna para gestão de projetos e colaboração entre desenvolvedores.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Produto</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Funcionalidades</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Preços</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Empresa</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Sobre</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Carreiras</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Privacidade</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Termos</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Segurança</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} DevBoard. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

