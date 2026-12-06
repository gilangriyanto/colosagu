import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, Calendar, Share2, User } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/states/QueryStates";
import { isNotFound, useBlogPost, useBlogPosts } from "@/api/public";
import { formatDate } from "@/lib/format";

const pageClass = "min-h-screen bg-gradient-to-br from-sage/20 via-white to-forest/10";

const BlogDetailPage = () => {
  const { id } = useParams();
  const postId = Number(id);
  const { data: blogData, isPending, isError, error, refetch } = useBlogPost(postId);
  const { data: latestPosts = [] } = useBlogPosts({ limit: 3 });
  const relatedBlogs = latestPosts.filter((post) => post.id !== postId).slice(0, 2);

  const handleShare = async () => {
    if (!blogData) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: blogData.title, text: blogData.excerpt, url: window.location.href });
      } catch {
        // Pengguna membatalkan dialog bagikan.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link artikel telah disalin!");
    } catch {
      toast.error("Link gagal disalin. Salin dari address bar browser.");
    }
  };

  if (isPending && Number.isInteger(postId) && postId > 0) {
    return (
      <div className={pageClass}>
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse" role="status" aria-label="Memuat artikel">
              <div className="h-6 bg-gray-200 rounded w-32 mb-6"></div>
              <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-4 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError && !isNotFound(error)) {
    return (
      <div className={`${pageClass} flex items-center justify-center`}>
        <ErrorState error={error} onRetry={() => void refetch()} title="Artikel gagal dimuat" />
      </div>
    );
  }

  if (!blogData) {
    return (
      <div className={`${pageClass} flex items-center justify-center`}>
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-500 mb-2">
            Artikel tidak ditemukan
          </h2>
          <p className="text-gray-400 mb-4">
            Artikel yang Anda cari tidak tersedia
          </p>
          <Link
            to="/blog"
            className="inline-block bg-forest text-white px-6 py-2 rounded-lg hover:bg-forest/90 transition-colors"
          >
            Kembali ke Blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={pageClass}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Link
            to="/blog"
            className="flex w-fit items-center text-forest hover:text-forest/80 mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Kembali ke Blog
          </Link>

          {/* Article Header */}
          <article className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="p-8">
              {/* Title */}
              <h1 className="text-4xl font-bold text-gray-800 mb-4 leading-tight">
                {blogData.title}
              </h1>

              {/* Meta Information */}
              <div className="flex flex-wrap items-center gap-6 mb-6 text-gray-600">
                <div className="flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  <span>{blogData.author}</span>
                </div>
                <div className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  <span>{formatDate(blogData.created_at)}</span>
                </div>
                <button
                  onClick={() => void handleShare()}
                  className="flex items-center text-forest hover:text-forest/80 transition-colors"
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  <span>Bagikan</span>
                </button>
              </div>

              {/* Excerpt */}
              {blogData.excerpt && (
                <div className="bg-sage/10 p-4 rounded-lg mb-8">
                  <p className="text-lg text-gray-700 italic">
                    {blogData.excerpt}
                  </p>
                </div>
              )}

              {/* Content — HTML sudah disanitasi oleh server sebelum disimpan */}
              <div
                className="article-content mb-8"
                dangerouslySetInnerHTML={{ __html: blogData.content }}
              />
            </div>
          </article>

          {/* Related Articles */}
          {relatedBlogs.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                Artikel Terkait
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                {relatedBlogs.map((blog) => (
                  <Link
                    key={blog.id}
                    to={`/artikel/${blog.id}`}
                    className="block bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                  >
                    <article className="p-6">
                      <h3 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2 hover:text-forest transition-colors">
                        {blog.title}
                      </h3>
                      <p className="text-gray-600 line-clamp-3">
                        {blog.excerpt}
                      </p>
                    </article>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlogDetailPage;
