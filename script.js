// ===== DATA AWAL (5 bucket sesuai soal) =====
const KUNCI = "bucketStorageData";
const awal = {
  "bucket-akademik": ["Data_Mahasiswa", "Data_Nilai", "Kartu_Rencana_Studi", "Transkrip_Nilai"],
  "bucket-dosen": ["Data_Dosen", "RPS", "Materi_Pengajaran"],
  "bucket-materi": ["Materi_Kuliah"],
  "bucket-administrasi": ["Surat_Menyurat"],
  "bucket-arsip": ["Arsip_Akademik"]
};

let data = {};
let bucketAktif = null;
let folderAktif = null;
let hapusSiap = false;

// ===== PESAN KE PENGGUNA =====
function pesan(teks) {
  const p = document.getElementById("pesan");
  p.textContent = teks;
  clearTimeout(pesan.timer);
  pesan.timer = setTimeout(() => (p.textContent = ""), 4000);
}

// ===== SIMPAN & MUAT DATA =====
function simpan() {
  localStorage.setItem(KUNCI, JSON.stringify(data));
}

function muat() {
  const tersimpan = localStorage.getItem(KUNCI);
  if (tersimpan) {
    data = JSON.parse(tersimpan);
  } else {
    for (const nama in awal) {
      data[nama] = { folders: {} };
      awal[nama].forEach(folder => (data[nama].folders[folder] = []));
    }
    simpan();
  }
}

// ===== SIDEBAR =====
function renderSidebar() {
  const ul = document.getElementById("daftarBucket");
  ul.innerHTML = "";
  let totalFile = 0;

  Object.keys(data).forEach(nama => {
    const jumlah = Object.values(data[nama].folders)
      .reduce((a, f) => a + f.length, 0);
    totalFile += jumlah;

    const li = document.createElement("li");
    li.textContent = `${nama} (${jumlah})`;
    if (nama === bucketAktif) li.classList.add("aktif");
    li.onclick = () => {
      bucketAktif = nama;
      folderAktif = null;
      render();
    };
    ul.appendChild(li);
  });

  document.getElementById("total").textContent =
    `Total terpakai: ${totalFile} file di ${Object.keys(data).length} bucket`;
}

// ===== BARIS SATU FILE (dengan tombol Hapus) =====
function buatBaris(file, folder) {
  const d = document.createElement("div");
  d.className = "file";

  const teks = document.createElement("span");
  teks.textContent = `📄 ${file.name}  |  folder: ${folder}  |  ${file.size}  |  ${file.tanggal}`;

  const btn = document.createElement("button");
  btn.textContent = "Hapus";
  btn.className = "danger";
  btn.style.marginLeft = "8px";
  btn.style.padding = "2px 8px";
  btn.onclick = () => hapusFile(file, folder);

  d.appendChild(teks);
  d.appendChild(btn);
  return d;
}

// ===== HAPUS SATU FILE =====
function hapusFile(file, folder) {
  const daftar = data[bucketAktif].folders[folder];
  const i = daftar.indexOf(file);
  if (i === -1) return;

  daftar.splice(i, 1);
  simpan();
  pesan(`File ${file.name} dihapus.`);
  render();
}

// ===== TAMPILAN UTAMA (termasuk pencarian folder dan file) =====
function render() {
  renderSidebar();
  const judul = document.getElementById("namaBucket");
  const isi = document.getElementById("isi");
  isi.innerHTML = "";

  if (!bucketAktif) {
    judul.textContent = "Pilih bucket dulu";
    return;
  }
  judul.textContent = bucketAktif;

  const kata = document.getElementById("cari").value.trim().toLowerCase();
  const semuaFolder = data[bucketAktif].folders;
  let ketemu = 0;

  for (const folder in semuaFolder) {
    const files = semuaFolder[folder];

    // Folder cocok jika namanya mengandung kata cari
    const cocokFolder = !kata || folder.toLowerCase().includes(kata);

    // File tampil jika folder-nya cocok, atau namanya sendiri cocok
    const fileTampil = files.filter(
      f => !kata || cocokFolder || f.name.toLowerCase().includes(kata)
    );

    // Lewati folder yang tidak punya apa-apa yang cocok
    if (kata && !cocokFolder && fileTampil.length === 0) continue;

    ketemu++;

    const div = document.createElement("div");
    div.className = "folder" + (folder === folderAktif ? " aktif" : "");

    const h = document.createElement("h4");
    h.textContent = `📁 ${folder} (${files.length} file)`;
    h.onclick = () => {
      folderAktif = folder;
      render();
    };
    div.appendChild(h);

    fileTampil.forEach(file => div.appendChild(buatBaris(file, folder)));
    isi.appendChild(div);
  }

  if (kata && ketemu === 0) {
    const p = document.createElement("p");
    p.textContent = `Tidak ada folder atau file dengan nama "${kata}" di ${bucketAktif}.`;
    isi.appendChild(p);
  }
}

// ===== BUAT BUCKET =====
document.getElementById("btnBuatBucket").onclick = () => {
  document.getElementById("inputBucketBaru").focus();
};

document.getElementById("simpanBucketBaru").onclick = () => {
  const input = document.getElementById("inputBucketBaru");
  const nama = input.value.trim().toLowerCase();

  if (!nama) return pesan("Isi nama bucket dulu.");
  if (!/^[a-z0-9-]+$/.test(nama)) return pesan("Nama hanya boleh huruf kecil, angka, dan tanda -");
  if (data[nama]) return pesan("Nama bucket sudah ada!");

  data[nama] = { folders: {} };
  simpan();
  bucketAktif = nama;
  folderAktif = null;
  input.value = "";
  pesan(`Bucket ${nama} berhasil dibuat.`);
  render();
};

// ===== BUAT FOLDER =====
document.getElementById("btnFolderBaru").onclick = () => {
  if (!bucketAktif) return pesan("Pilih bucket dulu!");
  const input = document.getElementById("inputFolderBaru");
  const nama = input.value.trim().replace(/\s+/g, "_");

  if (!nama) return pesan("Isi nama folder dulu.");
  if (data[bucketAktif].folders[nama]) return pesan("Folder sudah ada!");

  data[bucketAktif].folders[nama] = [];
  simpan();
  folderAktif = nama;
  input.value = "";
  pesan(`Folder ${nama} berhasil dibuat.`);
  render();
};

// ===== HAPUS BUCKET (klik dua kali untuk yakin) =====
document.getElementById("btnHapusBucket").onclick = () => {
  const btn = document.getElementById("btnHapusBucket");
  if (!bucketAktif) return pesan("Pilih bucket dulu!");

  if (!hapusSiap) {
    hapusSiap = true;
    btn.textContent = "Klik lagi untuk yakin";
    setTimeout(() => {
      hapusSiap = false;
      btn.textContent = "Hapus bucket";
    }, 3000);
    return;
  }

  const nama = bucketAktif;
  delete data[nama];
  bucketAktif = null;
  folderAktif = null;
  hapusSiap = false;
  btn.textContent = "Hapus bucket";
  simpan();
  pesan(`Bucket ${nama} dihapus.`);
  render();
};

// ===== UNGGAH FILE =====
function tambahFile(daftar) {
  if (!bucketAktif) return pesan("Pilih bucket dulu!");
  if (!folderAktif) return pesan("Klik nama folder dulu sebelum unggah!");

  const boleh = ["pdf", "docx", "xlsx", "jpg", "jpeg"];
  const ditolak = [];

  for (const f of daftar) {
    const ext = f.name.split(".").pop().toLowerCase();
    if (!boleh.includes(ext)) {
      ditolak.push(f.name);
      continue;
    }
    data[bucketAktif].folders[folderAktif].push({
      name: f.name,
      size: (f.size / 1024).toFixed(1) + " KB",
      tanggal: new Date().toLocaleString("id-ID")
    });
  }

  simpan();
  if (ditolak.length) pesan(`Ditolak (format tidak diizinkan): ${ditolak.join(", ")}`);
  else pesan("File berhasil diunggah.");
  render();
}

document.getElementById("btnUnggah").onclick = () => {
  if (!bucketAktif) return pesan("Pilih bucket dulu!");
  if (!folderAktif) return pesan("Klik nama folder dulu!");
  document.getElementById("inputFile").click();
};

document.getElementById("inputFile").onchange = e => {
  tambahFile(e.target.files);
  e.target.value = "";
};

// ===== DRAG AND DROP =====
const dz = document.getElementById("dropzone");
dz.ondragover = e => e.preventDefault();
dz.ondrop = e => {
  e.preventDefault();
  tambahFile(e.dataTransfer.files);
};

// ===== PENCARIAN =====
document.getElementById("cari").oninput = render;

// ===== JALANKAN PERTAMA KALI =====
muat();
render();