import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, Calendar, Search, User } from "lucide-react";
import { ErrorState } from "@/components/states/QueryStates";
import { useBlogPosts } from "@/api/public";
import { formatDate } from "@/lib/format";

const BlogListPage = () => {
  const { data: blogData = [], isPending, isError, error, refetch } = useBlogPosts();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredBlogs = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return term
      ? blogData.filter((blog) => blog.title.toLowerCase().includes(term) || blog.excerpt.toLowerCase().includes(term))
      : blogData;
  }, [blogData, searchTerm]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage/20 via-white to-forest/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/"
            className="flex w-fit items-center text-forest hover:text-forest/80 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Kembali ke Beranda
          </Link>

          <div className="flex items-center mb-6">
            <BookOpen className="w-8 h-8 text-forest mr-4" />
            <h1 className="text-4xl font-bold text-gray-800">Blog Colo</h1>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Cari artikel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest"
            />
          </div>
        </div>

        {/* Blog Grid */}
        {isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} title="Artikel gagal dimuat" />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isPending ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl shadow-lg overflow-hidden animate-pulse"
                >
                  <div className="p-6">
                    <div className="h-6 bg-gray-200 rounded mb-3"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded mb-4 w-2/3"></div>
                    <div className="flex justify-between items-center">
                      <div className="h-3 bg-gray-200 rounded w-20"></div>
                      <div className="h-3 bg-gray-200 rounded w-16"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : filteredBlogs.length > 0 ? (
              filteredBlogs.map((post) => (
                <Link
                  key={post.id}
                  to={`/artikel/${post.id}`}
                  className="block bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <article className="p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2 hover:text-forest transition-colors">
                      {post.title}
                    </h2>
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {post.excerpt}
                    </p>
                    <div className="flex justify-between items-center text-sm text-gray-500">
                      <div className="flex items-center">
                        <User className="w-4 h-4 mr-1" />
                        <span>{post.author}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>{formatDate(post.created_at)}</span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-500 mb-2">
                  {blogData.length === 0 ? "Belum ada artikel" : "Artikel tidak ditemukan"}
                </h3>
                <p className="text-gray-400">
                  {blogData.length === 0
                    ? "Artikel Colo Sagu akan segera ditampilkan di sini."
                    : "Coba kata kunci yang berbeda"}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogListPage;
