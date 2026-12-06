import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Camera, Clock, Heart, Youtube } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/states/QueryStates";
import { publicKeys, useBlogPosts, useCreateDonation, useDonationInfo, useGallery, useVideos } from "@/api/public";
import { useSnapScript } from "@/hooks/use-snap-script";
import { getErrorMessage } from "@/lib/api";
import { formatDate, formatRupiah } from "@/lib/format";
import type { DonationInfo } from "@/lib/types";
import { site } from "@/config/site";

const outlineButton = "w-full border-forest text-forest hover:bg-forest hover:text-white";

/** Kartu dampak donasi (kolom kanan). */
function DonationImpactList() {
  return (
    <div className="grid gap-4">
      {site.donation.options.map((option) => (
        <div
          key={option.amount}
          className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
        >
          <div className="flex justify-between items-start mb-2">
            <span className="text-2xl font-bold text-sago">{formatRupiah(option.amount)}</span>
            <span className="text-sm bg-sago/20 px-3 py-1 rounded-full">{option.impact}</span>
          </div>
          <p className="text-sm opacity-90">{option.description}</p>
        </div>
      ))}
    </div>
  );
}

/** Form donasi online — hanya dirender saat PAYMENT_ENABLED=true di backend. */
function DonationForm({ info, onMessage }: { info: DonationInfo; onMessage: (message: string) => void }) {
  const queryClient = useQueryClient();
  const createDonation = useCreateDonation();
  const snapReady = useSnapScript(info.midtrans);
  const [name, setName] = useState("");
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [formError, setFormError] = useState("");
  const [isSnapOpen, setIsSnapOpen] = useState(false);
  const donateButtonRef = useRef<HTMLButtonElement>(null);

  const minAmount = info.min_amount ?? 10_000;
  const hasEvent = info.active_event !== null;
  const busy = createDonation.isPending || isSnapOpen;

  // Total donasi disegarkan SEKALI setelah pembayaran (tidak ada polling berkala).
  const refreshTotal = () => void queryClient.invalidateQueries({ queryKey: publicKeys.donationInfo });

  const handleDonate = async () => {
    setFormError("");
    const amount = selectedAmount ?? Number.parseInt(customAmount, 10);
    if (!amount || amount < minAmount) {
      setFormError(`Minimal donasi ${formatRupiah(minAmount)}.`);
      return;
    }
    if (!window.snap) {
      setFormError("Halaman pembayaran belum siap. Tunggu sebentar lalu coba lagi.");
      return;
    }

    try {
      const { snap_token } = await createDonation.mutateAsync({ name: name.trim(), amount });
      setIsSnapOpen(true);
      window.snap.pay(snap_token, {
        onSuccess: () => {
          setIsSnapOpen(false);
          onMessage("Terima kasih, donasi Anda berhasil!");
          refreshTotal();
        },
        onPending: () => {
          setIsSnapOpen(false);
          onMessage("Donasi Anda sedang diproses. Terima kasih!");
          refreshTotal();
        },
        onError: () => {
          setIsSnapOpen(false);
          setFormError("Pembayaran gagal. Silakan coba lagi.");
        },
        onClose: () => {
          setIsSnapOpen(false);
          donateButtonRef.current?.focus();
        },
      });
    } catch (error) {
      setFormError(getErrorMessage(error, "Gagal memproses donasi."));
    }
  };

  return (
    <>
      <div className="mb-4">
        <label htmlFor="donor-name" className="block mb-2">Nama (opsional)</label>
        <input
          id="donor-name"
          type="text"
          maxLength={100}
          className="rounded px-3 py-2 text-black w-full"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama Anda"
        />
      </div>
      <div className="mb-4">
        <span className="block mb-2">Pilih Nominal Donasi</span>
        <div className="flex flex-wrap gap-2 mb-2">
          {site.donation.options.map((option) => (
            <button
              key={option.amount}
              className={`px-4 py-2 rounded font-bold border ${
                selectedAmount === option.amount
                  ? "bg-sago text-white"
                  : "bg-white/20 text-white border-white/30"
              }`}
              onClick={() => {
                setSelectedAmount(option.amount);
                setCustomAmount("");
              }}
              type="button"
            >
              {formatRupiah(option.amount)}
            </button>
          ))}
        </div>
        <input
          type="number"
          min={minAmount}
          aria-label="Nominal lain"
          className="rounded px-3 py-2 text-black w-full"
          placeholder={`Nominal lain (minimal ${formatRupiah(minAmount)})`}
          value={customAmount}
          onChange={(e) => {
            setCustomAmount(e.target.value);
            setSelectedAmount(null);
          }}
        />
      </div>
      <button
        ref={donateButtonRef}
        className="bg-sago hover:bg-sago/80 text-white px-6 py-3 rounded font-bold mt-2 disabled:opacity-60"
        onClick={() => void handleDonate()}
        disabled={busy || !hasEvent || !snapReady}
        type="button"
      >
        {busy ? (
          "Memproses..."
        ) : (
          <>
            <Heart className="mr-2 h-5 w-5 inline" /> Donasi Sekarang
          </>
        )}
      </button>
      {!hasEvent && (
        <div className="text-sm text-white/90 mt-2">
          Saat ini belum ada program donasi yang dibuka. Silakan cek kembali nanti.
        </div>
      )}
      {formError && (
        <div role="alert" className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">
          {formError}
        </div>
      )}
    </>
  );
}

/** Bagian "Dukung Misi Kami": info event, total, dan form/“segera hadir”. */
function DonationSection() {
  const { data: info, isPending, isError, error, refetch } = useDonationInfo();
  const [successMsg, setSuccessMsg] = useState("");

  const paymentEnabled = info?.payment_enabled === true;
  const event = info?.active_event ?? null;

  return (
    <>
      {/* Section Header */}
      <div className="text-center mb-16">
        <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
          Dukung <span className="text-forest">Misi Kami</span>
        </h2>
        <div className="w-24 h-1 bg-sago mx-auto mb-8"></div>
        {paymentEnabled && event && (
          <div className="text-lg font-semibold text-forest mb-2">
            Event: {event.name} ({formatDate(event.start_date)} s/d {formatDate(event.end_date)})
          </div>
        )}
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Bersama-sama membangun ketahanan pangan Papua yang berkelanjutan
        </p>
        {paymentEnabled && info?.total_collected !== undefined && (
          <div className="mt-4 text-lg font-semibold text-forest">
            Total Donasi Terkumpul: {formatRupiah(info.total_collected)}
          </div>
        )}
        {successMsg && (
          <div role="status" className="mt-4 text-green-700 font-bold bg-green-100 rounded p-2 max-w-lg mx-auto">
            {successMsg}
          </div>
        )}
      </div>

      {/* Donation Panel */}
      <div className="mb-20">
        <div className="bg-gradient-to-r from-forest to-nature rounded-3xl p-8 md:p-12 text-white mb-12">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-3xl font-bold mb-6">Berdonasi untuk Papua</h3>
              <p className="text-xl mb-6 opacity-90">
                Setiap donasi Anda akan langsung membantu masyarakat Papua
                dalam membangun ketahanan pangan yang berkelanjutan dan ramah
                lingkungan.
              </p>

              {isPending ? (
                <div className="h-24 rounded-xl bg-white/10 animate-pulse" role="status" aria-label="Memuat info donasi" />
              ) : isError ? (
                <div className="rounded-xl bg-white text-foreground">
                  <ErrorState error={error} onRetry={() => void refetch()} title="Info donasi gagal dimuat" />
                </div>
              ) : info?.payment_enabled ? (
                <DonationForm info={info} onMessage={setSuccessMsg} />
              ) : (
                <div className="rounded-xl border border-white/30 bg-white/10 p-6">
                  <div className="mb-2 flex items-center gap-2 text-xl font-bold">
                    <Clock className="h-5 w-5 text-sago" />
                    {site.donation.comingSoonTitle}
                  </div>
                  <p className="opacity-90">{site.donation.comingSoonText}</p>
                </div>
              )}
            </div>
            <DonationImpactList />
          </div>
        </div>
      </div>
    </>
  );
}

function SmallEmpty({ text }: { text: string }) {
  return <p className="rounded-lg border border-dashed border-forest/30 p-6 text-center text-sm text-muted-foreground">{text}</p>;
}

function SmallError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
      Gagal memuat data.{" "}
      <button type="button" onClick={onRetry} className="font-semibold underline">
        Coba lagi
      </button>
    </div>
  );
}

function LatestPosts() {
  const { data: posts = [], isPending, isError, refetch } = useBlogPosts({ limit: 3 });

  return (
    <div>
      <div className="flex items-center mb-6">
        <BookOpen className="w-6 h-6 text-forest mr-3" />
        <h3 className="text-2xl font-bold text-foreground">Blog Colo</h3>
      </div>
      <div className="space-y-6">
        {isPending ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded mb-3 w-2/3"></div>
                <div className="w-16 h-3 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))
        ) : isError ? (
          <SmallError onRetry={() => void refetch()} />
        ) : posts.length === 0 ? (
          <SmallEmpty text="Belum ada artikel." />
        ) : (
          posts.map((post) => (
            <Link key={post.id} to={`/artikel/${post.id}`} className="block">
              <Card className="hover:shadow-lg transition-all duration-300">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-foreground mb-2 line-clamp-2">{post.title}</h4>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{post.excerpt}</p>
                  <div className="text-xs text-muted-foreground">{formatDate(post.created_at)}</div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
        <Button asChild variant="outline" className={outlineButton}>
          <Link to="/blog">
            Lihat Semua Artikel
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

function GalleryPreview() {
  const { data: items = [], isPending, isError, refetch } = useGallery({ limit: 4 });

  return (
    <div>
      <div className="flex items-center mb-6">
        <Camera className="w-6 h-6 text-forest mr-3" />
        <h3 className="text-2xl font-bold text-foreground">Galeri Colo</h3>
      </div>
      {isError ? (
        <div className="mb-6"><SmallError onRetry={() => void refetch()} /></div>
      ) : !isPending && items.length === 0 ? (
        <div className="mb-6"><SmallEmpty text="Belum ada foto." /></div>
      ) : (
        <div className="grid grid-cols-2 gap-4 mb-6">
          {isPending
            ? Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-square bg-gradient-to-br from-forest/10 to-sago/10 rounded-lg flex items-center justify-center animate-pulse"
                >
                  <Camera className="w-8 h-8 text-forest/50" />
                </div>
              ))
            : items.map((item) => (
                <Link
                  key={item.id}
                  to="/gallery"
                  className="aspect-square bg-gradient-to-br from-forest/10 to-sago/10 rounded-lg overflow-hidden group relative"
                >
                  <img
                    src={item.url}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-300 flex items-end">
                    <div className="p-2 w-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <p className="text-white text-xs font-medium truncate">{item.title}</p>
                    </div>
                  </div>
                </Link>
              ))}
        </div>
      )}
      <Button asChild variant="outline" className={outlineButton}>
        <Link to="/gallery">
          Lihat Galeri Lengkap
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}

function VideoPreview() {
  const { data: videos = [], isPending, isError, refetch } = useVideos({ featured: true, limit: 3 });
  const channelUrl: string = site.social.youtube;

  return (
    <div>
      <div className="flex items-center mb-6">
        <Youtube className="w-6 h-6 text-forest mr-3" />
        <h3 className="text-2xl font-bold text-foreground">Colo Sagu Channel</h3>
      </div>
      <div className="space-y-4 mb-6">
        {isPending ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} className="animate-pulse">
              <CardContent className="p-4">
                <div className="aspect-video bg-gradient-to-br from-forest/10 to-sago/10 rounded-lg mb-3 flex items-center justify-center">
                  <Youtube className="w-8 h-8 text-forest/50" />
                </div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </CardContent>
            </Card>
          ))
        ) : isError ? (
          <SmallError onRetry={() => void refetch()} />
        ) : videos.length === 0 ? (
          <SmallEmpty text="Belum ada video." />
        ) : (
          videos.map((video) => (
            <a key={video.id} href={video.youtube_url} target="_blank" rel="noopener noreferrer" className="block">
              <Card className="hover:shadow-lg transition-all duration-300">
                <CardContent className="p-4">
                  <div className="aspect-video bg-gradient-to-br from-forest/10 to-sago/10 rounded-lg mb-3 flex items-center justify-center relative overflow-hidden">
                    {video.thumbnail_url ? (
                      <img src={video.thumbnail_url} alt={video.title} loading="lazy" className="w-full h-full object-cover" />
                    ) : (
                      <Youtube className="w-8 h-8 text-forest" />
                    )}
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                        <Youtube className="w-6 h-6 text-forest" />
                      </div>
                    </div>
                  </div>
                  <h4 className="font-semibold text-foreground text-sm line-clamp-2">{video.title}</h4>
                </CardContent>
              </Card>
            </a>
          ))
        )}
      </div>
      {channelUrl !== "" && (
        <Button asChild variant="outline" className={outlineButton}>
          <a href={channelUrl} target="_blank" rel="noopener noreferrer">
            Kunjungi Channel YouTube
            <ArrowRight className="ml-2 h-4 w-4" />
          </a>
        </Button>
      )}
    </div>
  );
}

const Donate = () => {
  return (
    <section id="donate" className="py-20 bg-gradient-to-b from-background to-secondary/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <DonationSection />

        {/* Content Sections */}
        <div className="grid lg:grid-cols-3 gap-8">
          <LatestPosts />
          <GalleryPreview />
          <VideoPreview />
        </div>
      </div>
    </section>
  );
};

export default Donate;
