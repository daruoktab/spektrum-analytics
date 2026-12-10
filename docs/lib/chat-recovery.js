// Interactive deadlines, not server cancellation. See backend/uploads.py,
// backend/ingest.py, backend/pdf_markdown.py and catatan-lokal/06-REVIEW-AGEN-DOKUMEN.md.
// Ask: up to four 90s synthesis rounds plus five 45s auxiliary calls (9m45s).
// Upload: up to 6 OCR + 16 visual reviews + 3 chart OCR + 3 page layouts
// + 10 embedding batches at 45s (28m30s per cloud PDF).
// Allow headroom over these no-retry budgets; provider retries and queuing can exceed them.
export const ASK_TIMEOUT_MS = 12 * 60_000;
export const UPLOAD_TIMEOUT_MS = 35 * 60_000;

const messages = {
  timeout: "Waktu tunggu layanan habis.",
  cancelled: "Anda berhenti menunggu layanan.",
  disconnected: "Koneksi ke layanan unggahan terputus.",
  response: "Respons layanan tidak dapat dibaca.",
};

export class ChatRequestError extends Error {
  constructor(kind, cause) {
    super(messages[kind], { cause });
    this.kind = kind;
  }
}

// Keep the deadline through receipt of the response body, not just headers.
// Aborting fetch cannot tell us whether the server finished the operation.
export async function postChatRequest(url, { signal, ...options }, timeoutMs, send = globalThis.fetch) {
  const controller = new AbortController();
  let timer, interrupt;
  const deadline = new Promise((_, reject) => {
    interrupt = (kind) => {
      const error = new ChatRequestError(kind);
      reject(error);
      controller.abort(error);
    };
    timer = setTimeout(() => interrupt("timeout"), timeoutMs);
  });
  const cancel = () => interrupt("cancelled");
  if (signal?.aborted) cancel();
  else signal?.addEventListener("abort", cancel, { once: true });
  async function receive() {
    let response;
    try {
      controller.signal.throwIfAborted();
      response = await send(url, { ...options, signal: controller.signal });
    } catch (error) {
      if (controller.signal.aborted) throw controller.signal.reason;
      if (error instanceof TypeError) throw new ChatRequestError("disconnected", error);
      throw error;
    }
    let data;
    try {
      data = await response.json();
    } catch (error) {
      if (controller.signal.aborted) throw controller.signal.reason;
      if (error instanceof TypeError) throw new ChatRequestError("disconnected", error);
      if (!(error instanceof SyntaxError)) throw error;
    }
    if (!response.ok) {
      throw Object.assign(Error(
        typeof data?.detail === "string" ? data.detail : `Permintaan gagal (${response.status}).`,
      ), { status: response.status });
    }
    if (!data || typeof data !== "object") throw new ChatRequestError("response");
    return data;
  }
  try {
    return await Promise.race([receive(), deadline]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}

export async function withChatLock(lock, operation) {
  try {
    lock(true);
    return await operation();
  } finally {
    lock(false);
  }
}

export function askRecoveryMessage(error) {
  const draft = "Draf pertanyaan tetap tersimpan. Tidak ada pengiriman ulang otomatis.";
  const uncertain = "Jawaban belum diterima. Server mungkin masih memproses pertanyaan.";
  if (["timeout", "cancelled", "response"].includes(error.kind)) {
    return `${error.message} ${uncertain} ${draft} Kirim lagi hanya jika diperlukan.`;
  }
  if (error.kind === "disconnected") {
    return `${error.message} ${uncertain} ${draft} Periksa koneksi, lalu kirim lagi jika diperlukan.`;
  }
  return error.message;
}

export async function runUploadBatch(files, send, accept) {
  const failures = [];
  let succeeded = 0;
  let stopped;
  for (const [index, file] of files.entries()) {
    let receipt;
    try {
      receipt = await send(file, index);
    } catch (error) {
      failures.push({ name: file.name, error });
      if (["disconnected", "timeout", "cancelled", "response"].includes(error.kind)) {
        stopped = { kind: error.kind, skipped: files.length - index - 1 };
        break;
      }
      continue;
    }
    accept(receipt);
    succeeded++;
  }
  return { succeeded, failures, stopped };
}

export function uploadFeedback(total, { succeeded, failures, stopped }) {
  const notes = [`${succeeded} dari ${total} berkas siap ditelusuri.`];
  for (const { name, error } of failures) notes.push(`${name}: ${error.message}`);
  if (stopped) {
    notes.push("Hasil unggahan terakhir belum diketahui. Server mungkin masih memprosesnya.");
    if (stopped.skipped) notes.push(`${stopped.skipped} berkas berikutnya belum dikirim.`);
    if (stopped.kind === "disconnected") notes.push("Periksa koneksi terlebih dahulu.");
    notes.push("Tunggu sebentar, lalu buka kembali Berkas untuk memperbarui daftar. Pilih hanya berkas yang belum ada jika perlu mengunggah lagi.");
  }
  return notes.join(" ");
}
