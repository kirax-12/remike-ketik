// Pool kalimat Bahasa Indonesia untuk tes mengetik.
// Kalimat wajar sehari-hari dengan huruf kapital dan tanda baca yang benar,
// karena penilaian dilakukan persis per karakter.
export const SENTENCES: string[] = [
  'Pagi ini udara di kota terasa sejuk setelah hujan turun sepanjang malam.',
  'Ibu membeli sayuran segar di pasar tradisional dekat rumah kami.',
  'Kereta api berangkat tepat waktu dari stasiun menuju kota berikutnya.',
  'Membaca buku setiap hari dapat menambah pengetahuan dan kosakata baru.',
  'Para nelayan berlayar sebelum fajar untuk menangkap ikan di laut lepas.',
  'Anak-anak bermain layang-layang di lapangan sampai matahari terbenam.',
  'Kopi hangat dan roti bakar menjadi sarapan favorit keluarga kami.',
  'Pemerintah membangun jembatan baru untuk menghubungkan dua desa itu.',
  'Belajar bahasa asing membutuhkan kesabaran dan latihan yang teratur.',
  'Gunung itu terlihat jelas dari kejauhan saat langit sedang cerah.',
  'Petani menanam padi di sawah ketika musim hujan mulai tiba.',
  'Perpustakaan kota menyediakan ruang baca yang nyaman untuk pelajar.',
  'Suara gamelan terdengar merdu dari pendopo pada malam minggu.',
  'Kakak menulis laporan dengan teliti sebelum batas waktu pengumpulan.',
  'Wisatawan menikmati keindahan pantai sambil menunggu matahari terbit.',
  'Toko buku itu memberikan diskon besar pada akhir pekan ini.',
  'Menjaga kesehatan tubuh dapat dimulai dari kebiasaan yang sederhana.',
  'Rapat warga membahas rencana perbaikan jalan di lingkungan kami.',
  'Adik menggambar pemandangan alam dengan pensil warna kesukaannya.',
  'Harga bahan pokok cenderung naik menjelang hari raya besar.',
  'Sungai yang jernih mengalir melewati hutan dan persawahan hijau.',
  'Guru menjelaskan materi dengan sabar sampai semua murid memahami.',
  'Pesawat itu mendarat dengan mulus meskipun cuaca sedang berangin.',
  'Kami merencanakan perjalanan ke rumah nenek pada liburan sekolah nanti.',
];

export function pickSentence(except?: string): string {
  let next = SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
  while (SENTENCES.length > 1 && next === except) {
    next = SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
  }
  return next;
}
