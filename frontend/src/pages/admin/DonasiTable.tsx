import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DollarSign, Info, TrendingUp, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { useAdminList } from "@/api/admin";
import { useDonationInfo } from "@/api/public";
import { formatRupiah } from "@/lib/format";
import type { Donation } from "@/lib/types";

/** Status yang berarti uang sudah diterima (sama dengan backend). */
const SUCCESS_STATUSES = ["settlement", "capture"];

const statusMap: Record<string, { text: string; color: string }> = {
  pending: { text: "Menunggu Pembayaran", color: "text-yellow-700 bg-yellow-100" },
  settlement: { text: "Berhasil", color: "text-green-600 bg-green-100" },
  capture: { text: "Berhasil (Kartu)", color: "text-green-600 bg-green-100" },
  deny: { text: "Ditolak", color: "text-red-600 bg-red-100" },
  cancel: { text: "Dibatalkan", color: "text-gray-600 bg-gray-100" },
  expire: { text: "Kedaluwarsa", color: "text-orange-600 bg-orange-100" },
  failure: { text: "Gagal", color: "text-red-600 bg-red-100" },
  refund: { text: "Dikembalikan", color: "text-purple-600 bg-purple-100" },
  partial_refund: { text: "Dikembalikan Sebagian", color: "text-purple-600 bg-purple-100" },
};

const formatDateTime = (value: string) =>
  new Date(value).toLocaleDateString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const columns: ColumnDef<Donation>[] = [
  { accessorKey: "name", header: "Nama" },
  { accessorKey: "amount", header: "Nominal", cell: ({ row }) => formatRupiah(row.original.amount) },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const info = statusMap[row.original.status] ?? { text: row.original.status, color: "text-gray-600 bg-gray-100" };
      return <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${info.color}`}>{info.text}</span>;
    },
  },
  { accessorKey: "event_name", header: "Event", cell: ({ row }) => row.original.event_name ?? "-" },
  { accessorKey: "order_id", header: "Order ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.order_id}</span> },
  { accessorKey: "created_at", header: "Tanggal", cell: ({ row }) => formatDateTime(row.original.created_at) },
];

export default function DonasiTable() {
  const { data = [], isPending, isError, error, refetch } = useAdminList<Donation>("donations");
  const { data: donationInfo } = useDonationInfo();

  const statistics = useMemo(() => {
    const successful = data.filter((item) => SUCCESS_STATUSES.includes(item.status));
    const totalAmount = successful.reduce((sum, item) => sum + item.amount, 0);
    return {
      totalAmount,
      totalDonations: data.length,
      successfulDonations: successful.length,
      averageAmount: successful.length > 0 ? totalAmount / successful.length : 0,
      successRate: data.length > 0 ? (successful.length / data.length) * 100 : 0,
    };
  }, [data]);

  return (
    <div className="space-y-6">
      {donationInfo && !donationInfo.payment_enabled && (
        <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <Info className="h-5 w-5 shrink-0" />
          <p>
            Donasi online sedang <strong>dimatikan</strong> (PAYMENT_ENABLED=false di backend). Pengunjung melihat
            pesan "Donasi online segera hadir" dan belum ada transaksi baru yang masuk.
          </p>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Donasi Berhasil</p>
                <p className="text-2xl font-bold text-green-600">{formatRupiah(statistics.totalAmount)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Transaksi</p>
                <p className="text-2xl font-bold text-blue-600">{statistics.totalDonations}</p>
                <p className="text-xs text-muted-foreground">{statistics.successfulDonations} berhasil</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rata-rata Donasi</p>
                <p className="text-2xl font-bold text-purple-600">{formatRupiah(Math.round(statistics.averageAmount))}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
                <span className="text-orange-600 font-bold text-sm">%</span>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Tingkat Keberhasilan</p>
                <p className="text-2xl font-bold text-orange-600">{statistics.successRate.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Donations Table */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap gap-2 items-center justify-between">
          <div>
            <CardTitle>Daftar Donasi</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Menampilkan {data.length} transaksi donasi. Status diperbarui otomatis oleh Midtrans.
            </p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="text-green-600 border-green-200">
              {statistics.successfulDonations} Berhasil
            </Badge>
            <Badge variant="outline" className="text-red-600 border-red-200">
              {statistics.totalDonations - statistics.successfulDonations} Gagal/Pending
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <AdminDataTable
            columns={columns}
            data={data}
            isPending={isPending}
            isError={isError}
            error={error}
            onRetry={() => void refetch()}
            emptyText="Belum ada donasi. Donasi akan muncul di sini setelah ada transaksi."
          />
        </CardContent>
      </Card>
    </div>
  );
}
