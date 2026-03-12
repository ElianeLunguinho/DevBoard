import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'project_invitation',
      'task_assigned',
      'task_completed',
      'comment_added',
      'member_added',
      'member_removed',
      'task_updated'
    ],
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: [200, 'Título não pode ter mais de 200 caracteres']
  },
  message: {
    type: String,
    required: true,
    maxlength: [500, 'Mensagem não pode ter mais de 500 caracteres']
  },
  link: {
    type: String,
    default: ''
  },
  relatedProject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  relatedTask: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    default: null
  },
  isRead: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for faster queries
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1 });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;

