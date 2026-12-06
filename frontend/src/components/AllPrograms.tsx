import { useMemo, useState } from "react";
import { ArrowLeft, Filter, Search, Sprout } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ErrorState } from "@/components/states/QueryStates";
import { ProgramIcon } from "@/components/ProgramIcon";
import { usePrograms } from "@/api/public";
import { useGoBack } from "@/hooks/use-go-back";

type StatusFilter = "all" | "active" | "inactive";

const AllProgramsPage = () => {
  const { data: allPrograms = [], isPending, isError, error, refetch } = usePrograms();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const goBack = useGoBack();

  const filteredPrograms = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return allPrograms.filter((program) => {
      const matchesSearch =
        !term ||
        program.title.toLowerCase().includes(term) ||
        program.description.toLowerCase().includes(term) ||
        program.status.toLowerCase().includes(term);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" ? program.is_active : !program.is_active);
      return matchesSearch && matchesStatus;
    });
  }, [allPrograms, searchTerm, statusFilter]);

  const activeCount = allPrograms.filter((p) => p.is_active).length;
  const inactiveCount = allPrograms.length - activeCount;
  const isFiltered = searchTerm !== "" || statusFilter !== "all";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-forest to-forest/80 text-white py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Button
            onClick={goBack}
            variant="ghost"
            className="text-white hover:bg-white/10 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>

          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Semua Program <span className="text-sago">Colo Sagu</span>
          </h1>
          <p className="text-xl text-white/90 max-w-3xl">
            Jelajahi seluruh program dan inisiatif kami untuk membangun
            ketahanan pangan berkelanjutan di Papua
          </p>

          {/* Statistics */}
          {!isPending && !isError && (
            <div className="flex flex-wrap gap-6 mt-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-6 py-4">
                <div className="text-2xl font-bold">{allPrograms.length}</div>
                <div className="text-white/80">Total Program</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-6 py-4">
                <div className="text-2xl font-bold text-green-300">
                  {activeCount}
                </div>
                <div className="text-white/80">Program Aktif</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-6 py-4">
                <div className="text-2xl font-bold text-orange-300">
                  {inactiveCount}
                </div>
                <div className="text-white/80">Program Tidak Aktif</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Filters Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Cari program berdasarkan nama, deskripsi, atau status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as StatusFilter)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="active">Program Aktif</SelectItem>
                <SelectItem value="inactive">Program Tidak Aktif</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} title="Program gagal dimuat" />
        ) : (
          <>
            {/* Results Counter */}
            {!isPending && (
              <div className="mb-6">
                <p className="text-muted-foreground">
                  Menampilkan {filteredPrograms.length} dari {allPrograms.length}{" "}
                  program
                  {searchTerm && <span> untuk pencarian "{searchTerm}"</span>}
                </p>
              </div>
            )}

            {/* Programs Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isPending ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <Card key={index} className="overflow-hidden animate-pulse">
                    <div className="aspect-video bg-gradient-to-br from-forest/10 to-sago/10 flex items-center justify-center">
                      <div className="w-16 h-16 bg-gray-200 rounded"></div>
                    </div>
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-20 h-6 bg-gray-200 rounded"></div>
                      </div>
                      <div className="w-48 h-6 bg-gray-200 rounded mb-2"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="w-full h-4 bg-gray-200 rounded mb-4"></div>
                      <div className="w-full h-4 bg-gray-200 rounded"></div>
                    </CardContent>
                  </Card>
                ))
              ) : filteredPrograms.length > 0 ? (
                filteredPrograms.map((program) => (
                  <Card
                    key={program.id}
                    className={`overflow-hidden group hover:shadow-xl transition-all duration-300 ${
                      !program.is_active ? "opacity-70" : ""
                    }`}
                  >
                    <div className="aspect-video bg-gradient-to-br from-forest/10 to-sago/10 flex items-center justify-center">
                      <ProgramIcon
                        name={program.icon}
                        className="w-16 h-16 text-forest group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${
                            program.is_active
                              ? "bg-forest/10 text-forest"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {program.status}
                        </span>
                        {!program.is_active && (
                          <span className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                            Tidak Aktif
                          </span>
                        )}
                      </div>
                      <CardTitle className="text-xl group-hover:text-forest transition-colors">
                        {program.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground line-clamp-3">
                        {program.description}
                      </p>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full text-center py-16">
                  <Sprout className="w-24 h-24 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">
                    Tidak ada program ditemukan
                  </h3>
                  <p className="text-gray-500 mb-6">
                    {isFiltered
                      ? "Coba ubah kata kunci pencarian atau filter status"
                      : "Belum ada program yang tersedia saat ini"}
                  </p>
                  {isFiltered && (
                    <div className="flex justify-center gap-4">
                      <Button variant="outline" onClick={() => setSearchTerm("")}>
                        Hapus Pencarian
                      </Button>
                      <Button variant="outline" onClick={() => setStatusFilter("all")}>
                        Reset Filter
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AllProgramsPage;
