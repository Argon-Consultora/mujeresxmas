import type { Metadata } from "next"
import { Suspense } from "react"

import { AdminBlock, AdminLoadError, AdminSectionSkeleton } from "@/components/admin/admin-ui"
import { PostEditor } from "@/components/admin/blog/post-editor"
import { listBlogCategories } from "@/lib/blog"

export const metadata: Metadata = {
  title: "Nueva publicación · Administración",
  robots: { index: false },
}

export default function NewPostPage() {
  return (
    <AdminBlock>
      <Suspense fallback={<AdminSectionSkeleton />}>
        <NewPost />
      </Suspense>
    </AdminBlock>
  )
}

async function NewPost() {
  const categories = await listBlogCategories()
  if (!categories) {
    return (
      <div className="p-5 sm:p-8">
        <AdminLoadError />
      </div>
    )
  }
  return <PostEditor post={null} categories={categories} />
}
