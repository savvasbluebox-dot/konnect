import { pgTable, text, integer, timestamp } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  username: text('username').unique().notNull(),
  email: text('email').unique().notNull(),
  passwordHash: text('password_hash').notNull(),
  avatarUrl: text('avatar_url'),
  bio: text('bio'),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
})

export const sessions = pgTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id),
  token: text('token').unique().notNull(),
  expiresAt: timestamp('expires_at', { mode: 'date' }).notNull(),
})

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Session = typeof sessions.$inferSelect
export type NewSession = typeof sessions.$inferInsert

export const posts = pgTable('posts', {
  id: text('id').primaryKey(),
  authorId: text('author_id')
    .notNull()
    .references(() => users.id),
  content: text('content').notNull(),
  imageUrl: text('image_url'),
  videoUrl: text('video_url'),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { mode: 'date' }),
})

export type Post = typeof posts.$inferSelect
export type NewPost = typeof posts.$inferInsert

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id],
  }),
  likes: many(likes),
  replies: many(replies),
}))

export const likes = pgTable('likes', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id),
  postId: text('post_id')
    .notNull()
    .references(() => posts.id),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
})

export type Like = typeof likes.$inferSelect
export type NewLike = typeof likes.$inferInsert

export const likesRelations = relations(likes, ({ one }) => ({
  user: one(users, {
    fields: [likes.userId],
    references: [users.id],
  }),
}))

export const replies = pgTable('replies', {
  id: text('id').primaryKey(),
  postId: text('post_id')
    .notNull()
    .references(() => posts.id),
  authorId: text('author_id')
    .notNull()
    .references(() => users.id),
  content: text('content').notNull(),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
})

export type Reply = typeof replies.$inferSelect
export type NewReply = typeof replies.$inferInsert

export const repliesRelations = relations(replies, ({ one }) => ({
  author: one(users, {
    fields: [replies.authorId],
    references: [users.id],
  }),
  post: one(posts, {
    fields: [replies.postId],
    references: [posts.id],
  }),
}))

export const messages = pgTable('messages', {
  id: text('id').primaryKey(),
  senderId: text('sender_id')
    .notNull()
    .references(() => users.id),
  recipientId: text('recipient_id')
    .notNull()
    .references(() => users.id),
  content: text('content'),
  imageUrl: text('image_url'),
  videoUrl: text('video_url'),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
  isRead: integer('is_read').notNull().default(0),
})

export type Message = typeof messages.$inferSelect
export type NewMessage = typeof messages.$inferInsert

export const messagesRelations = relations(messages, ({ one }) => ({
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
  recipient: one(users, {
    fields: [messages.recipientId],
    references: [users.id],
  }),
}))

export const friends = pgTable('friends', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id),
  friendId: text('friend_id')
    .notNull()
    .references(() => users.id),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
})

export type Friend = typeof friends.$inferSelect
export type NewFriend = typeof friends.$inferInsert

export const friendsRelations = relations(friends, ({ one }) => ({
  user: one(users, {
    fields: [friends.userId],
    references: [users.id],
  }),
  friend: one(users, {
    fields: [friends.friendId],
    references: [users.id],
  }),
}))

export const friend_requests = pgTable('friend_requests', {
  id: text('id').primaryKey(),
  fromUserId: text('from_user_id')
    .notNull()
    .references(() => users.id),
  toUserId: text('to_user_id')
    .notNull()
    .references(() => users.id),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
})

export type FriendRequest = typeof friend_requests.$inferSelect
export type NewFriendRequest = typeof friend_requests.$inferInsert

export const friend_requestsRelations = relations(friend_requests, ({ one }) => ({
  fromUser: one(users, {
    fields: [friend_requests.fromUserId],
    references: [users.id],
  }),
  toUser: one(users, {
    fields: [friend_requests.toUserId],
    references: [users.id],
  }),
}))

export const notifications = pgTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id),
  type: text('type').notNull(),
  fromUserId: text('from_user_id')
    .notNull()
    .references(() => users.id),
  postId: text('post_id')
    .references(() => posts.id),
  isRead: integer('is_read').notNull().default(0),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
})

export type Notification = typeof notifications.$inferSelect
export type NewNotification = typeof notifications.$inferInsert

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
  fromUser: one(users, {
    fields: [notifications.fromUserId],
    references: [users.id],
  }),
  post: one(posts, {
    fields: [notifications.postId],
    references: [posts.id],
  }),
}))

export const saved_posts = pgTable('saved_posts', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id),
  postId: text('post_id')
    .notNull()
    .references(() => posts.id),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
})

export type SavedPost = typeof saved_posts.$inferSelect
export type NewSavedPost = typeof saved_posts.$inferInsert

export const saved_postsRelations = relations(saved_posts, ({ one }) => ({
  user: one(users, {
    fields: [saved_posts.userId],
    references: [users.id],
  }),
  post: one(posts, {
    fields: [saved_posts.postId],
    references: [posts.id],
  }),
}))

export const blocked_users = pgTable('blocked_users', {
  id: text('id').primaryKey(),
  blockerId: text('blocker_id')
    .notNull()
    .references(() => users.id),
  blockedId: text('blocked_id')
    .notNull()
    .references(() => users.id),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
})

export type BlockedUser = typeof blocked_users.$inferSelect
export type NewBlockedUser = typeof blocked_users.$inferInsert

export const blocked_usersRelations = relations(blocked_users, ({ one }) => ({
  blocker: one(users, {
    fields: [blocked_users.blockerId],
    references: [users.id],
  }),
  blocked: one(users, {
    fields: [blocked_users.blockedId],
    references: [users.id],
  }),
}))

export const user_preferences = pgTable('user_preferences', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id),
  darkMode: text('dark_mode').notNull().default('system'),
})

export type UserPreference = typeof user_preferences.$inferSelect
export type NewUserPreference = typeof user_preferences.$inferInsert
