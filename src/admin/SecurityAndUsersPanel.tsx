import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Download,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Upload,
  UserPlus,
} from 'lucide-react';
import type {
  AdminRole,
  AdminUmkmRecord,
  AdminUserPublic,
  AuditLogEntry,
  EncryptedBackupEnvelope,
} from '../../server/types';
import { apiClient, type AuthSessionUser } from '../services/apiClient';

interface SecurityAndUsersPanelProps {
  currentUser: AuthSessionUser;
  onBackupRestored: (items: AdminUmkmRecord[]) => void;
}

export function SecurityAndUsersPanel({
  currentUser,
  onBackupRestored,
}: SecurityAndUsersPanelProps) {
  const isSuperAdmin = currentUser.role === 'super_admin';

  // Ganti Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMessage, setPwMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Backup Terenkripsi AES-256-GCM
  const [backupPassphrase, setBackupPassphrase] = useState('');
  const [backupFile, setBackupFile] = useState<EncryptedBackupEnvelope | null>(
    null
  );
  const [backupLoading, setBackupLoading] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Akun Operator & Audit Log
  const [users, setUsers] = useState<AdminUserPublic[]>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  // Form Tambah Akun Operator
  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<AdminRole>('operator');
  const [newUserContact, setNewUserContact] = useState('');
  const [userMsg, setUserMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const loadLogsAndUsers = async () => {
    setLoadingLogs(true);
    try {
      const logRes = await apiClient.listAuditLogs();
      setLogs(logRes.logs);
      if (isSuperAdmin) {
        const userRes = await apiClient.listAdminUsers();
        setUsers(userRes.users);
      }
    } catch {
      // Abaikan bila gagal sementara
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    void loadLogsAndUsers();
  }, [isSuperAdmin]);

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPwMessage(null);
    setPwLoading(true);
    try {
      await apiClient.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setPwMessage({
        type: 'ok',
        text: 'Password berhasil diperbarui dengan hash PBKDF2-HMAC-SHA512.',
      });
      void loadLogsAndUsers();
    } catch (err) {
      setPwMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengubah password.',
      });
    } finally {
      setPwLoading(false);
    }
  };

  const handleExportBackup = async () => {
    setBackupMessage(null);
    if (backupPassphrase.length < 8) {
      setBackupMessage({
        type: 'err',
        text: 'Masukkan passphrase minimal 8 karakter untuk mengenkripsi backup.',
      });
      return;
    }

    setBackupLoading(true);
    try {
      const res = await apiClient.exportEncryptedBackup(backupPassphrase);
      const blob = new Blob([JSON.stringify(res.backup, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `backup-umkm-jahiang-${dateStr}.enc.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setBackupMessage({
        type: 'ok',
        text: `Backup terenkripsi AES-256-GCM (${res.backup.totalItems} UMKM) berhasil diunduh.`,
      });
      void loadLogsAndUsers();
    } catch (err) {
      setBackupMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengekspor backup.',
      });
    } finally {
      setBackupLoading(false);
    }
  };

  const handleSelectBackupFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupMessage(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as EncryptedBackupEnvelope;
      setBackupFile(parsed);
      setBackupMessage({
        type: 'ok',
        text: `File "${file.name}" siap dipulihkan (${parsed.totalItems ?? 0} UMKM). Masukkan passphrase lalu klik Pulihkan.`,
      });
    } catch {
      setBackupFile(null);
      setBackupMessage({
        type: 'err',
        text: 'File bukan JSON backup terenkripsi yang valid.',
      });
    }
  };

  const handleImportBackup = async () => {
    if (!backupFile) return;
    setBackupMessage(null);
    setBackupLoading(true);
    try {
      const res = await apiClient.importEncryptedBackup(
        backupPassphrase,
        backupFile
      );
      onBackupRestored(res.items);
      setBackupFile(null);
      setBackupMessage({
        type: 'ok',
        text: `Berhasil mendekripsi & memulihkan ${res.importedCount} UMKM.`,
      });
      void loadLogsAndUsers();
    } catch (err) {
      setBackupMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal memulihkan backup.',
      });
    } finally {
      setBackupLoading(false);
    }
  };

  const handleCreateUser = async (e: FormEvent) => {
    e.preventDefault();
    setUserMsg(null);
    try {
      await apiClient.createAdminUser({
        username: newUsername,
        displayName: newDisplayName,
        password: newUserPassword,
        role: newUserRole,
        contactNote: newUserContact,
      });
      setNewUsername('');
      setNewDisplayName('');
      setNewUserPassword('');
      setNewUserContact('');
      setUserMsg({
        type: 'ok',
        text: 'Akun perangkat desa baru berhasil dibuat.',
      });
      void loadLogsAndUsers();
    } catch (err) {
      setUserMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal membuat akun.',
      });
    }
  };

  const handleToggleUser = async (u: AdminUserPublic) => {
    try {
      const res = await apiClient.updateAdminUser(u.id, {
        isActive: !u.isActive,
      });
      setUsers(res.users);
      void loadLogsAndUsers();
    } catch (err) {
      setUserMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengubah status akun.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Ringkasan Protokol Kriptografi */}
      <div className="bg-white border border-[#E2DDD0] rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <span className="h-10 w-10 rounded-xl bg-[#E3EFE8] text-[#14482E] inline-flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-[#1B5E3C]">
              Status Proteksi Kriptografi Aktif
            </h2>
            <p className="mt-1 text-sm text-[#4A554E]">
              Seluruh proses autentikasi dan perlindungan data sensitif berjalan
              di sisi server menggunakan standar W3C Web Crypto API:
            </p>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#F7F5EE] border border-[#E2DDD0]">
                <strong className="block text-[#1F2922]">Password Hash</strong>
                <span className="text-[#4A554E]">
                  PBKDF2-HMAC-SHA512 (100.000 iterasi + 16B Salt)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F5EE] border border-[#E2DDD0]">
                <strong className="block text-[#1F2922]">Token Sesi</strong>
                <span className="text-[#4A554E]">
                  JWT HMAC-SHA256 (HttpOnly, SameSite=Strict)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F5EE] border border-[#E2DDD0]">
                <strong className="block text-[#1F2922]">Enkripsi Data</strong>
                <span className="text-[#4A554E]">
                  AES-256-GCM (12B Random IV + 128-bit Auth Tag)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F5EE] border border-[#E2DDD0]">
                <strong className="block text-[#1F2922]">Jejak Audit</strong>
                <span className="text-[#4A554E]">
                  Checksum Integritas SHA-256 per Transaksi
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid 2 Kolom: Ganti Password & Backup Terenkripsi */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ganti Password */}
        <section className="bg-white border border-[#E2DDD0] rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-[#1B5E3C]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#1F2922]">
              Ganti Password Akun (@{currentUser.username})
            </h3>
          </div>

          {pwMessage && (
            <p
              role="status"
              className={`p-3 rounded-xl text-xs font-semibold ${
                pwMessage.type === 'ok'
                  ? 'bg-[#E3EFE8] text-[#14482E]'
                  : 'bg-[#FEE2E2] text-[#7F1D1D]'
              }`}
            >
              {pwMessage.text}
            </p>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <label
                htmlFor="cur-pw"
                className="block text-xs font-semibold text-[#1F2922] mb-1"
              >
                Password Saat Ini
              </label>
              <input
                id="cur-pw"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
            </div>

            <div>
              <label
                htmlFor="new-pw"
                className="block text-xs font-semibold text-[#1F2922] mb-1"
              >
                Password Baru (Minimal 8 Karakter)
              </label>
              <input
                id="new-pw"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
            </div>

            <button
              type="submit"
              disabled={pwLoading}
              className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] disabled:opacity-60 rounded-lg"
            >
              {pwLoading ? 'Menyimpan...' : 'Perbarui Password'}
            </button>
          </form>
        </section>

        {/* Backup & Restore Terenkripsi AES-256-GCM */}
        <section className="bg-white border border-[#E2DDD0] rounded-2xl p-5 space-y-4">
          <h3 className="font-display text-lg font-bold text-[#1F2922]">
            Backup Data Terenkripsi (AES-256-GCM)
          </h3>
          <p className="text-xs text-[#4A554E] leading-relaxed">
            Unduh cadangan seluruh data UMKM dalam file terenkripsi{' '}
            <code>.enc.json</code>. Hanya dapat dibuka kembali menggunakan
            passphrase yang sama.
          </p>

          {backupMessage && (
            <p
              role="status"
              className={`p-3 rounded-xl text-xs font-semibold ${
                backupMessage.type === 'ok'
                  ? 'bg-[#E3EFE8] text-[#14482E]'
                  : 'bg-[#FEE2E2] text-[#7F1D1D]'
              }`}
            >
              {backupMessage.text}
            </p>
          )}

          <div>
            <label
              htmlFor="backup-passphrase"
              className="block text-xs font-semibold text-[#1F2922] mb-1"
            >
              Passphrase Enkripsi / Dekripsi (Minimal 8 Karakter)
            </label>
            <input
              id="backup-passphrase"
              type="password"
              value={backupPassphrase}
              onChange={(e) => setBackupPassphrase(e.target.value)}
              placeholder="Masukkan kata kunci rahasia backup..."
              className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={backupLoading}
              onClick={handleExportBackup}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] disabled:opacity-60 rounded-lg"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Unduh Backup Terenkripsi</span>
            </button>

            {isSuperAdmin && (
              <label className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#1B5E3C] bg-white hover:bg-[#E3EFE8] border border-[#1B5E3C]/60 rounded-lg cursor-pointer">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Pilih File .enc.json</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleSelectBackupFile}
                  className="sr-only"
                />
              </label>
            )}

            {isSuperAdmin && backupFile && (
              <button
                type="button"
                disabled={backupLoading}
                onClick={handleImportBackup}
                className="min-h-[44px] px-4 py-2 text-sm font-semibold text-[#1F2922] bg-[#EAB308] hover:bg-[#D9A306] rounded-lg"
              >
                Pulihkan Sekarang
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Manajemen Akun Perangkat Desa (Super Admin Only) */}
      {isSuperAdmin && (
        <section className="bg-white border border-[#E2DDD0] rounded-2xl p-5 space-y-5">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1F2922]">
              Akun Perangkat Desa & Operator
            </h3>
            <p className="text-xs text-[#4A554E]">
              Tambahkan akun terpisah untuk operator desa agar setiap perubahan
              tercatat atas nama masing-masing di Audit Log.
            </p>
          </div>

          {userMsg && (
            <p
              className={`p-3 rounded-xl text-xs font-semibold ${
                userMsg.type === 'ok'
                  ? 'bg-[#E3EFE8] text-[#14482E]'
                  : 'bg-[#FEE2E2] text-[#7F1D1D]'
              }`}
            >
              {userMsg.text}
            </p>
          )}

          <form
            onSubmit={handleCreateUser}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 rounded-xl bg-[#F7F5EE] border border-[#E2DDD0]"
          >
            <input
              type="text"
              required
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="Username (mis: kaur_ekonomi)"
              aria-label="Username baru"
              className="h-11 px-3 text-sm bg-white border border-[#8C8577]/70 rounded-lg"
            />
            <input
              type="text"
              required
              value={newDisplayName}
              onChange={(e) => setNewDisplayName(e.target.value)}
              placeholder="Nama lengkap / jabatan"
              aria-label="Nama tampilan"
              className="h-11 px-3 text-sm bg-white border border-[#8C8577]/70 rounded-lg"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newUserPassword}
              onChange={(e) => setNewUserPassword(e.target.value)}
              placeholder="Password awal (min 8)"
              aria-label="Password awal"
              className="h-11 px-3 text-sm bg-white border border-[#8C8577]/70 rounded-lg"
            />
            <input
              type="text"
              value={newUserContact}
              onChange={(e) => setNewUserContact(e.target.value)}
              placeholder="Kontak privat (AES-256)"
              aria-label="Catatan kontak terenkripsi"
              className="h-11 px-3 text-sm bg-white border border-[#8C8577]/70 rounded-lg"
            />
            <div className="flex gap-2">
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as AdminRole)}
                aria-label="Peran akun"
                className="h-11 px-2.5 text-xs font-semibold bg-white border border-[#8C8577]/70 rounded-lg"
              >
                <option value="operator">Operator</option>
                <option value="super_admin">Super Admin</option>
              </select>
              <button
                type="submit"
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 text-xs font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg whitespace-nowrap"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah</span>
              </button>
            </div>
          </form>

          <div className="divide-y divide-[#E2DDD0] border border-[#E2DDD0] rounded-xl overflow-hidden">
            {users.map((u) => (
              <div
                key={u.id}
                className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#1F2922]">
                      {u.displayName}
                    </span>
                    <span className="text-xs text-[#4A554E]">
                      @{u.username}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#E3EFE8] text-[#14482E]">
                      {u.role === 'super_admin' ? 'Super Admin' : 'Operator'}
                    </span>
                    {!u.isActive && (
                      <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#FEE2E2] text-[#7F1D1D]">
                        Nonaktif
                      </span>
                    )}
                  </div>
                  {u.contactNote && (
                    <p className="mt-0.5 text-xs text-[#3B6649]">
                      Kontak terenkripsi: {u.contactNote}
                    </p>
                  )}
                </div>

                {u.id !== currentUser.id && (
                  <button
                    type="button"
                    onClick={() => handleToggleUser(u)}
                    className="min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#8C8577]/60 hover:bg-[#F7F5EE]"
                  >
                    {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Riwayat Aktivitas & Audit Log SHA-256 */}
      <section className="bg-white border border-[#E2DDD0] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1F2922]">
              Audit Log Perubahan (SHA-256)
            </h3>
            <p className="text-xs text-[#4A554E]">
              Catatan aktivitas perangkat desa beserta sidik jari integritas
              SHA-256.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadLogsAndUsers()}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B5E3C] bg-[#F7F5EE] hover:bg-[#EFECE2] rounded-lg"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingLogs ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Segarkan</span>
          </button>
        </div>

        {logs.length === 0 ? (
          <p className="text-sm text-[#4A554E] py-4">
            Belum ada riwayat aktivitas tercatat.
          </p>
        ) : (
          <div className="overflow-x-auto border border-[#E2DDD0] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F5EE] text-[#4A554E] border-b border-[#E2DDD0]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Waktu</th>
                  <th className="py-2.5 px-3 font-semibold">Akun</th>
                  <th className="py-2.5 px-3 font-semibold">Aksi</th>
                  <th className="py-2.5 px-3 font-semibold">Keterangan</th>
                  <th className="py-2.5 px-3 font-semibold">SHA-256</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DDD0]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F7F5EE]/60">
                    <td className="py-2.5 px-3 whitespace-nowrap tabular-nums text-[#4A554E]">
                      {new Date(log.createdAt).toLocaleString('id-ID')}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-[#1F2922]">
                      @{log.actorUsername}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap font-semibold text-[#14482E]">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-3 text-[#1F2922]">{log.summary}</td>
                    <td
                      className="py-2.5 px-3 font-mono text-[11px] text-[#4A554E]"
                      title={log.payloadSha256}
                    >
                      {log.payloadSha256.slice(0, 12)}…
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
