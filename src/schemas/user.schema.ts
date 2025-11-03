import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  userId: string;

  @Prop({ required: true })
  username: string;

  @Prop()
  socketId?: string;

  @Prop({ default: true })
  isOnline: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);