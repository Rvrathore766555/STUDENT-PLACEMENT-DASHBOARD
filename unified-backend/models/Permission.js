import mongoose from 'mongoose';

const permissionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Permission name is required'],
    unique: true,
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  resource: {
    type: String,
    required: [true, 'Resource is required'],
    trim: true,
    enum: [
      'StudentDetails',
      'Role',
      'StudentOnboard',
      'Performance',
      'PlacementDetail',
      'FinalRecord',
      'Permission',
    ],
  },
  action: {
    type: String,
    required: [true, 'Action is required'],
    enum: ['Create', 'Delete', 'Update', 'View'],
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active',
  },
}, { timestamps: true });

const Permission = mongoose.model('Permission', permissionSchema);

export default Permission;