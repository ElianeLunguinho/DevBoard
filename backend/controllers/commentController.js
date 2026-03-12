import Comment from '../models/Comment.js';
import Task from '../models/Task.js';
import Project from '../models/Project.js';
import Notification from '../models/Notification.js';

// @desc    Get comments for a task
// @route   GET /api/tasks/:taskId/comments
// @access  Private
export const getComments = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);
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

    const comments = await Comment.find({ task: taskId })
      .populate('user', 'name email photo')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: comments.length,
      comments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar comentários.',
      error: error.message
    });
  }
};

// @desc    Create comment
// @route   POST /api/tasks/:taskId/comments
// @access  Private
export const createComment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { content, mentions } = req.body;

    const task = await Task.findById(taskId);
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

    const comment = await Comment.create({
      task: taskId,
      user: req.user.id,
      content,
      mentions: mentions || []
    });

    await comment.populate('user', 'name email photo');

    // Notify task assignee and reporter
    const recipients = new Set();
    if (task.assignee && task.assignee.toString() !== req.user.id) {
      recipients.add(task.assignee.toString());
    }
    if (task.reporter.toString() !== req.user.id) {
      recipients.add(task.reporter.toString());
    }

    // Notify mentioned users
    if (mentions) {
      mentions.forEach(userId => {
        if (userId !== req.user.id) {
          recipients.add(userId);
        }
      });
    }

    for (const recipientId of recipients) {
      await Notification.create({
        recipient: recipientId,
        sender: req.user.id,
        type: 'comment_added',
        title: 'Novo comentário',
        message: `${req.user.name} comentou na tarefa "${task.title}"`,
        relatedProject: project._id,
        relatedTask: task._id
      });
    }

    res.status(201).json({
      success: true,
      comment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao criar comentário.',
      error: error.message
    });
  }
};

// @desc    Update comment
// @route   PUT /api/comments/:id
// @access  Private
export const updateComment = async (req, res) => {
  try {
    const { content } = req.body;

    let comment = await Comment.findById(req.params.id);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comentário não encontrado.'
      });
    }

    // Only the comment author can edit
    if (comment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Você não tem permissão para editar este comentário.'
      });
    }

    comment.content = content;
    comment.isEdited = true;
    await comment.save();

    await comment.populate('user', 'name email photo');

    res.json({
      success: true,
      comment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao atualizar comentário.',
      error: error.message
    });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comentário não encontrado.'
      });
    }

    // Only the comment author can delete
    if (comment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Você não tem permissão para excluir este comentário.'
      });
    }

    await comment.deleteOne();

    res.json({
      success: true,
      message: 'Comentário excluído com sucesso.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao excluir comentário.',
      error: error.message
    });
  }
};

