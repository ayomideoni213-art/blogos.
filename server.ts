import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize Gemini API client if API key is present
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini API client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini API:", err);
  }
}

// Database JSON file path for persistence
const DB_FILE = path.join(process.cwd(), "db.json");

// Default initial state for seeding beautiful blog data
const DEFAULT_DB = {
  users: [
    {
      id: "u1",
      email: "oniolamide999@gmail.com",
      name: "Olamide Oni",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      role: "super_admin",
      bio: "Super Administrator and Chief Technology Officer. Crafting exquisite web experiences and scaling distributed systems.",
      socials: { twitter: "olamide_oni", github: "olamideoni", website: "https://olamide.dev" },
      skills: ["React", "TypeScript", "Node.js", "System Architecture", "AI Integration"],
      followerCount: 1420,
      followingCount: 482,
      createdAt: "2026-01-01T00:00:00.000Z",
      status: "active"
    },
    {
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
      createdAt: "2026-02-15T12:00:00.000Z",
      status: "active"
    },
    {
      id: "u3",
      email: "marcus.v@cmsblog.com",
      name: "Marcus Vance",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      role: "editor",
      bio: "Senior Technical Editor. Passionate about verifying code authenticity, formatting benchmarks, and publishing standard-compliant guides.",
      socials: { twitter: "marcus_vance", github: "marcusv" },
      skills: ["Content Editing", "Technical Writing", "Standards Verification", "SEO Audit"],
      followerCount: 450,
      followingCount: 195,
      createdAt: "2026-03-10T09:30:00.000Z",
      status: "active"
    },
    {
      id: "u4",
      email: "david.k@cmsblog.com",
      name: "David Kross",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      role: "author",
      bio: "Full Stack Engineer & Tech Chronicler. Breaking down complex web specifications into understandable architectural diagrams.",
      socials: { twitter: "david_k_dev", github: "davidkdev" },
      skills: ["Next.js", "Serverless", "PostgreSQL", "Tailwind CSS"],
      followerCount: 620,
      followingCount: 240,
      createdAt: "2026-04-05T14:20:00.000Z",
      status: "active"
    }
  ],
  categories: [
    {
      id: "c1",
      name: "Engineering",
      slug: "engineering",
      description: "State-of-the-art developments in compiler technologies, frameworks, backend paradigms, and system design.",
      icon: "Cpu",
      imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80",
      articleCount: 3
    },
    {
      id: "c2",
      name: "Design & UX",
      slug: "design-ux",
      description: "Explorations into layout symmetry, high-contrast aesthetics, emotional design, and typographic hierarchy.",
      icon: "Palette",
      imageUrl: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=800&auto=format&fit=crop&q=80",
      articleCount: 2
    },
    {
      id: "c3",
      name: "Productivity",
      slug: "productivity",
      description: "Optimizing individual and team outputs, deep focus techniques, and tools for high-agency knowledge workers.",
      icon: "Zap",
      imageUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=80",
      articleCount: 1
    }
  ],
  tags: [
    { id: "t1", name: "TypeScript", slug: "typescript", popularity: 2 },
    { id: "t2", name: "Tailwind CSS", slug: "tailwind-css", popularity: 2 },
    { id: "t3", name: "Minimalism", slug: "minimalism", popularity: 2 },
    { id: "t4", name: "React", slug: "react", popularity: 1 },
    { id: "t5", name: "Database", slug: "database", popularity: 1 },
    { id: "t6", name: "Web Performance", slug: "web-performance", popularity: 1 }
  ],
  posts: [
    {
      id: "p1",
      title: "State-of-the-Art TypeScript Type Gymnastics: Beyond the Basics",
      slug: "state-of-the-art-typescript-type-gymnastics",
      summary: "Explore advanced utility types, recursive mapped configurations, and conditional logic patterns that guarantee pure compilation safety.",
      content: `<h2>Introduction to High-Level Typings</h2><p>In the evolving landscapes of modern frontend and backend architectures, compiler-level verification stands as our most reliable guard against runtime failures. TypeScript has grown far beyond a simple syntax addition; it is now a fully Turing-complete logic engine running exclusively at compile-time.</p><p>In this comprehensive guide, we will break down the mechanics of advanced type assertions, recursive mapped structures, and the elegant magic of conditional generic inferences.</p><h3>The Power of Template Literal Types</h3><p>Introduced in TypeScript 4.1, template literal types allow you to manipulate and parse strings within the type system itself. This provides unprecedented power for creating type-safe APIs, routing tables, and styling configurations.</p><pre><code>type StatusColor&lt;S extends string&gt; = S extends 'active' \n  ? 'text-emerald-500' \n  : S extends 'pending' \n  ? 'text-amber-500' \n  : 'text-rose-500';\n\ntype Indicator&lt;Role extends string, Status extends string&gt; = \n  \`\${Role}-\${StatusColor&lt;Status&gt;}\`;</code></pre><p>With this, we achieve absolute precision without relying on custom runtime checks. If an invalid pair is passed, the compiler will instantly catch it, highlighting the exact parameter causing the issue.</p><h3>Recursive Utility Operations</h3><p>Another state-of-the-art pattern is recursive deep mapping. For instance, transforming all nested properties of a complex database schema to be strictly read-only or nullable:</p><pre><code>type DeepReadonly&lt;T&gt; = {\n  readonly [P in keyof T]: T[P] extends object \n    ? DeepReadonly&lt;T[P]&gt; \n    : T[P];\n};</code></pre><p>This recursive guard guarantees that no mutations can accidentally occur, even deep within multi-nested state trees.</p><h3>Summary and Best Practices</h3><p>When engineering web systems, strive to shift your constraints to the compiler. The more errors you catch at compile-time, the fewer logs you'll have to audit under pressure in production. Pair TypeScript with strict strictNullChecks and clean type boundaries to maintain an unshakeable system foundation.</p>`,
      featuredImage: "https://images.unsplash.com/photo-1516116211223-5c359a36298a?w=1200&auto=format&fit=crop&q=80",
      status: "published",
      authorId: "u1",
      authorName: "Olamide Oni",
      authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      categoryId: "c1",
      categoryName: "Engineering",
      tags: ["TypeScript", "React"],
      likesCount: 148,
      bookmarksCount: 42,
      viewsCount: 2310,
      readingTimeMin: 6,
      isFeatured: true,
      isPinned: true,
      publishedAt: "2026-07-01T09:00:00.000Z",
      updatedAt: "2026-07-01T12:30:00.000Z",
      seo: {
        metaTitle: "TypeScript Type Gymnastics Guide | Blog Platform",
        metaDescription: "Master advanced TypeScript configurations, conditional generics, template literal types, and compile-time recursive operations.",
        keywords: ["TypeScript", "Advanced Typing", "Compiler Safety", "React Typings"]
      }
    },
    {
      id: "p2",
      title: "The Elegant Art of Swiss Minimalism in Web Layouts",
      slug: "elegant-art-of-swiss-minimalism-web-layouts",
      summary: "Why stripping away non-functional decoration is the most active and powerful design system you can construct.",
      content: `<h2>The Principle of Architectural Sincerity</h2><p>Modern visual structures are often cluttered with distracting gradients, micro-status telemetry logs, and redundant margin cards. This style, known as 'AI Slop' or 'noise design', serves no active user benefit and erodes cognitive clarity.</p><p>Swiss design, or the International Typographic Style, arose to solve this exact problem. It relies heavily on strict mathematical grids, asymmetric balance, sans-serif display typography, and a cold, disciplined color palette.</p><h3>Negative Space as an Active Element</h3><p>In Swiss minimalism, negative space is not 'empty' or 'unused' space. It is treated as an active frame that directs visual energy. By allowing generous margins—sometimes upwards of 40% of the canvas—the elements that remain command massive attention and respect.</p><blockquote>"Design is not what it looks like and feels like. Design is how it works." — Architectural Sincerity</blockquote><h3>Grid Systems and Asymmetry</h3><p>The core backbone of a minimalist layout is the grid. Instead of aligning everything symmetrically down the center, Swiss layouts create visual rhythm through offset columns, dynamic text blocks, and varying typographic weights.</p><p>Consider this Tailwind class structure for an elegant bento list:</p><pre><code>&lt;div class="grid grid-cols-1 md:grid-cols-3 gap-8 py-12"&gt;\n  &lt;div class="col-span-2 space-y-4"&gt;...&lt;/div&gt;\n  &lt;div class="col-span-1 p-6 bg-zinc-50 rounded-xl"&gt;...&lt;/div&gt;\n&lt;/div&gt;</code></pre><p>This arrangement establishes clear logical lanes without the need for thick dividers, colorful indicators, or visual clutter.</p><h3>Designing with Restraint</h3><p>To implement pure Swiss minimalism: keep your color scheme limited to three primary tones (e.g. pristine white, dark charcoal, and a single high-contrast accent color), embrace spacious padding, and pair clean Display headers (like Space Grotesk) with legible Sans-serif body font (like Inter). Restraint is where true craft shines.</p>`,
      featuredImage: "https://images.unsplash.com/photo-1509343256512-d77a5cb3791b?w=1200&auto=format&fit=crop&q=80",
      status: "published",
      authorId: "u2",
      authorName: "Sarah Montgomery",
      authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      categoryId: "c2",
      categoryName: "Design & UX",
      tags: ["Minimalism", "Tailwind CSS"],
      likesCount: 96,
      bookmarksCount: 28,
      viewsCount: 1120,
      readingTimeMin: 4,
      isFeatured: false,
      isPinned: false,
      publishedAt: "2026-07-02T10:15:00.000Z",
      updatedAt: "2026-07-02T10:15:00.000Z",
      seo: {
        metaTitle: "Swiss Minimalism in Modern Web Design | CMS Platform",
        metaDescription: "Learn the core guidelines of Swiss design applied to modern web layouts, typography, asymmetric grids, and active negative space.",
        keywords: ["Swiss Design", "Minimalism", "Web Layouts", "Typography", "Grid Systems"]
      }
    },
    {
      id: "p3",
      title: "Edge Functions vs Serverless Containers: Benchmark Deep-Dive",
      slug: "edge-functions-vs-serverless-containers-benchmarks",
      summary: "An objective structural comparison of latency, memory footprints, and global routing times across modern providers.",
      content: `<h2>The Architecture of Runtime Latency</h2><p>Where should your code execute? In the early days of cloud computing, the answers were centralized servers. Then came serverless containers (like AWS Lambda and Google Cloud Run). Today, Edge Functions run lightweight V8 isolates globally at over 300 locations worldwide.</p><p>But is the Edge always superior, or is it a marketing trend that overlooks cold starts, VPC barriers, and payload costs?</p><h3>V8 Isolates vs Node.js Virtualization</h3><p>Edge runtime uses V8 Isolates instead of standard Node.js processes. This yields virtually zero cold start times (sub-10ms) and highly optimized memory usage (typically capped at 50MB to 128MB per execution).</p><table class="min-w-full divide-y divide-zinc-200 mt-4 mb-4"><thead><tr><th class="px-4 py-2 text-left text-xs font-semibold">Feature</th><th class="px-4 py-2 text-left text-xs font-semibold">Edge (V8 Isolates)</th><th class="px-4 py-2 text-left text-xs font-semibold">Serverless Container</th></tr></thead><tbody class="divide-y divide-zinc-100"><tr><td class="px-4 py-2">Cold Start</td><td class="px-4 py-2">&lt; 10ms</td><td class="px-4 py-2">200ms - 2s</td></tr><tr><td class="px-4 py-2">Runtime APIs</td><td class="px-4 py-2">Restricted Web APIs</td><td class="px-4 py-2">Full Node.js Standard</td></tr><tr><td class="px-4 py-2">VPC Peering</td><td class="px-4 py-2">Difficult / Slow</td><td class="px-4 py-2">Native / Fast</td></tr></tbody></table><p>However, because Edge runtimes lack standard Node bindings, you cannot use certain packages that require native compiled binaries. This restricts DB connections to HTTP APIs rather than standard TCP connection pools.</p><h3>Selecting the Optimal Deployment Engine</h3><p>Choose <strong>Edge Functions</strong> for geo-routing, personalization cookies, header sanitization, dynamic link previews, and rapid API proxies. Choose <strong>Serverless Containers</strong> for robust, complex systems utilizing traditional ORMs, micro-services, heavy data calculations, and persistent multi-user database connections.</p>`,
      featuredImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80",
      status: "published",
      authorId: "u4",
      authorName: "David Kross",
      authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      categoryId: "c1",
      categoryName: "Engineering",
      tags: ["TypeScript", "Web Performance"],
      likesCount: 82,
      bookmarksCount: 31,
      viewsCount: 940,
      readingTimeMin: 5,
      isFeatured: false,
      isPinned: false,
      publishedAt: "2026-07-03T08:00:00.000Z",
      updatedAt: "2026-07-03T08:00:00.000Z",
      seo: {
        metaTitle: "Edge Functions vs Serverless Containers Benchmarks",
        metaDescription: "Detailed latency, performance, API restrictions and database connectivity benchmarks comparing Edge runtimes with Node.js environments.",
        keywords: ["Edge Runtime", "Serverless", "Cold Starts", "V8 Isolates", "Cloud Run"]
      }
    }
  ],
  comments: [
    {
      id: "m1",
      postId: "p1",
      postTitle: "State-of-the-Art TypeScript Type Gymnastics: Beyond the Basics",
      userId: "u2",
      userName: "Sarah Montgomery",
      userAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      content: "This is a masterpiece of technical documentation. The template literal type pattern solved a major routing state mismatch we had in our layout engine last week! Thanks for compiling this.",
      isApproved: true,
      isSpam: false,
      isPinned: true,
      createdAt: "2026-07-01T14:15:00.000Z"
    },
    {
      id: "m2",
      postId: "p1",
      postTitle: "State-of-the-Art TypeScript Type Gymnastics: Beyond the Basics",
      userId: "u4",
      userName: "David Kross",
      userAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      content: "Excellent. Have you tried combining recursive DeepReadonly with key mapped lookup fields? It provides incredible compile safety for deep redux/context state reducers.",
      isApproved: true,
      isSpam: false,
      isPinned: false,
      createdAt: "2026-07-01T15:30:00.000Z"
    },
    {
      id: "m3",
      postId: "p2",
      postTitle: "The Elegant Art of Swiss Minimalism in Web Layouts",
      userId: "u1",
      userName: "Olamide Oni",
      userAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      content: "Absolutely agree with this perspective. 'Margin clutter' and over-styled status monitors look extremely tacky. Clean margins, uncompromised typography, and logical alignment make reading a pleasure.",
      isApproved: true,
      isSpam: false,
      isPinned: false,
      createdAt: "2026-07-02T16:20:00.000Z"
    }
  ],
  newsletterSubscribers: [
    { id: "ns1", email: "oniolamide999@gmail.com", status: "active", createdAt: "2026-06-01T10:00:00.000Z" },
    { id: "ns2", email: "subscriber@test.com", status: "active", createdAt: "2026-06-15T11:30:00.000Z" }
  ],
  media: [
    {
      id: "me1",
      name: "typescript_gymnastics.png",
      url: "https://images.unsplash.com/photo-1516116211223-5c359a36298a?w=400&auto=format&fit=crop&q=80",
      size: 245000,
      mimeType: "image/png",
      uploadedBy: "Olamide Oni",
      createdAt: "2026-07-01T08:30:00.000Z"
    },
    {
      id: "me2",
      name: "swiss_minimalism_grid.png",
      url: "https://images.unsplash.com/photo-1509343256512-d77a5cb3791b?w=400&auto=format&fit=crop&q=80",
      size: 198000,
      mimeType: "image/png",
      uploadedBy: "Sarah Montgomery",
      createdAt: "2026-07-02T09:45:00.000Z"
    }
  ],
  auditLogs: [
    {
      id: "log1",
      userId: "u1",
      userName: "Olamide Oni",
      action: "publish_post",
      details: "Published post: State-of-the-Art TypeScript Type Gymnastics",
      timestamp: "2026-07-01T09:00:00.000Z"
    },
    {
      id: "log2",
      userId: "u2",
      userName: "Sarah Montgomery",
      action: "publish_post",
      details: "Published post: The Elegant Art of Swiss Minimalism in Web Layouts",
      timestamp: "2026-07-02T10:15:00.000Z"
    }
  ],
  views: [
    { date: "2026-06-28", value: 340 },
    { date: "2026-06-29", value: 410 },
    { date: "2026-06-30", value: 580 },
    { date: "2026-07-01", value: 920 },
    { date: "2026-07-02", value: 1240 },
    { date: "2026-07-03", value: 1480 },
    { date: "2026-07-04", value: 1620 }
  ]
};

// Helper to load database state with auto-seeding
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
    return DEFAULT_DB;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to parse db.json, returning default db.", err);
    return DEFAULT_DB;
  }
}

// Helper to save database state
function saveDB(data: typeof DEFAULT_DB) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save db.json", err);
  }
}

// Add logs helper
function addLog(userId: string, userName: string, action: string, details: string) {
  const db = loadDB();
  const newLog = {
    id: "log_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
    userId,
    userName,
    action,
    details,
    timestamp: new Date().toISOString()
  };
  db.auditLogs.unshift(newLog);
  // Cap logs at 100 for safety
  if (db.auditLogs.length > 100) db.auditLogs.pop();
  saveDB(db);
}

// Ensure database file is generated immediately on start
loadDB();

// API Endpoints

// 1. Auth & Profiles API
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const db = loadDB();
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

  if (user) {
    if (user.status === "suspended" || user.status === "banned") {
      return res.status(403).json({ error: "Your account is suspended or banned. Please contact administration." });
    }
    addLog(user.id, user.name, "user_login", "Logged in successfully");
    return res.json({ user });
  }

  // Create auto-user for instant onboarding experience
  const name = email.split("@")[0];
  const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
  const newUser = {
    id: "u_" + Date.now(),
    email,
    name: formattedName,
    role: "reader", // default
    avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
    bio: "Passionate reader and technology reviewer.",
    followerCount: 0,
    followingCount: 0,
    createdAt: new Date().toISOString(),
    status: "active"
  };
  db.users.push(newUser);
  saveDB(db);
  addLog(newUser.id, newUser.name, "user_register", "Registered and logged in automatically");
  res.json({ user: newUser });
});

app.post("/api/auth/register", (req, res) => {
  const { email, name, role } = req.body;
  const db = loadDB();
  const existing = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "Email is already registered" });
  }

  const newUser = {
    id: "u_" + Date.now(),
    email,
    name: name || email.split("@")[0],
    role: role || "reader",
    avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    bio: "Technology reviewer and creative thinker.",
    followerCount: 0,
    followingCount: 0,
    createdAt: new Date().toISOString(),
    status: "active"
  };

  db.users.push(newUser);
  saveDB(db);
  addLog(newUser.id, newUser.name, "user_register", `Registered with role: ${newUser.role}`);
  res.json({ user: newUser });
});

app.put("/api/auth/profile", (req, res) => {
  const { id, name, bio, socials, skills, avatarUrl } = req.body;
  const db = loadDB();
  const idx = db.users.findIndex((u: any) => u.id === id);
  if (idx === -1) return res.status(404).json({ error: "User not found" });

  db.users[idx] = {
    ...db.users[idx],
    name: name || db.users[idx].name,
    bio: bio !== undefined ? bio : db.users[idx].bio,
    socials: socials || db.users[idx].socials,
    skills: skills || db.users[idx].skills,
    avatarUrl: avatarUrl || db.users[idx].avatarUrl,
  };

  saveDB(db);
  addLog(id, db.users[idx].name, "profile_update", "Updated profile settings");
  res.json({ user: db.users[idx] });
});

// 2. Posts API
app.get("/api/posts", (req, res) => {
  const { category, tag, search, sort, status, authorId } = req.query;
  const db = loadDB();
  let result = [...db.posts];

  // Filters
  if (status) {
    result = result.filter((p: any) => p.status === status);
  } else {
    // Default to published for readers, except custom author or admins queries
    result = result.filter((p: any) => p.status === "published");
  }

  if (category) {
    result = result.filter((p: any) => p.categoryId === category || p.categoryName.toLowerCase() === (category as string).toLowerCase());
  }

  if (tag) {
    result = result.filter((p: any) => p.tags.some((t: string) => t.toLowerCase() === (tag as string).toLowerCase()));
  }

  if (authorId) {
    result = result.filter((p: any) => p.authorId === authorId);
  }

  if (search) {
    const term = (search as string).toLowerCase();
    result = result.filter(
      (p: any) =>
        p.title.toLowerCase().includes(term) ||
        p.summary.toLowerCase().includes(term) ||
        p.content.toLowerCase().includes(term)
    );
  }

  // Sortings
  if (sort === "oldest") {
    result.sort((a: any, b: any) => new Date(a.publishedAt || a.updatedAt).getTime() - new Date(b.publishedAt || b.updatedAt).getTime());
  } else if (sort === "popular" || sort === "views") {
    result.sort((a: any, b: any) => b.viewsCount - a.viewsCount);
  } else if (sort === "likes") {
    result.sort((a: any, b: any) => b.likesCount - a.likesCount);
  } else {
    // Default: Newest
    result.sort((a: any, b: any) => new Date(b.publishedAt || b.updatedAt).getTime() - new Date(a.publishedAt || a.updatedAt).getTime());
  }

  res.json({ posts: result });
});

app.get("/api/posts/:id", (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  const postIdx = db.posts.findIndex((p: any) => p.id === id || p.slug === id);

  if (postIdx === -1) return res.status(404).json({ error: "Post not found" });

  // Increment views
  db.posts[postIdx].viewsCount += 1;
  saveDB(db);

  // Calculate views in live stats incrementer
  if (db.views && db.views.length > 0) {
    db.views[db.views.length - 1].value += 1;
    saveDB(db);
  }

  res.json({ post: db.posts[postIdx] });
});

app.post("/api/posts", (req, res) => {
  const { title, content, summary, categoryId, tags, status, authorId, featuredImage, isFeatured, isPinned, seo } = req.body;
  const db = loadDB();

  const author = db.users.find((u: any) => u.id === authorId) || db.users[0];
  const category = db.categories.find((c: any) => c.id === categoryId) || db.categories[0];

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  const id = "p_" + Date.now();

  const words = content ? content.replace(/<[^>]*>/g, "").split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.round(words / 220));

  const newPost = {
    id,
    title,
    slug,
    content: content || "",
    summary: summary || (content ? content.replace(/<[^>]*>/g, "").substring(0, 160) + "..." : ""),
    featuredImage: featuredImage || "https://images.unsplash.com/photo-1509343256512-d77a5cb3791b?w=1200&auto=format&fit=crop&q=80",
    status: status || "draft",
    authorId: author.id,
    authorName: author.name,
    authorAvatar: author.avatarUrl,
    categoryId: category.id,
    categoryName: category.name,
    tags: tags || [],
    likesCount: 0,
    bookmarksCount: 0,
    viewsCount: 0,
    readingTimeMin: readingTime,
    isFeatured: !!isFeatured,
    isPinned: !!isPinned,
    publishedAt: status === "published" ? new Date().toISOString() : undefined,
    updatedAt: new Date().toISOString(),
    seo: seo || {
      metaTitle: `${title} | CMS Blog`,
      metaDescription: summary || `${title} content summary.`,
      keywords: tags || []
    }
  };

  db.posts.unshift(newPost);

  // Update categories counts
  const catIdx = db.categories.findIndex((c: any) => c.id === category.id);
  if (catIdx !== -1) {
    db.categories[catIdx].articleCount += 1;
  }

  // Update tag popularity counts
  if (tags && Array.isArray(tags)) {
    tags.forEach((tagName: string) => {
      const tagIdx = db.tags.findIndex((t: any) => t.name.toLowerCase() === tagName.toLowerCase());
      if (tagIdx !== -1) {
        db.tags[tagIdx].popularity += 1;
      } else {
        db.tags.push({
          id: "t_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
          name: tagName,
          slug: tagName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          popularity: 1
        });
      }
    });
  }

  saveDB(db);
  addLog(author.id, author.name, "create_post", `Created article: ${title} as ${newPost.status}`);
  res.json({ post: newPost });
});

app.put("/api/posts/:id", (req, res) => {
  const { id } = req.params;
  const { title, content, summary, categoryId, tags, status, featuredImage, isFeatured, isPinned, seo, editorId } = req.body;
  const db = loadDB();
  const postIdx = db.posts.findIndex((p: any) => p.id === id);

  if (postIdx === -1) return res.status(404).json({ error: "Post not found" });

  const oldPost = db.posts[postIdx];
  const editor = db.users.find((u: any) => u.id === editorId) || { name: "System", id: "system" };
  const category = db.categories.find((c: any) => c.id === categoryId) || { id: oldPost.categoryId, name: oldPost.categoryName };

  const slug = title
    ? title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "")
    : oldPost.slug;

  const words = content ? content.replace(/<[^>]*>/g, "").split(/\s+/).length : 0;
  const readingTime = content ? Math.max(1, Math.round(words / 220)) : oldPost.readingTimeMin;

  const updatedPost = {
    ...oldPost,
    title: title || oldPost.title,
    slug,
    content: content !== undefined ? content : oldPost.content,
    summary: summary !== undefined ? summary : oldPost.summary,
    featuredImage: featuredImage || oldPost.featuredImage,
    status: status || oldPost.status,
    categoryId: category.id,
    categoryName: category.name,
    tags: tags || oldPost.tags,
    readingTimeMin: readingTime,
    isFeatured: isFeatured !== undefined ? !!isFeatured : oldPost.isFeatured,
    isPinned: isPinned !== undefined ? !!isPinned : oldPost.isPinned,
    publishedAt: status === "published" && oldPost.status !== "published" ? new Date().toISOString() : oldPost.publishedAt,
    updatedAt: new Date().toISOString(),
    seo: seo || oldPost.seo
  };

  db.posts[postIdx] = updatedPost;
  saveDB(db);

  addLog(editor.id, editor.name, "update_post", `Updated article: ${updatedPost.title} Status: ${updatedPost.status}`);
  res.json({ post: updatedPost });
});

app.delete("/api/posts/:id", (req, res) => {
  const { id } = req.params;
  const { userId } = req.query;
  const db = loadDB();
  const postIdx = db.posts.findIndex((p: any) => p.id === id);

  if (postIdx === -1) return res.status(404).json({ error: "Post not found" });

  const post = db.posts[postIdx];
  const user = db.users.find((u: any) => u.id === userId) || { name: "System", id: "system" };

  // Hard delete for demo simplicity, decrement counts
  const catIdx = db.categories.findIndex((c: any) => c.id === post.categoryId);
  if (catIdx !== -1) {
    db.categories[catIdx].articleCount = Math.max(0, db.categories[catIdx].articleCount - 1);
  }

  db.posts.splice(postIdx, 1);
  saveDB(db);

  addLog(user.id, user.name, "delete_post", `Deleted article: ${post.title}`);
  res.json({ success: true });
});

app.post("/api/posts/:id/duplicate", (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;
  const db = loadDB();
  const post = db.posts.find((p: any) => p.id === id);

  if (!post) return res.status(404).json({ error: "Post not found" });

  const user = db.users.find((u: any) => u.id === userId) || db.users[0];

  const duplicated = {
    ...post,
    id: "p_" + Date.now(),
    title: `${post.title} (Duplicate)`,
    slug: `${post.slug}-duplicate-${Date.now()}`,
    status: "draft",
    viewsCount: 0,
    likesCount: 0,
    bookmarksCount: 0,
    authorId: user.id,
    authorName: user.name,
    authorAvatar: user.avatarUrl,
    publishedAt: undefined,
    updatedAt: new Date().toISOString()
  };

  db.posts.unshift(duplicated);
  saveDB(db);

  addLog(user.id, user.name, "duplicate_post", `Duplicated article: ${post.title}`);
  res.json({ post: duplicated });
});

// 3. Categories & Tags API
app.get("/api/categories", (req, res) => {
  const db = loadDB();
  res.json({ categories: db.categories });
});

app.post("/api/categories", (req, res) => {
  const { name, description, icon, imageUrl } = req.body;
  const db = loadDB();
  const id = "c_" + Date.now();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  const newCat = {
    id,
    name,
    slug,
    description: description || "",
    icon: icon || "Folder",
    imageUrl: imageUrl || "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=800&auto=format&fit=crop&q=80",
    articleCount: 0
  };

  db.categories.push(newCat);
  saveDB(db);
  res.json({ category: newCat });
});

app.get("/api/tags", (req, res) => {
  const db = loadDB();
  res.json({ tags: db.tags });
});

// 4. Comments API
app.get("/api/posts/:postId/comments", (req, res) => {
  const { postId } = req.params;
  const db = loadDB();
  // Return both approved and nested comments
  const result = db.comments.filter((c: any) => c.postId === postId);
  res.json({ comments: result });
});

app.get("/api/comments", (req, res) => {
  const db = loadDB();
  res.json({ comments: db.comments });
});

app.post("/api/posts/:postId/comments", (req, res) => {
  const { postId } = req.params;
  const { userId, userName, userAvatar, content, parentId } = req.body;
  const db = loadDB();

  const post = db.posts.find((p: any) => p.id === postId);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const newComment = {
    id: "com_" + Date.now(),
    postId,
    postTitle: post.title,
    userId: userId || "anonymous",
    userName: userName || "Anonymous Reader",
    userAvatar: userAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    content,
    parentId: parentId || undefined,
    isApproved: true, // Auto-approve for seamless live presentation
    isSpam: false,
    isPinned: false,
    createdAt: new Date().toISOString()
  };

  db.comments.push(newComment);
  saveDB(db);

  addLog(newComment.userId, newComment.userName, "add_comment", `Added comment on: ${post.title}`);
  res.json({ comment: newComment });
});

app.put("/api/comments/:id", (req, res) => {
  const { id } = req.params;
  const { isApproved, isSpam, isPinned, editorId } = req.body;
  const db = loadDB();
  const idx = db.comments.findIndex((c: any) => c.id === id);

  if (idx === -1) return res.status(404).json({ error: "Comment not found" });

  const editor = db.users.find((u: any) => u.id === editorId) || { name: "System", id: "system" };

  db.comments[idx] = {
    ...db.comments[idx],
    isApproved: isApproved !== undefined ? !!isApproved : db.comments[idx].isApproved,
    isSpam: isSpam !== undefined ? !!isSpam : db.comments[idx].isSpam,
    isPinned: isPinned !== undefined ? !!isPinned : db.comments[idx].isPinned
  };

  saveDB(db);
  addLog(editor.id, editor.name, "moderate_comment", `Moderated comment: ${id} Approved: ${db.comments[idx].isApproved}`);
  res.json({ comment: db.comments[idx] });
});

app.delete("/api/comments/:id", (req, res) => {
  const { id } = req.params;
  const { userId } = req.query;
  const db = loadDB();
  const idx = db.comments.findIndex((c: any) => c.id === id);

  if (idx === -1) return res.status(404).json({ error: "Comment not found" });

  const com = db.comments[idx];
  const user = db.users.find((u: any) => u.id === userId) || { name: "System", id: "system" };

  db.comments.splice(idx, 1);
  saveDB(db);

  addLog(user.id, user.name, "delete_comment", `Deleted comment from: ${com.userName}`);
  res.json({ success: true });
});

// 5. User Management (RBAC)
app.get("/api/users", (req, res) => {
  const db = loadDB();
  res.json({ users: db.users });
});

app.put("/api/users/:id/role", (req, res) => {
  const { id } = req.params;
  const { role, adminId } = req.body;
  const db = loadDB();
  const idx = db.users.findIndex((u: any) => u.id === id);

  if (idx === -1) return res.status(404).json({ error: "User not found" });

  const admin = db.users.find((u: any) => u.id === adminId) || { name: "System", id: "system" };
  const oldRole = db.users[idx].role;
  db.users[idx].role = role;

  saveDB(db);
  addLog(admin.id, admin.name, "update_role", `Changed role of ${db.users[idx].name} from ${oldRole} to ${role}`);
  res.json({ user: db.users[idx] });
});

app.put("/api/users/:id/status", (req, res) => {
  const { id } = req.params;
  const { status, adminId } = req.body; // active, suspended, banned
  const db = loadDB();
  const idx = db.users.findIndex((u: any) => u.id === id);

  if (idx === -1) return res.status(404).json({ error: "User not found" });

  const admin = db.users.find((u: any) => u.id === adminId) || { name: "System", id: "system" };
  db.users[idx].status = status;

  saveDB(db);
  addLog(admin.id, admin.name, "update_status", `Set account status of ${db.users[idx].name} to ${status}`);
  res.json({ user: db.users[idx] });
});

// 6. Media Library API
app.get("/api/media", (req, res) => {
  const db = loadDB();
  res.json({ media: db.media });
});

app.post("/api/media/upload", (req, res) => {
  const { name, size, mimeType, url, uploadedBy } = req.body;
  const db = loadDB();

  const newMedia = {
    id: "me_" + Date.now(),
    name: name || "uploaded_image.png",
    url: url || "https://images.unsplash.com/photo-1516116211223-5c359a36298a?w=400&auto=format&fit=crop&q=80",
    size: size || 102400,
    mimeType: mimeType || "image/png",
    uploadedBy: uploadedBy || "Unknown",
    createdAt: new Date().toISOString()
  };

  db.media.unshift(newMedia);
  saveDB(db);
  res.json({ media: newMedia });
});

app.delete("/api/media/:id", (req, res) => {
  const { id } = req.params;
  const { userId } = req.query;
  const db = loadDB();
  const idx = db.media.findIndex((m: any) => m.id === id);

  if (idx === -1) return res.status(404).json({ error: "Media not found" });

  const med = db.media[idx];
  const user = db.users.find((u: any) => u.id === userId) || { name: "System", id: "system" };

  db.media.splice(idx, 1);
  saveDB(db);

  addLog(user.id, user.name, "delete_media", `Deleted media file: ${med.name}`);
  res.json({ success: true });
});

// 7. Newsletter API
app.post("/api/newsletter/subscribe", (req, res) => {
  const { email } = req.body;
  const db = loadDB();

  const existing = db.newsletterSubscribers.find((s: any) => s.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.json({ success: true, message: "Already subscribed!" });
  }

  const newSub = {
    id: "ns_" + Date.now(),
    email,
    status: "active",
    createdAt: new Date().toISOString()
  };

  db.newsletterSubscribers.push(newSub);
  saveDB(db);
  res.json({ success: true, message: "Subscription verified successfully!" });
});

// 8. Analytics API
app.get("/api/analytics", (req, res) => {
  const db = loadDB();

  const viewsCount = db.posts.reduce((sum: number, p: any) => sum + (p.viewsCount || 0), 0);
  const likesCount = db.posts.reduce((sum: number, p: any) => sum + (p.likesCount || 0), 0);
  const bookCount = db.posts.reduce((sum: number, p: any) => sum + (p.bookmarksCount || 0), 0);

  // Derive visitor stats
  const topPosts = db.posts
    .map((p: any) => ({ title: p.title, views: p.viewsCount, author: p.authorName }))
    .sort((a: any, b: any) => b.views - a.views)
    .slice(0, 5);

  const categoryDistribution = db.categories.map((c: any) => ({ name: c.name, count: c.articleCount }));

  const stats = {
    views: viewsCount,
    uniqueVisitors: Math.round(viewsCount * 0.72),
    subscribers: db.newsletterSubscribers.length,
    postsCount: db.posts.length,
    commentsCount: db.comments.length,
    likesCount,
    bookmarksCount: bookCount,
    viewsHistory: db.views || [],
    visitorDevices: [
      { label: "Desktop", percentage: 64 },
      { label: "Mobile", percentage: 28 },
      { label: "Tablet", percentage: 8 }
    ],
    visitorCountries: [
      { name: "United States", value: 45 },
      { name: "Nigeria", value: 22 },
      { name: "Germany", value: 12 },
      { name: "United Kingdom", value: 11 },
      { name: "Canada", value: 10 }
    ],
    trafficSources: [
      { name: "Direct", value: 40 },
      { name: "Google Search", value: 35 },
      { name: "Twitter/X", value: 15 },
      { name: "GitHub", value: 10 }
    ],
    topPosts,
    categoryDistribution
  };

  res.json({ stats });
});

app.get("/api/logs", (req, res) => {
  const db = loadDB();
  res.json({ logs: db.auditLogs });
});

// 9. Server Side AI summary using Google Gen AI
app.post("/api/ai/summarize", async (req, res) => {
  const { content } = req.body;

  if (!content || content.trim().length === 0) {
    return res.status(400).json({ error: "Content is required for AI generation." });
  }

  if (!ai) {
    // Provide a beautiful deterministic fallback when GEMINI_API_KEY is not configured
    const mockSummary = "This informative engineering article breaks down cutting-edge paradigms in modern web applications. It analyzes technical implementations, discusses compile-time assertions, and outlines specific industry best practices to achieve highly scalable and optimized runtime metrics.";
    const mockTags = ["Web Engineering", "Architecture", "Optimization"];
    return res.json({ summary: mockSummary, suggestedTags: mockTags });
  }

  try {
    const prompt = `You are a high-level content strategist. Analyze the following blog content and generate:
1. A concise, professional, and eye-catching 2-3 sentence summary (max 300 characters).
2. Exactly 3 highly relevant suggested tags that fit a tech/design platform.

Return your response in clean JSON matching this format:
{
  "summary": "the summary text...",
  "suggestedTags": ["tag1", "tag2", "tag3"]
}

BLOG CONTENT:
${content.replace(/<[^>]*>/g, "").substring(0, 3000)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (text) {
      const parsed = JSON.parse(text.trim());
      return res.json({
        summary: parsed.summary,
        suggestedTags: parsed.suggestedTags,
      });
    }

    throw new Error("Empty response from Gemini");
  } catch (err: any) {
    console.error("Gemini AI error during summary:", err);
    res.status(500).json({
      error: "Failed to query Gemini API.",
      details: err.message,
    });
  }
});

// Serve static build in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CMS Express Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
