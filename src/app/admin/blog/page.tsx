"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { BLOG_CATEGORIES, BLOG_POSTS } from "@/lib/data/blog";
import type { AdminBlogPost } from "@/lib/data/blog-db";
import { formatDate } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase";
import { AdminHeader } from "@/components/admin/admin-shell";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface FormState {
  title: string;
  excerpt: string;
  cover: string;
  category: string;
  author: string;
  authorAvatar: string;
  tags: string;
  content: string;
  published: boolean;
}

const EMPTY_FORM: FormState = {
  title: "",
  excerpt: "",
  cover: "",
  category: "",
  author: "",
  authorAvatar: "",
  tags: "",
  content: "",
  published: true,
};

export default function AdminBlogPage() {
  const usingRealData = isSupabaseConfigured;
  const [loaded, setLoaded] = useState(!usingRealData);
  const [posts, setPosts] = useState<AdminBlogPost[]>([]);
  const [open, setOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const load = () => {
    void fetch("/api/admin/blog")
      .then((r) => r.json())
      .then((json: { posts?: AdminBlogPost[] }) => setPosts(json.posts ?? []))
      .finally(() => setLoaded(true));
  };

  useEffect(() => {
    if (usingRealData) load();
  }, [usingRealData]);

  const list = usingRealData ? posts : BLOG_POSTS;

  const openCreate = () => {
    setEditingSlug(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (post: AdminBlogPost) => {
    setEditingSlug(post.slug);
    setForm({
      title: post.title,
      excerpt: post.excerpt,
      cover: post.cover,
      category: post.category,
      author: post.author,
      authorAvatar: post.authorAvatar,
      tags: post.tags.join(", "),
      content: post.content,
      published: post.published,
    });
    setOpen(true);
  };

  const save = async () => {
    if (form.title.trim().length < 8) {
      toast.error("Title must be at least 8 characters");
      return;
    }
    if (form.content.trim().length < 40) {
      toast.error("Write at least a few sentences of content");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(
        editingSlug ? `/api/admin/blog/${editingSlug}` : "/api/admin/blog",
        {
          method: editingSlug ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      if (!res.ok) throw new Error(await res.text());

      toast.success(editingSlug ? "Article updated" : "Article published");
      setOpen(false);
      load();
    } catch {
      toast.error("Could not save this article");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (slug: string) => {
    if (!window.confirm("Delete this article? This cannot be undone.")) return;
    setBusySlug(slug);
    try {
      const res = await fetch(`/api/admin/blog/${slug}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
      setPosts((prev) => prev.filter((p) => p.slug !== slug));
      toast.success("Article deleted");
    } catch {
      toast.error("Could not delete this article");
    } finally {
      setBusySlug(null);
    }
  };

  return (
    <>
      <AdminHeader
        title="Blog management"
        description={`${list.length} article${list.length === 1 ? "" : "s"} across ${BLOG_CATEGORIES.length} categories.`}
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button
                  className="bg-brand-gradient font-semibold text-white"
                  disabled={!usingRealData}
                  onClick={openCreate}
                />
              }
            >
              <Plus className="size-4" /> New article
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{editingSlug ? "Edit article" : "New article"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="title" className="mb-1.5 text-xs font-semibold">
                    Title
                  </Label>
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="excerpt" className="mb-1.5 text-xs font-semibold">
                    Excerpt
                  </Label>
                  <Textarea
                    id="excerpt"
                    rows={2}
                    value={form.excerpt}
                    onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="category" className="mb-1.5 text-xs font-semibold">
                      Category
                    </Label>
                    <Input
                      id="category"
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="author" className="mb-1.5 text-xs font-semibold">
                      Author
                    </Label>
                    <Input
                      id="author"
                      value={form.author}
                      onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="cover" className="mb-1.5 text-xs font-semibold">
                      Cover image URL
                    </Label>
                    <Input
                      id="cover"
                      value={form.cover}
                      onChange={(e) => setForm((f) => ({ ...f, cover: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="authorAvatar" className="mb-1.5 text-xs font-semibold">
                      Author avatar URL
                    </Label>
                    <Input
                      id="authorAvatar"
                      value={form.authorAvatar}
                      onChange={(e) => setForm((f) => ({ ...f, authorAvatar: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="tags" className="mb-1.5 text-xs font-semibold">
                    Tags (comma separated)
                  </Label>
                  <Input
                    id="tags"
                    placeholder="home loan, finance"
                    value={form.tags}
                    onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="content" className="mb-1.5 text-xs font-semibold">
                    Content (use ## for headings)
                  </Label>
                  <Textarea
                    id="content"
                    rows={8}
                    value={form.content}
                    onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                  />
                </div>
                <div className="bg-secondary/60 flex items-center justify-between rounded-xl px-4 py-2.5">
                  <Label htmlFor="published" className="cursor-pointer text-sm font-normal">
                    Published (visible on the public blog)
                  </Label>
                  <Switch
                    id="published"
                    checked={form.published}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, published: v }))}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={save}
                  disabled={saving}
                  className="bg-brand-gradient font-semibold text-white"
                >
                  {saving && <Loader2 className="size-4 animate-spin" />}
                  {editingSlug ? "Save changes" : "Publish"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {!usingRealData && (
        <p className="text-muted-foreground mb-4 text-xs">
          This is illustrative demo data — connect Supabase to write real articles.
        </p>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        <Button size="sm">All</Button>
        {BLOG_CATEGORIES.map((c) => (
          <Button key={c} size="sm" variant="outline">
            {c}
          </Button>
        ))}
      </div>

      {!loaded ? (
        <div className="space-y-3">
          <div className="bg-muted h-28 animate-pulse rounded-2xl" />
          <div className="bg-muted h-28 animate-pulse rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((post) => (
            <Card key={post.slug} className="shadow-soft">
              <CardContent className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
                <SmartImage
                  src={post.cover}
                  alt=""
                  width={200}
                  height={140}
                  sizes="(max-width: 640px) 100vw, 7rem"
                  wrapperClassName="h-28 w-full shrink-0 rounded-xl sm:h-[4.5rem] sm:w-28"
                  className="size-full"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{post.category}</Badge>
                    {"published" in post ? (
                      <Badge
                        className={
                          post.published
                            ? "bg-success/12 text-success border-0"
                            : "bg-muted text-muted-foreground border-0"
                        }
                      >
                        {post.published ? "Published" : "Draft"}
                      </Badge>
                    ) : (
                      <Badge className="bg-success/12 text-success border-0">
                        Published
                      </Badge>
                    )}
                  </div>
                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className="hover:text-brand mt-1.5 line-clamp-1 block text-sm font-semibold"
                  >
                    {post.title}
                  </Link>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {post.author} · {formatDate(post.publishedAt)} ·{" "}
                    {post.readMinutes} min read
                  </p>
                </div>

                <div className="flex shrink-0 gap-1.5">
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/blog/${post.slug}`} target="_blank">
                      <Eye className="size-3.5" />
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!usingRealData}
                    onClick={() => openEdit(post as AdminBlogPost)}
                  >
                    <Pencil className="size-3.5" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    disabled={busySlug === post.slug || !usingRealData}
                    onClick={() => remove(post.slug)}
                  >
                    {busySlug === post.slug ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
