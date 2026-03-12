import Invitation from '../models/Invitation.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { v4 as uuidv4 } from 'uuid';

// @desc    Get pending invitations for current user
// @route   GET /api/invitations
// @access  Private
export const getInvitations = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.user.email });
    
    const invitations = await Invitation.find({
      email: req.user.email,
      status: 'pending',
      expiresAt: { $gt: new Date() }
    })
    .populate('project', 'name color')
    .populate('inviter', 'name email')
    .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: invitations.length,
      invitations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar convites.',
      error: error.message
    });
  }
};

// @desc    Send project invitation
// @route   POST /api/invitations
// @access  Private
export const sendInvitation = async (req, res) => {
  try {
    const { projectId, email, role } = req.body;

    const project = await Project.findById(projectId);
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
        message: 'Você não tem permissão para convidar membros.'
      });
    }

    // Check if user is already a member
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const isAlreadyMember = project.members.some(
        m => m.user.toString() === existingUser._id.toString()
      );
      if (isAlreadyMember) {
        return res.status(400).json({
          success: false,
          message: 'Usuário já é membro do projeto.'
        });
      }
    }

    // Check for existing pending invitation
    const existingInvitation = await Invitation.findOne({
      project: projectId,
      email,
      status: 'pending',
      expiresAt: { $gt: new Date() }
    });

    if (existingInvitation) {
      return res.status(400).json({
        success: false,
        message: 'Já existe um convite pendente para este email.'
      });
    }

    // Generate token
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const invitation = await Invitation.create({
      project: projectId,
      inviter: req.user.id,
      invitee: existingUser ? existingUser._id : null,
      email,
      role: role || 'member',
      token,
      expiresAt
    });

    // If user exists, send notification
    if (existingUser) {
      await Notification.create({
        recipient: existingUser._id,
        sender: req.user.id,
        type: 'project_invitation',
        title: 'Convite para projeto',
        message: `Você recebeu um convite para participar do projeto "${project.name}"`,
        link: `/projects/${projectId}/invitations`,
        relatedProject: projectId
      });
    }

    await invitation.populate('project', 'name color');
    await invitation.populate('inviter', 'name email');

    res.status(201).json({
      success: true,
      invitation,
      message: existingUser 
        ? 'Convite enviado com sucesso.'
        : 'Convite enviado para o email. O usuário precisará se cadastrar para aceitar.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao enviar convite.',
      error: error.message
    });
  }
};

// @desc    Accept invitation
// @route   PUT /api/invitations/:id/accept
// @access  Private
export const acceptInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id)
      .populate('project', 'name');
    
    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Convite não encontrado.'
      });
    }

    if (invitation.email !== req.user.email) {
      return res.status(403).json({
        success: false,
        message: 'Este convite não é para você.'
      });
    }

    if (invitation.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Este convite já foi ${invitation.status}.`
      });
    }

    if (new Date() > invitation.expiresAt) {
      invitation.status = 'expired';
      await invitation.save();
      return res.status(400).json({
        success: false,
        message: 'Este convite expirou.'
      });
    }

    // Add user to project
    const project = await Project.findById(invitation.project);
    
    const isAlreadyMember = project.members.some(
      m => m.user.toString() === req.user.id
    );

    if (isAlreadyMember) {
      invitation.status = 'accepted';
      await invitation.save();
      return res.status(400).json({
        success: false,
        message: 'Você já é membro deste projeto.'
      });
    }

    project.members.push({
      user: req.user.id,
      role: invitation.role,
      joinedAt: Date.now()
    });

    await project.save();

    // Update invitation status
    invitation.status = 'accepted';
    invitation.invitee = req.user.id;
    await invitation.save();

    res.json({
      success: true,
      message: `Você agora é membro do projeto "${project.name}".`,
      projectId: project._id
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao aceitar convite.',
      error: error.message
    });
  }
};

// @desc    Reject invitation
// @route   PUT /api/invitations/:id/reject
// @access  Private
export const rejectInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id)
      .populate('project', 'name');
    
    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Convite não encontrado.'
      });
    }

    if (invitation.email !== req.user.email) {
      return res.status(403).json({
        success: false,
        message: 'Este convite não é para você.'
      });
    }

    if (invitation.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Este convite já foi ${invitation.status}.`
      });
    }

    invitation.status = 'rejected';
    await invitation.save();

    res.json({
      success: true,
      message: `Convite para o projeto "${invitation.project.name}" rejeitado.`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao rejeitar convite.',
      error: error.message
    });
  }
};

// @desc    Cancel invitation
// @route   DELETE /api/invitations/:id
// @access  Private
export const cancelInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id);
    
    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Convite não encontrado.'
      });
    }

    // Check if inviter is the current user
    if (invitation.inviter.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Você não tem permissão para cancelar este convite.'
      });
    }

    await invitation.deleteOne();

    res.json({
      success: true,
      message: 'Convite cancelado com sucesso.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao cancelar convite.',
      error: error.message
    });
  }
};

