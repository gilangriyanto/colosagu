import { useState } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePasswordRequest } from "@/api/auth";
import { getErrorMessage } from "@/lib/api";

const emptyForm = { current_password: "", password: "", password_confirmation: "" };

/** Ganti password admin yang sedang login. Sesi di perangkat lain otomatis keluar. */
export default function ChangePasswordForm() {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (field: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }
    if (form.password !== form.password_confirmation) {
      setError("Konfirmasi password baru tidak cocok.");
      return;
    }

    setSaving(true);
    try {
      await changePasswordRequest(form);
      setForm(emptyForm);
      toast.success("Password berhasil diganti.");
    } catch (err) {
      setError(getErrorMessage(err, "Password gagal diganti."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-forest" />
          Ganti Password
        </CardTitle>
        <CardDescription>
          Setelah diganti, login di perangkat lain otomatis keluar. Perangkat ini tetap login.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current_password">Password saat ini</Label>
            <Input
              id="current_password"
              type="password"
              autoComplete="current-password"
              required
              value={form.current_password}
              onChange={update("current_password")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new_password">Password baru (minimal 8 karakter)</Label>
            <Input
              id="new_password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={form.password}
              onChange={update("password")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password_confirmation">Ulangi password baru</Label>
            <Input
              id="password_confirmation"
              type="password"
              autoComplete="new-password"
              required
              value={form.password_confirmation}
              onChange={update("password_confirmation")}
            />
          </div>
          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}
          <Button type="submit" disabled={saving} className="bg-forest hover:bg-forest/90">
            {saving ? "Menyimpan..." : "Simpan Password Baru"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
