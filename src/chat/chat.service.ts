import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Message, MessageDocument } from '../schemas/message.schema';
import { User, UserDocument } from '../schemas/user.schema';
import { CreateMessageDto } from '../dto/create-message.dto';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async createMessage(createMessageDto: CreateMessageDto): Promise<Message> {
    const { userId, username, text, roomId } = createMessageDto;

    // Create or update user
    await this.upsertUser(userId, username);

    const message = new this.messageModel({
      userId,
      username,
      text,
      roomId: roomId || 'default',
      timestamp: new Date(),
    });

    return await message.save();
  }

  async findAll(): Promise<Message[]> {
    return await this.messageModel.find().sort({ createdAt: -1 }).limit(100).exec();
  }

  async findByRoom(roomId: string): Promise<Message[]> {
    return await this.messageModel.find({ roomId }).sort({ createdAt: 1 }).exec();
  }

  async findByUser(userId: string): Promise<Message[]> {
    return await this.messageModel.find({ userId }).sort({ createdAt: 1 }).exec();
  }

  async getMessagesByRoomPaginated(roomId: string, page: number = 1, limit: number = 20): Promise<Message[]> {
    const skip = (page - 1) * limit;
    return await this.messageModel
      .find({ roomId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async deleteMessage(id: string): Promise<boolean> {
    const result = await this.messageModel.deleteOne({ _id: id }).exec();
    return result.deletedCount > 0;
  }

  async deleteMessagesByRoom(roomId: string): Promise<boolean> {
    const result = await this.messageModel.deleteMany({ roomId }).exec();
    return result.deletedCount > 0;
  }

  async upsertUser(userId: string, username: string): Promise<User> {
    const filter = { userId };
    const update = { userId, username, isOnline: true };
    const options = { upsert: true, new: true, setDefaultsOnInsert: true };

    return await this.userModel.findOneAndUpdate(filter, update, options).exec();
  }

  async updateUserSocketId(userId: string, socketId: string): Promise<User> {
    return await this.userModel.findOneAndUpdate(
      { userId },
      { socketId, isOnline: true },
      { new: true },
    ).exec();
  }

  async setUserOffline(userId: string): Promise<User> {
    return await this.userModel.findOneAndUpdate(
      { userId },
      { isOnline: false },
      { new: true },
    ).exec();
  }

  async getOnlineUsers(): Promise<{ id: string; username: string }[]> {
    const users = await this.userModel.find({ isOnline: true }).exec();
    return users.map(user => ({
      id: user.userId,
      username: user.username,
    }));
  }
}