export type UserRole = 'super_admin' | 'admin' | 'editor' | 'author' | 'reader';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  bio?: string;
  socials?: {
    twitter?: string;
    github?: string;
    website?: string;
  };
  skills?: string[];
  followerCount: number;
  followingCount: number;
  createdAt: string;
}

export type PostStatus = 'draft' | 'review' | 'approved' | 'scheduled' | 'published' | 'archived';

export interface SEOSettings {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  summary: string;
  featuredImage: string;
  status: PostStatus;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  categoryId: string;
  categoryName: string;
  tags: string[]; // tag names or IDs
  likesCount: number;
  bookmarksCount: number;
  viewsCount: number;
  readingTimeMin: number;
  isFeatured: boolean;
  isPinned: boolean;
  scheduledPublishDate?: string;
  publishedAt?: string;
  updatedAt: string;
  seo?: SEOSettings;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon?: string;
  imageUrl?: string;
  articleCount: number;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  popularity: number; // Article count
}

export interface Comment {
  id: string;
  postId: string;
  postTitle: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  parentId?: string; // For nested comments
  isApproved: boolean;
  isSpam: boolean;
  isPinned: boolean;
  replies?: Comment[];
  createdAt: string;
}

export interface MediaFile {
  id: string;
  name: string;
  url: string;
  size: number;
  mimeType: string;
  uploadedBy: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  status: 'pending' | 'active' | 'unsubscribed';
  createdAt: string;
}

export interface AnalyticsStats {
  views: number;
  uniqueVisitors: number;
  subscribers: number;
  postsCount: number;
  commentsCount: number;
  viewsHistory: { date: string; value: number }[];
  visitorDevices: { label: string; percentage: number }[];
  visitorCountries: { name: string; value: number }[];
  trafficSources: { name: string; value: number }[];
  topPosts: { title: string; views: number; author: string }[];
  categoryDistribution: { name: string; count: number }[];
}
