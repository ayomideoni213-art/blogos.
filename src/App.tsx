import React, { useState, useEffect } from 'react';
import { 
  Cpu, Palette, Zap, Cpu as Folder, FileText, MessageSquare, Users, 
  Image as ImageIcon, BarChart3, ShieldAlert, LogOut, Search, Plus, 
  Trash2, Copy, Edit3, Eye, Heart, Bookmark, Share2, CornerDownRight, 
  Send, Sparkles, Check, X, AlertCircle, Shield, ArrowLeft, ArrowUpRight,
  TrendingUp, Calendar, Clock, User, Bell, ChevronRight, Lock, Key, CheckCircle,
  Activity, Monitor, Smartphone, Tablet, Globe, ExternalLink, HelpCircle
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';
import { UserProfile, UserRole, Post, Category, Tag, Comment, MediaFile, AuditLog, AnalyticsStats } from './types';

export default function App() {
  // User Authentication state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    // Start as Sarah Montgomery to showcase the Premium Admin CMS dashboard instantly!
    return {
      id: "u2",
      email: "sarah.m@cmsblog.com",
      name: "Sarah Montgomery",
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      role: "admin",
      bio: "Editorial Director & Senior Product Designer. Obsessed with Swiss typographic layouts and minimalistic user interfaces.",
      socials: { twitter: "sarahm_design", github: "sarahmont", website: "https://sarahm.design" },
      skills: ["UI/UX Design", "Typography", "Content Strategy", "Figma", "Marketing"],
      followerCount: 890,
      followingCount: 310,
      createdAt: "2026-02-15T12:00:00.000Z"
    };
  });

  // Navigation
  const [currentView, setCurrentView] = useState<'home' | 'blog' | 'blog-details' | 'admin-dashboard' | 'user-dashboard' | 'auth'>('home');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [activeAdminTab, setActiveAdminTab] = useState<'overview' | 'posts' | 'categories' | 'comments' | 'users' | 'media' | 'analytics' | 'logs'>('overview');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Application Data States
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsStats | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<Array<{ id: string; text: string; type: 'info' | 'success' | 'warning' }>>([
    { id: '1', text: 'Welcome to the Sleek Blog & CMS platform!', type: 'success' },
    { id: '2', text: 'You are currently browsing with Admin credentials.', type: 'info' }
  ]);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('newest');
  
  // Create / Edit Post state
  const [isEditingPost, setIsEditingPost] = useState<boolean>(false);
  const [editingPost, setEditingPost] = useState<Partial<Post> | null>(null);

  // Quick Action Modals
  const [isNewCategoryModalOpen, setIsNewCategoryModalOpen] = useState(false);
  const [newCategoryData, setNewCategoryData] = useState({ name: '', description: '', icon: 'Folder' });
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [aiSummaryLoading, setAiSummaryLoading] = useState(false);
  const [aiSummaryResult, setAiSummaryResult] = useState<{ summary: string; suggestedTags: string[] } | null>(null);

  // Authentication Form Fields
  const [emailField, setEmailField] = useState('');
  const [nameField, setNameField] = useState('');
  const [roleField, setRoleField] = useState<UserRole>('reader');
  const [passwordField, setPasswordField] = useState('');

  // Loaded details cached
  const [postDetail, setPostDetail] = useState<Post | null>(null);
  const [postDetailComments, setPostDetailComments] = useState<Comment[]>([]);

  // Fetch Core Data
  const fetchData = async () => {
    try {
      const [postsRes, catRes, tagsRes, commentsRes, usersRes, mediaRes, analyticsRes, logsRes] = await Promise.all([
        fetch('/api/posts?status=all'),
        fetch('/api/categories'),
        fetch('/api/tags'),
        fetch('/api/comments'),
        fetch('/api/users'),
        fetch('/api/media'),
        fetch('/api/analytics'),
        fetch('/api/logs')
      ]);

      const postsData = await postsRes.json();
      const catData = await catRes.json();
      const tagsData = await tagsRes.json();
      const commentsData = await commentsRes.json();
      const usersData = await usersRes.json();
      const mediaData = await mediaRes.json();
      const analyticsData = await analyticsRes.json();
      const logsData = await logsRes.json();

      setPosts(postsData.posts || []);
      setCategories(catData.categories || []);
      setTags(tagsData.tags || []);
      setComments(commentsData.comments || []);
      setUsers(usersData.users || []);
      setMedia(mediaData.media || []);
      setAnalytics(analyticsData.stats || null);
      setAuditLogs(logsData.logs || []);
    } catch (err) {
      console.error('Failed to load API database endpoints.', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentView, activeAdminTab]);

  // Load single post detail when requested
  useEffect(() => {
    if (selectedPostId) {
      fetch(`/api/posts/${selectedPostId}`)
        .then(res => res.json())
        .then(data => {
          if (data.post) setPostDetail(data.post);
        });
      fetch(`/api/posts/${selectedPostId}/comments`)
        .then(res => res.json())
        .then(data => {
          if (data.comments) setPostDetailComments(data.comments);
        });
    }
  }, [selectedPostId]);

  // Trigger Local Notification
  const notify = (text: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  // Auth Handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailField) return notify('Please enter your email', 'warning');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailField, password: passwordField })
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
        notify(`Welcome back, ${data.user.name}!`, 'success');
        setCurrentView('home');
      } else {
        notify(data.error || 'Authentication failed', 'warning');
      }
    } catch (err) {
      notify('API Server offline or error occurred', 'warning');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailField || !nameField) return notify('Please fill all fields', 'warning');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailField, name: nameField, role: roleField })
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
        notify(`Successfully registered as ${data.user.name}!`, 'success');
        setCurrentView('home');
      } else {
        notify(data.error || 'Registration failed', 'warning');
      }
    } catch (err) {
      notify('API Server offline or error occurred', 'warning');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    notify('Logged out successfully', 'info');
    setCurrentView('home');
  };

  // Profile Update
  const handleUpdateProfile = async (updates: Partial<UserProfile>) => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: currentUser.id, ...updates })
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
        notify('Profile updated successfully!', 'success');
        fetchData();
      }
    } catch (err) {
      notify('Failed to save profile updates', 'warning');
    }
  };

  // Post Actions
  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost?.title || !editingPost?.categoryId) {
      return notify('Please provide a title and select a category', 'warning');
    }

    const payload = {
      ...editingPost,
      authorId: currentUser?.id || 'u1',
    };

    try {
      let res;
      if (editingPost.id) {
        res = await fetch(`/api/posts/${editingPost.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, editorId: currentUser?.id })
        });
      } else {
        res = await fetch('/api/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const data = await res.json();
      if (res.ok && data.post) {
        notify(editingPost.id ? 'Article updated!' : 'New article created successfully!', 'success');
        setIsEditingPost(false);
        setEditingPost(null);
        fetchData();
      } else {
        notify(data.error || 'Failed to save post', 'warning');
      }
    } catch (err) {
      notify('Failed to contact database server', 'warning');
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!confirm('Are you sure you want to delete this article?')) return;
    try {
      const res = await fetch(`/api/posts/${id}?userId=${currentUser?.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        notify('Post deleted successfully', 'success');
        fetchData();
      }
    } catch (err) {
      notify('Failed to delete post', 'warning');
    }
  };

  const handleDuplicatePost = async (id: string) => {
    try {
      const res = await fetch(`/api/posts/${id}/duplicate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?.id })
      });
      const data = await res.json();
      if (res.ok) {
        notify('Post duplicated as Draft!', 'success');
        fetchData();
      }
    } catch (err) {
      notify('Failed to duplicate post', 'warning');
    }
  };

  // Category Actions
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryData.name) return notify('Category name required', 'warning');
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCategoryData)
      });
      const data = await res.json();
      if (res.ok) {
        notify(`Category "${data.category.name}" created!`, 'success');
        setIsNewCategoryModalOpen(false);
        setNewCategoryData({ name: '', description: '', icon: 'Folder' });
        fetchData();
      }
    } catch (err) {
      notify('Failed to create category', 'warning');
    }
  };

  // Comments Moderation
  const handleModerateComment = async (id: string, updates: { isApproved?: boolean; isSpam?: boolean; isPinned?: boolean }) => {
    try {
      const res = await fetch(`/api/comments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...updates, editorId: currentUser?.id })
      });
      if (res.ok) {
        notify('Comment moderated', 'success');
        fetchData();
      }
    } catch (err) {
      notify('Moderation failed', 'warning');
    }
  };

  const handleDeleteComment = async (id: string) => {
    if (!confirm('Delete this comment?')) return;
    try {
      const res = await fetch(`/api/comments/${id}?userId=${currentUser?.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        notify('Comment deleted', 'success');
        fetchData();
        if (selectedPostId) {
          fetch(`/api/posts/${selectedPostId}/comments`)
            .then(res => res.json())
            .then(data => {
              if (data.comments) setPostDetailComments(data.comments);
            });
        }
      }
    } catch (err) {
      notify('Failed to delete comment', 'warning');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !selectedPostId) return;
    try {
      const res = await fetch(`/api/posts/${selectedPostId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id || 'anonymous',
          userName: currentUser?.name || 'Anonymous Reader',
          userAvatar: currentUser?.avatarUrl,
          content: commentInput
        })
      });
      if (res.ok) {
        setCommentInput('');
        notify('Comment added successfully!', 'success');
        // Reload details comments
        const commentsRes = await fetch(`/api/posts/${selectedPostId}/comments`);
        const commentsData = await commentsRes.json();
        setPostDetailComments(commentsData.comments || []);
        fetchData();
      }
    } catch (err) {
      notify('Failed to post comment', 'warning');
    }
  };

  // User Actions (RBAC)
  const handleChangeRole = async (targetId: string, role: UserRole) => {
    try {
      const res = await fetch(`/api/users/${targetId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, adminId: currentUser?.id })
      });
      if (res.ok) {
        notify('User role updated successfully', 'success');
        fetchData();
      }
    } catch (err) {
      notify('Failed to update role', 'warning');
    }
  };

  const handleChangeStatus = async (targetId: string, status: 'active' | 'suspended' | 'banned') => {
    try {
      const res = await fetch(`/api/users/${targetId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminId: currentUser?.id })
      });
      if (res.ok) {
        notify(`User account is now ${status}`, 'success');
        fetchData();
      }
    } catch (err) {
      notify('Failed to update user status', 'warning');
    }
  };

  // Media Management
  const handleMediaUploadSimulation = async () => {
    const urls = [
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80"
    ];
    const names = ["workspace_coding.jpg", "terminal_interface.jpg", "minimalist_setup.jpg", "developer_hands.jpg"];
    const randomIdx = Math.floor(Math.random() * urls.length);

    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: names[randomIdx],
          url: urls[randomIdx],
          size: Math.floor(Math.random() * 400000) + 100000,
          mimeType: "image/jpeg",
          uploadedBy: currentUser?.name || 'System'
        })
      });
      if (res.ok) {
        notify('Image uploaded and optimized successfully!', 'success');
        fetchData();
      }
    } catch (err) {
      notify('Simulation upload failed', 'warning');
    }
  };

  const handleDeleteMedia = async (id: string) => {
    if (!confirm('Are you sure you want to delete this media asset?')) return;
    try {
      const res = await fetch(`/api/media/${id}?userId=${currentUser?.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        notify('Media file removed', 'success');
        fetchData();
      }
    } catch (err) {
      notify('Failed to delete media', 'warning');
    }
  };

  // Newsletter subscription
  const handleNewsletterSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail })
      });
      const data = await res.json();
      if (data.success) {
        notify(data.message, 'success');
        setNewsletterEmail('');
        fetchData();
      }
    } catch (err) {
      notify('Failed to subscribe', 'warning');
    }
  };

  // AI Summary Generator
  const handleRequestAISummary = async (content: string) => {
    setAiSummaryLoading(true);
    setAiSummaryResult(null);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      const data = await res.json();
      if (res.ok) {
        setAiSummaryResult({
          summary: data.summary,
          suggestedTags: data.suggestedTags || []
        });
        notify('AI insights generated using Gemini 3.5!', 'success');
      } else {
        notify('AI service temporarily busy', 'warning');
      }
    } catch (err) {
      notify('AI request error occurred', 'warning');
    } finally {
      setAiSummaryLoading(false);
    }
  };

  // Helper inside client to check RBAC permissions
  const canPerformAction = (requiredRole: UserRole) => {
    if (!currentUser) return false;
    const rolesOrder: UserRole[] = ['reader', 'author', 'editor', 'admin', 'super_admin'];
    const currentIdx = rolesOrder.indexOf(currentUser.role);
    const requiredIdx = rolesOrder.indexOf(requiredRole);
    return currentIdx >= requiredIdx;
  };

  // Filter posts based on query, tag, category, status
  const getFilteredPosts = (publishedOnly = true) => {
    return posts.filter(post => {
      if (publishedOnly && post.status !== 'published') return false;
      
      const matchesCategory = !selectedCategory || post.categoryId === selectedCategory || post.categoryName.toLowerCase() === selectedCategory.toLowerCase();
      const matchesTag = !selectedTag || post.tags.some(t => t.toLowerCase() === selectedTag.toLowerCase());
      
      const term = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || 
        post.title.toLowerCase().includes(term) || 
        post.summary.toLowerCase().includes(term) || 
        post.content.toLowerCase().includes(term) ||
        post.authorName.toLowerCase().includes(term);

      return matchesCategory && matchesTag && matchesSearch;
    }).sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.publishedAt || a.updatedAt).getTime() - new Date(b.publishedAt || b.updatedAt).getTime();
      }
      if (sortBy === 'views') {
        return (b.viewsCount || 0) - (a.viewsCount || 0);
      }
      if (sortBy === 'likes') {
        return (b.likesCount || 0) - (a.likesCount || 0);
      }
      return new Date(b.publishedAt || b.updatedAt).getTime() - new Date(a.publishedAt || a.updatedAt).getTime();
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased flex flex-col transition-colors duration-300">
      
      {/* Toast Notifications */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm">
        {notifications.map(note => (
          <div 
            key={note.id} 
            className={`p-4 rounded-xl shadow-lg border flex items-start gap-3 transition-all transform translate-y-0 scale-100 ${
              note.type === 'success' 
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200' 
                : note.type === 'warning'
                ? 'bg-amber-50 text-amber-900 border-amber-200'
                : 'bg-blue-50 text-blue-900 border-blue-200'
            }`}
          >
            {note.type === 'success' ? <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" /> : <AlertCircle className="w-5 h-5 text-blue-600 shrink-0" />}
            <span className="text-sm font-medium">{note.text}</span>
          </div>
        ))}
      </div>

      {/* Main Public Navigation Bar */}
      {currentView !== 'admin-dashboard' && (
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            
            {/* Logo */}
            <div 
              className="flex items-center gap-3 cursor-pointer" 
              onClick={() => { setCurrentView('home'); setSelectedPostId(null); }}
            >
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg font-display">B</span>
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800 font-display">Blogos.</span>
            </div>

            {/* Quick Filter navigation links */}
            <nav className="hidden md:flex items-center gap-6">
              <button 
                onClick={() => { setCurrentView('home'); setSelectedCategory(''); setSelectedTag(''); }}
                className={`text-sm font-medium transition-colors ${!selectedCategory && !selectedTag && currentView === 'home' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Home
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => { setSelectedCategory(cat.id); setCurrentView('home'); }}
                  className={`text-sm font-medium transition-colors ${selectedCategory === cat.id && currentView === 'home' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  {cat.name}
                </button>
              ))}
            </nav>

            {/* Header Right Interactions */}
            <div className="flex items-center gap-4">
              {currentUser ? (
                <div className="flex items-center gap-3">
                  {canPerformAction('author') && (
                    <button 
                      onClick={() => {
                        setCurrentView('admin-dashboard');
                        setActiveAdminTab('posts');
                        setEditingPost({ title: '', content: '', summary: '', tags: [], categoryId: categories[0]?.id || '' });
                        setIsEditingPost(true);
                      }}
                      className="hidden sm:flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-full text-sm font-medium transition-all shadow-sm"
                    >
                      <Plus className="w-4 h-4" /> Create Post
                    </button>
                  )}
                  {canPerformAction('author') && (
                    <button 
                      onClick={() => setCurrentView('admin-dashboard')}
                      className="text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-blue-600 px-3 py-1 border border-slate-200 rounded-md transition-colors"
                    >
                      CMS Dashboard
                    </button>
                  )}
                  <div 
                    onClick={() => setCurrentView('user-dashboard')}
                    className="flex items-center gap-2 cursor-pointer border border-slate-200 rounded-full pl-2 pr-3 py-1 hover:bg-slate-50 transition-colors"
                  >
                    <img 
                      src={currentUser.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"} 
                      alt={currentUser.name} 
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div className="text-left hidden sm:block">
                      <p className="text-xs font-semibold text-slate-800 leading-none">{currentUser.name}</p>
                      <span className="text-[10px] text-slate-500 capitalize leading-none">{currentUser.role.replace('_', ' ')}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => { setCurrentView('auth'); setAuthMode('login'); }}
                  className="bg-slate-900 text-white hover:bg-slate-800 px-5 py-2 rounded-full text-sm font-medium transition-all shadow-sm"
                >
                  Sign In
                </button>
              )}
            </div>

          </div>
        </header>
      )}

      {/* Main Container */}
      <div className="flex-1 w-full flex overflow-hidden">
        
        {/* ==================================================== */}
        {/* VIEW: HOME & BLOG LISTINGS                           */}
        {/* ==================================================== */}
        {currentView === 'home' && (
          <main className="flex-1 overflow-y-auto">
            
            {/* Hero Section */}
            {!selectedCategory && !selectedTag && !searchQuery && (
              <section className="bg-white border-b border-slate-200 py-16 px-6">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  <div className="lg:col-span-7 space-y-6">
                    <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                      <Sparkles className="w-3.5 h-3.5" /> Next-Gen Engineering & Design Chronicles
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight font-display leading-[1.05]">
                      Uncompromised quality. <span className="text-blue-600 font-serif">Sincere</span> design.
                    </h1>
                    <p className="text-lg text-slate-600 max-w-xl leading-relaxed">
                      Deep technical exploration into compiler logic, aesthetic minimalist systems, and high-performance server runtimes compiled for engineers.
                    </p>
                    
                    {/* Hero Interactive Search & Stats */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-3 w-5 h-5 text-slate-400" />
                        <input 
                          type="text" 
                          placeholder="Search state-of-the-art archives..." 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-11 pr-4 py-3 bg-slate-100 border border-slate-200/50 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                        />
                      </div>
                      <button 
                        onClick={() => setSearchQuery('TypeScript')}
                        className="px-4 py-3 border border-slate-200 rounded-full text-xs font-medium hover:bg-slate-50 transition-colors"
                      >
                        Trending: TypeScript
                      </button>
                    </div>

                    <div className="flex items-center gap-6 pt-6 border-t border-slate-100 text-slate-500 text-sm">
                      <div>
                        <span className="block text-2xl font-bold text-slate-900 font-display">128K+</span>
                        Monthly Readers
                      </div>
                      <div className="w-px h-8 bg-slate-200"></div>
                      <div>
                        <span className="block text-2xl font-bold text-slate-900 font-display">300+</span>
                        Articles Published
                      </div>
                      <div className="w-px h-8 bg-slate-200"></div>
                      <div>
                        <span className="block text-2xl font-bold text-slate-900 font-display">99.9%</span>
                        System Uptime
                      </div>
                    </div>
                  </div>

                  {/* Featured Post Hero Card */}
                  <div className="lg:col-span-5">
                    {posts.filter(p => p.isFeatured && p.status === 'published')[0] && (
                      <div 
                        onClick={() => {
                          setSelectedPostId(posts.filter(p => p.isFeatured)[0].id);
                          setCurrentView('blog-details');
                        }}
                        className="group bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer"
                      >
                        <div className="relative h-64 overflow-hidden">
                          <img 
                            src={posts.filter(p => p.isFeatured)[0].featuredImage} 
                            alt={posts.filter(p => p.isFeatured)[0].title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                          />
                          <span className="absolute top-4 left-4 bg-blue-600 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                            Featured
                          </span>
                        </div>
                        <div className="p-6 space-y-3">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span>{posts.filter(p => p.isFeatured)[0].categoryName}</span>
                            <span>•</span>
                            <span>{posts.filter(p => p.isFeatured)[0].readingTimeMin} min read</span>
                          </div>
                          <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 font-display">
                            {posts.filter(p => p.isFeatured)[0].title}
                          </h3>
                          <p className="text-sm text-slate-600 line-clamp-2">
                            {posts.filter(p => p.isFeatured)[0].summary}
                          </p>
                          <div className="flex items-center gap-3 pt-2">
                            <img 
                              src={posts.filter(p => p.isFeatured)[0].authorAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"} 
                              alt="author" 
                              className="w-8 h-8 rounded-full object-cover"
                            />
                            <span className="text-xs font-semibold text-slate-700">{posts.filter(p => p.isFeatured)[0].authorName}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Filter controls & Title bar */}
            <section className="max-w-7xl mx-auto px-6 py-10">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6 mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-950 font-display">
                    {selectedCategory ? `Category: ${categories.find(c => c.id === selectedCategory)?.name}` : selectedTag ? `Tag: #${selectedTag}` : 'Explore Chronicles'}
                  </h2>
                  <p className="text-sm text-slate-500">
                    Showing {getFilteredPosts().length} verified technical publications
                  </p>
                </div>

                {/* Listing Filter Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  <select 
                    value={selectedCategory} 
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-white border border-slate-200 text-slate-700 rounded-lg px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer"
                  >
                    <option value="">All Categories</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>

                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white border border-slate-200 text-slate-700 rounded-lg px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="views">Most Viewed</option>
                    <option value="likes">Most Popular</option>
                  </select>

                  {(selectedCategory || selectedTag || searchQuery) && (
                    <button 
                      onClick={() => { setSelectedCategory(''); setSelectedTag(''); setSearchQuery(''); }}
                      className="text-xs font-semibold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-lg transition-colors border border-rose-100"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>

              {/* Grid of articles */}
              {getFilteredPosts().length === 0 ? (
                <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl p-8 max-w-md mx-auto">
                  <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-900 font-display">No articles found</h3>
                  <p className="text-sm text-slate-500 mt-1">Try adjusting your filters or search terms for another lookup.</p>
                  <button 
                    onClick={() => { setSelectedCategory(''); setSelectedTag(''); setSearchQuery(''); }}
                    className="mt-6 bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-medium"
                  >
                    Reset Search Parameters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {getFilteredPosts().map(post => (
                    <article 
                      key={post.id}
                      onClick={() => { setSelectedPostId(post.id); setCurrentView('blog-details'); }}
                      className="group bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col h-full"
                    >
                      <div className="relative h-48 overflow-hidden bg-slate-100">
                        <img 
                          src={post.featuredImage} 
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                        />
                        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-slate-800 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-md border border-slate-100 shadow-xs">
                          {post.categoryName}
                        </span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readingTimeMin} min read</span>
                            <span>•</span>
                            <span>{new Date(post.publishedAt || post.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 font-display">
                            {post.title}
                          </h3>
                          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                            {post.summary}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <img 
                              src={post.authorAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"} 
                              alt="author" 
                              className="w-6 h-6 rounded-full object-cover"
                            />
                            <span className="text-xs font-medium text-slate-700">{post.authorName}</span>
                          </div>
                          <div className="flex items-center gap-3 text-slate-400 text-xs">
                            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {post.viewsCount}</span>
                            <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {post.likesCount}</span>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Newsletter Subscription Footer Panel */}
            <section className="bg-slate-900 text-white py-16 px-6 mt-20 border-t border-slate-800">
              <div className="max-w-4xl mx-auto text-center space-y-6">
                <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center mx-auto border border-blue-500/20">
                  <Send className="w-6 h-6" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold font-display">Subscribe to the Blogos Intelligence digest</h3>
                <p className="text-slate-400 max-w-lg mx-auto text-sm leading-relaxed">
                  Join 8,000+ engineers receiving curated insights on framework engineering, minimal layouts, and design sincerity directly to their inboxes twice a week.
                </p>

                <form onSubmit={handleNewsletterSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
                  <input 
                    type="email" 
                    required
                    placeholder="Enter your professional email..." 
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="flex-1 bg-slate-800 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button 
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md shrink-0"
                  >
                    Subscribe Now
                  </button>
                </form>
                <p className="text-xs text-slate-500">Zero spam. Pure technical logs. Unsubscribe with a single click at any time.</p>
              </div>
            </section>

            {/* Footer Credits */}
            <footer className="bg-slate-950 text-slate-500 text-xs py-8 border-t border-slate-900 text-center">
              <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="font-display font-semibold text-slate-400">© 2026 Blogos Inc. All technical rights reserved.</span>
                <div className="flex items-center gap-6">
                  <a href="#" className="hover:underline">Sitemap</a>
                  <a href="#" className="hover:underline">Robots.txt</a>
                  <a href="#" className="hover:underline">Privacy Policy</a>
                  <a href="#" className="hover:underline">Terms of Sincerity</a>
                </div>
              </div>
            </footer>

          </main>
        )}

        {/* ==================================================== */}
        {/* VIEW: BLOG DETAILS PAGE & ARTICLES                 */}
        {/* ==================================================== */}
        {currentView === 'blog-details' && postDetail && (
          <main className="flex-1 overflow-y-auto bg-white py-12 px-6">
            <div className="max-w-3xl mx-auto space-y-8">
              
              {/* Back Button */}
              <button 
                onClick={() => { setCurrentView('home'); setPostDetail(null); setAiSummaryResult(null); }}
                className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 font-medium transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Explore
              </button>

              {/* Title Header */}
              <div className="space-y-4">
                <span className="bg-blue-50 text-blue-700 text-xs font-bold tracking-wider uppercase px-3 py-1.5 rounded-md border border-blue-100">
                  {postDetail.categoryName}
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight font-display leading-[1.1]">
                  {postDetail.title}
                </h1>
                <p className="text-lg text-slate-600 font-medium italic">
                  "{postDetail.summary}"
                </p>

                {/* Author Info */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-y border-slate-100 py-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={postDetail.authorAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"} 
                      alt="author" 
                      className="w-10 h-10 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{postDetail.authorName}</h4>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{new Date(postDetail.publishedAt || postDetail.updatedAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{postDetail.readingTimeMin} min read</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => {
                        postDetail.likesCount++;
                        notify('You appreciated this article!', 'success');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-rose-600 transition-colors text-xs font-semibold"
                    >
                      <Heart className="w-4 h-4" /> {postDetail.likesCount}
                    </button>
                    <button 
                      onClick={() => notify('Saved to your bookmarks panel', 'success')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-blue-600 transition-colors text-xs font-semibold"
                    >
                      <Bookmark className="w-4 h-4" /> Save
                    </button>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(window.location.href);
                        notify('Link copied to clipboard!', 'success');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-blue-600 transition-colors text-xs font-semibold"
                    >
                      <Share2 className="w-4 h-4" /> Share
                    </button>
                  </div>
                </div>
              </div>

              {/* Cover Image */}
              <div className="h-96 rounded-3xl overflow-hidden border border-slate-200">
                <img 
                  src={postDetail.featuredImage} 
                  alt={postDetail.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* AI Gemini Section */}
              <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-500/10 text-blue-400 rounded-lg flex items-center justify-center border border-blue-500/20">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold font-display">Gemini 3.5 Content Analyst</h4>
                      <p className="text-[10px] text-slate-400">Server-Side Intelligent Article Digest</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRequestAISummary(postDetail.content)}
                    disabled={aiSummaryLoading}
                    className="bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-800 text-xs font-semibold px-4 py-2 rounded-xl transition-colors shrink-0"
                  >
                    {aiSummaryLoading ? 'Generating...' : 'Analyze Content'}
                  </button>
                </div>

                {aiSummaryResult && (
                  <div className="pt-4 border-t border-slate-800 space-y-3 animate-fade-in">
                    <p className="text-sm text-slate-300 leading-relaxed italic">
                      "{aiSummaryResult.summary}"
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Suggested Tags:</span>
                      {aiSummaryResult.suggestedTags.map(tag => (
                        <span key={tag} className="text-xs bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded-md">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Main Content Body */}
              <div 
                className="prose max-w-none prose-slate leading-relaxed text-slate-800 space-y-6"
                dangerouslySetInnerHTML={{ __html: postDetail.content }}
              />

              {/* Tag Badges */}
              <div className="flex flex-wrap items-center gap-2 pt-6 border-t border-slate-100">
                {postDetail.tags.map(tag => (
                  <span 
                    key={tag}
                    onClick={() => { setSelectedTag(tag); setCurrentView('home'); }}
                    className="text-xs bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 px-3 py-1 rounded-full cursor-pointer transition-colors"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Author Bio Panel */}
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 flex flex-col sm:flex-row gap-5">
                <img 
                  src={postDetail.authorAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"} 
                  alt="author" 
                  className="w-16 h-16 rounded-full object-cover border border-slate-200 shrink-0 self-start sm:self-center"
                />
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-slate-900">Published by {postDetail.authorName}</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Senior engineering strategist contributing premium, deep technical logs. Follow for regular compilation tips.
                  </p>
                  <button 
                    onClick={() => notify('You are now following this author', 'success')}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Follow Author +
                  </button>
                </div>
              </div>

              {/* Comments Section */}
              <div className="space-y-6 pt-10 border-t border-slate-200">
                <h3 className="text-xl font-bold font-display text-slate-950 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-slate-400" /> Comments ({postDetailComments.length})
                </h3>

                {/* Post comment form */}
                <form onSubmit={handleAddComment} className="space-y-3">
                  <textarea 
                    rows={3}
                    placeholder="Contribute to the technical discourse... (supports markdown/syntax suggestions)"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-500">Please remain respectful of standards.</span>
                    <button 
                      type="submit"
                      className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm"
                    >
                      Post Comment
                    </button>
                  </div>
                </form>

                {/* Comments List */}
                <div className="space-y-4">
                  {postDetailComments.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-6">No comments recorded yet. Be the first to start the discussion!</p>
                  ) : (
                    postDetailComments.map(com => (
                      <div key={com.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <img 
                              src={com.userAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"} 
                              alt="avatar" 
                              className="w-6 h-6 rounded-full object-cover"
                            />
                            <span className="text-xs font-bold text-slate-800">{com.userName}</span>
                            <span className="text-[10px] text-slate-400">{new Date(com.createdAt).toLocaleDateString()}</span>
                          </div>
                          {currentUser && (currentUser.id === com.userId || canPerformAction('editor')) && (
                            <button 
                              onClick={() => handleDeleteComment(com.id)}
                              className="text-slate-400 hover:text-rose-600 transition-colors"
                              title="Delete comment"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{com.content}</p>
                      </div>
                    ))
                  )}
                </div>

              </div>

            </div>
          </main>
        )}

        {/* ==================================================== */}
        {/* VIEW: USER PROFILE / DASHBOARD                       */}
        {/* ==================================================== */}
        {currentView === 'user-dashboard' && currentUser && (
          <main className="flex-1 overflow-y-auto bg-slate-50 py-12 px-6">
            <div className="max-w-4xl mx-auto space-y-8">
              
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold font-display text-slate-900">Account Dashboard</h1>
                  <p className="text-sm text-slate-500">Manage your credentials, bio details, and system preferences.</p>
                </div>
                <button 
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 px-4 py-2 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>

              {/* Info Matrix */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Visual Avatar Card */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6 text-center">
                  <div className="relative w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-slate-200">
                    <img 
                      src={currentUser.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"} 
                      alt={currentUser.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-lg font-display text-slate-900">{currentUser.name}</h3>
                    <p className="text-xs text-slate-500">{currentUser.email}</p>
                    <span className="inline-block mt-2 text-xs font-semibold px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100 uppercase tracking-wider">
                      {currentUser.role.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-4 border-t border-slate-100">
                    <div>
                      <span className="block text-lg font-bold text-slate-900">{currentUser.followerCount}</span>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Followers</span>
                    </div>
                    <div>
                      <span className="block text-lg font-bold text-slate-900">{currentUser.followingCount}</span>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Following</span>
                    </div>
                  </div>
                </div>

                {/* Edit Biography Fields */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
                  <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-3 font-display">Biography Settings</h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-500">Display Full Name</label>
                      <input 
                        type="text" 
                        value={currentUser.name}
                        onChange={(e) => handleUpdateProfile({ name: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-500">Short Professional Bio</label>
                      <textarea 
                        rows={3}
                        value={currentUser.bio || ''}
                        onChange={(e) => handleUpdateProfile({ bio: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm focus:bg-white focus:outline-none"
                        placeholder="Write something about your industry skills..."
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-500">Twitter Handle</label>
                        <input 
                          type="text" 
                          value={currentUser.socials?.twitter || ''}
                          onChange={(e) => handleUpdateProfile({ socials: { ...currentUser.socials, twitter: e.target.value } })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-500">GitHub Profile</label>
                        <input 
                          type="text" 
                          value={currentUser.socials?.github || ''}
                          onChange={(e) => handleUpdateProfile({ socials: { ...currentUser.socials, github: e.target.value } })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Database Synchronization</p>
                      <p className="text-[10px] text-slate-400">Your profile details are stored securely in local JSON-persistent engines.</p>
                    </div>
                    <span className="text-xs font-medium text-emerald-600 flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Sync Complete
                    </span>
                  </div>
                </div>

              </div>

            </div>
          </main>
        )}

        {/* ==================================================== */}
        {/* VIEW: AUTHENTICATION LOGIN & REGISTER                */}
        {/* ==================================================== */}
        {currentView === 'auth' && (
          <main className="flex-1 flex items-center justify-center bg-slate-100 py-20 px-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-md max-w-md w-full space-y-6">
              
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center mx-auto shadow-md">
                  <span className="font-bold text-2xl font-display">B</span>
                </div>
                <h2 className="text-2xl font-bold font-display text-slate-900">
                  {authMode === 'login' ? 'Sign in to Blogos' : 'Join the technical network'}
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Authentication automatically provisions user dashboards and content access.
                </p>
              </div>

              <form onSubmit={authMode === 'login' ? handleLogin : handleRegister} className="space-y-4">
                
                {authMode === 'register' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500">Full Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Sarah Jenkins"
                      value={nameField}
                      onChange={(e) => setNameField(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Professional Email</label>
                  <input 
                    type="email" 
                    required
                    placeholder="sarah@cmsblog.com"
                    value={emailField}
                    onChange={(e) => setEmailField(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 font-display">Secure Password</label>
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••••••"
                    value={passwordField}
                    onChange={(e) => setPasswordField(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>

                {authMode === 'register' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500">Select CMS Access Role</label>
                    <select
                      value={roleField}
                      onChange={(e) => setRoleField(e.target.value as UserRole)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                    >
                      <option value="reader">Reader (Access/Bookmark only)</option>
                      <option value="author">Author (Submit drafts/analytics)</option>
                      <option value="editor">Editor (Moderate comments/posts)</option>
                      <option value="admin">Administrator (Full site control)</option>
                      <option value="super_admin">Super Admin (System Settings / Backup)</option>
                    </select>
                  </div>
                )}

                <button 
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold text-sm transition-all shadow-md mt-2"
                >
                  {authMode === 'login' ? 'Continue with Email' : 'Register Account'}
                </button>
              </form>

              <div className="text-center pt-2">
                <button 
                  onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  {authMode === 'login' ? "Don't have an account? Create one" : 'Already have an account? Sign in'}
                </button>
              </div>

            </div>
          </main>
        )}

        {/* ==================================================== */}
        {/* VIEW: ADMIN CMS SYSTEM PLATFORM OVERVIEW             */}
        {/* ==================================================== */}
        {currentView === 'admin-dashboard' && currentUser && (
          <div className="flex-1 flex bg-slate-50 overflow-hidden">
            
            {/* Sidebar Navigation Panel matching theme exactly */}
            <aside className="w-64 h-full border-r border-slate-200 bg-white flex flex-col shrink-0">
              <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center cursor-pointer" onClick={() => setCurrentView('home')}>
                  <span className="text-white font-bold text-lg font-display">B</span>
                </div>
                <span className="font-bold text-xl tracking-tight text-slate-800 font-display">Blogos.</span>
              </div>
              
              {/* Navigation lists */}
              <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                <button 
                  onClick={() => { setActiveAdminTab('overview'); setIsEditingPost(false); }}
                  className={`w-full px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeAdminTab === 'overview' && !isEditingPost ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  <BarChart3 className="w-4 h-4 shrink-0" />
                  <span>Dashboard Overview</span>
                </button>

                <button 
                  onClick={() => { setActiveAdminTab('posts'); setIsEditingPost(false); }}
                  className={`w-full px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeAdminTab === 'posts' || isEditingPost ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>Articles CRUD</span>
                </button>

                <button 
                  onClick={() => { setActiveAdminTab('categories'); setIsEditingPost(false); }}
                  className={`w-full px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeAdminTab === 'categories' && !isEditingPost ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  <Folder className="w-4 h-4 shrink-0" />
                  <span>Categories List</span>
                </button>

                <button 
                  onClick={() => { setActiveAdminTab('comments'); setIsEditingPost(false); }}
                  className={`w-full px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeAdminTab === 'comments' && !isEditingPost ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>Moderation Queue</span>
                </button>

                <button 
                  onClick={() => { setActiveAdminTab('media'); setIsEditingPost(false); }}
                  className={`w-full px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeAdminTab === 'media' && !isEditingPost ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  <ImageIcon className="w-4 h-4 shrink-0" />
                  <span>Media Assets</span>
                </button>

                {canPerformAction('admin') && (
                  <div className="pt-4 border-t border-slate-100 mt-4 space-y-1">
                    <span className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">System Guard</span>
                    
                    <button 
                      onClick={() => { setActiveAdminTab('users'); setIsEditingPost(false); }}
                      className={`w-full px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeAdminTab === 'users' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                      <Users className="w-4 h-4 shrink-0" />
                      <span>Roles & Access</span>
                    </button>

                    <button 
                      onClick={() => { setActiveAdminTab('analytics'); setIsEditingPost(false); }}
                      className={`w-full px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeAdminTab === 'analytics' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                      <Activity className="w-4 h-4 shrink-0" />
                      <span>Advanced Stats</span>
                    </button>

                    <button 
                      onClick={() => { setActiveAdminTab('logs'); setIsEditingPost(false); }}
                      className={`w-full px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeAdminTab === 'logs' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>Audit Trails</span>
                    </button>
                  </div>
                )}
              </nav>

              {/* Sidebar bottom user badge */}
              <div className="p-4 border-t border-slate-100 bg-slate-50">
                <div className="flex items-center gap-3 px-2">
                  <img 
                    src={currentUser.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"} 
                    alt={currentUser.name} 
                    className="w-10 h-10 rounded-full object-cover border border-slate-200"
                  />
                  <div className="overflow-hidden text-left">
                    <p className="text-sm font-bold truncate text-slate-800 leading-none">{currentUser.name}</p>
                    <p className="text-[10px] text-slate-500 capitalize mt-1 leading-none">{currentUser.role.replace('_', ' ')}</p>
                  </div>
                </div>
              </div>
            </aside>

            {/* Admin Right-hand Viewport */}
            <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
              
              {/* Header inside admin views */}
              <header className="h-16 border-b border-slate-200 bg-white px-8 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4 flex-1">
                  <div className="relative w-64">
                    <input 
                      type="text" 
                      placeholder="Search across index systems..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-full text-xs focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none transition-all"
                    />
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2 text-xs text-slate-500 border-r pr-6 border-slate-200">
                    <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> DB Connection Sincere</span>
                  </div>
                  <button 
                    onClick={() => {
                      setEditingPost({ title: '', content: '', summary: '', tags: [], categoryId: categories[0]?.id || '' });
                      setIsEditingPost(true);
                    }}
                    className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition-all"
                  >
                    + Create Post
                  </button>
                  <button 
                    onClick={() => { setCurrentView('home'); setSelectedPostId(null); }}
                    className="text-xs font-semibold hover:text-blue-600 text-slate-600 border border-slate-200 px-3 py-2 rounded-lg transition-colors"
                  >
                    Public Website
                  </button>
                </div>
              </header>

              {/* View switch inside Admin Dashboard */}
              <div className="p-8 space-y-8 flex-1">
                
                {/* 1. EDITING / CREATING ARTICLE SUBVIEW */}
                {isEditingPost && editingPost && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900 font-display">
                          {editingPost.id ? 'Edit Content Resource' : 'Compile New Technical Publication'}
                        </h2>
                        <p className="text-xs text-slate-500">Slug will generate automatically based on resource headers.</p>
                      </div>
                      <button 
                        onClick={() => { setIsEditingPost(false); setEditingPost(null); }}
                        className="text-slate-400 hover:text-slate-600 border border-slate-200 p-2 rounded-lg"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <form onSubmit={handleSavePost} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                      
                      {/* Left Column Fields */}
                      <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-500">Article Title</label>
                          <input 
                            type="text" 
                            required
                            value={editingPost.title || ''}
                            onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="State-of-the-Art Compilation Logic"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-500">Summary / Excerpt</label>
                          <textarea 
                            rows={2}
                            value={editingPost.summary || ''}
                            onChange={(e) => setEditingPost({ ...editingPost, summary: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs focus:bg-white focus:outline-none"
                            placeholder="A concise, professional 1-2 sentence preview..."
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-500">Cover Image URL (Unsplash)</label>
                          <input 
                            type="text" 
                            value={editingPost.featuredImage || ''}
                            onChange={(e) => setEditingPost({ ...editingPost, featuredImage: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs focus:bg-white focus:outline-none"
                            placeholder="https://images.unsplash.com/..."
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-500">Rich Body Content (HTML formatting accepted)</label>
                          <textarea 
                            rows={12}
                            value={editingPost.content || ''}
                            onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-mono focus:bg-white focus:outline-none"
                            placeholder="<h2>Write beautiful headings</h2><p>and paragraphs here...</p>"
                          />
                        </div>
                      </div>

                      {/* Right Column Configurations */}
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-6">
                        <h3 className="font-bold border-b border-slate-100 pb-3 font-display text-sm text-slate-800">Article Settings</h3>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-500">Category</label>
                          <select 
                            value={editingPost.categoryId || ''}
                            onChange={(e) => setEditingPost({ ...editingPost, categoryId: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                          >
                            <option value="">Select Category</option>
                            {categories.map(c => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-500">Tags (comma separated)</label>
                          <input 
                            type="text" 
                            value={editingPost.tags?.join(', ') || ''}
                            onChange={(e) => setEditingPost({ ...editingPost, tags: e.target.value.split(',').map(t => t.trim()) })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs focus:bg-white focus:outline-none"
                            placeholder="TypeScript, Web Dev"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-500">Publication Status</label>
                          <select 
                            value={editingPost.status || 'draft'}
                            onChange={(e) => setEditingPost({ ...editingPost, status: e.target.value as any })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                          >
                            <option value="draft">Draft (Private)</option>
                            <option value="review">Submit for Review</option>
                            {canPerformAction('editor') && <option value="published">Publish Instantly</option>}
                            <option value="archived">Archived</option>
                          </select>
                        </div>

                        <div className="border-t border-slate-100 pt-4 space-y-3">
                          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={!!editingPost.isFeatured}
                              onChange={(e) => setEditingPost({ ...editingPost, isFeatured: e.target.checked })}
                              className="rounded border-slate-300"
                            />
                            Feature this article on top carousel
                          </label>

                          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={!!editingPost.isPinned}
                              onChange={(e) => setEditingPost({ ...editingPost, isPinned: e.target.checked })}
                              className="rounded border-slate-300"
                            />
                            Pin article to listings head
                          </label>
                        </div>

                        <div className="border-t border-slate-100 pt-4 flex gap-2">
                          <button 
                            type="submit"
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-sm"
                          >
                            Save Resource
                          </button>
                          <button 
                            type="button" 
                            onClick={() => { setIsEditingPost(false); setEditingPost(null); }}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold py-2.5 px-4 rounded-xl"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>

                    </form>
                  </div>
                )}

                {/* 2. ADMIN DASHBOARD OVERVIEW TAB */}
                {!isEditingPost && activeAdminTab === 'overview' && (
                  <div className="space-y-8 animate-fade-in">
                    
                    <div className="flex items-end justify-between">
                      <div>
                        <h1 className="text-2xl font-bold text-slate-900 font-display">Dashboard Overview</h1>
                        <p className="text-sm text-slate-500">Welcome back, {currentUser.name}. Operational integrity looks clean today.</p>
                      </div>
                      <span className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600">Last 7 Days (Realtime Sync)</span>
                    </div>

                    {/* Stats Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Views</p>
                        <div className="flex items-end justify-between mt-2">
                          <h2 className="text-3xl font-extrabold font-display">{analytics?.views || 0}</h2>
                          <span className="text-emerald-600 text-xs font-bold px-2 py-0.5 bg-emerald-50 rounded-full">+12.5%</span>
                        </div>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Unique Visitors</p>
                        <div className="flex items-end justify-between mt-2">
                          <h2 className="text-3xl font-extrabold font-display">{analytics?.uniqueVisitors || 0}</h2>
                          <span className="text-emerald-600 text-xs font-bold px-2 py-0.5 bg-emerald-50 rounded-full">+5.4%</span>
                        </div>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Subscribers</p>
                        <div className="flex items-end justify-between mt-2">
                          <h2 className="text-3xl font-extrabold font-display">{analytics?.subscribers || 0}</h2>
                          <span className="text-blue-600 text-xs font-bold px-2 py-0.5 bg-blue-50 rounded-full">+1.2%</span>
                        </div>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">System Health</p>
                        <div className="flex items-end justify-between mt-2">
                          <h2 className="text-3xl font-extrabold font-display text-emerald-600">100%</h2>
                          <span className="text-emerald-600 text-xs font-bold px-2 py-0.5 bg-emerald-50 rounded-full">Optimal</span>
                        </div>
                      </div>
                    </div>

                    {/* Content Grid (Recent posts and charts) */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      
                      {/* Left: Recent Posts Table */}
                      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                          <h3 className="font-bold text-slate-800 font-display">Recent Publications</h3>
                          <button 
                            onClick={() => setActiveAdminTab('posts')}
                            className="text-blue-600 text-xs font-semibold hover:underline"
                          >
                            View All
                          </button>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left">
                            <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase tracking-wider">
                              <tr>
                                <th className="px-6 py-3 font-semibold">Post Title</th>
                                <th className="px-6 py-3 font-semibold">Category</th>
                                <th className="px-6 py-3 font-semibold">Status</th>
                                <th className="px-6 py-3 font-semibold text-right">Views</th>
                              </tr>
                            </thead>
                            <tbody className="text-xs text-slate-600">
                              {posts.slice(0, 4).map(post => (
                                <tr key={post.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                  <td className="px-6 py-4 font-semibold text-slate-900 truncate max-w-xs">{post.title}</td>
                                  <td className="px-6 py-4">{post.categoryName}</td>
                                  <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                                      post.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                                    }`}>
                                      {post.status}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-right font-mono font-semibold">{post.viewsCount}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Right: Traffic Trend Chart */}
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-slate-800 font-display">Traffic Trend</h3>
                          <p className="text-[10px] text-slate-400">Total requests logged globally in 7 days</p>
                        </div>
                        
                        <div className="h-40 w-full mt-2">
                          {analytics?.viewsHistory && (
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={analytics.viewsHistory}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="date" tick={{fontSize: 9}} />
                                <YAxis tick={{fontSize: 9}} />
                                <Tooltip />
                                <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} />
                              </LineChart>
                            </ResponsiveContainer>
                          )}
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold border-t border-slate-100 pt-4">
                          <span>Edge Node: Europe-West</span>
                          <span>Auto-Refreshed: Live</span>
                        </div>
                      </div>

                    </div>

                  </div>
                )}

                {/* 3. POSTS CRUD TAB */}
                {!isEditingPost && activeAdminTab === 'posts' && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900 font-display">Articles CMS Inventory</h2>
                        <p className="text-xs text-slate-500">Edit content, duplicate drafts, or audit SEO metadata fields.</p>
                      </div>
                      <button 
                        onClick={() => {
                          setEditingPost({ title: '', content: '', summary: '', tags: [], categoryId: categories[0]?.id || '' });
                          setIsEditingPost(true);
                        }}
                        className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all"
                      >
                        + Create Post
                      </button>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="px-6 py-3 font-semibold">Title</th>
                              <th className="px-6 py-3 font-semibold">Author</th>
                              <th className="px-6 py-3 font-semibold">Category</th>
                              <th className="px-6 py-3 font-semibold">Status</th>
                              <th className="px-6 py-3 font-semibold text-center">Featured / Pinned</th>
                              <th className="px-6 py-3 font-semibold text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="text-xs text-slate-600 divide-y divide-slate-100">
                            {posts.map(post => (
                              <tr key={post.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 font-semibold text-slate-900 max-w-xs truncate">{post.title}</td>
                                <td className="px-6 py-4">{post.authorName}</td>
                                <td className="px-6 py-4">{post.categoryName}</td>
                                <td className="px-6 py-4">
                                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                    post.status === 'published' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-50 text-slate-500 border border-slate-100'
                                  }`}>
                                    {post.status}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    {post.isFeatured && <span className="bg-blue-50 text-blue-700 text-[9px] px-1.5 py-0.5 rounded border border-blue-100 font-bold uppercase">Featured</span>}
                                    {post.isPinned && <span className="bg-amber-50 text-amber-700 text-[9px] px-1.5 py-0.5 rounded border border-amber-100 font-bold uppercase">Pinned</span>}
                                    {!post.isFeatured && !post.isPinned && <span className="text-slate-300">-</span>}
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button 
                                      onClick={() => { setEditingPost(post); setIsEditingPost(true); }}
                                      className="text-slate-500 hover:text-blue-600 p-1.5 bg-slate-50 border border-slate-100 rounded-lg transition-all"
                                      title="Edit article"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button 
                                      onClick={() => handleDuplicatePost(post.id)}
                                      className="text-slate-500 hover:text-blue-600 p-1.5 bg-slate-50 border border-slate-100 rounded-lg transition-all"
                                      title="Duplicate draft"
                                    >
                                      <Copy className="w-4 h-4" />
                                    </button>
                                    <button 
                                      onClick={() => handleDeletePost(post.id)}
                                      className="text-slate-500 hover:text-rose-600 p-1.5 bg-slate-50 border border-slate-100 rounded-lg transition-all"
                                      title="Delete article"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. CATEGORIES LIST TAB */}
                {activeAdminTab === 'categories' && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900 font-display">Categories Configuration</h2>
                        <p className="text-xs text-slate-500">Add dynamic buckets to map and catalog publications.</p>
                      </div>
                      <button 
                        onClick={() => setIsNewCategoryModalOpen(true)}
                        className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all"
                      >
                        + Add Category
                      </button>
                    </div>

                    {/* New Category mini dialog inline */}
                    {isNewCategoryModalOpen && (
                      <form onSubmit={handleCreateCategory} className="bg-white p-6 rounded-2xl border border-blue-200 shadow-sm max-w-md space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-slate-900 font-display text-sm">Create New Category</h4>
                          <button type="button" onClick={() => setIsNewCategoryModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="space-y-3">
                          <input 
                            type="text" 
                            required
                            placeholder="Category Name (e.g. AI Strategy)" 
                            value={newCategoryData.name}
                            onChange={(e) => setNewCategoryData({ ...newCategoryData, name: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs focus:bg-white focus:outline-none"
                          />
                          <input 
                            type="text" 
                            placeholder="Description of dynamic target content..." 
                            value={newCategoryData.description}
                            onChange={(e) => setNewCategoryData({ ...newCategoryData, description: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs focus:bg-white focus:outline-none"
                          />
                        </div>
                        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-xl text-xs font-semibold">Compile Category</button>
                      </form>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {categories.map(cat => (
                        <div key={cat.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
                          <div className="space-y-2">
                            <span className="inline-block p-2 bg-blue-50 text-blue-700 border border-blue-100 rounded-xl">
                              <Folder className="w-5 h-5" />
                            </span>
                            <h3 className="font-bold text-slate-900 font-display text-base">{cat.name}</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">{cat.description}</p>
                          </div>
                          <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-[10px] text-slate-400 uppercase font-semibold">
                            <span>{cat.articleCount} published logs</span>
                            <span className="text-blue-600 hover:underline cursor-pointer" onClick={() => { setSelectedCategory(cat.id); setCurrentView('home'); }}>View Listing →</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. MODERATION COMMENTS TAB */}
                {activeAdminTab === 'comments' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 font-display">Discussion Moderation</h2>
                      <p className="text-xs text-slate-500">Approve logs, flag spam structures, or remove invalid contributions.</p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="px-6 py-3 font-semibold">Comment Source</th>
                              <th className="px-6 py-3 font-semibold">Article Path</th>
                              <th className="px-6 py-3 font-semibold">Comment Excerpt</th>
                              <th className="px-6 py-3 font-semibold">Status</th>
                              <th className="px-6 py-3 font-semibold text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="text-xs text-slate-600 divide-y divide-slate-100">
                            {comments.map(com => (
                              <tr key={com.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 font-semibold text-slate-900">{com.userName}</td>
                                <td className="px-6 py-4 text-slate-500 truncate max-w-xs">{com.postTitle}</td>
                                <td className="px-6 py-4 max-w-xs truncate italic text-slate-500">"{com.content}"</td>
                                <td className="px-6 py-4">
                                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase border ${
                                    com.isSpam ? 'bg-rose-50 text-rose-700 border-rose-100' : com.isApproved ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                                  }`}>
                                    {com.isSpam ? 'Spam' : com.isApproved ? 'Approved' : 'Pending'}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    {!com.isApproved && (
                                      <button 
                                        onClick={() => handleModerateComment(com.id, { isApproved: true })}
                                        className="text-emerald-600 hover:bg-emerald-50 px-2 py-1 border border-emerald-200 rounded-lg text-[10px] font-semibold"
                                      >
                                        Approve
                                      </button>
                                    )}
                                    {!com.isSpam && (
                                      <button 
                                        onClick={() => handleModerateComment(com.id, { isSpam: true })}
                                        className="text-rose-600 hover:bg-rose-50 px-2 py-1 border border-rose-200 rounded-lg text-[10px] font-semibold"
                                      >
                                        Flag Spam
                                      </button>
                                    )}
                                    <button 
                                      onClick={() => handleDeleteComment(com.id)}
                                      className="text-slate-400 hover:text-rose-600 p-1 bg-slate-100 border rounded-lg"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. MEDIA ASSETS TAB */}
                {activeAdminTab === 'media' && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900 font-display">Media Library</h2>
                        <p className="text-xs text-slate-500">Fast visual assets with responsive CDN optimization previews.</p>
                      </div>
                      <button 
                        onClick={handleMediaUploadSimulation}
                        className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all"
                      >
                        + Bulk Upload Assets
                      </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      {media.map(item => (
                        <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200 group flex flex-col">
                          <div className="h-32 bg-slate-100 relative overflow-hidden shrink-0">
                            <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button 
                                onClick={() => handleDeleteMedia(item.id)}
                                className="bg-rose-600 text-white p-2 rounded-full hover:bg-rose-700 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                            <p className="text-[11px] font-bold truncate text-slate-800" title={item.name}>{item.name}</p>
                            <div className="flex justify-between items-center text-[9px] text-slate-400 font-semibold pt-1 border-t border-slate-50">
                              <span>{Math.round(item.size / 1024)} KB</span>
                              <span className="uppercase text-blue-600">{item.mimeType.split('/')[1]}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 7. ROLES & ACCESS TAB (RBAC CONTROLS) */}
                {activeAdminTab === 'users' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 font-display">User Directory & Role Access (RBAC)</h2>
                      <p className="text-xs text-slate-500">Audit login activities, adjust credentials, suspend, or upgrade client profiles.</p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="px-6 py-3 font-semibold">Profile Name</th>
                              <th className="px-6 py-3 font-semibold">Email Account</th>
                              <th className="px-6 py-3 font-semibold">Role Assigned</th>
                              <th className="px-6 py-3 font-semibold">Registered</th>
                              <th className="px-6 py-3 font-semibold text-right">RBAC Adjusters</th>
                            </tr>
                          </thead>
                          <tbody className="text-xs text-slate-600 divide-y divide-slate-100">
                            {users.map(user => (
                              <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 font-semibold text-slate-900 flex items-center gap-2.5">
                                  <img src={user.avatarUrl} alt="avatar" className="w-6 h-6 rounded-full object-cover border border-slate-100" />
                                  <span>{user.name}</span>
                                </td>
                                <td className="px-6 py-4">{user.email}</td>
                                <td className="px-6 py-4">
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-blue-50 text-blue-700 border border-blue-100">
                                    {user.role}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-slate-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <select 
                                      value={user.role}
                                      onChange={(e) => handleChangeRole(user.id, e.target.value as UserRole)}
                                      disabled={user.id === currentUser.id}
                                      className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-[10px] text-slate-700 focus:outline-none"
                                    >
                                      <option value="reader">Reader</option>
                                      <option value="author">Author</option>
                                      <option value="editor">Editor</option>
                                      <option value="admin">Admin</option>
                                      <option value="super_admin">Super Admin</option>
                                    </select>
                                    
                                    <button 
                                      onClick={() => handleChangeStatus(user.id, 'suspended')}
                                      disabled={user.id === currentUser.id}
                                      className="text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-100 px-2.5 py-1 rounded transition-colors"
                                    >
                                      Suspend
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* 8. DETAILED STATS TAB */}
                {activeAdminTab === 'analytics' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 font-display">System Statistics</h2>
                      <p className="text-xs text-slate-500">Demographic views, traffic trends, and category distribution maps.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Device distribution Pie Chart */}
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
                        <h4 className="font-bold text-slate-800 font-display text-sm">Visitor Device Logins</h4>
                        <div className="h-48 w-full">
                          {analytics?.visitorDevices && (
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie 
                                  data={analytics.visitorDevices} 
                                  cx="50%" 
                                  cy="50%" 
                                  innerRadius={60}
                                  outerRadius={80} 
                                  paddingAngle={5}
                                  dataKey="percentage"
                                >
                                  {analytics.visitorDevices.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={['#2563eb', '#3b82f6', '#93c5fd'][index % 3]} />
                                  ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} />
                              </PieChart>
                            </ResponsiveContainer>
                          )}
                        </div>
                      </div>

                      {/* Geographic Traffic country distribution */}
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
                        <h4 className="font-bold text-slate-800 font-display text-sm">Geographic Demographics (%)</h4>
                        <div className="space-y-3">
                          {analytics?.visitorCountries.map(country => (
                            <div key={country.name} className="space-y-1">
                              <div className="flex justify-between text-xs font-semibold text-slate-700">
                                <span>{country.name}</span>
                                <span>{country.value}%</span>
                              </div>
                              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-600" style={{ width: `${country.value}%` }}></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  </div>
                )}

                {/* 9. AUDIT TRAILS TAB */}
                {activeAdminTab === 'logs' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 font-display">Sincere Audit Trails</h2>
                      <p className="text-xs text-slate-500">Security event verification, user roles adjustments, and publication changes.</p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="px-6 py-3 font-semibold">Log Action ID</th>
                              <th className="px-6 py-3 font-semibold">User Operator</th>
                              <th className="px-6 py-3 font-semibold">Action Description</th>
                              <th className="px-6 py-3 font-semibold">Triggered Payload</th>
                              <th className="px-6 py-3 font-semibold text-right">Timestamp UTC</th>
                            </tr>
                          </thead>
                          <tbody className="text-xs text-slate-600 divide-y divide-slate-100 font-mono">
                            {auditLogs.map(log => (
                              <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 text-slate-400 font-medium">{log.id.substring(0, 10)}</td>
                                <td className="px-6 py-4 font-bold text-slate-800">{log.userName}</td>
                                <td className="px-6 py-4"><span className="px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 text-[10px] uppercase font-semibold">{log.action}</span></td>
                                <td className="px-6 py-4 text-slate-500">{log.details}</td>
                                <td className="px-6 py-4 text-right text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </main>

          </div>
        )}

      </div>
    </div>
  );
}
