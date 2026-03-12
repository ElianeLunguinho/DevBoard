import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Notification from '../models/Notification.js';

// @desc    Get all projects for current user
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      'members.user': req.user.id,
      isArchived: false
    })
    .populate('members.user', 'name email photo')
    .populate('creator', 'name email')
    .sort({ updatedAt: -1 });

    // Calculate progress for each project
    const projectsWithProgress = await Promise.all(
      projects.map(async (project) => {
        const tasks = await Task.find({ project: project._id, isArchived: false });
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(t => t.status === 'done').length;
        const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        
        return {
          ...project.toObject(),
          totalTasks,
          completedTasks,
          progress
        };
      })
    );

    res.json({
      success: true,
      count: projectsWithProgress.length,
      projects: projectsWithProgress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar projetos.',
      error: error.message
    });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
export const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('members.user', 'name email photo bio technologies')
      .populate('creator', 'name email photo');
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Projeto não encontrado.'
      });
    }

    // Check if user is member
    const isMember = project.members.some(
      member => member.user._id.toString() === req.user.id
    );

    if (!isMember && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Você não tem acesso a este projeto.'
      });
    }

    // Get tasks for the project
    const tasks = await Task.find({ project: project._id, isArchived: false })
      .populate('assignee', 'name email photo')
      .populate('reporter', 'name email')
      .sort({ order: 1 });

    // Calculate progress
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({
      success: true,
      project: {
        ...project.toObject(),
        totalTasks,
        completedTasks,
        progress
      },
      tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar projeto.',
      error: error.message
    });
  }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res) => {
  try {
    const { name, description, technologies, color } = req.body;

    const project = await Project.create({
      name,
      description,
      technologies: technologies || [],
      color: color || '#6366f1',
      creator: req.user.id,
      members: [{
        user: req.user.id,
        role: 'owner',
        joinedAt: Date.now()
      }]
    });

    await project.populate('members.user', 'name email photo');
    await project.populate('creator', 'name email');

    res.status(201).json({
      success: true,
      project: {
        ...project.toObject(),
        totalTasks: 0,
        completedTasks: 0,
        progress: 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao criar projeto.',
      error: error.message
    });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = async (req, res) => {
  try {
    const { name, description, technologies, color, coverImage } = req.body;

    let project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Projeto não encontrado.'
      });
    }

    // Check if user is owner or admin
    const member = project.members.find(
      m => m.user.toString() === req.user.id
    );

    if (!member || !['owner', 'admin'].includes(member.role)) {
      return res.status(403).json({
        success: false,
        message: 'Você não tem permissão para editar este projeto.'
      });
    }

    project = await Project.findByIdAndUpdate(
      req.params.id,
      { name, description, technologies, color, coverImage },
      { new: true, runValidators: true }
    )
    .populate('members.user', 'name email photo')
    .populate('creator', 'name email');

    // Calculate progress
    const tasks = await Task.find({ project: project._id, isArchived: false });
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({
      success: true,
      project: {
        ...project.toObject(),
        totalTasks,
        completedTasks,
        progress
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao atualizar projeto.',
      error: error.message
    });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Projeto não encontrado.'
      });
    }

    // Check if user is owner
    const member = project.members.find(
      m => m.user.toString() === req.user.id
    );

    if (!member || member.role !== 'owner') {
      return res.status(403).json({
        success: false,
        message: 'Apenas o proprietário pode excluir o projeto.'
      });
    }

    // Delete all tasks in the project
    await Task.deleteMany({ project: project._id });

    // Delete the project
    await project.deleteOne();

    res.json({
      success: true,
      message: 'Projeto excluído com sucesso.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao excluir projeto.',
      error: error.message
    });
  }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private
export const addMember = async (req, res) => {
  try {
    const { userId, role } = req.body;

    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Projeto não encontrado.'
      });
    }

    // Check if user is owner or admin
    const currentMember = project.members.find(
      m => m.user.toString() === req.user.id
    );

    if (!currentMember || !['owner', 'admin'].includes(currentMember.role)) {
      return res.status(403).json({
        success: false,
        message: 'Você não tem permissão para adicionar membros.'
      });
    }

    // Check if user is already a member
    const isAlreadyMember = project.members.some(
      m => m.user.toString() === userId
    );

    if (isAlreadyMember) {
      return res.status(400).json({
        success: false,
        message: 'Usuário já é membro do projeto.'
      });
    }

    // Add member
    project.members.push({
      user: userId,
      role: role || 'member',
      joinedAt: Date.now()
    });

    await project.save();

    // Create notification
    await Notification.create({
      recipient: userId,
      sender: req.user.id,
      type: 'member_added',
      title: 'Novo membro adicionado',
      message: `Você foi adicionado ao projeto ${project.name}`,
      relatedProject: project._id
    });

    await project.populate('members.user', 'name email photo');

    res.json({
      success: true,
      project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao adicionar membro.',
      error: error.message
    });
  }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private
export const removeMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Projeto não encontrado.'
      });
    }

    // Check if user is owner or admin
    const currentMember = project.members.find(
      m => m.user.toString() === req.user.id
    );

    const memberToRemove = project.members.find(
      m => m.user.toString() === req.params.userId
    );

    if (!memberToRemove) {
      return res.status(404).json({
        success: false,
        message: 'Membro não encontrado no projeto.'
      });
    }

    // Owner can't be removed, and only owner can remove admins
    if (memberToRemove.role === 'owner') {
      return res.status(403).json({
        success: false,
        message: 'O proprietário não pode ser removido.'
      });
    }

    if (!currentMember || 
        (currentMember.role !== 'owner' && 
         (memberToRemove.role === 'admin' || req.params.userId !== req.user.id))) {
      return res.status(403).json({
        success: false,
        message: 'Você não tem permissão para remover este membro.'
      });
    }

    // Remove member
    project.members = project.members.filter(
      m => m.user.toString() !== req.params.userId
    );

    await project.save();

    // Create notification
    await Notification.create({
      recipient: req.params.userId,
      sender: req.user.id,
      type: 'member_removed',
      title: 'Removido do projeto',
      message: `Você foi removido do projeto ${project.name}`,
      relatedProject: project._id
    });

    await project.populate('members.user', 'name email photo');

    res.json({
      success: true,
      project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao remover membro.',
      error: error.message
    });
  }
};

// @desc    Get project analytics
// @route   GET /api/projects/:id/analytics
// @access  Private
export const getProjectAnalytics = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Projeto não encontrado.'
      });
    }

    // Check if user is member
    const isMember = project.members.some(
      m => m.user.toString() === req.user.id
    );

    if (!isMember && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Você não tem acesso a este projeto.'
      });
    }

    // Get all tasks
    const tasks = await Task.find({ project: project._id, isArchived: false })
      .populate('assignee', 'name');

    // Task distribution by status
    const tasksByStatus = {
      backlog: tasks.filter(t => t.status === 'backlog').length,
      todo: tasks.filter(t => t.status === 'todo').length,
      in_progress: tasks.filter(t => t.status === 'in_progress').length,
      done: tasks.filter(t => t.status === 'done').length
    };

    // Task distribution by priority
    const tasksByPriority = {
      low: tasks.filter(t => t.priority === 'low').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      high: tasks.filter(t => t.priority === 'high').length,
      urgent: tasks.filter(t => t.priority === 'urgent').length
    };

    // Team productivity
    const teamProductivity = {};
    project.members.forEach(member => {
      const memberTasks = tasks.filter(t => 
        t.assignee && t.assignee._id.toString() === member.user._id.toString()
      );
      const completedTasks = memberTasks.filter(t => t.status === 'done').length;
      teamProductivity[member.user.name] = {
        total: memberTasks.length,
        completed: completedTasks
      };
    });

    // Progress calculation
    const totalTasks = tasks.length;
    const completedTasks = tasksByStatus.done;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Tasks due soon
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const tasksDueSoon = tasks.filter(t => 
      t.dueDate && 
      new Date(t.dueDate) <= nextWeek &&
      t.status !== 'done'
    ).length;

    // Overdue tasks
    const overdueTasks = tasks.filter(t =>
      t.dueDate &&
      new Date(t.dueDate) < now &&
      t.status !== 'done'
    ).length;

    res.json({
      success: true,
      analytics: {
        totalTasks,
        completedTasks,
        progress,
        tasksByStatus,
        tasksByPriority,
        teamProductivity,
        tasksDueSoon,
        overdueTasks,
        members: project.members.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar analytics.',
      error: error.message
    });
  }
};

