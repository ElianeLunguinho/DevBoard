import Task from '../models/Task.js';
import Project from '../models/Project.js';
import Notification from '../models/Notification.js';

// @desc    Get all tasks for a project
// @route   GET /api/projects/:projectId/tasks
// @access  Private
export const getTasks = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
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

    const tasks = await Task.find({ project: projectId, isArchived: false })
      .populate('assignee', 'name email photo')
      .populate('reporter', 'name email')
      .sort({ order: 1 });

    res.json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar tarefas.',
      error: error.message
    });
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
export const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email photo')
      .populate('reporter', 'name email')
      .populate('project', 'name color');
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarefa não encontrada.'
      });
    }

    const project = await Project.findById(task.project);
    const isMember = project.members.some(
      m => m.user.toString() === req.user.id
    );

    if (!isMember && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Você não tem acesso a esta tarefa.'
      });
    }

    res.json({
      success: true,
      task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar tarefa.',
      error: error.message
    });
  }
};

// @desc    Create new task
// @route   POST /api/projects/:projectId/tasks
// @access  Private
export const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, assignee, priority, dueDate, startDate, tags, status } = req.body;

    const project = await Project.findById(projectId);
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

    // Get max order for the status
    const maxOrderTask = await Task.findOne({ project: projectId, status: status || 'backlog' })
      .sort({ order: -1 });
    const order = maxOrderTask ? maxOrderTask.order + 1 : 0;

    const task = await Task.create({
      title,
      description: description || '',
      project: projectId,
      assignee: assignee || null,
      reporter: req.user.id,
      priority: priority || 'medium',
      dueDate: dueDate || null,
      startDate: startDate || null,
      tags: tags || [],
      status: status || 'backlog',
      order
    });

    await task.populate('assignee', 'name email photo');
    await task.populate('reporter', 'name email');

    // Notify assignee if different from creator
    if (assignee && assignee !== req.user.id) {
      await Notification.create({
        recipient: assignee,
        sender: req.user.id,
        type: 'task_assigned',
        title: 'Nova tarefa atribuída',
        message: `Você foi atribuído à tarefa "${title}" no projeto ${project.name}`,
        relatedProject: projectId,
        relatedTask: task._id
      });
    }

    res.status(201).json({
      success: true,
      task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao criar tarefa.',
      error: error.message
    });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res) => {
  try {
    const { title, description, assignee, priority, dueDate, startDate, tags, status } = req.body;

    let task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarefa não encontrada.'
      });
    }

    const project = await Project.findById(task.project);
    const isMember = project.members.some(
      m => m.user.toString() === req.user.id
    );

    if (!isMember && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Você não tem acesso a esta tarefa.'
      });
    }

    // Track status change for notification
    const oldStatus = task.status;
    const oldAssignee = task.assignee ? task.assignee.toString() : null;

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, assignee, priority, dueDate, startDate, tags, status },
      { new: true, runValidators: true }
    )
    .populate('assignee', 'name email photo')
    .populate('reporter', 'name email');

    // Notify if status changed to done
    if (status === 'done' && oldStatus !== 'done') {
      task.completedAt = new Date();
      await task.save();

      // Notify reporter
      await Notification.create({
        recipient: task.reporter._id,
        sender: req.user.id,
        type: 'task_completed',
        title: 'Tarefa concluída',
        message: `A tarefa "${task.title}" foi concluída`,
        relatedProject: project._id,
        relatedTask: task._id
      });
    }

    // Notify new assignee
    if (assignee && assignee !== oldAssignee && assignee !== req.user.id) {
      await Notification.create({
        recipient: assignee,
        sender: req.user.id,
        type: 'task_assigned',
        title: 'Tarefa atribuída',
        message: `Você foi atribuído à tarefa "${task.title}"`,
        relatedProject: project._id,
        relatedTask: task._id
      });
    }

    res.json({
      success: true,
      task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao atualizar tarefa.',
      error: error.message
    });
  }
};

// @desc    Update task status (for drag and drop)
// @route   PUT /api/tasks/:id/status
// @access  Private
export const updateTaskStatus = async (req, res) => {
  try {
    const { status, order } = req.body;

    let task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarefa não encontrada.'
      });
    }

    const project = await Project.findById(task.project);
    const isMember = project.members.some(
      m => m.user.toString() === req.user.id
    );

    if (!isMember && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Você não tem acesso a esta tarefa.'
      });
    }

    const oldStatus = task.status;

    // Update order for all tasks in the new status
    if (status && status !== oldStatus) {
      await Task.updateMany(
        { project: task.project, status: status, order: { $gte: order } },
        { $inc: { order: 1 } }
      );
      
      task.status = status;
      task.order = order;

      // Set completedAt if status is done
      if (status === 'done') {
        task.completedAt = new Date();
      } else {
        task.completedAt = null;
      }
    } else if (order !== undefined) {
      task.order = order;
    }

    await task.save();

    await task.populate('assignee', 'name email photo');
    await task.populate('reporter', 'name email');

    // Notify if status changed to done
    if (task.status === 'done' && oldStatus !== 'done') {
      await Notification.create({
        recipient: task.reporter._id,
        sender: req.user.id,
        type: 'task_completed',
        title: 'Tarefa concluída',
        message: `A tarefa "${task.title}" foi concluída`,
        relatedProject: project._id,
        relatedTask: task._id
      });
    }

    res.json({
      success: true,
      task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao atualizar status da tarefa.',
      error: error.message
    });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarefa não encontrada.'
      });
    }

    const project = await Project.findById(task.project);
    const member = project.members.find(
      m => m.user.toString() === req.user.id
    );

    // Only assignee, reporter, owner or admin can delete
    if (!member || 
        (member.role !== 'owner' && member.role !== 'admin' &&
         task.reporter.toString() !== req.user.id &&
         task.assignee?.toString() !== req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Você não tem permissão para excluir esta tarefa.'
      });
    }

    await task.deleteOne();

    res.json({
      success: true,
      message: 'Tarefa excluída com sucesso.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao excluir tarefa.',
      error: error.message
    });
  }
};

// @desc    Reorder tasks within a column
// @route   PUT /api/projects/:projectId/tasks/reorder
// @access  Private
export const reorderTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { tasks } = req.body; // Array of { id, status, order }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Projeto não encontrado.'
      });
    }

    const isMember = project.members.some(
      m => m.user.toString() === req.user.id
    );

    if (!isMember && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Você não tem acesso a este projeto.'
      });
    }

    // Update each task's order and status
    for (const taskUpdate of tasks) {
      await Task.findByIdAndUpdate(taskUpdate.id, {
        status: taskUpdate.status,
        order: taskUpdate.order
      });
    }

    const updatedTasks = await Task.find({ project: projectId, isArchived: false })
      .populate('assignee', 'name email photo')
      .populate('reporter', 'name email')
      .sort({ order: 1 });

    res.json({
      success: true,
      tasks: updatedTasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao reordenar tarefas.',
      error: error.message
    });
  }
};

